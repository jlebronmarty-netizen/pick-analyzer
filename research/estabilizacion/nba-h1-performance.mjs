import fs from 'node:fs';
// A single SQL statement keeps the detail and summaries on one database snapshot.
const detail=fs.readFileSync(new URL('./nba-h1-detail.sql',import.meta.url),'utf8').trim().replace(/;$/,'');
export const performanceQuery=`with detail as (${detail})
select side, cohort, price_band, count(*) originals, count(distinct game_id) games,
 count(*) filter(where conflicting) conflicts,
 count(*) filter(where result is null and not conflicting) pending,
 count(*) filter(where result='win') wins, count(*) filter(where result='loss') losses,
 count(*) filter(where result='push') pushes, count(staked_units) priced_settled,
 sum(net_units) units, 100*sum(net_units)/nullif(sum(staked_units),0) roi_pct
from detail cross join lateral (select 'Todas' as cohort union all select 'EV positivo' where selected) groups
group by side, cohort, price_band order by 1,2,3`;
