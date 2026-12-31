with r as (
select f.*,o.statistical_result result,o.actual,case when abs(american_odds)>=100 and quote_captured_at<=decision_at and decision_at<game_start_at then case when american_odds>0 then american_odds/100.0 else 100.0/abs(american_odds) end end profit
from nba_decision_shadow_forecasts_v1 f left join nba_decision_shadow_outcomes_v1 o using(forecast_id) where f.period in ('h1','h2','q1','q2','q3','q4')
), graded as (
select *,case when lower(result)='win' then 1 when lower(result)='loss' then 0 end w,
 case when profit is not null then case lower(result) when 'win' then profit when 'loss' then -1 when 'push' then 0 end end u from r
), games as (select model_version,period,market,side,game_id,avg(w) hit from graded where w is not null group by 1,2,3,4,5)
select g.model_version,g.period,g.market,g.side,count(*) contratos,count(result) liquidados,count(w) decisiones,sum(w) aciertos,
 count(distinct g.game_id) juegos,count(distinct g.game_id) filter(where w is not null) juegos_decididos,
 avg(w) accuracy_contratos,(select avg(hit) from games m where (m.model_version,m.period,m.market,m.side)=(g.model_version,g.period,g.market,g.side)) accuracy_media_por_juego,
 count(u) capital,sum(u) unidades,100*avg(u) roi,avg(abs(actual-projection)) mae,sqrt(avg((actual-projection)^2)) rmse
from graded g group by g.model_version,g.period,g.market,g.side order by 1,2,3,4
