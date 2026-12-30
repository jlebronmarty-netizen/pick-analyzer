with p as (
select distinct on(event_id) event_id,scheduled_at,body from ncaab_daily_predictions_v1
where body->>'model'='NCAAB_PRESEASON_V1' and body->>'state'='FORECAST' and created_at<scheduled_at
and scheduled_at>= '2026-11-30 04:00Z' and scheduled_at<'2026-12-30 04:00Z'
and coalesce((body->>'review_required')::boolean,false)=false order by event_id,created_at,id),
f as (select event_id,min(body->>'home_id') home,min(body->>'away_id') away,min((body->>'home_score')::int) hs,min((body->>'away_score')::int) aws
from ncaab_daily_outcomes_v1 where body->>'status'='FINAL' and observed_at<='2026-12-30 21:44Z' group by event_id
having count(distinct (body->>'home_id',body->>'away_id',body->>'home_score',body->>'away_score'))=1),
e as (select (scheduled_at at time zone 'America/Puerto_Rico')::date as day, (body->>'home_win_probability')::float ph,(hs>aws)::int y,
(body->>'predicted_winner'=case when hs>aws then home else away end)::int hit from p join f using(event_id)
where home=body->>'home_id' and away=body->>'away_id' and hs<>aws and (body->>'predicted_winner') in(home,away))
select day,t.threshold,count(*) n,sum(hit) w,round(sum(power(ph-y,2))::numeric,6) squared_error,round(sum(greatest(ph,1-ph))::numeric,4) confidence
from e cross join(values(0.50),(0.75)) t(threshold) where greatest(ph,1-ph)>=threshold and ph between 0 and 1 group by 1,2 order by 1,2
