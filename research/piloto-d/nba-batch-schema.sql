-- Development only. Default future public table grants must be explicitly removed.
create table if not exists public.nba_private_stats_batches_d1 (
 hash text primary key check(length(hash)=64), bytes integer not null check(bytes between 1 and 524288),
 received_at timestamptz not null,compressed text not null check(length(compressed)<=710000),next_page boolean not null
);
alter table public.nba_private_stats_batches_d1 enable row level security;
revoke all on public.nba_private_stats_batches_d1 from public,anon,authenticated;
grant select,insert on public.nba_private_stats_batches_d1 to service_role;
