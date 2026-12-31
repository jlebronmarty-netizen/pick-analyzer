with bounds as (
 select label,lo,hi from (values ('<50%',0.0,.50),('50–54.99%',.50,.55),('55–59.99%',.55,.60),
 ('60–64.99%',.60,.65),('65–69.99%',.65,.70),('70–74.99%',.70,.75),('75–79.99%',.75,.80),
 ('80–84.99%',.80,.85),('85–89.99%',.85,.90),('90%+',.90,1.01)) b(label,lo,hi)
), originals as (
 select p.id,p.event_id,p.body,p.created_at,p.scheduled_at,
 case when p.body->'pilot'->>'rule_id'='NCAAB_ML_75_V1' and (p.body->'pilot'->>'recorded_at')::timestamptz=p.created_at then 'Prospectivo' else 'Histórico' end cohort,
 case when p.body->>'predicted_winner'=p.body->>'home_id' then 'home' else 'away' end side
 from ncaab_daily_predictions_v1 p where p.created_at<p.scheduled_at and p.body->>'predicted_winner' in (p.body->>'home_id',p.body->>'away_id')
), grades as (
 select e.*, (o.body->>'home_score')::int>(o.body->>'away_score')::int as homewon, (e.body->>(side||'_win_probability'))::numeric p,
 case when o.body->>'home_score' is not null and (o.body->>'home_score')::int<>(o.body->>'away_score')::int
 then (((o.body->>'home_score')::int>(o.body->>'away_score')::int)=(side='home'))::int end w,
 case when (e.body->'pilot'->'quote'->>'captured_at')::timestamptz<=e.created_at then (e.body->'pilot'->'quote'->>side)::numeric end px,
 case when (e.body->'pilot'->'quote'->>'captured_at')::timestamptz<=e.created_at then (e.body->'pilot'->'quote'->>(case side when 'home' then 'away' else 'home' end))::numeric end other
 from originals e left join ncaab_daily_outcomes_v1 o on o.event_id=e.event_id and o.body->>'status'='FINAL' and o.observed_at>e.scheduled_at and
 (o.body->>'scheduled_at')::timestamptz=e.scheduled_at and o.body->>'home_id'=e.body->>'home_id' and o.body->>'away_id'=e.body->>'away_id'
 and not exists(select from ncaab_daily_outcomes_v1 d where d.event_id=o.event_id and d.id<>o.id)
), priced as (select *,case when px>=100 then 1+px/100 when px<=-100 then 1+100/abs(px) end dec,
 case when other>=100 then 1+other/100 when other<=-100 then 1+100/abs(other) end opp from grades)
select cohort,case when dec is null then 'sin cuota' when px < -300 then '<-300' when px < -200 then '-300 a -201' when px<0 then '-200 a -100' else 'positiva' end banda,
 count(*) originales,count(w) decisiones,sum(w) aciertos,round(avg(p),4) media,round(avg((p-w)^2),5) brier,round(sum(w*dec-1),4) unidades,round(100*avg(w*dec-1),3) roi from priced group by 1,2 order by 1,2