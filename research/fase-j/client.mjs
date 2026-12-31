// Isolated research client. The caller owns the store and the synthetic transport.
const codes = {400:'bad_request',401:'credentials',402:'payment',403:'permission',404:'missing',408:'timeout',422:'parameters',429:'rate',500:'server',502:'gateway',503:'unavailable',504:'gateway_timeout'};
export const sports = {NBA:'basketball',NHL:'ice-hockey',NCAAB:'basketball',NCAAF:'american-football',NFL:'american-football',BSN:'basketball',MLB:'baseball',UFC:'mma',Tenis:'tennis','Tenis de mesa':'table-tennis','Fútbol':'football'};
export function createResearchClient({transport,clock=Date.now,state,limit=80000,perMinute=16,enabled=false,billingPeriod=()=>null}){
  if(!state || typeof transport!=='function' || !Number.isSafeInteger(limit) || limit<1 || limit>100000 || !Number.isSafeInteger(perMinute) || perMinute<1 || perMinute>20) throw Error('configuration');
  return async function page({sport,route,params={},retry=0,validate=row=>Number.isSafeInteger(row?.id)&&row.id>0}){
    if(!Object.hasOwn(sports,sport)||!['/v2/search','/v2/fixtures'].includes(route)) throw Error('route');
    const now=clock(),month=billingPeriod(now);
    const receipt={utc:new Date(now).toISOString(),provider:'SportsAPI',sport,route,http:null,type:'disabled',ms:0,received:0,usable:0,retry,remaining:null};
    if(!enabled)return {receipt};
    if(state.blocked){receipt.type='blocked';return {receipt}}
    if(typeof month!=='string'||!month){receipt.type='billing_period_unknown';return {receipt}}
    if(state.month!==month){state.month=month;state.used=0}
    state.times=(state.times||[]).filter(t=>t>now-60000);
    if(state.used>=limit || state.times.length>=perMinute || now<(state.resume||0)){receipt.type='budget_or_wait';return {receipt}}
    state.used++;state.times.push(now);
    try {
      const response=await transport(route,params);
      receipt.http=response.status;
      const quota=response.headers?.get('x-ratelimit-remaining');
      if(quota!=null && /^\d+$/.test(quota))receipt.remaining=Number(quota);
      if(!response.ok){
        receipt.type=codes[response.status]||'unknown_http';
        if([401,402,403].includes(response.status))state.blocked=receipt.type;
        if([408,429,500,502,503,504].includes(response.status)){
          const header=response.headers?.get('retry-after');
          const until=header && /^\d+$/.test(header)?now+1000*Number(header):Date.parse(header);
          state.resume=Math.max(now+1000,Number.isFinite(until)?until:now+60000);
        }
        return {receipt};
      }
      const body=await response.text();
      if(!body.trim()){receipt.type='empty';return {receipt}}
      if(body.trimStart().startsWith('<')){receipt.type='html';return {receipt}}
      let data;try{data=JSON.parse(body)}catch{receipt.type='invalid_json';return {receipt}}
      if(!Array.isArray(data?.data)||data.error){receipt.type='schema';return {receipt}}
      receipt.received=data.data.length;
      const ids=new Set(), rows=data.data.filter(row=>{
        if(!validate(row)||ids.has(row.id))return false;
        ids.add(row.id);return true;
      });
      receipt.usable=rows.length;
      receipt.type=rows.length===receipt.received?'ok':'partial';
      return {receipt,rows,next:route==='/v2/search' && data.meta?.hasNextPage===true ? (params.page??0)+1 : data.meta?.nextCursor??null};
    }catch(e){receipt.type=['TimeoutError','AbortError'].includes(e.name)?'timeout':'network';return {receipt}}
    finally{receipt.ms=Math.max(0,clock()-now)}
  }
}
export async function* pages(read,request,maxPages){
  if(!Number.isSafeInteger(maxPages)||maxPages<1)throw Error('page_limit');
  const seen=new Set();let cursor;
  for(let page=0;page<maxPages;page++){
    const result=await read({...request,params:{...request.params,...(cursor!=null?(request.route==='/v2/search'?{page:cursor}:{cursor}):{})}});
    yield result;
    if(!result.next)return;
    if(seen.has(result.next))throw Error('cursor_loop');
    seen.add(result.next);cursor=result.next;
  }
  throw Error('incomplete_pagination');
}
