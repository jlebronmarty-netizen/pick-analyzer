-- Originals and their source receipts are the durable inbox. A frozen row is its checkpoint.
create index if not exists ncaab_forecast_fresh_id_idx on public.ncaab_daily_predictions_v1(created_at,id);
create index if not exists ncaab_final_event_time_idx on public.ncaab_daily_outcomes_v1(event_id,observed_at);
create or replace function public.ncaab_calibration_inbox_v2(cut timestamptz, after_id text, batch integer)
returns setof public.ncaab_daily_predictions_v1 language sql stable security invoker set search_path='' as $$
 select p.* from public.ncaab_daily_predictions_v1 p
 join public.ncaab_daily_source_v1 s on s.id=p.source_id
 join public.ncaab_daily_runs_v1 r on r.id=s.run_id
 where p.id>after_id and r.id<>'SEED_ORIGINAL_73'
 and p.created_at between cut-interval '10 minutes' and cut
 and p.scheduled_at>=cut+interval '60 minutes'
 and not exists(select 1 from public.ncaab_calibration_shadow_v1 c
 where c.id='NCAAB_SIDE_PRESERVING_SHADOW_V1:'||p.event_id)
 order by p.id limit greatest(1,least(batch,100))
$$;
create or replace function public.ncaab_calibration_pairs_v2(cut timestamptz, after_id text, batch integer)
returns table(id text,p jsonb,o jsonb) language sql stable security invoker set search_path='' as $$
 select f.id,to_jsonb(f),to_jsonb(o)
 from public.ncaab_daily_predictions_v1 f join public.ncaab_daily_outcomes_v1 o using(event_id)
 where f.id>after_id and f.created_at<=cut and o.observed_at<=cut
 and not exists(select 1 from public.ncaab_daily_outcomes_v1 other where other.event_id=o.event_id and other.id<>o.id and other.observed_at<=cut)
 order by f.id limit greatest(1,least(batch,500))
$$;
revoke all on function public.ncaab_calibration_pairs_v2(timestamptz,text,integer),public.ncaab_calibration_inbox_v2(timestamptz,text,integer) from public,anon,authenticated;
grant execute on function public.ncaab_calibration_pairs_v2(timestamptz,text,integer),public.ncaab_calibration_inbox_v2(timestamptz,text,integer) to service_role;

