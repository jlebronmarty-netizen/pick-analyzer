-- Review laboratory only. Load in a disposable database after the NBA ledger.
create schema nba_sheet_review;
revoke all on schema nba_sheet_review from public, anon, authenticated, service_role;

-- Choose a capture interval before opening any outcomes. The database enumerates
-- all FanDuel provider quotes recorded in that window, including unranked offers.
create table nba_sheet_review.batches (
  batch_id text primary key,
  window_start timestamptz not null,
  cutoff timestamptz not null check(cutoff>window_start),
  quote_ids text[] not null,
  frozen_at timestamptz not null
);
create function nba_sheet_review.freeze_batch() returns trigger language plpgsql set search_path=pg_catalog as $$
begin
  new.frozen_at := clock_timestamp();
  if new.cutoff>new.frozen_at then raise exception 'future review cutoff'; end if;
  select coalesce(array_agg(q.quote_id order by q.quote_id),array[]::text[]) into new.quote_ids
    from public.nba_market_quotes_v1 q where q.recorded_at>=new.window_start and q.recorded_at<=new.cutoff
    and q.phase='PREGAME' and q.market='props' and q.payload->>'sportsbook'='FanDuel';
  return new;
end $$;
create trigger freeze_batch before insert on nba_sheet_review.batches
for each row execute function nba_sheet_review.freeze_batch();
alter table nba_sheet_review.batches enable row level security;

-- A reviewer establishes the correspondence between an archived regional offer
-- and the provider receipt. No game result or ranking is an input to this table.
create table nba_sheet_review.bindings (
  quote_id text primary key check (length(trim(quote_id)) > 0),
  book text not null check (book='FanDuel'),
  jurisdiction text not null check (jurisdiction='PR'),
  game_id bigint not null check (game_id>0),
  player_id bigint not null check (player_id>0),
  market text not null check (market in ('points','rebounds','assists','threes',
    'points_rebounds_assists','points_rebounds','points_assists','rebounds_assists')),
  period text not null check (period in ('FT','Q1')),
  side text not null check (side in ('over','under')),
  line numeric not null check (line>=0 and line<'Infinity'::numeric),
  odds integer not null check (abs(odds)>=100),
  starts_at timestamptz not null,
  quote_at timestamptz not null check (quote_at<starts_at),
  offer_archived_at timestamptz not null check (offer_archived_at<=quote_at),
  offer_valid_until timestamptz not null check (quote_at<offer_valid_until),
  provider_receipt_sha256 text not null check (provider_receipt_sha256 ~ '^[0-9a-f]{64}$'),
  pr_offer_sha256 text not null check (pr_offer_sha256 ~ '^[0-9a-f]{64}$'),
  terms_sha256 text not null check (terms_sha256 ~ '^[0-9a-f]{64}$'),
  -- References resolve to preserved bytes checked against the digests by the reviewer.
  offer_ref text not null check (length(trim(offer_ref))>0),
  terms_ref text not null check (length(trim(terms_ref))>0),
  terms_clause text not null check (length(trim(terms_clause))>0),
  effective_from timestamptz not null,
  effective_until timestamptz not null,
  rule_ot text not null,
  participation text not null,
  comparator text not null check(comparator in ('STRICT_OVER_UNDER','AT_LEAST')),
  push_rule text not null check(push_rule in ('RETURN_STAKE_ON_TIE','INCLUSIVE_THRESHOLD')),
  void_rule text not null check(void_rule='VERIFIED_VOID_RECEIPT'),
  review_batch text not null references nba_sheet_review.batches(batch_id),
  signer text not null check(length(trim(signer))>0),
  certified_at timestamptz not null,
  recorded_by text not null,
  check((comparator='STRICT_OVER_UNDER' and push_rule='RETURN_STAKE_ON_TIE')
    or (comparator='AT_LEAST' and side='over' and line=trunc(line) and push_rule='INCLUSIVE_THRESHOLD')),
  check(effective_from<=quote_at and quote_at<effective_until),
  check((period='FT' and rule_ot='INCLUDES_OT' and participation='COURT_TIME')
    or (period='Q1' and market='points' and rule_ot='EXCLUDES_OT' and participation='Q1_COURT_TIME'))
);
create function nba_sheet_review.stamp() returns trigger language plpgsql set search_path=pg_catalog as $$
begin
  if not exists (select 1 from nba_sheet_review.batches b where b.batch_id=new.review_batch
    and new.quote_id=any(b.quote_ids)) then raise exception 'outside frozen review batch'; end if;
  if not exists (select 1 from public.nba_market_quotes_v1 q
    join public.nba_market_snapshots_v1 s on s.snapshot_id=q.snapshot_id
    where q.quote_id=new.quote_id and q.source_received_at=new.quote_at
      and s.payload#>>'{meta,response_sha256}'=new.provider_receipt_sha256)
    then raise exception 'source envelope mismatch'; end if;
  new.certified_at := clock_timestamp();
  new.recorded_by := session_user;
  return new;
end $$;
create trigger stamp before insert on nba_sheet_review.bindings
for each row execute function nba_sheet_review.stamp();
create function nba_sheet_review.immutable() returns trigger language plpgsql set search_path=pg_catalog as $$
begin raise exception 'append-only review evidence'; end $$;
create trigger immutable_batch before update or delete or truncate on nba_sheet_review.batches
for each statement execute function nba_sheet_review.immutable();
create trigger immutable before update or delete or truncate on nba_sheet_review.bindings
for each statement execute function nba_sheet_review.immutable();
alter table nba_sheet_review.bindings enable row level security;
revoke all on all tables in schema nba_sheet_review from public,anon,authenticated,service_role;
revoke all on all functions in schema nba_sheet_review from public,anon,authenticated,service_role;

create view nba_sheet_review.entry_coverage with(security_invoker=true) as
select e.snapshot_id,e.quote_id,e.recorded_at,e.methodology,e.scope,e.band,e.position,
  b.rule_ot,b.comparator,b.certified_at,b.review_batch,
  case when b.quote_id is null then 'EXPERIMENTAL_PENDING'
       when b.certified_at<=e.recorded_at then 'CERTIFIED_AT_ENTRY'
       else 'EXPERIMENTAL_LATER_DOCUMENTED' end as cohort
from public.nba_sheet_entries_v1 e left join nba_sheet_review.bindings b
  on b.quote_id=e.quote_id and b.book=e.book and b.game_id=e.game_id and b.player_id=e.player_id
 and b.market=e.market and b.period=e.period and b.side=e.side and b.line=e.line and b.odds=e.odds
 and b.starts_at=e.starts_at and b.quote_at=(e.card->>'captured')::timestamptz
 and ((b.comparator='AT_LEAST' and e.card->>'comparator'='AT_LEAST')
   or (b.comparator='STRICT_OVER_UNDER' and coalesce(e.card->>'comparator','STRICT_OVER_UNDER')='STRICT_OVER_UNDER'))
 and (e.ot='NOT_VERIFIED' or e.ot=b.rule_ot) and e.recorded_at<b.effective_until;
revoke all on nba_sheet_review.entry_coverage from public,anon,authenticated,service_role;
