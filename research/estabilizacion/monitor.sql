-- Run with the existing private read-only operator connection. No scheduler or sends.
-- Branch per actual ledger. ATP/WTA availability is a source question; never infer WTA from ATP.
with receipts as (
 select distinct on(sport) sport,status,started_at at,finished_at ended,summary j from public.edge_lab_multi_runs_v1 where sport in ('MLB','NCAAF','TT') order by sport,started_at desc
), soccer as (select 'SOCCER' sport,status,started_at at,finished_at ended,summary j from public.edge_lab_runs_v1 order by started_at desc limit 1),
free as (select distinct on(league) league sport,state status,requested_at at,observed_at ended,evidence j from public.free_sports_runs_v1 where league in ('ATP','WTA','BSN','NFL') order by league,requested_at desc),
nba as(select 'NBA' sport,status,started_at at,completed_at ended,summary j from public.nba_market_sync_runs_v1 order by started_at desc limit 1),
nc as(select 'NCAAB' sport,status,started_at at,completed_at ended,detail j from public.ncaab_daily_runs_v1 order by started_at desc limit 1),
nh as(select 'NHL' sport,status,started_at at,completed_at ended,detail j from public.nhl_free_runs_v1 order by started_at desc limit 1),
uf as(select 'UFC' sport,status,started_at at,completed_at ended,detail j from public.ufc_free_runs_v1 order by started_at desc limit 1),
unioned as(select * from receipts union all select * from soccer union all select * from free union all select * from nba union all select * from nc union all select * from nh union all select * from uf)
select wanted.sport,status,at,ended,
 case when wanted.sport='NCAAF' then jsonb_array_length(j->'source_errors') end "scheduleErrors",
 coalesce(jsonb_array_length(j->'identity_conflicts'),jsonb_array_length(j->'unresolved_teams'),jsonb_array_length(j->'history_conflicts')) "identityConflicts",
 case when wanted.sport='NBA' then ((j->>'provider_calls')::int>(j->>'request_cap')::int)::int
 when wanted.sport in ('NFL','ATP') then ((j->>'providerCalls')::int>(j->>'maxHttpRequests')::int)::int end "overBudget",
 j->>'pending_without_final' pending_all_ages, j->>'recovery_backlog_events' backlog_events,
 case when wanted.sport='ATP' then j->'byTour' end tour_coverage,
 case when wanted.sport='NCAAB' then (select count(*) from public.ncaab_daily_predictions_v1 p
 where p.created_at>=now()-interval '36 hours' and p.created_at<=now()-interval '10 minutes'
 and p.scheduled_at-p.created_at>=interval '60 minutes'
 and not exists(select from public.ncaab_calibration_shadow_v1 c where c.original_prediction_id=p.id)) end "missingCalibrationReview"
 from (values('NBA'),('NHL'),('NCAAB'),('NCAAF'),('SOCCER'),('TT'),('ATP'),('WTA'),('UFC'),('NFL'),('BSN'),('MLB')) wanted(sport) left join unioned using(sport) order by wanted.sport;
