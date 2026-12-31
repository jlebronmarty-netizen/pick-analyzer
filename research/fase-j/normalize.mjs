// Input fixtures are synthetic in development. Store raw material separately while licensed.
const idOf=x=>Number.isSafeInteger(x?.id)&&x.id>0?String(x.id):null;
export function normalize(row,sport,observedAt){
  const id=idOf(row),league=idOf(row?.league),home=idOf(row?.home),away=idOf(row?.away);
  const zoned=x=>typeof x==='string' && /(?:Z|[+-]\d\d:\d\d)$/.test(x) && Number.isFinite(Date.parse(x));
  if(!id||!league||!home||!away||home===away||row.sport!==sport||!zoned(row.startTime)||!zoned(observedAt))return null;
  return {provider:'SportsAPI',sport,id,league,home,away,season:idOf(row.season),
    scheduled:new Date(row.startTime).toISOString(),captured:new Date(observedAt).toISOString(),
    status:row.status?.type??null,players:(row.players||[]).map(idOf).filter(Boolean)};
}
export function licensedCache(clock){
  const entries=new Map();
  return {set(key,record,ttl,licensedUntil){const expiry=Math.min(clock()+ttl,licensedUntil);
    if(Number.isFinite(expiry)&&expiry>clock())entries.set(key,{record,expiry})},
    get(key){const entry=entries.get(key);if(entry && entry.expiry>clock())return entry.record;
      entries.delete(key);return null},clear(){entries.clear()}};
}
