import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {latestArchivedFinal} from '../../src/lib/nba/decision-learning-core.mjs';
import {reconciledPeriods,verifiedArchivedPlayerFinal} from '../../src/lib/nba/decision-archived-final-core.mjs';
import {reconcilePeriods} from '../../src/lib/nba/sheet-lab/periods.mjs';
import {segmentValues} from '../../src/lib/nba/sheet-lab/nba-evidence.mjs';
import {playerValues,propMetrics} from '../../src/lib/nba/sheet-lab/nba-props.mjs';

const metrics=new Map(Object.entries(propMetrics).map(([key,[,stat]])=>[stat,key]));
const scenarios=['FINAL_CON_OT','SIN_OT'];
const ms=Date.parse;
function gameEvidence(id,inputs){
 const asOf=new Date(ms(inputs.until)-1).toISOString();
 const final=latestArchivedFinal(inputs.schedule,id,inputs.day,asOf)?.game;
 const {boxes,pbp}=inputs.games[id];
 const context=boxes.length===1 && ms(boxes[0].player_stats_captured_at)<ms(inputs.until)?boxes[0]:undefined;
 const verified=verifiedArchivedPlayerFinal({context,final,providerGameId:id,allowPartialComponents:true});
 const hasPbp=verified && pbp?.provider_game_id===id && pbp.play_count===pbp.events?.length &&
  ms(pbp.captured_at)>ms(final.datetime) && ms(pbp.captured_at)<ms(inputs.until) &&
  pbp.events.every(event=>event.game_id===id);
 const periods=hasPbp?reconcilePeriods(context.player_stats.data[0].game,context.player_stats.data,pbp.events):{};
 return {final,context,verified,periods,hasPbp,periodScores:final&&reconciledPeriods(final)};
}
export function unitResult(value,line,side,odds){
 assert(Number.isSafeInteger(value)&&value>=0&&Number.isFinite(line)&&['over','under'].includes(side));
 assert(Number.isSafeInteger(odds)&&Math.abs(odds)>=100);
 if(value===line)return {result:'push',net:0};
 const win=side==='over'?value>line:value<line;
 return {result:win?'win':'loss',net:win?(odds>0?odds/100:100/-odds):-1};
}
export function observation(e,g,scenario){
 assert(scenarios.includes(scenario));
 const hold=(reason,result='pending')=>({result,reason,value:null,net:null});
 if(e.official==='void')return hold('VOID_ARCHIVADO','void');
 const {final,context,verified,hasPbp,periods,periodScores}=g;
 if(!final||ms(final.datetime)!==ms(e.starts_at))return hold('FINAL_O_IDENTIDAD');
 if(!context)return hold('FALTA_BOX');
 if(!verified)return hold('BOX_NO_CONCILIADO');
 const player=verified.rows.get(e.player_id);
 if(!player){
  const row=context.player_stats.data.find(r=>r.player.id===e.player_id);
  const dnp=row&&/^0+(?::00)?$/.test(String(row.min))&&['pts','reb','ast','fg3m','stl','blk','turnover'].every(k=>row[k]==null||row[k]===0||row[k]==='0');
  return dnp?hold('DNP_VERIFICADO','dnp'):hold('PARTICIPACION_INCIERTA');
 }
 const key=metrics.get(e.market);
 let value=playerValues(player)[key];
 if(e.period==='Q1') {
  if(!hasPbp)return hold('FALTA_PBP');
  value=playerValues(segmentValues(periods[e.player_id]?.Q1))[key];
 } else if(e.period==='FT' && scenario==='SIN_OT'){
  if(!periodScores||!Number.isInteger(final.period)||final.period<4)return hold('PARCIALES_NO_CONCILIADOS');
  if(final.period>4){
   const ot=playerValues(segmentValues(periods[e.player_id]?.OT))[key];
   if(!Number.isSafeInteger(ot)||!Number.isSafeInteger(value)||ot<0||ot>value)return hold('OT_INDIVIDUAL_INCIERTA');
   value-=ot;
  }
 } else if(e.period!=='FT')return hold('PERIODO_FUERA_DE_POLITICA');
 if(!Number.isSafeInteger(value)||value<0)return hold('ESTADISTICA_NO_CONCILIADA');
 return {value,reason:'',...unitResult(value,e.line,e.side,e.odds)};
}
export function evaluate(inputs){
 assert.equal(inputs.entries.length,inputs.expectedEntries);
 const seen=new Set(),economic=new Set(),games=new Map();
 const details=[];
 for(const raw of inputs.entries){
  assert(typeof raw.line==='number'||(typeof raw.line==='string'&&/^\d+(?:\.\d+)?$/.test(raw.line)));
  const e={...raw,line:Number(raw.line)};
  const id=JSON.stringify([e.snapshot_id,e.quote_id]);
  const k=JSON.stringify([e.methodology,e.scope,e.band,e.game_id,e.player_id,e.market,e.period,e.side,e.line,e.book]);
  assert(!seen.has(id)&&!economic.has(k),'duplicate entry or contract within strategy');
  seen.add(id);economic.add(k);
  assert(e.verified===true&&e.position>=1&&e.position<=10&&ms(e.quoted_at)<=ms(e.recorded_at)&&ms(e.recorded_at)<ms(e.starts_at),'receipt or frozen ranking mismatch');
  assert(['points','rebounds','assists','threes','points_rebounds','points_assists','points_rebounds_assists','rebounds_assists'].includes(e.market));
  assert(e.period==='FT'||(e.period==='Q1'&&e.market==='points'));
  if(!games.has(e.game_id))games.set(e.game_id,gameEvidence(e.game_id,inputs));
  const game=games.get(e.game_id);
  for(const scenario of scenarios)details.push({...e,scenario,...observation(e,game,scenario)});
 }
 return details;
}
export function summarize(rows){
 const count=result=>rows.filter(r=>r.result===result).length;
 const wins=count('win'),losses=count('loss'),push=count('push');
 const decided=wins+losses,stake=decided+push;
 const won=rows.reduce((sum,r)=>sum+(r.result==='win'?r.net:0),0);
 return {entries:rows.length,wins,losses,push,dnp:count('dnp'),void:count('void'),pending:count('pending'),
  decided,accuracy:decided?wins/decided:null,stake,won,lost:losses,net:won-losses,roi:stake?(won-losses)/stake:null};
}
function groups(rows,fields){
 const buckets=new Map();
 for(const row of rows){
  const k=JSON.stringify(fields.map(f=>row[f]));
  if(!buckets.has(k))buckets.set(k,[]);
  buckets.get(k).push(row);
 }
 return [...buckets.entries()].map(([k,items])=>[Object.fromEntries(fields.map((f,i)=>[f,JSON.parse(k)[i]])),items]);
}
export function reports(rows){
 const ranked=[],headline=[];
 for(const [strategy,items] of groups(rows,['scenario','methodology','scope','band'])){
  const subsets=[[{market:'TODOS',period:'TODOS'},items],...groups(items,['market','period'])];
  for(const [selection,members] of subsets){
   const summary=(type,rank_n,subset)=>ranked.push({...strategy,...selection,type,rank_n,...summarize(subset)});
   for(let n=1;n<=10;n++)summary('posicion',n,members.filter(r=>r.position===n));
   for(const n of [1,3,5,7,10])summary('top',n,members.filter(r=>r.position<=n));
  }
 }
 for(const [family,members] of groups(rows.filter(r=>r.scope===r.market&&r.band===-250),['scenario','methodology'])){
  headline.push({...family,...summarize(members)});
 }
 return {ranked,headline};
}
function csv(rows){
 const keys=Object.keys(rows[0]);
 const esc=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"';
 return [keys.join(','),...rows.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\n')+'\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [file,dest]=process.argv.slice(2);
 const inputs=JSON.parse(gunzipSync(readFileSync(file)));
 const rows=evaluate(inputs);
 const {ranked,headline}=reports(rows);
 mkdirSync(dest,{recursive:true});
 for(const [name,data] of Object.entries({inscripciones:rows,clasificaciones:ranked,resumen:headline})){
  writeFileSync(join(dest,name+'.csv'),csv(data));
 }
 console.log(JSON.stringify(headline.filter(r=>r.scenario==='FINAL_CON_OT')));
}
