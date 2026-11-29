import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {Client}=(await import(process.env.NBA_SHEET_TEST_PG_MODULE??'pg')).default;
const db=new Client({host:'127.0.0.1',port:Number(process.env.NBA_SHEET_TEST_PORT??55438),user:'postgres',database:'postgres'});
const sql=(s,p)=>db.query(s,p);
await db.connect();
try{
 await sql('begin;create role anon;create role authenticated;create role service_role bypassrls;alter default privileges grant all on tables to anon,authenticated,service_role');
 await sql('create table nba_sheet_entries_v1(snapshot_id text,quote_id text,methodology text,scope text,band int,position int,game_id bigint,player_id bigint,market text,period text,side text,line numeric,odds int,book text,day_local date,recorded_at timestamptz,starts_at timestamptz,card jsonb,primary key(snapshot_id,quote_id));create table nba_cheat_snapshots_v1(snapshot_id text primary key,captured_at timestamptz,payload jsonb);create table nba_market_quotes_v1(quote_id text primary key,contract text,phase text,line numeric,side text,player_id bigint,provider_game_id bigint,american_odds integer,statistic text,payload jsonb,period text,source_received_at timestamptz);create table nba_sheet_grades_v1(snapshot_id text,quote_id text,result text,recorded_at timestamptz)');
 await sql(readFileSync(new URL('continuous.sql',import.meta.url),'utf8').replace(/^begin;$/m,'').replace(/^commit;$/m,''));
 await sql(`insert into nba_sheet_entries_v1 values('s','q','rate','general',-250,3,12,17,'points','FT','under',10,-120,'FanDuel','2026-01-01','2026-01-01 01:00Z','2026-01-01 02:00Z','{"captured":"2026-01-01T00:00Z","expires":"2026-01-01T02:00Z"}');
 insert into nba_cheat_snapshots_v1 select snapshot_id,recorded_at,jsonb_build_object('method',methodology,'scope',scope,'band',band,'cards',jsonb_build_array(null,null,card)) from nba_sheet_entries_v1;
 insert into nba_market_quotes_v1 values('q','STRICT_LESS_THAN','PREGAME',10,'under',17,12,-120,'points','{"sportsbook":"FanDuel"}','FULL_GAME_LABEL_OT_UNVERIFIED','2026-01-01 00:00Z')`);
 const obs=(result,value)=>['SIN_OT','FINAL_CON_OT'].map(scenario=>({snapshot_id:'s',quote_id:'q',scenario,result,value,reason:result==='pending'?'FALTA_BOX':''}));
 const record=async(day,rows)=>Number((await sql('select nba_sheet_stat_record_v1(12,$1,$2,$3) n',['2026-01-'+day+' 20:00Z','a'.repeat(64),JSON.stringify(rows)])).rows[0].n);
 await sql('set local role service_role');
 assert.equal(await record('02',obs('pending',null)),2);assert.equal(await record('03',obs('pending',null)),0);
 assert.equal(await record('04',obs('win',8)),2);assert.equal(await record('03',obs('pending',null)),0);
 assert.equal((await sql('select * from nba_sheet_stat_latest_v1')).rows.length,2);
 assert.equal((await sql('select * from nba_sheet_stat_history_v1')).rows.length,4);
 assert.equal((await sql("select position from nba_sheet_stat_reporting_v1 where result='win'")).rows[0].position,3);
 for(const [name,cmd] of [['stale','delete from nba_sheet_stat_history_v1'],['acl','grant select on nba_sheet_stat_latest_v1 to anon'],['count',null]]){
  await sql('savepoint attempt');
  if(name==='acl'){await sql(cmd);assert.equal((await sql("select has_table_privilege('anon','nba_sheet_stat_latest_v1','select') p")).rows[0].p,false);}
  else await assert.rejects(cmd?sql(cmd):record('05',obs('win',8).slice(1)));
  await sql('rollback to attempt');
 }
 await sql('reset role');
 assert.equal((await sql('select count(*) from nba_sheet_grades_v1')).rows[0].count,'0');
 console.log('PASS append-only revisions, duplicate/stale retry, real membership, complete batch, private ACL, original ledger');
}finally{await sql('rollback');await db.end();}
