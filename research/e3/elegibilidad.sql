select case when materialized_at<'2026-12-31T00:00Z' then 'Cohorte original' else 'Posterior' end cohorte,projection_eligible,
case when minutes_played=0 then 'Cero minutos' when minutes_played>0 then 'Con minutos' else 'Minutos sin verificar' end participacion,
count(*) filas,count(distinct player_id) jugadores,count(distinct provider_game_id) partidos,min(game_datetime) desde,max(game_datetime) hasta
from nba_goat_player_game_research_v1 group by 1,2,3 order by 1,2,3
