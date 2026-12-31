with lanes as (
select sport,emitted_at t,status from edge_lab_multi_forecasts_v1 where status in ('FORECAST','PROJECTION')
union all select 'SOCCER',emitted_at,status from edge_lab_forecasts_v1 where status in ('FORECAST','PROJECTION')
union all select league,issued_at,'registro' from free_sports_forecasts_v1
union all select 'NHL',created_at,'registro' from nhl_free_predictions_v1
union all select 'NCAAB',created_at,'registro' from ncaab_daily_predictions_v1
union all select 'NBA',decision_at,'contrato' from nba_decision_shadow_forecasts_v1
union all select 'UFC',captured_at,'registro' from ufc_free_predictions_v1
) select sport,max(t) ultima,count(*) filter(where t>=now()-interval '24 hours') registros_24h,count(*) filter(where t>=now()-interval '48 hours' and t<now()-interval '24 hours') registros_24h_previas from lanes group by sport order by sport
