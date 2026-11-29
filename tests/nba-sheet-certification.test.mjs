import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewGrade} from '../research/nba-sheet-certification/grade.mjs';
import {captureCoverage} from '../src/lib/nba/sheet-lab/coverage.mjs';
import {evidence} from './fixtures/nba-sheet-settlement.mjs';
const quote='2026-01-03T21:45:00Z',at='2026-01-03T22:00:00Z',start='2026-01-03T23:00:00Z',end='2026-01-04T02:00:00Z';
const card=Object.freeze({quoteId:'receipt1',book:'FanDuel',gameId:1,playerId:1,statistic:'rebounds',captured:quote,
 start,expires:start,side:'over',line:4,odds:-150,period:'FT',ot:'NOT_VERIFIED'});
const entry={snapshot_id:'rank1',card,recorded_at:at};
const coverage={snapshot_id:'rank1',quote_id:'receipt1',recorded_at:at,certified_at:end,rule_ot:'INCLUDES_OT',
 comparator:'STRICT_OVER_UNDER',cohort:'EXPERIMENTAL_LATER_DOCUMENTED'};
const now=Date.parse(end);
test('missing, future, unsupported and mismatched evidence stays pending',()=>{
 const ev=evidence(start,end);
 for(const patch of [{cohort:'EXPERIMENTAL_PENDING'},{quote_id:'other'},{snapshot_id:'other'},
  {recorded_at:quote},{certified_at:new Date(now+1).toISOString()},{rule_ot:'EXCLUDES_OT'},{comparator:'UNKNOWN'}]){
  assert.deepEqual(reviewGrade(entry,{...coverage,...patch},ev,now),{result:'pending',value:null});
 }
 assert.equal(reviewGrade(entry,null,ev,now).result,'pending');
});
test('documented inclusive and conventional thresholds handle their own exact terms',()=>{
 const ev=evidence(start,end);
 assert.equal(reviewGrade(entry,coverage,ev,now).result,'pending');
 ev.contractClearance={status:'COMPLETED_AS_OFFERED',gameId:card.gameId,quoteId:card.quoteId,archiveDigest:'a'.repeat(64),observedAt:end};
 for(const periods of [4,5]){
  ev.final.period=periods;
  assert.deepEqual(reviewGrade(entry,coverage,ev,now),{result:'push',value:4});
  const hit={...coverage,comparator:'AT_LEAST'};
  assert.equal(reviewGrade(entry,hit,ev,now).result,'pending');
  assert.equal(reviewGrade({...entry,card:{...card,comparator:'AT_LEAST'}},hit,ev,now).result,'win');
  assert.equal(reviewGrade({...entry,card:{...card,line:3.5}},coverage,ev,now).result,'win');
  assert.equal(reviewGrade({...entry,card:{...card,line:4.5}},coverage,ev,now).result,'loss');
  assert.equal(reviewGrade({...entry,card:{...card,side:'under',line:3.5}},coverage,ev,now).result,'loss');
 }
 ev.context.player_stats.data[0].reb=null;
 assert.equal(reviewGrade(entry,coverage,ev,now).result,'pending');
 ev.context.player_stats.data[0].reb=4;
 assert.equal(reviewGrade(entry,coverage,ev,now).result,'push');
 assert.equal(card.ot,'NOT_VERIFIED');
});
test('capture diagnostics count each quote once without changing the frozen cards',()=>{
 const snaps=[{payload:{cards:[card,card,{...card,quoteId:'q2',ot:'INCLUDES_OT'}]}}];
 assert.deepEqual(captureCoverage(snaps,[{quote:'h'},{quote:'h'}]),{descriptive:1,unit:'distinct_quote_id_in_tick',experimental:2,
  reasons:{REGIONAL_OFFER_AND_OT_UNVERIFIED:1,REGIONAL_BINDING_REQUIRED:1}});
});

test('OT scoring counts in FT, Q1 requires reconciled participation, and voids retain their quote',()=>{
 const ev=evidence(start,end);
 Object.assign(ev.final,{period:5,home_q1:2,home_q2:1,home_q3:1,home_q4:1,home_ot1:5,
  visitor_q1:2,visitor_q2:1,visitor_q3:1,visitor_q4:1,visitor_ot1:0});
 const events=[];
 const add=(period,type,params)=>events.push({order:events.length,period,type,game_id:1,...params});
 const score=(p,id,n)=>add(p,'Shot',{participants:[id],scoring_play:true,score_value:n});
 const close=(p,h,a)=>add(p,'End Period',{clock:'0:00',home_score:h,away_score:a});
 add(1,'Offensive Rebound',{participants:[1]});
 score(1,2,2);score(1,6,1);score(1,7,1);close(1,2,2);
 score(2,3,1);score(2,8,1);close(2,3,3);
 score(3,3,1);score(3,9,1);close(3,4,4);
 score(4,4,1);score(4,10,1);close(4,5,5);
 score(5,1,2);score(5,4,1);score(5,5,2);close(5,10,5);
 ev.pbp={provider_game_id:1,captured_at:end,payload:{data:events}};
 ev.contractClearance={status:'COMPLETED_AS_OFFERED',gameId:1,quoteId:card.quoteId,archiveDigest:'b'.repeat(64),observedAt:end};
 const points={...entry,card:{...card,statistic:'points',line:1.5}};
 assert.deepEqual(reviewGrade(points,coverage,ev,now),{result:'win',value:2});
 const q1={...points,card:{...points.card,period:'Q1'}};
 assert.deepEqual(reviewGrade(q1,{...coverage,rule_ot:'EXCLUDES_OT'},ev,now),{result:'loss',value:0});
 ev.voidReceipt={quoteId:'other',book:'FanDuel',status:'VOID',at:end};
 delete ev.contractClearance;
 assert.equal(reviewGrade(points,coverage,ev,now).result,'pending');
 ev.voidReceipt.quoteId=card.quoteId;
 assert.deepEqual(reviewGrade(points,coverage,ev,now),{result:'void',value:null});
});
