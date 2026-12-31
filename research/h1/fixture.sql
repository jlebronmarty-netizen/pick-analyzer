create table public.ncaab_daily_runs_v1(id text primary key);
create table public.ncaab_daily_source_v1(id text primary key,run_id text);
create table public.ncaab_daily_predictions_v1(id text primary key,event_id text,source_id text,created_at timestamptz,scheduled_at timestamptz,body jsonb);
create table public.ncaab_calibration_shadow_v1(id text primary key,event_id text,model_version text,original_prediction_id text unique,profile_sha256 text,scheduled_at timestamptz,original_created_at timestamptz,frozen_at timestamptz,home_id text,away_id text,source_hash text,baseline jsonb,candidate jsonb,history_evidence jsonb,status text,official_pick boolean,production_eligible boolean);
insert into public.ncaab_daily_runs_v1 values ('first'),('next');
insert into public.ncaab_daily_source_v1 values ('source','first');
insert into public.ncaab_daily_predictions_v1 select i::text,i::text,'source',now(),now()+interval '2 hours','{"home_id":"h","away_id":"a","predicted_winner":"h","home_win_probability":0.6,"profile_sha256":"fixture"}' from generate_series(1,150)i;

