-- Read the requested cohort before expanding ranks. Preserve the existing ledger and metrics.
CREATE OR REPLACE FUNCTION public.read_nba_sheet_performance_filtered_v1(
 p_method text,p_scope text,p_band integer,p_grain text,p_bucket date,p_market text,p_period text,p_side text
) RETURNS SETOF public.nba_sheet_performance_v1
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog, public
AS $query$
WITH filtered AS (
  SELECT e.position, e.odds, g.result, g.pick_result,
         (e.card->'original'->>'odds')::numeric AS pick_odds
  FROM public.nba_sheet_entries_v1 e
  LEFT JOIN public.nba_sheet_grades_v1 g USING (snapshot_id,quote_id)
  WHERE e.methodology = p_method AND e.scope = p_scope AND e.band = p_band
    AND (p_market IS NULL OR e.market = p_market)
    AND (p_period IS NULL OR e.period = p_period)
    AND (p_side IS NULL OR e.side = p_side)
    AND (p_grain = 'all' OR (e.day_local >= p_bucket AND e.day_local <
        CASE p_grain WHEN 'day' THEN p_bucket + 1 WHEN 'week' THEN p_bucket + 7
                     WHEN 'month' THEN (p_bucket + interval '1 month')::date END))
), returns AS (
  SELECT *, CASE WHEN result='win' THEN CASE WHEN odds>0 THEN odds::numeric/100 ELSE 100.0/abs(odds) END
                 WHEN result='loss' THEN -1 WHEN result='push' THEN 0 END AS profit,
            result IN ('win','loss') AND pick_result IN ('win','loss') AS paired,
            CASE WHEN pick_result='win' AND abs(pick_odds)>=100 THEN CASE WHEN pick_odds>0 THEN pick_odds/100 ELSE 100.0/abs(pick_odds) END
                 WHEN pick_result='loss' AND abs(pick_odds)>=100 THEN -1 END AS pick_profit
  FROM filtered
), ranked AS (
  SELECT u.*, r.* FROM returns u CROSS JOIN LATERAL (
    SELECT 'position'::text AS rank_type, u.position AS rank_n
    UNION ALL SELECT 'top', n FROM unnest(ARRAY[1,3,5,7,10]) n WHERE u.position<=n
  ) r
)
SELECT p_method AS methodology,p_scope AS scope,p_band AS band,rank_type,rank_n,p_grain AS grain,p_bucket AS bucket,p_market AS market,p_period AS period,p_side AS side,
count(*) AS contracts,
    count(*) FILTER (WHERE result IS NULL) AS pending,
    count(*) FILTER (WHERE result = 'win'::text) AS wins,
    count(*) FILTER (WHERE result = 'loss'::text) AS losses,
    count(*) FILTER (WHERE result = 'push'::text) AS pushes,
    count(*) FILTER (WHERE result = 'dnp'::text) AS dnp,
    count(*) FILTER (WHERE result = 'void'::text) AS voids,
    count(*) FILTER (WHERE result = ANY (ARRAY['win'::text, 'loss'::text])) AS decided,
    avg((result = 'win'::text)::integer) FILTER (WHERE result = ANY (ARRAY['win'::text, 'loss'::text])) AS accuracy,
    count(profit) AS stake_units,
    sum(GREATEST(profit, 0::numeric)) FILTER (WHERE profit IS NOT NULL) AS won_units,
    sum(GREATEST(- profit, 0::numeric)) FILTER (WHERE profit IS NOT NULL) AS lost_units,
    sum(profit) AS net_units,
    avg(profit) AS roi,
    count(*) FILTER (WHERE paired) AS pairs,
    avg((result = 'win'::text)::integer) FILTER (WHERE paired) AS paired_sheet_accuracy,
    avg((pick_result = 'win'::text)::integer) FILTER (WHERE paired) AS paired_pick_accuracy,
    count(pick_profit) FILTER (WHERE paired) AS priced_pairs,
    avg(profit) FILTER (WHERE paired AND pick_profit IS NOT NULL) AS paired_sheet_roi,
    avg(pick_profit) FILTER (WHERE paired) AS paired_pick_roi
FROM ranked GROUP BY rank_type,rank_n ORDER BY rank_type,rank_n
$query$;
REVOKE ALL ON FUNCTION public.read_nba_sheet_performance_filtered_v1(text,text,integer,text,date,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.read_nba_sheet_performance_filtered_v1(text,text,integer,text,date,text,text,text) TO service_role;
