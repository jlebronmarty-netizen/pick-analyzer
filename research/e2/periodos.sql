-- December holdout, one contract per model/game/period/market; team totals by venue.
-- Historical actuals are visible only after both receipt and settlement.
with original as materialized (
 select f.*,o.actual,greatest(o.source_received_at,o.settled_at) known_at,
 case when market in ('moneyline','spread') and side='away' then -o.actual else o.actual end home_or_total,
 row_number() over(partition by f.model_version,f.game_id,f.period,f.market order by f.decision_at,f.forecast_id) as n
 from nba_decision_shadow_forecasts_v1 f join nba_decision_shadow_outcomes_v1 o using(forecast_id)
 where f.market in ('moneyline','spread','total','team_total_home','team_total_away')
 and decision_at<game_start_at and quote_captured_at<=decision_at and o.actual is not null and o.source_received_at>=game_start_at and o.settled_at>=game_start_at
), history as materialized (
 select game_id,market,period,min(known_at) known_at,min(game_start_at) game_start_at,min(home_or_total) value
 from original group by 1,2,3 having min(home_or_total)=max(home_or_total)
), scores as (
 select t.*,b.*,case when t.market in ('moneyline','spread') and t.side='away' then -1 else 1 end dir
 from original t cross join lateral (
 select count(*) priors,avg(value) mean10,sum(value*(11-rank))/sum(11-rank) weighted10 from (
 select h.value,row_number() over(order by h.game_start_at desc,h.game_id desc) rank from history h
 where h.period=t.period and h.market=t.market and h.game_id<>t.game_id and h.game_start_at<t.decision_at and h.known_at<t.decision_at
 order by h.game_start_at desc,h.game_id desc limit 10) x
 ) b where t.n=1 and t.game_start_at>='2026-12-01' and b.priors=10
)
select model_version,period,market,count(*) games,round(avg(abs(projection-actual)),3) model_mae,
 round(avg(abs(mean10*dir-actual)),3) baseline_mae,round(avg(abs(weighted10*dir-actual)),3) weighted_mae,
 round(avg(abs(case when market='spread' then -line else line end-actual)),3) market_mae
from scores group by 1,2,3 order by 1,2,3
