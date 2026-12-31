import fs from 'node:fs';
const detail=fs.readFileSync(new URL('../estabilizacion/nba-h1-detail.sql',import.meta.url),'utf8').trim().replace(/;$/,'');
export const segments=`with detail as (${detail}) select d.side,
 case when ev>0 then 'EV positivo' when ev<0 then 'EV negativo' when ev=0 then 'EV cero' else 'Sin EV' end ev_group,
 d.price_band,d.id,d.game_id,d.p,d.projection_minus_line,d.line,d.price,d.price_valid,d.result,d.net_units,d.staked_units,d.conflicting,
 f.record->'displayContext' as frozen_display_context
 from detail d join nba_v2_shadow.forecasts f on f.id=d.id order by d.frozen,d.id`;
// Team favorite, home/away and rest require team identities and paired pregame
// prices/schedules with their original capture timestamps. A total has no team side.
