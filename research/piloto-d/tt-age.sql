with pending as (
 select f.id,f.event_id,f.market,f.status,f.scheduled_at from edge_lab_multi_forecasts_v1 f
 where f.sport='TT' and f.status in ('FORECAST','PROJECTION') and not exists
 (select 1 from edge_lab_multi_outcomes_v1 o where o.forecast_id=f.id)
)
select status,market,case when scheduled_at is null then 'Desconocida' when scheduled_at>now() then 'Futuro' when scheduled_at>=now()-interval '24 hours' then '0–24 h' else '>24 h' end edad,
 count(*) contratos,count(distinct event_id) eventos,min(scheduled_at) primero,max(scheduled_at) ultimo from pending group by 1,2,3 order by 1,2,3
