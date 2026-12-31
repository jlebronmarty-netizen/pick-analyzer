import ts from 'typescript';import fs from 'node:fs';import assert from 'node:assert/strict';
import * as raw from '../../src/lib/nba/batch-participation.mjs';
const code=fs.readFileSync(new URL('../../src/services/nba-causal-v2-context.service.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(compiled.diagnostics.length,0);
const exports={}, rows=[];let calls=0;
const db={rpc:async()=>({data:[{game_id:'bdl_nba_7'}]}),from(table){return {
 select(){return {in:async()=>({data:[]})}},
 upsert(row){if(table==='nba_private_stats_batches_d1')return {abortSignal:async()=>({error:{message:'simulated private archive failure'}})};
 rows.push(row);return {select:async()=>({data:[{game_id:row.game_id}]})}}
}}};
const fetch=async()=>{calls++;return new Response(JSON.stringify({data:[{game_id:7,min:'5:00'}]}),{headers:{'Content-Type':'application/json'}})};
new Function('exports','require','process','fetch',compiled.outputText)(exports,n=>n.includes('supabase-admin')?{supabaseAdmin:db}:n.includes('batch-participation')?raw:{},{env:{NBA_PRIVATE_STATS_BATCH_CAPTURE:'true',BALLDONTLIE_API_KEY:'local-fixture'}},fetch);
const result=await exports.syncNbaCausalV2Context();
assert.equal(calls,3);assert.equal(rows.length,1);assert.equal(rows[0].player_stats.data[0].min,'5:00');
assert.deepEqual(result.failures,['ORIGINAL_STATS_ARCHIVE_FAILED']);assert.equal(result.status,'PARTIAL');
console.log('Actual service with private archive failure: one normal context persisted, three existing requests, explicit incident.');
