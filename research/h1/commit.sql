-- Apply after control.sql only in isolated rehearsal. Slot must be armed separately.
create function ncaab_private_pilot.commit_candidate(target text, original text, payload jsonb)
returns text language plpgsql security definer set search_path='' as $$
declare
 locked_receipt ncaab_private_pilot.receipt%rowtype;
 pred public.ncaab_daily_predictions_v1%rowtype;
 candidate public.ncaab_calibration_shadow_v1%rowtype;
 instant timestamptz;
 deadline timestamptz;
begin
 select * into strict locked_receipt from ncaab_private_pilot.receipt where original_id=original and run_id=target for update;
 select * into strict pred from public.ncaab_daily_predictions_v1 where id=original for share;
 if locked_receipt.state<>'PENDING' then return locked_receipt.state; end if;
 instant:=clock_timestamp();
 deadline:=least(pred.created_at+interval '10 minutes',pred.scheduled_at-interval '60 minutes');
 if locked_receipt.snapshot is distinct from to_jsonb(pred) or instant>deadline then
   update ncaab_private_pilot.receipt set state='INCIDENT',reason=case when locked_receipt.snapshot is distinct from to_jsonb(pred) then 'ORIGINAL_CHANGED' else 'WINDOW_EXPIRED' end,processed_at=instant where original_id=original;
   return 'INCIDENT';
 end if;
 candidate:=jsonb_populate_record(null::public.ncaab_calibration_shadow_v1,payload);
 if (candidate.original_prediction_id=original and candidate.event_id=pred.event_id
 and candidate.model_version='NCAAB_SIDE_PRESERVING_SHADOW_V1'
 and candidate.id=candidate.model_version||':'||pred.event_id
 and candidate.original_created_at=pred.created_at and candidate.scheduled_at=pred.scheduled_at
 and candidate.frozen_at between pred.created_at and instant and candidate.home_id=pred.body->>'home_id'
 and candidate.away_id=pred.body->>'away_id' and candidate.profile_sha256=pred.body->>'profile_sha256'
 and candidate.baseline->'home_win_probability'=pred.body->'home_win_probability'
 and candidate.candidate->>'predicted_winner_unchanged'=pred.body->>'predicted_winner'
 and candidate.history_evidence->>'evaluationType'='PROSPECTIVE_SEQUENTIAL'
 and (candidate.history_evidence->>'priorGames')::int>=100
 and candidate.status='FROZEN_RESEARCH' and candidate.official_pick=false and candidate.production_eligible=false) is not true then
 raise exception 'INVALID_CANDIDATE'; end if;
 insert into public.ncaab_calibration_shadow_v1(id,event_id,model_version,original_prediction_id,profile_sha256,scheduled_at,original_created_at,frozen_at,home_id,away_id,source_hash,baseline,candidate,history_evidence,status,official_pick,production_eligible)
 values(candidate.id,candidate.event_id,candidate.model_version,original,candidate.profile_sha256,candidate.scheduled_at,candidate.original_created_at,candidate.frozen_at,candidate.home_id,candidate.away_id,candidate.source_hash,candidate.baseline,candidate.candidate,candidate.history_evidence,candidate.status,false,false);
 instant:=clock_timestamp();
 if instant>deadline then raise exception 'WINDOW_EXPIRED_DURING_WRITE'; end if;
 update ncaab_private_pilot.receipt set state='FROZEN',reason='CONFIRMED',processed_at=instant where original_id=original;
 return 'FROZEN';
end $$;
revoke all on function ncaab_private_pilot.commit_candidate(text,text,jsonb) from public,anon,authenticated;
grant usage on schema ncaab_private_pilot to service_role;
grant execute on function ncaab_private_pilot.commit_candidate(text,text,jsonb) to service_role;

