-- Durable progress is the derived diagnostic row; the source forecast remains immutable.
create or replace function public.ncaab_diagnostic_work_v2(after_id text, slots integer)
returns table(id text,event_id text,body jsonb,final jsonb,context jsonb) language sql stable security invoker set search_path='' as $$
 select p.id,p.event_id,p.body,o.body,c.summary_payload from public.ncaab_daily_predictions_v1 p
 join public.ncaab_daily_outcomes_v1 o using(event_id)
 left join public.ncaab_game_context_v2 c using(event_id)
 left join public.ncaab_causal_diagnostics_v1 d on d.prediction_id=p.id
 where p.id>after_id and p.created_at<p.scheduled_at and o.observed_at>p.scheduled_at
 and o.body->>'status'='FINAL' and p.body->>'home_id'=o.body->>'home_id' and p.body->>'away_id'=o.body->>'away_id'
 and (o.body->>'scheduled_at')::timestamptz=p.scheduled_at and (o.body->>'home_score')::int<>(o.body->>'away_score')::int
 and not exists(select from public.ncaab_daily_outcomes_v1 o2 where o2.event_id=p.event_id and o2.id<>o.id)
 and (d.prediction_id is null or c.updated_at>d.analyzed_at or (c.event_id is not null and d.observed_evidence->>'missingSummary'='true'))
 order by p.id limit greatest(1,least(slots,25))
$$;
revoke all on function public.ncaab_diagnostic_work_v2(text,integer) from public,anon,authenticated;
grant execute on function public.ncaab_diagnostic_work_v2(text,integer) to service_role;
