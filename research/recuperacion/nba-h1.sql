-- Read-only prospective cohort, version pinned and threshold set before the observation window.
-- A later qualifying loss remains in this cohort. Neither arm places bets.
with sides(side) as (values ('over'),('under')), cohort as (
 select f.id,f.game_id,f.record->>'side' side,(f.record->>'americanOdds')::numeric price
 from nba_v2_shadow.forecasts f
 where f.record->>'scope'='total_h1'
 and f.record->>'modelVersion'='nba-residual-20261120.1'
 and (f.record->>'expectedValue')::numeric>0
 and (f.record->>'frozenAt')::timestamptz>='2026-12-31T00:00:00Z'
 and (f.record->>'frozenAt')::timestamptz<f.tip
 and (f.record->>'featuresAsOf')::timestamptz<=(f.record->>'frozenAt')::timestamptz
 and (f.record->>'quoteAt')::timestamptz<=(f.record->>'frozenAt')::timestamptz
 and (f.record->>'expiresAt')::timestamptz>=(f.record->>'frozenAt')::timestamptz
 and abs((f.record->>'americanOdds')::numeric)>=100
 and f.record->>'qualityStatus'='VALIDATED' and f.record->>'contractVerified'='true'
), results as (
 select j.forecast_id,min(j.record->>'result') result,count(distinct(j.record->>'result',j.record->>'actual')) variations
 from nba_v2_shadow.judgments j join cohort c on c.id=j.forecast_id group by 1
), graded as (
 select c.*,case when r.variations=1 then r.result end result,coalesce(r.variations,0)>1 conflict
 from cohort c left join results r on c.id=r.forecast_id
), summary as (
 select s.side,count(g.id) receipts,count(distinct g.game_id) games,count(*)filter(where result='win') wins,
 count(*)filter(where result='loss') losses,count(*)filter(where result='push') pushes,
 count(*)filter(where g.id is not null and result is null and not conflict) pending,
 count(*)filter(where conflict) conflicting,
 sum(case when result='win' then case when price>0 then price/100 else 100/abs(price) end
 when result='loss' then -1 when result='push' then 0 end) units
 from sides s left join graded g using(side) group by s.side
) select *,round(100*units/nullif(wins+losses+pushes,0),2) roi_pct from summary order by side;
