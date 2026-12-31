-- Development migration after E1 control, claims, commit, transport and pages.
-- Never issue this role's database credentials to an external worker: PUBLIC may
-- have unrelated inherited grants. The external bridge exposes only these calls.
create role ncaab_h1_capability nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant usage on schema ncaab_private_pilot to ncaab_h1_capability;
create function ncaab_private_pilot.history_for_slot(target text,after_id text,batch integer)
returns table(id text,p jsonb,o jsonb) language sql security definer stable set search_path='' as $$
 select h.* from ncaab_private_pilot.slot s
 cross join lateral(select min((r.snapshot->>'created_at')::timestamptz) as cutoff
 from ncaab_private_pilot.receipt r where r.run_id=s.run_id and r.state='PENDING'
 and r.leased_until>statement_timestamp()) lease
 cross join lateral public.ncaab_calibration_pairs_v2(lease.cutoff,after_id,least(500,greatest(1,batch))) h
 where s.run_id=target and lease.cutoff is not null
$$;
revoke all on function ncaab_private_pilot.history_for_slot(text,text,integer) from public,anon,authenticated;
grant execute on function ncaab_private_pilot.history_for_slot(text,text,integer),public.ncaab_pilot_transport_v1(text,text,text,jsonb) to ncaab_h1_capability;
