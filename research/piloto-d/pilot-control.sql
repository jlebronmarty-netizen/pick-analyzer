-- Isolated rehearsal. Bind the single authorized slot to a specific natural run.
create schema if not exists ncaab_private_pilot;
revoke all on schema ncaab_private_pilot from public,anon,authenticated;
create table if not exists ncaab_private_pilot.slot (
 singleton boolean primary key check(singleton), run_id text not null unique references public.ncaab_daily_runs_v1(id)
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
 where s.run_id=target on conflict(original_id) do nothing;
 get diagnostics n = row_count;return n;
end $$;
revoke all on function ncaab_private_pilot.register_originals(text) from public,anon,authenticated;
