-- Page by ordered immutable key within a repeatable-read snapshot when replaying.
select player_id,team_id,season,provider_game_id,extract(epoch from game_datetime)::bigint,
 extract(epoch from greatest(source_captured_at,materialized_at))::bigint,minutes_played,pts,reb,ast,fg3m,projection_eligible
from nba_goat_player_game_research_v1 where source_captured_at is not null and materialized_at<'2026-12-31T02:15Z'
order by game_datetime,provider_game_id,player_id;
