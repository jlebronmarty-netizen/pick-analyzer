-- Review candidate only. Install transactionally after the existing NBA tracker.
begin;
create view public.nba_sheet_stat_inputs_v1 with (security_invoker=true) as
select e.day_local,g.recorded_at as official_at,e.snapshot_id,e.quote_id,e.methodology,e.scope,e.band,e.position,e.game_id,e.player_id,e.market,e.period,e.side,e.line,e.odds,e.book,e.recorded_at,e.starts_at,g.result as official,q.source_received_at as quoted_at,(q.contract=case e.side when 'over' then 'STRICT_GREATER_THAN' when 'under' then 'STRICT_LESS_THAN' end and q.phase='PREGAME' and q.line=e.line and q.side=e.side and q.player_id=e.player_id and q.provider_game_id=e.game_id and q.american_odds=e.odds and q.statistic=e.market and q.payload->>'sportsbook'=e.book and ((e.period='FT' and q.period='FULL_GAME_LABEL_OT_UNVERIFIED') or q.period=e.period) and q.source_received_at=(e.card->>'captured')::timestamptz and q.source_received_at<=e.recorded_at and e.recorded_at<e.starts_at and e.recorded_at<(e.card->>'expires')::timestamptz and s.payload->'cards'->(e.position-1)=e.card and s.payload->>'method'=e.methodology and (s.payload->>'band')::int=e.band and s.payload->>'scope'=e.scope and s.captured_at=e.recorded_at) as verified
from nba_sheet_entries_v1 e join nba_cheat_snapshots_v1 s using(snapshot_id)
left join nba_market_quotes_v1 q on q.quote_id=e.quote_id
left join nba_sheet_grades_v1 g on e.snapshot_id=g.snapshot_id and e.quote_id=g.quote_id;
create table public.nba_sheet_stat_checks_v1 (
 game_id bigint primary key, checked_at timestamptz, attempted_at timestamptz not null default clock_timestamp()
);
create table public.nba_sheet_stat_history_v1 (
 snapshot_id text not null, quote_id text not null, policy text not null check(policy='NBA_STAT_V1'),
 scenario text not null check(scenario in ('FINAL_CON_OT','SIN_OT')),
 evidence_at timestamptz not null, recorded_at timestamptz not null default clock_timestamp(),
 evidence_sha text not null check(evidence_sha ~ '^[0-9a-f]{64}$'),
 result text not null check(result in ('win','loss','push','pending','void','dnp')),
 value integer, reason text not null,
 check((result in ('win','loss','push') and value is not null and value>=0 and reason='')
    or (result in ('pending','void','dnp') and value is null and reason<>'')),
 foreign key(snapshot_id,quote_id) references public.nba_sheet_entries_v1(snapshot_id,quote_id),
 primary key(snapshot_id,quote_id,policy,scenario,evidence_at)
);
alter table public.nba_sheet_stat_checks_v1 enable row level security;
alter table public.nba_sheet_stat_history_v1 enable row level security;
create function public.nba_sheet_stat_immutable_v1() returns trigger
language plpgsql set search_path=pg_catalog as $$ begin raise exception 'immutable statistical revision'; end $$;
create trigger immutable before update or delete or truncate on public.nba_sheet_stat_history_v1
for each statement execute function public.nba_sheet_stat_immutable_v1();
create view public.nba_sheet_stat_latest_v1 with (security_invoker=true) as
 select distinct on(snapshot_id,quote_id,policy,scenario) * from public.nba_sheet_stat_history_v1
 order by snapshot_id,quote_id,policy,scenario,evidence_at desc;
create view public.nba_sheet_stat_reporting_v1 with(security_invoker=true) as
 select e.snapshot_id,e.quote_id,e.recorded_at,e.day_local,e.position,e.methodology,e.scope,e.band,e.game_id,e.player_id,e.market,e.period,e.side,e.line,e.book,e.odds,
 sc.scenario,h.result,h.reason,h.value,h.evidence_at
 from public.nba_sheet_entries_v1 e cross join (values ('FINAL_CON_OT'),('SIN_OT')) sc(scenario)
 left join public.nba_sheet_stat_latest_v1 h on e.snapshot_id=h.snapshot_id and e.quote_id=h.quote_id and sc.scenario=h.scenario and h.policy='NBA_STAT_V1';
