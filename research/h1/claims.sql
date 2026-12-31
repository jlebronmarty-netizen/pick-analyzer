-- One leased receipt per invocation. Interrupted work returns to the queue after
-- 20 seconds. All state mutations are scoped to the single authorized run.
alter table ncaab_private_pilot.receipt add column leased_until timestamptz;
create function ncaab_private_pilot.claim(target text) returns setof jsonb
language sql volatile security definer set search_path='' as $$
 with pending as (
 select r.original_id from ncaab_private_pilot.receipt r
 where r.run_id=target and r.state='PENDING' and coalesce(r.leased_until,'-infinity')<=clock_timestamp()
 order by least((snapshot->>'created_at')::timestamptz+interval '10 minutes',(snapshot->>'scheduled_at')::timestamptz-interval '60 minutes'),r.original_id
 limit 1 for update skip locked)
 update ncaab_private_pilot.receipt r set leased_until=clock_timestamp()+interval '20 seconds'
 from pending where r.original_id=pending.original_id returning r.snapshot
$$;
revoke all on function ncaab_private_pilot.claim(text) from public,anon,authenticated;
grant execute on function ncaab_private_pilot.claim(text) to service_role;

