import {markets,methods,periods,ranking,reference,valueOf,historicalRow} from './analysis.mjs';
import {latestArchivedFinal} from '../decision-learning-core.mjs';
import {checked,pages} from '../sheet-lab/statistical-runner.mjs';
export const teamVersion='NBA_TEAM_STAT_V1';
export function snapshots(fixtures,at){
 const output=[];
 for(const market of Object.keys(markets))for(const period of Object.keys(periods))for(const band of [-250,-650])for(const method of Object.keys(methods)){
  const top=ranking(fixtures,market,period,method,band,at);
  if(!top.length)continue;
  output.push({method,market,period,band,cards:top.map(({f,q},i)=>({...q,position:i+1,game_id:f.id,home:f.home,away:f.away,start:f.start,homeName:f.homeName,awayName:f.awayName}))});
 }
 return output;
}
export function evaluateTeam(e,final,scenario){
 if(!['FINAL_CON_OT','SIN_OT'].includes(scenario)||!Object.hasOwn(periods,e.period)||!['moneyline','spread','total','team_total_home','team_total_away'].includes(e.market))return null;
 if(!final||final.id!==e.game_id||final.home_team?.id!==e.home||final.visitor_team?.id!==e.away||Date.parse(final.datetime)!==Date.parse(e.start))return null;
 const game=historicalRow(final,null,null);
 if(!game)return null;
 if(scenario==='SIN_OT'){game.h=game.h.slice(0,4);game.a=game.a.slice(0,4);}
 const id=e.side==='away'||e.market==='team_total_away'?e.away:e.home;
 const value=valueOf(game,id,e);
 // A tied two-way ML segment has no V1 decision without a documented draw convention.
 if(e.market==='moneyline'&&value===0)return null;
 const result=reference(value,e);
 const profit=e.decimal!=null?e.decimal-1:e.odds>0?e.odds/100:100/-e.odds;
 if(!(profit>0&&Number.isFinite(profit)))return null;
 return {result,value,net:result==='win'?profit:result==='loss'?-1:0};
}
export async function runTeamTracker(db,fixtures,now=new Date()){
 const at=now.toISOString();
 const groups=snapshots(fixtures,now.getTime());
 for(const group of groups)checked(await db.rpc('nba_team_sheet_freeze_v1',{batch:group}));
 const queue=await pages(()=>db.from('nba_team_sheet_pending_games_v1').select('*').order('game_id'));
 // Rotate by the existing 30-minute scheduler. Unknowns retain zero exposure.
 const slot=Math.floor(now.getTime()/1800000);
 let resolved=0;
 for(let i=0;i<Math.min(4,queue.length);i++){
  const {game_id,day_local}=queue[(slot*4+i)%queue.length];
  const schedules=checked(await db.from('nba_market_schedules_v1').select('snapshot_id,source_received_at,payload').eq('date_local',day_local).lte('recorded_at',at).lte('source_received_at',at).order('source_received_at',{ascending:false}).order('snapshot_id').limit(2));
  const source=latestArchivedFinal(schedules,game_id,day_local,at);
  if(!source)continue;
  const rows=await pages(()=>db.from('nba_team_sheet_report_v1').select('*').eq('game_id',game_id).is('result',null).order('entry_id').order('scenario'));
  const outcomes=[];
  for(const e of rows){
   const obs=evaluateTeam(e.card,source.game,e.scenario);
   if(obs)outcomes.push({entry_id:e.entry_id,scenario:e.scenario,schedule_id:source.snapshotId,...obs});
  }
  for(let j=0;j<outcomes.length;j+=250)resolved+=checked(await db.rpc('nba_team_sheet_observe_v1',{observations:outcomes.slice(j,j+250)}));
 }
 return {cohorts:groups.length,resolved};
}
