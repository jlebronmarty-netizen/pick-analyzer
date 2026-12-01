-- Candidate for isolated review only. Does not enroll any historical games.
begin;
create table public.nba_team_sheet_entry_v1(
 entry_id bigint generated always as identity primary key,
 policy text not null default 'NBA_TEAM_STAT_V1' check(policy='NBA_TEAM_STAT_V1'),
 methodology text not null check(methodology in ('rate','gap','pct','conditions','projection_five','projection_ten')),
 market text not null check(market in ('moneyline','spread','total','team_total_home','team_total_away')),
 period text not null check(period in ('ft','h1','h2','q1','q2','q3','q4')),
 band integer not null check(band in (-250,-650)),position integer not null check(position between 1 and 10),
 game_id bigint not null,day_local date not null,side text not null,line numeric,book text not null,source text not null,
 odds integer not null check(abs(odds)>=100),starts_at timestamptz not null,recorded_at timestamptz not null,
 card jsonb not null,check(recorded_at<starts_at),
 unique nulls not distinct(policy,methodology,market,period,band,game_id,side,line,book)
);
create table public.nba_team_sheet_observation_v1(
 entry_id bigint not null references public.nba_team_sheet_entry_v1,
 scenario text not null check(scenario in ('FINAL_CON_OT','SIN_OT')),
 schedule_id text not null references public.nba_market_schedules_v1(snapshot_id),
 result text not null check(result in ('win','loss','push')),value integer not null,net numeric not null,
 evaluated_at timestamptz not null default clock_timestamp(),primary key(entry_id,scenario)
);
alter table public.nba_team_sheet_entry_v1 enable row level security;
alter table public.nba_team_sheet_observation_v1 enable row level security;
create function public.nba_team_sheet_immutable_v1() returns trigger language plpgsql set search_path=pg_catalog as $$
begin raise exception 'frozen team sheet record'; end $$;
create trigger frozen before update or delete or truncate on public.nba_team_sheet_entry_v1 for each statement execute function public.nba_team_sheet_immutable_v1();
create trigger frozen before update or delete or truncate on public.nba_team_sheet_observation_v1 for each statement execute function public.nba_team_sheet_immutable_v1();

