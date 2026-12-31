select market,count(*) n, count(*) filter(where card->>'projection' is not null) con_proyeccion from nba_sheet_entries_v1 where period='FT' and recorded_at<starts_at group by market order by n desc
