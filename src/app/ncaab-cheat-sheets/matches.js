import 'server-only';
import {supabaseAdmin} from '@/lib/supabase-admin';
import {candidates,markets,displayLine,alternativeMarkets,collegeRivalEvidence} from './evidence.mjs';
import {matchupDetails} from './archive';
import {fraction,playerRows} from '@/lib/cheat-sheets/coincidencias.mjs';
import {eligible} from '@/lib/cheat-sheets/jornada.mjs';

function compact(f){return {eventId:f.eventId,scheduledAt:f.scheduledAt,state:f.state,homeName:f.homeName,awayName:f.awayName};}
export async function collegeMatches(data,mode,details={}){
 const {report,pairs,possessions,histories}=data;
 if(!report.coverage.readComplete)throw Error('Archivo incompleto');
 const fixtures=report.fixtures.filter(f=>eligible(f,Date.parse(report.readAt)));
 if(mode==='matches'){
  const teams=new Map(report.teams.map(t=>[t.id,t]));
  return ['standard','heavy'].flatMap(band=>candidates({...report,fixtures},pairs,{band,period:'FT',market:'ALL',window:'L5'},possessions,Infinity)).map(({f,q,side,team,form,conditions})=>{
   const parts=['L5','L10','H10'].map((k,i)=>fraction(['L5','L10','H2H actual'][i],form[k]?.wins??0,form[k]?.n??0));
   parts.push(fraction('Condiciones',conditions.filter(c=>c.ok).length,conditions.filter(c=>c.ok!=null).length));
   const expiry=[f.markets.expiresAt,q.expiresAt,side.expiresAt].filter(Boolean).sort()[0];
   const matchup=details[f.eventId]??(details[f.eventId]=matchupDetails(data,f,teams));
   const alternatives=alternativeMarkets(f,teams.get(f.homeId),teams.get(f.awayId),pairs[f.eventId]??[],q,side,report.readAt);
   return {evidence:collegeRivalEvidence(form,matchup,q.market,side),alternatives,fixture:compact(f),key:[f.eventId,q.market,side.side,side.line].join('|'),title:(q.market==='TOTAL'?(side.side==='OVER'?'Más de':'Menos de'):team.name)+' '+displayLine(q.market,side.line),context:markets[q.market]+' · Partido completo · '+q.sportsbook+' '+(side.americanOdds>0?'+':'')+side.americanOdds,parts,conditions,expires:expiry??null};
  });
 }
 const lists=fixtures.flatMap(f=>[f.homeId,f.awayId].map(team=>{
  const other=team===f.homeId?f.awayId:f.homeId,history=histories.get(team)??[];
  return {f,team,name:team===f.homeId?f.homeName:f.awayName,recent:history.slice(0,10),direct:history.filter(g=>g.opponentId===other).slice(0,10)};
 }));
 const ids=[...new Set(lists.flatMap(l=>[...l.recent,...l.direct].map(g=>g.eventId)))],boxes=new Map();
 for(let i=0;i<ids.length;i+=30){
  const {data:batch,error}=await supabaseAdmin.from('ncaab_game_context_v2').select('event_id,header:summary_payload->header,players:summary_payload->boxscore->players').in('event_id',ids.slice(i,i+30)).lte('updated_at',report.readAt).lte('captured_at',report.readAt);
  if(error)throw Error('Lectura de jugadores incompleta');
  for(const b of batch){
   const game=b.header?.competitions?.[0];if('espn:'+game?.id!==b.event_id||game?.status?.type?.completed!==true)continue;
   const teams=new Map();
   for(const t of b.players??[]){
    const players=[];
    for(const block of t.statistics??[])for(const entry of block.athletes??[]){
     const stat=k=>{const v=entry.stats?.[block.labels?.indexOf(k)];return /^\d+$/.test(v)?Number(v):null;};
     if(entry.didNotPlay||!entry.athlete?.id||!(stat('MIN')>0))continue;
     players.push({id:entry.athlete.id,name:entry.athlete.displayName,pts:stat('PTS'),reb:stat('REB'),ast:stat('AST')});
    }
    teams.set(String(t.team?.id),players);
   }
   boxes.set(b.event_id,teams);
  }
 }
 return lists.flatMap(({f,team,name,recent,direct})=>{
  const games=rows=>rows.map(g=>boxes.get(g.eventId)?.get(String(team))??[]);
  return playerRows(compact(f),name,games(recent),games(direct),[['pts',10,'puntos'],['reb',5,'rebotes'],['ast',3,'asistencias']]);
 });
}
