-- Isolated rehearsal. Bind the single authorized slot to a specific natural run.
create schema if not exists ncaab_private_pilot;
revoke all on schema ncaab_private_pilot from public,anon,authenticated;
alter table public.ncaab_daily_predictions_v1 add column if not exists origin_run_id text references public.ncaab_daily_runs_v1(id);
create table if not exists ncaab_private_pilot.slot (
 singleton boolean primary key check(singleton), run_id text not null unique
);
create table if not exists ncaab_private_pilot.receipt (
 original_id text primary key references public.ncaab_daily_predictions_v1(id),
 run_id text not null references ncaab_private_pilot.slot(run_id), snapshot jsonb not null,
 registered_at timestamptz not null default clock_timestamp(),
 state text not null default 'PENDING' check(state in ('PENDING','FROZEN','EXCLUDED','INCIDENT')),
 reason text, processed_at timestamptz
);
revoke all on all tables in schema ncaab_private_pilot from public,anon,authenticated;
-- Called privately after the original writer commits. Repeated calls also register
-- late arrivals from the same run. A second run can never take the slot.
create or replace function ncaab_private_pilot.register_originals(target text) returns integer
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if not exists(select 1 from ncaab_private_pilot.slot where run_id=target) then raise exception 'UNAUTHORIZED_RUN';end if;
 insert into ncaab_private_pilot.receipt(original_id,run_id,snapshot)
 select p.id,target,to_jsonb(p) from public.ncaab_daily_predictions_v1 p
 join public.ncaab_daily_source_v1 s on p.source_id=s.id
 where p.origin_run_id=target on conflict(original_id) do nothing;
 get diagnostics n = row_count;return n;
end $$;
revoke all on function ncaab_private_pilot.register_originals(text) from public,anon,authenticated;
-- Safe to run again after a crash. Only a confirmed matching pregame freeze may
-- close a receipt as FROZEN. An expired opportunity stays an explicit incident.
create or replace function ncaab_private_pilot.reconcile(target text) returns integer
language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if not exists(select 1 from ncaab_private_pilot.slot where run_id=target) then raise exception 'UNAUTHORIZED_RUN';end if;
 with evidence as (
  select r.original_id,p.created_at,p.scheduled_at,to_jsonb(p)=r.snapshot as intact,
   (select count(*) from public.ncaab_calibration_shadow_v1 c where c.original_prediction_id=p.id
    and c.id='NCAAB_SIDE_PRESERVING_SHADOW_V1:'||p.event_id
    and c.frozen_at between p.created_at and least(clock_timestamp(),p.created_at+interval '10 minutes',p.scheduled_at-interval '60 minutes')) nfreeze
  from ncaab_private_pilot.receipt r join public.ncaab_daily_predictions_v1 p on p.id=r.original_id
  where r.run_id=target and r.state='PENDING'
 ), verdict as (
  select original_id,case when not intact then 'ORIGINAL_CHANGED' when nfreeze>1 then 'DUPLICATE_FREEZE'
   when nfreeze=1 then 'CONFIRMED' when scheduled_at-created_at<interval '60 minutes' then 'LEAD_TIME'
   when clock_timestamp()>least(created_at+interval '10 minutes',scheduled_at-interval '60 minutes') then 'WINDOW_EXPIRED' end why
  from evidence
 )
 update ncaab_private_pilot.receipt r set state=case why when 'CONFIRMED' then 'FROZEN' when 'LEAD_TIME' then 'EXCLUDED' else 'INCIDENT' end,
 reason=v.why,processed_at=clock_timestamp() from verdict v where v.original_id=r.original_id and v.why is not null;
 get diagnostics n = row_count;return n;
end $$;
revoke all on function ncaab_private_pilot.reconcile(text) from public,anon,authenticated;

