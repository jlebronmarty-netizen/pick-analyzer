with entrants as (
 select p.event_id,p.body,p.created_at,p.scheduled_at,
        (p.body->'pilot'->>'selected')::boolean selected
 from public.ncaab_daily_predictions_v1 p
 where p.body->'pilot'->>'rule_id'='NCAAB_ML_75_V1' and p.created_at<p.scheduled_at
 and (p.body->'pilot'->>'recorded_at')::timestamptz=p.created_at
), decisions as (
 select e.*,o.body final,
 case when e.body->>'predicted_winner'=e.body->>'home_id' then 'home' else 'away' end side
 from entrants e left join public.ncaab_daily_outcomes_v1 o on o.event_id=e.event_id and o.body->>'status'='FINAL'
 and e.body->>'home_id'=o.body->>'home_id' and e.body->>'away_id'=o.body->>'away_id'
 and (o.body->>'scheduled_at')::timestamptz=e.scheduled_at and o.observed_at>e.scheduled_at
 and not exists(select from public.ncaab_daily_outcomes_v1 another where another.event_id=o.event_id and another.id<>o.id)
 where e.body->>'predicted_winner' in(e.body->>'home_id',e.body->>'away_id')
), scored as (
 select selected,(body->>(side||'_win_probability'))::numeric p,
 case when final is null or (final->>'home_score')::int=(final->>'away_score')::int then null
 else (((final->>'home_score')::int>(final->>'away_score')::int)=(side='home'))::int end won,
 case when (body->'pilot'->'quote'->>'captured_at')::timestamptz<=created_at and abs((body->'pilot'->'quote'->>side)::numeric)>=100 then (body->'pilot'->'quote'->>side)::numeric end price
 from decisions
)
select selected,count(*) originals,count(won) decisions,sum(won) wins,round(avg(won),5) accuracy,
 round(avg((p-won)^2),5) brier,round(avg(p) filter(where won is not null),5) mean_probability,
 count(price) filter(where won is not null) priced_decisions,
 round(100*avg(case when price is null or won is null then null when won=0 then -1 when price>0 then price/100 else 100/abs(price) end),2) flat_roi_pct
 from scored group by selected order by selected;
