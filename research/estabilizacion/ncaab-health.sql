-- A fresh opportunity and a freeze are different; absence here calls for inspection.
-- Freeze opportunities not eligible for calibration can carry a valid abstention.
with orig as (
 select p.* from public.ncaab_daily_predictions_v1 p
 where p.created_at>=now()-interval '36 hours' and p.scheduled_at-p.created_at>=interval '60 minutes'
), missing as (
 select p.id from orig p where p.created_at<=now()-interval '10 minutes'
 and not exists(select from public.ncaab_calibration_shadow_v1 s where s.original_prediction_id=p.id)
)
select (select count(*) from orig) timely_originals,(select count(*) from missing) without_calibration_record,
 (select max(frozen_at) from public.ncaab_calibration_shadow_v1) last_freeze,
 (select max(created_at) from public.ncaab_daily_predictions_v1) last_original;
