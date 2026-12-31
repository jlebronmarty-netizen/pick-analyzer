-- First pregame snapshot per Puerto Rico day, methodology, scope and band.
-- Diagnostic full-game box score comparison only. Contracts with unverified OT
-- rules have no certified settlement, including when the box-score value matches.
with ordered as (
 select e.*,dense_rank() over(partition by day_local,methodology,scope,band order by recorded_at,snapshot_id) snapshot_number
 from nba_sheet_entries_v1 e where scope=:'scope' and recorded_at<starts_at
), scored as (
 select e.*,p.minutes_played,case e.market when 'assists' then p.ast when 'rebounds' then p.reb when 'points' then p.pts when 'threes' then p.fg3m
 when 'points_assists' then p.pts+p.ast when 'points_rebounds' then p.pts+p.reb when 'rebounds_assists' then p.reb+p.ast when 'points_rebounds_assists' then p.pts+p.reb+p.ast end actual
 from ordered e left join nba_goat_player_game_research_v1 p on p.provider_game_id=e.game_id and p.player_id=e.player_id and e.period='FT' and p.game_datetime=e.starts_at
 where snapshot_number=1 and (card->>'captured')::timestamptz<=recorded_at and (card->>'expires')::timestamptz>=recorded_at
), evaluated as (
 select *,case when minutes_played>0 and side in ('over','under') and actual<>line then ((actual>line)=(side='over'))::int end hit from scored
)
select scope,methodology,band,case when odds>=-200 then 'A' when odds>=-250 then 'B' when odds>=-300 then 'C' when odds>=-400 then 'D' when odds>=-500 then 'E' when odds>=-650 then 'F' else 'outside' end price_group,k,count(*) contracts,count(distinct game_id) games,count(hit) decisive,sum(hit) wins,round(avg(hit),4) diagnostic_accuracy,
 count(*) filter(where minutes_played=0) zero_minutes,count(*) filter(where actual=line and minutes_played>0) pushes,count(*) filter(where ot='NOT_VERIFIED') unresolved_rules
from evaluated cross join (values(1),(3),(5),(7),(10)) v(k) where position between 1 and k group by 1,2,3,4,5 order by 1,2,3,4,5

