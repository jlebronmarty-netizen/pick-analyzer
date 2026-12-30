-- Pick only missing event IDs on the server. The existing per-cycle provider budget stays at three.
create or replace function public.ncaab_missing_context_v1(slots integer)
returns table(event_id text) language sql stable security invoker set search_path='' as $$
 select p.event_id from public.ncaab_daily_predictions_v1 p
 where p.event_id ~ '^espn:[0-9]+$'
 and exists(select from public.ncaab_daily_outcomes_v1 o where o.event_id=p.event_id and o.body->>'status'='FINAL')
 and not exists(select from public.ncaab_game_context_v2 c where c.event_id=p.event_id)
 order by p.scheduled_at,p.event_id limit greatest(0,least(slots,3))
$$;
revoke all on function public.ncaab_missing_context_v1(integer) from public,anon,authenticated;
grant execute on function public.ncaab_missing_context_v1(integer) to service_role;
