import {createHash} from 'node:crypto';
import {evaluate} from './statistical-v1.mjs';

export function checked(response){
 if(response.error) throw Error('NBA_STAT_ARCHIVE_UNAVAILABLE');
 return response.data??[];
}
export async function pages(build){
 const rows=[];
 for(let start=0;;start+=500){
  const page=checked(await build().range(start,start+499));
  rows.push(...page);
  if(page.length<500)return rows;
 }
}
export async function runStatisticalGame(db,{game_id:id,day_local:day},until){
 const [entries,schedules,boxes,plays]=await Promise.all([
  pages(()=>db.from('nba_sheet_stat_inputs_v1').select('*').eq('game_id',id).lt('starts_at',until).order('snapshot_id').order('quote_id')),
  db.from('nba_market_schedules_v1').select('snapshot_id,source_received_at,payload').eq('date_local',day)
   .lt('recorded_at',until).lt('source_received_at',until).order('source_received_at',{ascending:false}).order('snapshot_id').limit(2),
  db.from('nba_game_context_v2').select('provider_game_id,player_stats,player_stats_captured_at').eq('provider_game_id',id).lt('player_stats_captured_at',until).limit(2),
  db.from('nba_pbp_snapshots_v1').select('provider_game_id,captured_at,play_count,payload').eq('provider_game_id',id).lt('captured_at',until).limit(2)
 ]);
 const schedule=checked(schedules),raw=checked(plays),p=raw.length===1?raw[0]:null;
 const pbp=p&&Array.isArray(p.payload?.data)?{provider_game_id:p.provider_game_id,captured_at:p.captured_at,play_count:p.play_count,events:p.payload.data}:null;
 const games={[id]:{boxes:checked(boxes),pbp}};
 const frozen=entries.map(e=>({...e,official:Date.parse(e.official_at)<Date.parse(until)?e.official:null}));
 const rows=evaluate({entries:frozen,expectedEntries:frozen.length,day,until,games,schedule});
 const observations=rows.map(({snapshot_id,quote_id,scenario,result,value,reason})=>({snapshot_id,quote_id,scenario,result,value,reason}));
 const digest=createHash('sha256').update(JSON.stringify([schedule[0]?.payload?.data?.games?.filter(g=>g.id===id),games])).digest('hex');
 return checked(await db.rpc('nba_sheet_stat_record_v1',{game:id,as_of:until,digest,observations}));
}
export async function runStatisticalTick(db,env=process.env,now=new Date()){
 if(env.VERCEL_ENV!=='production'||env.NBA_SHEET_STATISTICAL_WRITER_ENABLED!=='true')return {enabled:false};
 const games=checked(await db.from('nba_sheet_stat_queue_v1').select('game_id,day_local,checked_at').order('checked_at',{nullsFirst:true}).order('game_id').limit(4));
 const completed=await Promise.allSettled(games.map(async game=>{
  try{return await runStatisticalGame(db,game,now.toISOString());}
  catch(error){checked(await db.rpc('nba_sheet_stat_retry_v1',{game:game.game_id}));throw error;}
 }));
 return {enabled:true,games:games.length,failed:completed.filter(x=>x.status==='rejected').length,revisions:completed.reduce((n,x)=>n+(x.status==='fulfilled'?x.value:0),0)};
}
