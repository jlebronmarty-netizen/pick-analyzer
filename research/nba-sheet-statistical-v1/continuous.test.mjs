import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {pages,runStatisticalTick} from '../../src/lib/nba/sheet-lab/statistical-runner.mjs';
import {describe,limits} from '../../src/lib/nba/sheet-lab/statistical-report.mjs';
import {evaluate} from './evaluate.mjs';
const packet=JSON.parse(gunzipSync(readFileSync(new URL('2026-11-27.input.json.gz',import.meta.url))));
test('frozen V1 replay leaves all original entries intact',()=>{
 const original=JSON.stringify(packet),rows=evaluate(packet);
 assert.equal(JSON.stringify(packet),original);
 assert.equal(new Set(rows.map(r=>r.methodology)).size,6);
 const subset=rows.filter(r=>r.methodology==='rate'&&r.scope==='points'&&r.band===-250&&r.scenario==='FINAL_CON_OT');
 const a=describe(subset.map(r=>({...r,day_local:packet.day})));
 assert.equal(a.unique,a.entries);assert.equal(a.accuracyCI,null);assert.equal(a.series[0].net,a.net);
 assert.equal(a.entries-a.pending,a.decided+a.push+a.dnp+a.void);
});
test('rank filters do not cross PR Monday or month boundaries',()=>{
 assert.deepEqual(limits('2026-11-01','week'),['2026-10-26','2026-11-02']);assert.deepEqual(limits('2026-12-31','month'),['2026-12-01','2027-01-01']);
});
test('production default and preview cannot start statistical work',async()=>{
 for(const env of [{},{VERCEL_ENV:'production'},{VERCEL_ENV:'preview',NBA_SHEET_STATISTICAL_WRITER_ENABLED:'true'}])assert.deepEqual(await runStatisticalTick(null,env),{enabled:false});
 const seen=[];const rows=await pages(()=>({range:(a,b)=>{seen.push(a);return {data:Array(Math.min(1002-a,b-a+1)).fill(1)};}}));assert.equal(rows.length,1002);assert.deepEqual(seen,[0,500,1000]);
});
test('uncertainty uses both clusters and suppresses concentrated or sparse samples',()=>{
 const source=Array.from({length:80},(_,i)=>({result:i%2?'win':'loss',net:i%2?.8:-1,day_local:'day'+i%12,game_id:i,player_id:i}));
 assert.ok(describe(source).roiCI);assert.ok(describe(source).accuracyCI);
 assert.equal(describe(source.map(r=>({...r,player_id:1}))).accuracyCI,null);
});
