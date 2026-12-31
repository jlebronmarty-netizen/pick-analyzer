-- Development only. Default future public table grants must be explicitly removed.
create table if not exists public.nba_private_stats_batches_d1 (
 hash text primary key check(length(hash)=64), bytes integer not null check(bytes between 1 and 524288),
 received_at timestamptz not null,compressed text not null check(length(compressed)<=710000),next_page boolean not null
);
alter table public.nba_private_stats_batches_d1 enable row level security;
revoke all on public.nba_private_stats_batches_d1 from public,anon,authenticated;
grant select,insert on public.nba_private_stats_batches_d1 to service_role;

-- Read only games still needing a natural context capture. Completed early games
-- cannot consume the page. Do not re-fetch a complete game for a missing raw receipt.
create or replace function public.nba_private_context_targets_d1(policy text, take_n integer)
returns table(game_id text) language sql stable security invoker set search_path='' as $$
 select p.game_id::text from public.prediction_history p
 left join public.nba_game_context_v2 c on c.game_id=p.game_id
 where p.sport_key='basketball_nba' and p.prediction_origin='CURRENT_ERA_SHADOW'
 and p.feature_snapshot->>'goatProviderPolicy'=policy and p.settled_at is not null
 and p.game_id::text ~ '^bdl_nba_[0-9]+$'
 and (c.projected_lineups is null or c.actual_lineups is null or c.player_stats is null)
 group by p.game_id order by min(p.settled_at),p.game_id limit greatest(0,least(take_n,3))
$$;
revoke all on function public.nba_private_context_targets_d1(text,integer) from public,anon,authenticated;
grant execute on function public.nba_private_context_targets_d1(text,integer) to service_role;