create function public.nba_team_sheet_freeze_v1(batch jsonb) returns int language plpgsql security definer set search_path=pg_catalog as $$
declare c jsonb; t timestamptz=clock_timestamp(); n int=0; i int=0; delta int; tip timestamptz; matched boolean;
begin
 if jsonb_typeof(batch->'cards') is distinct from 'array' or jsonb_array_length(batch->'cards') not between 1 and 10 then raise exception 'invalid top';end if;
 for c in select value from jsonb_array_elements(batch->'cards') loop
  i=i+1;tip=(c->>'start')::timestamptz;
  if tip is null or c->>'updated' is null or (c->>'expires')::timestamptz is distinct from
     least(tip - interval '10 minutes', (c->>'updated')::timestamptz + case c->>'source' when 'HoopsAPI' then interval '6 hours' when 'GOAT' then interval '3 hours' end)
     or t >= (c->>'expires')::timestamptz then raise exception 'ranking expiry inconsistent with receipt'; end if;
  if not (c ?& array['id','captured','updated','expires','book','start','side','market','period','position','odds','home','away','game_id']) or c->>'captured' is null or c->>'expires' is null or c->>'updated' is null or c->>'id' is null or c->>'book'<>'FanDuel' or (c->>'captured')::timestamptz>t or (c->>'updated')::timestamptz>(c->>'captured')::timestamptz
    or (c->>'position')::int<>i or c->>'market'<>batch->>'market' or c->>'period'<>batch->>'period'
    or ((batch->>'band')::int=-250 and (c->>'odds')::int< -250) or ((batch->>'band')::int=-650 and (c->>'odds')::int not between -650 and -251)
    then raise exception 'invalid original'; end if;
  select exists(select from public.nba_market_schedules_v1 s cross join lateral jsonb_array_elements(s.payload#>'{data,games}') g
   where s.date_local=(tip at time zone 'America/Puerto_Rico')::date and s.recorded_at<=t and s.source_received_at<=t and g->>'id'=c->>'game_id' and (g->>'datetime')::timestamptz=tip
   and g#>>'{home_team,id}'=c->>'home' and g#>>'{visitor_team,id}'=c->>'away' and g->>'status_state'='scheduled' and g->>'postponed'='false'
   and s.snapshot_id=(select s2.snapshot_id from public.nba_market_schedules_v1 s2 where s2.date_local=s.date_local and s2.recorded_at<=t and s2.source_received_at<=t order by s2.source_received_at desc,s2.snapshot_id limit 1)) into matched;
  if not matched then raise exception 'scheduled identity unverified';end if;
  if c->>'source'='GOAT' then
   select exists(select from public.nba_market_snapshots_v1 s cross join lateral jsonb_array_elements(s.payload#>'{data,quotes}') q where s.provider_game_id=(c->>'game_id')::bigint and s.phase='PREGAME' and s.recorded_at<=t
    and s.source_received_at=(c->>'captured')::timestamptz and q->>'quote_id'=c->>'id' and q->>'sportsbook'=c->>'book' and q->>'game_id'=c->>'game_id'
    and q->>'side'=c->>'side' and q->>'market'=c->>'market' and c->>'period'='ft' and q->>'period' in ('FULL_GAME_LABEL_OT_UNVERIFIED','FULL_GAME_INCLUDING_OT')
    and (q->>'provider_updated_at')::timestamptz=(c->>'updated')::timestamptz
    and q->>'contract'=case c->>'market' when 'moneyline' then 'WINNER' when 'spread' then 'SIGNED_HANDICAP' when 'total' then case c->>'side' when 'over' then 'STRICT_GREATER_THAN' when 'under' then 'STRICT_LESS_THAN' end end
    and q->'line' is not distinct from c->'line' and q->>'american_odds'=c->>'odds' and c->>'decimal' is null) into matched;
  elsif c->>'source'='HoopsAPI' then
   select exists(select from public.nba_hoopsapi_captures_v1 h cross join lateral jsonb_array_elements(h.normalized->'quotes') q cross join lateral jsonb_array_elements(h.normalized->'games') g where h.source_received_at=(c->>'captured')::timestamptz and h.archived_at<=t
    and q->>'quote_id'=c->>'id' and q->>'provider_game_id'=g->>'provider_game_id' and lower(replace(g->>'home_team','LA Clippers','Los Angeles Clippers'))=lower(replace(c->>'homeName','LA Clippers','Los Angeles Clippers')) and lower(replace(g->>'away_team','LA Clippers','Los Angeles Clippers'))=lower(replace(c->>'awayName','LA Clippers','Los Angeles Clippers'))
    and g->>'start_timezone_verified'='true' and abs(extract(epoch from (g->>'start_time')::timestamptz-tip))<=1800
    and (q->>'provider_updated_at')::timestamptz=(c->>'updated')::timestamptz and q->>'market'=c->>'market' and q->>'side'=c->>'side' and q->>'period'=c->>'period' and q->>'sportsbook'=c->>'book'
    and q->'line' is not distinct from c->'line' and q->>'american_odds_approx'=c->>'odds' and (q->>'decimal_odds')::numeric=(c->>'decimal')::numeric) into matched;
  else matched=false;end if;
  if not matched then raise exception 'missing matching regional-unverified offer';end if;
  insert into public.nba_team_sheet_entry_v1(methodology,market,period,band,position,game_id,day_local,side,line,book,source,odds,starts_at,recorded_at,card)
  values(batch->>'method',c->>'market',c->>'period',(batch->>'band')::int,i,(c->>'game_id')::bigint,(tip at time zone 'America/Puerto_Rico')::date,c->>'side',(c->>'line')::numeric,c->>'book',c->>'source',(c->>'odds')::int,tip,t,c) on conflict do nothing;
  get diagnostics delta=row_count;n=n+delta;
 end loop;return n;
end $$;
-- Independently reconstruct the final sample and grade, including regulation ties.
create function public.nba_team_sheet_value_v1(g jsonb,c jsonb,scenario text) returns integer
language plpgsql immutable set search_path=pg_catalog as $$
declare h integer=0;a integer=0;x integer;y integer;v integer=0;w integer=0;i integer;periods integer;part text;take boolean;
begin
 if g->>'status_state' is distinct from 'final' or g->>'postponed' is distinct from 'false' or coalesce(g->>'period','') !~ '^[4-7]$' then return null;end if;
 periods=(g->>'period')::int;
 for i in 1..periods loop
  part=case when i<5 then 'q'||i else 'ot'||(i-4) end;
  if coalesce(g->>('home_'||part),'') !~ '^[0-9]{1,3}$' or coalesce(g->>('visitor_'||part),'') !~ '^[0-9]{1,3}$' then return null;end if;
  if i>4 and h<>a then return null;end if;
  x=(g->>('home_'||part))::int;y=(g->>('visitor_'||part))::int;h=h+x;a=a+y;
  take=case c->>'period' when 'ft' then i<5 or scenario='FINAL_CON_OT' when 'h1' then i<=2 when 'h2' then i between 3 and 4 else c->>'period'='q'||i end;
  if take then v=v+x;w=w+y;end if;
 end loop;
 if h=a or g->>'home_team_score' is distinct from h::text or g->>'visitor_team_score' is distinct from a::text then return null;end if;
 for i in periods-3..3 loop
  if coalesce(g->>('home_ot'||i),'0')<>'0' or coalesce(g->>('visitor_ot'||i),'0')<>'0' then return null;end if;
 end loop;
 if c->>'market'='moneyline' and v=w then return null;end if;
 return case c->>'market' when 'total' then v+w when 'team_total_home' then v when 'team_total_away' then w else case c->>'side' when 'home' then v-w else w-v end end;
end $$;
revoke all on function public.nba_team_sheet_value_v1(jsonb,jsonb,text) from public,anon,authenticated,service_role;
create function public.nba_team_sheet_observe_v1(observations jsonb) returns int language plpgsql security definer set search_path=pg_catalog as $$
declare n int;
begin
 insert into public.nba_team_sheet_observation_v1(entry_id,scenario,schedule_id,result,value,net)
 select e.entry_id,r.scenario,r.schedule_id,r.result,r.value,case r.result when 'win' then coalesce((e.card->>'decimal')::numeric-1,case when e.odds>0 then e.odds/100.0 else 100.0/abs(e.odds) end) when 'loss' then -1 else 0 end
 from jsonb_to_recordset(observations) r(entry_id bigint,scenario text,schedule_id text,result text,value integer)
 join public.nba_team_sheet_entry_v1 e using(entry_id) join public.nba_market_schedules_v1 s on s.snapshot_id=r.schedule_id and s.date_local=e.day_local
 where s.source_received_at>e.starts_at and s.source_received_at<=clock_timestamp() and s.recorded_at<=clock_timestamp()
 and exists(select from jsonb_array_elements(s.payload#>'{data,games}') g where g->>'id'=e.game_id::text and g->>'status_state'='final' and (g->>'datetime')::timestamptz=e.starts_at and g#>>'{home_team,id}'=e.card->>'home' and g#>>'{visitor_team,id}'=e.card->>'away' and public.nba_team_sheet_value_v1(g,e.card,r.scenario)=r.value)
 and r.result=case sign(case when e.market='moneyline' then r.value when e.market='spread' then r.value+e.line when e.side='under' then e.line-r.value else r.value-e.line end)
 when 1 then 'win' when -1 then 'loss' else 'push' end
 on conflict do nothing;
 get diagnostics n=row_count;return n;
end $$;
create view public.nba_team_sheet_report_v1 with(security_invoker=true) as
 select e.*,sc.scenario,o.result,o.value,o.net from public.nba_team_sheet_entry_v1 e cross join(values('FINAL_CON_OT'),('SIN_OT')) sc(scenario)
 left join public.nba_team_sheet_observation_v1 o on o.entry_id=e.entry_id and o.scenario=sc.scenario;
create view public.nba_team_sheet_pending_games_v1 with(security_invoker=true) as
 select distinct game_id,day_local from public.nba_team_sheet_report_v1 where result is null and starts_at<statement_timestamp();
revoke all on public.nba_team_sheet_entry_v1,public.nba_team_sheet_observation_v1,public.nba_team_sheet_report_v1,public.nba_team_sheet_pending_games_v1 from public,anon,authenticated,service_role;
grant select on public.nba_team_sheet_entry_v1,public.nba_team_sheet_observation_v1,public.nba_team_sheet_report_v1,public.nba_team_sheet_pending_games_v1 to service_role;
revoke all on function public.nba_team_sheet_freeze_v1(jsonb),public.nba_team_sheet_observe_v1(jsonb),public.nba_team_sheet_immutable_v1() from public,anon,authenticated,service_role;
grant execute on function public.nba_team_sheet_freeze_v1(jsonb),public.nba_team_sheet_observe_v1(jsonb) to service_role;
commit;
