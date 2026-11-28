import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {Client}=(await import(process.env.NBA_SHEET_TEST_PG_MODULE??'pg')).default;
const db=new Client({host:'127.0.0.1',port:Number(process.env.NBA_SHEET_TEST_PORT??55438),user:'postgres',database:'postgres'});
await db.connect();
const sql=(q,p)=>db.query(q,p);
async function rejected(q){
 await sql('savepoint negative_case');
 await assert.rejects(()=>sql(q));
 await sql('rollback to savepoint negative_case');
}
try{
 assert.equal((await sql("select to_regclass('public.nba_sheet_entries_v1') t")).rows[0].t,null);
 await sql('begin;create role anon;create role authenticated;create role service_role bypassrls');
 await sql(`create table public.nba_market_quotes_v1(quote_id text primary key,snapshot_id text default 's',source_received_at timestamptz,recorded_at timestamptz,phase text,market text,payload jsonb);
 create table public.nba_market_snapshots_v1(snapshot_id text primary key,payload jsonb);
 insert into public.nba_market_snapshots_v1 values('s',jsonb_build_object('meta',jsonb_build_object('response_sha256',repeat('a',64))));
 insert into public.nba_market_quotes_v1(quote_id,recorded_at,phase,market,payload) values ('q',clock_timestamp()-interval '2 seconds','PREGAME','props','{"sportsbook":"FanDuel"}'),
 ('unranked',clock_timestamp()-interval '1 second','PREGAME','props','{"sportsbook":"FanDuel"}')`);
 for(const file of ['supabase/migrations/202611240901_nba_cheat_snapshots.sql',
  'supabase/migrations/202611260901_nba_sheet_tracker_guard.sql','supabase/migrations/202611260902_nba_sheet_performance.sql',
  'research/nba-sheet-certification/review.sql']){
  await sql(readFileSync(new URL('../'+file,import.meta.url),'utf8'));
 }
 const quote=new Date(Date.now()-60000).toISOString(), start=new Date(Date.now()+600000).toISOString();
 await sql("update public.nba_market_quotes_v1 set source_received_at=$1",[quote]);
 const card={quoteId:'q',book:'FanDuel',gameId:1,playerId:2,statistic:'points',period:'FT',side:'over',line:10.5,
  odds:-140,ot:'NOT_VERIFIED',captured:quote,start,expires:start};
 async function freeze(id,method,odds){
  await sql('insert into nba_cheat_snapshots_v1(snapshot_id,day_local,expires_at,payload) values($1,current_date,$2,$3)',
   [id.repeat(64),start,{version:'NBA_SHEET_LAB_V1',method,scope:'general',band:'-250',cards:[{...card,odds}]}]);
 }
 await freeze('a','rate',card.odds);
 const rows=async()=>(await sql('select * from nba_sheet_review.entry_coverage order by snapshot_id')).rows;
 assert.equal((await rows())[0].cohort,'EXPERIMENTAL_PENDING');
 const sqlBinding=`insert into nba_sheet_review.bindings
 (quote_id,book,jurisdiction,game_id,player_id,market,period,side,line,odds,starts_at,quote_at,offer_archived_at,offer_valid_until,
 provider_receipt_sha256,pr_offer_sha256,terms_sha256,offer_ref,terms_ref,terms_clause,effective_from,effective_until,
 rule_ot,participation,comparator,push_rule,void_rule,review_batch,signer,certified_at,recorded_by)
 values('q','FanDuel','PR',1,2,'points','FT','over',10.5,-140,$1,$2,$2,$1,
 repeat('a',64),repeat('b',64),repeat('c',64),'fixture:offer','fixture:terms','fixture:clause',
 $2::timestamptz-interval '1 day',$1::timestamptz+interval '1 day','INCLUDES_OT','COURT_TIME',
 'STRICT_OVER_UNDER','RETURN_STAKE_ON_TIE','VERIFIED_VOID_RECEIPT','fixture:all_receipts','reviewer','2000-01-01','forged')`;
 await sql("insert into nba_sheet_review.batches(batch_id,window_start,cutoff) values('fixture:all_receipts',clock_timestamp()-interval '1 hour',clock_timestamp())");
 assert.deepEqual((await sql('select quote_ids from nba_sheet_review.batches')).rows[0].quote_ids,['q','unranked']);
 await sql(sqlBinding,[start,quote]);
 await freeze('b','gap',card.odds);await freeze('c','pct',-141);
 const [later,prospective,mismatch]=await rows();
 assert.equal(later.cohort,'EXPERIMENTAL_LATER_DOCUMENTED');assert.equal(prospective.cohort,'CERTIFIED_AT_ENTRY');
 assert.equal(mismatch.cohort,'EXPERIMENTAL_PENDING');assert.equal(later.position,1);
 assert.equal((await sql('select recorded_by from nba_sheet_review.bindings')).rows[0].recorded_by,'postgres');
 for(const q of ['update nba_sheet_review.bindings set odds=-140','delete from nba_sheet_review.bindings','truncate nba_sheet_review.bindings',
  'insert into nba_sheet_review.bindings select * from nba_sheet_review.bindings'])await rejected(q);
 for(const role of ['anon','authenticated','service_role']){
  const r=await sql("select has_schema_privilege($1,'nba_sheet_review','USAGE') ok",[role]);
  assert.equal(r.rows[0].ok,false);
 }
 assert.equal((await sql("select count(*) n from nba_sheet_entries_v1 where ot='NOT_VERIFIED' and position=1")).rows[0].n,'3');
 assert.equal((await sql('select count(*) n from nba_sheet_grades_v1')).rows[0].n,'0');
 console.log('PASS blind exact binding, server clock, read-only cohort overlay, frozen entries, zero writes to grades');
}finally{await sql('rollback');await db.end();}
