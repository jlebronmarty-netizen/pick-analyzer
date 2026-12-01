import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {evaluateTeam} from '../../src/lib/nba/team-sheets/tracker.mjs';
const {Client}=(await import(process.env.NBA_SHEET_TEST_PG_MODULE??'pg')).default;
const db=new Client({host:'127.0.0.1',port:Number(process.env.NBA_SHEET_TEST_PORT??55438),user:'postgres',database:'postgres'});
await db.connect();const sql=(q,v)=>db.query(q,v);
try{
 await sql('begin;create role anon;create role authenticated;create role service_role bypassrls;alter default privileges grant all on tables to anon,authenticated,service_role');
 await sql('create table nba_market_schedules_v1(snapshot_id text primary key,date_local date,recorded_at timestamptz,source_received_at timestamptz,payload jsonb);create table nba_market_snapshots_v1(provider_game_id bigint,phase text,recorded_at timestamptz,source_received_at timestamptz,payload jsonb);create table nba_hoopsapi_captures_v1(source_received_at timestamptz,archived_at timestamptz,normalized jsonb)');
 await sql(readFileSync(new URL('review.sql',import.meta.url),'utf8').replace(/^begin;$/m,'').replace(/^commit;$/m,''));
 const t=Date.now(),ts=n=>new Date(t+n).toISOString();
 const c={position:1,id:'quote',game_id:17,home:1,away:2,homeName:'Home',awayName:'Away',source:'GOAT',captured:ts(-60000),updated:ts(-61000),start:ts(3600000),expires:ts(3000000),book:'FanDuel',side:'over',line:220,period:'ft',odds:-115,decimal:null,market:'total'};
 const game={id:17,home_team:{id:1},visitor_team:{id:2},datetime:c.start,status_state:'scheduled',postponed:false};
 await sql("insert into nba_market_schedules_v1 values('schedule',($1::timestamptz at time zone 'America/Puerto_Rico')::date,now(),now(),$2)",[c.start,{data:{games:[game]}}]);
 await sql("insert into nba_market_snapshots_v1 values(17,'PREGAME',now(),$1,$2)",[c.captured,{data:{quotes:[{game_id:17,quote_id:c.id,side:'over',market:'total',sportsbook:'FanDuel',period:'FULL_GAME_LABEL_OT_UNVERIFIED',line:220,american_odds:-115,contract:'STRICT_GREATER_THAN',provider_updated_at:c.updated}]}}]);
 const batch={market:'total',period:'ft',band:-250,method:'rate',cards:[c]};
 await sql('set local role service_role');
 const freeze=async b=>(await sql('select nba_team_sheet_freeze_v1($1) n',[JSON.stringify(b)])).rows[0].n;
 assert.equal(await freeze(batch),1);assert.equal(await freeze(batch),0);
 await sql('savepoint bad');await assert.rejects(freeze({...batch,cards:[{...c,line:222}]}));await sql('rollback to bad');
 for (const change of [{expires:ts(3500000)},{updated:ts(-62000)}]) {
  await sql('savepoint bad_receipt');
  await assert.rejects(freeze({...batch,cards:[{...c,...change}]}));
  await sql('rollback to bad_receipt');
 }
 assert.equal((await sql('select * from nba_team_sheet_report_v1')).rowCount,2);
 await sql('reset role');
 const final={...game,status_state:'final',period:5,home_team_score:121,visitor_team_score:119,home_ot1:11,visitor_ot1:9};
 for(let i=1;i<=4;i++){final['home_q'+i]=final['visitor_q'+i]=i===1?29:27;}
 for(const scenario of ['FINAL_CON_OT','SIN_OT'])for(const period of ['ft','h1','h2','q1','q2','q3','q4'])for(const market of ['moneyline','spread','total','team_total_home','team_total_away']){
  const e={...c,period,market,side:['moneyline','spread'].includes(market)?'away':'under'};
  const actual=(await sql('select nba_team_sheet_value_v1($1,$2,$3) v',[final,e,scenario])).rows[0].v;
  assert.equal(actual,evaluateTeam(e,final,scenario)?.value??null);
 }
 const missingPeriod={...final,period:null};
 assert.equal((await sql('select nba_team_sheet_value_v1($1,$2,$3) v',[missingPeriod,c,'FINAL_CON_OT'])).rows[0].v,null);
 // A final from another game or outside the permitted clock cannot grade a frozen selection.
 assert.equal((await sql('select nba_team_sheet_observe_v1($1) n',[JSON.stringify([{entry_id:1,scenario:'FINAL_CON_OT',schedule_id:'schedule',result:'win',value:302}])])).rows[0].n,0);
 assert.equal((await sql("select has_table_privilege('anon','nba_team_sheet_report_v1','select') p")).rows[0].p,false);
 assert.equal((await sql("select has_table_privilege('service_role','nba_team_sheet_entry_v1','update') p")).rows[0].p,false);
 console.log('PASS first enrollment, duplicate, mismatched receipt, no historical grade, private permissions, 70 independent period/market/scenario values');
}finally{await sql('rollback');await db.end();}
