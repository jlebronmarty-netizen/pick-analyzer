-- A single public RPC callable only with the backend role. The private schema is
-- never added to the exposed schema list. This function cannot arm a pilot.
create function public.ncaab_pilot_transport_v1(target text,op text,original text default null,data jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r ncaab_private_pilot.receipt%rowtype; answer jsonb;
begin
 if not exists(select from ncaab_private_pilot.slot where run_id=target) then return '{"state":"OUTSIDE_SLOT"}';end if;
 if op='register' then return to_jsonb(ncaab_private_pilot.register_originals(target));
 elsif op='claim' then select s into answer from ncaab_private_pilot.claim(target) s; return answer;
 elsif op='commit' then return to_jsonb(ncaab_private_pilot.commit_candidate(target,original,data));
 elsif op='exclude' then
 select * into strict r from ncaab_private_pilot.receipt where run_id=target and original_id=original for update;
 if r.state='PENDING' then
 if data->>'reason' not in ('FORECAST_IDENTITY_OR_ASOF_GATE','INSUFFICIENT_EARLIER_SETTLED_GAMES','WINDOW_EXPIRED','GAME_CANCELLED','GAME_POSTPONED') or data->>'reason' is null then raise exception 'UNRECOGNIZED_EXCLUSION';end if;
 update ncaab_private_pilot.receipt set state=case when (data->>'reason')='WINDOW_EXPIRED' then 'INCIDENT' else 'EXCLUDED' end,reason=data->>'reason',processed_at=clock_timestamp() where original_id=original;
 end if;return to_jsonb((select state from ncaab_private_pilot.receipt where original_id=original));
 elsif op='audit' then return (select jsonb_build_object('registered',count(*),'pending',count(*) filter(where state='PENDING'),'incidents',count(*) filter(where state='INCIDENT'),'frozen',count(*) filter(where state='FROZEN'),'excluded',count(*) filter(where state='EXCLUDED')) from ncaab_private_pilot.receipt where run_id=target);
 end if;raise exception 'UNKNOWN_OPERATION';
end $$;
revoke all on function public.ncaab_pilot_transport_v1(text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.ncaab_pilot_transport_v1(text,text,text,jsonb) to service_role;

