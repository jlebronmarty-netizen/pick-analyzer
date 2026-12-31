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
select c.cohort,b.label,count(g.id) originales,count(w) decisiones,sum(w) aciertos,count(w)-sum(w) fallos,
 round(avg(w),4) accuracy,
 round(avg((homewon)::int) filter(where w is not null),4) equipo_local,
 round(avg(case when w=1 then -ln(nullif(p,0)) when w=0 then -ln(nullif(1-p,0)) end),5) log_loss,
 count(w)::numeric/nullif(count(g.id),0) cobertura,round(avg(p) filter(where w is not null),4) p_media_liquidadas,
 round(avg(dec) filter(where w is not null),3) cuota_decimal_media,count(dec) filter(where w is not null) con_precio,
 round(sum(dec*w-1),3) unidades,round(100*avg(dec*w-1),2) roi_pct,round(avg((p-w)^2),5) brier,
 round(avg(p-w),4) sobreconfianza,
 count(*) filter(where dec<>opp and w is not null) pares_favorito,
 round(avg(case when dec<opp then w when dec>opp then 1-w end),4) accuracy_favorito,
 round(avg(w) filter(where dec<>opp),4) accuracy_modelo_pareado
from (values ('Prospectivo'),('Histórico')) c(cohort) cross join bounds b left join priced g on g.cohort=c.cohort and g.p>=b.lo and g.p<b.hi and g.p<=1
group by c.cohort,b.label,b.lo order by c.cohort,b.lo
