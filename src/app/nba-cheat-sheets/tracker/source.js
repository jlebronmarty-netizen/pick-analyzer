import 'server-only';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {supabaseAdmin as db} from '@/lib/supabase-admin';
import {evaluate} from '@/lib/nba/sheet-lab/statistical-v1.mjs';
import {pages} from '@/lib/nba/sheet-lab/statistical-runner.mjs';
import {limits} from '@/lib/nba/sheet-lab/statistical-report.mjs';

let packet;
function preview(){
 if(!packet){
  const archive=JSON.parse(gunzipSync(readFileSync(join(process.cwd(),'research/nba-sheet-statistical-v1/2026-11-27.input.json.gz'))));
  packet={rows:evaluate(archive).map(r=>({...r,day_local:archive.day})),until:archive.until};
 }
 return packet;
}
export async function observations(q,day){
 const [lo,hi]=limits(day,q.grain);
 let rows,source;
 if(q.category==='teams'){
  if(process.env.NBA_TEAM_SHEET_READ_ENABLED!=='true')return {rows:[],source:'Mercados de equipos · sin inscripciones prospectivas. Lector pendiente de habilitación.'};
  const cutoff=new Date().toISOString();
  const rows=await pages(()=>{
   let query=db.from('nba_team_sheet_report_v1').select('*').eq('methodology',q.method).eq('market',q.scope).eq('band',Number(q.band)).eq('scenario',q.scenario).lt('recorded_at',cutoff);
   if(lo)query=query.gte('day_local',lo).lt('day_local',hi);
   for(const k of ['market','side','period'])if(q[k])query=query.eq(k,q[k]);
   return query.order('entry_id');
  });
  return {rows:rows.map(r=>({...r,player_id:null,result:q.tab==='certificada'?'pending':r.result??'pending',net:q.tab==='certificada'||r.net==null?null:Number(r.net)})),source:'Mercados de equipos · primera inscripción por metodología, mercado, período y banda.'};
 }

 if(process.env.VERCEL_ENV==='preview'&&process.env.NBA_SHEET_STATISTICAL_READ_ENABLED!=='true'){
  const data=preview();
  rows=data.rows.filter(r=>r.scenario===q.scenario&&r.methodology===q.method&&r.scope===q.scope&&r.band===Number(q.band)&&
    (!lo||r.day_local>=lo&&r.day_local<hi)&&(!q.market||r.market===q.market)&&(!q.side||r.side===q.side)&&(!q.period||r.period===q.period));
  source='Archivo congelado del 27 nov 2026 · evidencia anterior a las 3:36 p. m. PR del 28 nov.';
 }else{
  const live=process.env.NBA_SHEET_STATISTICAL_READ_ENABLED==='true';
  if(!live&&q.tab==='experimental')return {rows:[],source:'Lectura experimental pendiente de habilitación.'};
  const table=live&&q.tab==='experimental'?'nba_sheet_stat_reporting_v1':'nba_sheet_entries_v1';
  const cutoff=new Date().toISOString();
  rows=await pages(()=>{
   let query=db.from(table).select(table==='nba_sheet_entries_v1'?'snapshot_id,quote_id,day_local,position,game_id,player_id,market,period,side,line,book,odds':'*')
    .eq('methodology',q.method).eq('scope',q.scope).eq('band',Number(q.band)).lt('recorded_at',cutoff);
   if(table==='nba_sheet_stat_reporting_v1')query=query.eq('scenario',q.scenario);
   if(lo)query=query.gte('day_local',lo).lt('day_local',hi);
   for(const k of ['market','side','period'])if(q[k])query=query.eq(k,q[k]);
   return query.order('snapshot_id').order('quote_id');
  });
  source='Inscripciones prospectivas de Pick · jornada de Puerto Rico.';
 }
 // The #419 binding registry is isolated. Never elevate an official grade
 // or an experimental observation to a regional certification by its label.
 if(q.tab==='certificada')rows=rows.map(r=>({...r,result:'pending',net:null}));
 else rows=rows.map(r=>({...r,result:r.result??'pending',net:r.result==='win'?(r.odds>0?r.odds/100:100/-r.odds):r.result==='loss'?-1:r.result==='push'?0:null}));
 return {rows,source};
}
