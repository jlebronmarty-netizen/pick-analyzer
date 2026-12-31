with detail as (-- Frozen forecast ledger. Rows with missing or stale pricing remain visible in the all cohort.
with originals as (
 select f.id,f.game_id,f.tip,f.record,
  (f.record->>'americanOdds')::numeric price,(f.record->>'probability')::numeric p,
  (f.record->>'expectedValue')::numeric ev,
  (f.record->>'frozenAt')::timestamptz frozen
 from nba_v2_shadow.forecasts f where f.record->>'scope'='total_h1'
 and f.record->>'modelVersion'='nba-residual-20261120.1'
 and f.record->>'modelHash'='1ec8aff30c264bec1f87917f326db5affb85f508457dc5031b16f80016101329'
 and f.record->>'side' in ('over','under')
 
), judged as (
 select j.forecast_id,count(distinct(j.record->>'result',j.record->>'actual')) versions,min(j.record->>'result') result
 from nba_v2_shadow.judgments j join originals f on f.id=j.forecast_id group by 1
), candidate as (
 select f.*,j.versions,case when j.versions=1 then j.result end result,
  coalesce(f.frozen<f.tip and (record->>'featuresAsOf')::timestamptz<=f.frozen and
  (record->>'quoteAt')::timestamptz<=f.frozen and (record->>'expiresAt')::timestamptz>=f.frozen
  and abs(price)>=100 and p between 0 and 1 and record->>'contractVerified'='true' and record->>'qualityStatus'='VALIDATED',false) price_valid
 from originals f left join judged j on f.id=j.forecast_id
)
select id,game_id,tip,frozen,record->>'modelVersion' model,record->>'side' side,
 price,p,ev,(record->>'line')::numeric line,(record->>'projection')::numeric projection,
 (record->>'projection')::numeric-(record->>'line')::numeric projection_minus_line,
 case when price is null or abs(price)<100 then 'Sin cuota válida' when price < -300 then '< -300' when price < -200 then '-300 a -201' when price < 0 then '-200 a -100' else '+100 o más' end price_band,
 price_valid,(price_valid and coalesce(ev>0,false)) selected,coalesce(versions>1,false) conflicting,result,
 case when price_valid then case result when 'win' then case when price>0 then price/100 else 100/abs(price) end when 'loss' then -1 when 'push' then 0 end end net_units,
 case when price_valid and result in ('win','loss','push') then 1 end staked_units
from candidate) select case when frozen>='2026-12-31T00:00Z' then 'prospectivo' else 'histórico' end cohorte,side,selected,price_band,count(*) contratos,count(distinct game_id) juegos,count(*) filter(where result='win') w,count(*) filter(where result='loss') l,count(*) filter(where result='push') push,sum(staked_units) stake,sum(net_units) unidades,round(100*sum(net_units)/nullif(sum(staked_units),0),3) roi,round(avg((p-(result='win')::int)^2) filter(where result in ('win','loss')),4) brier from detail group by 1,2,3,4 order by 1,2,3,4