create view public.nba_sheet_stat_queue_v1 with (security_invoker=true) as
 select e.game_id,e.day_local,c.attempted_at as checked_at from public.nba_sheet_entries_v1 e
 left join public.nba_sheet_stat_checks_v1 c using(game_id)
 where e.starts_at<statement_timestamp() group by e.game_id,e.day_local,c.attempted_at;
create function public.nba_sheet_stat_record_v1(game bigint, as_of timestamptz, digest text, observations jsonb)
returns integer language plpgsql security definer set search_path=pg_catalog as $$
declare added integer; expected integer;
begin
 if as_of is null or as_of>clock_timestamp() or jsonb_typeof(observations) is distinct from 'array'
 then raise exception 'invalid statistical batch'; end if;
 perform pg_advisory_xact_lock(game);
 if exists(select from public.nba_sheet_stat_checks_v1 where game_id=game and checked_at>=as_of) then return 0; end if;
 select count(*)*2 into expected from public.nba_sheet_entries_v1 where game_id=game and starts_at<as_of;
 if expected=0 or expected<>jsonb_array_length(observations) then raise exception 'incomplete statistical batch'; end if;
 if exists(select from jsonb_to_recordset(observations) as r(snapshot_id text,quote_id text,scenario text,result text,value integer,reason text)
 left join public.nba_sheet_stat_inputs_v1 e using(snapshot_id,quote_id)
 where e.game_id is distinct from game or e.starts_at>=as_of or e.verified is not true
 or (r.result in ('win','loss','push') and r.result is distinct from
  case when r.value=e.line then 'push' when (r.value>e.line)=(e.side='over') then 'win' else 'loss' end))
 or expected<>(select count(distinct (v->>'snapshot_id',v->>'quote_id',v->>'scenario')) from jsonb_array_elements(observations) v)
 then raise exception 'identity or outcome mismatch'; end if;
 insert into public.nba_sheet_stat_history_v1(snapshot_id,quote_id,scenario,result,value,reason,policy,evidence_at,evidence_sha)
 select r.snapshot_id,r.quote_id,r.scenario,r.result,r.value,r.reason,'NBA_STAT_V1',as_of,digest
 from jsonb_to_recordset(observations) as r(snapshot_id text,quote_id text,scenario text,result text,value integer,reason text)
 left join lateral (select h.* from public.nba_sheet_stat_history_v1 h
 where h.snapshot_id=r.snapshot_id and h.quote_id=r.quote_id and h.scenario=r.scenario and h.policy='NBA_STAT_V1'
 order by h.evidence_at desc limit 1) old on true
 where (old.result,old.value,old.reason,old.evidence_sha) is distinct from (r.result,r.value,r.reason,digest);
 get diagnostics added=row_count;
 insert into public.nba_sheet_stat_checks_v1(game_id,checked_at) values(game,as_of)
 on conflict(game_id) do update set checked_at=excluded.checked_at,attempted_at=clock_timestamp();
 return added;
end $$;
-- Rotate a failed game behind its peers but retain its last successful evidence cutoff.
create function public.nba_sheet_stat_retry_v1(game bigint) returns void
language sql security definer set search_path=pg_catalog as $$
 insert into public.nba_sheet_stat_checks_v1(game_id)
 select game where exists(select from public.nba_sheet_entries_v1 where game_id=game and starts_at<statement_timestamp())
 on conflict(game_id) do update set attempted_at=clock_timestamp();
$$;
revoke all on function public.nba_sheet_stat_retry_v1(bigint) from public,anon,authenticated,service_role;
grant execute on function public.nba_sheet_stat_retry_v1(bigint) to service_role;
revoke all on public.nba_sheet_stat_checks_v1,public.nba_sheet_stat_history_v1,public.nba_sheet_stat_latest_v1,public.nba_sheet_stat_inputs_v1,public.nba_sheet_stat_queue_v1,public.nba_sheet_stat_reporting_v1 from public,anon,authenticated,service_role;
grant select on public.nba_sheet_stat_checks_v1,public.nba_sheet_stat_history_v1,public.nba_sheet_stat_latest_v1,public.nba_sheet_stat_inputs_v1,public.nba_sheet_stat_queue_v1,public.nba_sheet_stat_reporting_v1 to service_role;
revoke all on function public.nba_sheet_stat_record_v1(bigint,timestamptz,text,jsonb),public.nba_sheet_stat_immutable_v1() from public,anon,authenticated,service_role;
grant execute on function public.nba_sheet_stat_record_v1(bigint,timestamptz,text,jsonb) to service_role;
commit;
