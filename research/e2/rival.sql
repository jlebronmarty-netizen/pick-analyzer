-- Team identity is the exact pair of distinct names in the archived pregame matchup.
-- Require a consensus final score for BOTH teams; use latest receipt on each event.
with raw as (
 select f.game_id,f.period,f.market,f.game_start_at,f.decision_at,f.evidence->>'matchup' matchup,
 f.model_version,f.projection,f.line,f.forecast_id,o.actual,greatest(o.source_received_at,o.settled_at) known
 from nba_decision_shadow_forecasts_v1 f join nba_decision_shadow_outcomes_v1 o using(forecast_id)
 where f.market in ('team_total_home','team_total_away') and f.period in ('h1','q1','q2','q3','q4')
 and f.decision_at<f.game_start_at and f.quote_captured_at<=f.decision_at and o.source_received_at>=f.game_start_at and o.settled_at>=f.game_start_at
 and f.evidence->>'matchup' ~ '^[^@]+ @ [^@]+$' and o.actual>=0
), games as materialized (
 select game_id,period,min(game_start_at) tip,max(known) known,split_part(min(matchup),' @ ',2) home,split_part(min(matchup),' @ ',1) away,
 min(actual) filter(where market='team_total_home') h,min(actual) filter(where market='team_total_away') a
 from raw group by 1,2 having min(matchup)=max(matchup) and min(game_start_at)=max(game_start_at)
 and min(actual) filter(where market='team_total_home')=max(actual) filter(where market='team_total_home')
 and min(actual) filter(where market='team_total_away')=max(actual) filter(where market='team_total_away')
), sides as materialized (
 select game_id,period,tip,known,home team,away rival,h scored,a allowed from games
 union all select game_id,period,tip,known,away,home,a,h from games
), targets as (
 select distinct on (r.game_id,r.period,r.market,r.model_version) r.*,case when market='team_total_home' then g.home else g.away end team,
 case when market='team_total_home' then g.away else g.home end rival from raw r join games g using(game_id,period)
 where r.game_start_at>='2026-12-01' order by r.game_id,r.period,r.market,r.model_version,r.decision_at,r.forecast_id
), compared as (
 select t.*,a.offense,b.defense from targets t
 cross join lateral (select avg(scored) offense,count(*) n from (select scored from sides h where h.team=t.team and h.period=t.period and h.known<t.decision_at and h.game_id<>t.game_id order by tip desc,game_id desc limit 5) x)a
 cross join lateral (select avg(allowed) defense,count(*) n from (select allowed from sides h where h.team=t.rival and h.period=t.period and h.known<t.decision_at and h.game_id<>t.game_id order by tip desc,game_id desc limit 5) x)b
 where a.n=5 and b.n=5)
select period,market,model_version,count(*) games,round(avg(abs(projection-actual)),3) original_mae,
 round(avg(abs(offense-actual)),3) offense_mae,round(avg(abs((offense+defense)/2-actual)),3) opponent_mae,round(avg(abs(line-actual)),3) quote_mae
from compared group by 1,2,3 order by 1,2,3
