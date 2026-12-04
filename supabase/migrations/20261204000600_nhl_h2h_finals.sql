create table public.nhl_h2h_finals_v1 (
 game_id bigint primary key, season int not null, played date not null,
 home_id int not null, away_id int not null, home_score int not null check(home_score>=0), away_score int not null check(away_score>=0),
 ending text not null check(ending in ('REG','OT','SO')), imported_at timestamptz not null default now(),
 check(home_id<>away_id and home_score<>away_score)
);
alter table public.nhl_h2h_finals_v1 enable row level security;
revoke all on public.nhl_h2h_finals_v1 from public,anon,authenticated,service_role;
grant select on public.nhl_h2h_finals_v1 to service_role;
comment on table public.nhl_h2h_finals_v1 is 'NHL club-schedule-season regular season final scoreboard including shootout decision. Retrospective display only.';