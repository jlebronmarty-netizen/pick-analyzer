import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {evaluate,observation,reports,summarize,unitResult} from './evaluate.mjs';

test('over, under, pushes and both price signs use one unit',()=>{
 assert.deepEqual(unitResult(3,2.5,'over',120),{result:'win',net:1.2});
 assert.deepEqual(unitResult(2,2.5,'under',-125),{result:'win',net:0.8});
 assert.deepEqual(unitResult(2,2.5,'over',-125),{result:'loss',net:-1});
 assert.deepEqual(unitResult(2,2,'under',-125),{result:'push',net:0});
 const r=summarize([{result:'win',net:.8},{result:'loss',net:-1},{result:'push',net:0},{result:'pending',net:null},{result:'dnp',net:null}]);
 assert.equal(r.decided,2);assert.equal(r.accuracy,.5);assert.equal(r.stake,3);
 assert(Math.abs(r.roi-(-.2/3))<1e-12);
 assert.equal(summarize([]).roi,null);
});
test('extra time changes a combination only with individually reconciled components',()=>{
 const e={starts_at:'2026-11-27T23:00Z',player_id:1,period:'FT',market:'points_rebounds',line:12.5,side:'over',odds:-150};
 const player={pts:10,reb:4},game={final:{datetime:e.starts_at,period:5},periodScores:{},context:{},
  verified:{rows:new Map([[1,player]])},hasPbp:true,periods:{1:{OT:[2,1,0,0,0,0,0]}}};
 assert.equal(observation(e,game,'FINAL_CON_OT').value,14);
 assert.equal(observation(e,game,'SIN_OT').value,11);
 game.periods[1].OT[1]=null;
 assert.equal(observation(e,game,'SIN_OT').result,'pending');
 assert.equal(observation(e,game,'FINAL_CON_OT').result,'win');
 delete game.periodScores;
 assert.equal(observation(e,game,'SIN_OT').result,'pending');
});
test('frozen pilot has one record per strategy contract and complete and disjoint coverage',()=>{
 const packet=JSON.parse(gunzipSync(readFileSync(new URL('2026-11-27.input.json.gz',import.meta.url))));
 const rows=evaluate(packet),a=rows.filter(r=>r.scenario==='FINAL_CON_OT'),b=rows.filter(r=>r.scenario==='SIN_OT');
 assert.equal(a.length,2002);assert.equal(a.length,b.length);
 assert.equal(summarize(a).dnp,16);assert.equal(summarize(a).pending,473);assert.equal(summarize(a).decided,1513);
 assert.equal(a.filter(r=>r.period==='Q1'&&r.net!==null).length,19);
 assert.deepEqual(a.map(r=>[r.value,r.net]),b.map(r=>[r.value,r.net]));
 assert(a.every(r=>r.official===null||r.official==='dnp'));
 const {ranked}=reports(rows);
 for(const top of ranked.filter(r=>r.type==='top'&&r.rank_n===7)){
  const peers=ranked.filter(r=>r.type==='posicion'&&r.rank_n<=7&&['scenario','methodology','scope','band','market','period'].every(k=>r[k]===top[k]));
  assert.equal(top.decided,peers.reduce((s,r)=>s+r.decided,0));
  assert(Math.abs(top.net-peers.reduce((s,r)=>s+r.net,0))<1e-9);
 }
 const duplicated={...packet,entries:Array(2).fill(packet.entries[0]),expectedEntries:2};
 assert.throws(()=>evaluate(duplicated),/duplicate/);
});
