import assert from 'node:assert/strict';
import fs from 'node:fs';import ts from 'typescript';
import {timingSafeEqual} from 'node:crypto';
const code=fs.readFileSync(new URL('../../src/app/api/cron/ncaab-daily/route.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(compiled.diagnostics.length,0);
async function check({armed,secondaryFailure=false}){
 const order=[];const exports={};
 const deps={'node:crypto':{timingSafeEqual},'next/server':{NextResponse:{json:(body,init)=>({body,status:init?.status??200})}},
 '@/services/ncaab-daily.service':{runNcaabDaily:async()=>{order.push('original');return {status:'PASS',runSlot:'NCAAB:fixture'}}},
 '@/services/ncaab-causal-learning.service':{runNcaabCausalLearning:async()=>{order.push('learning');if(secondaryFailure)throw Error('secondary');return {}}},
 '@/services/ncaab-single-cycle-pilot.mjs':{consumeNcaabPilot:async()=>{order.push('pilot');return {frozen:1}}},
 '@/services/ncaab-calibration-shadow-writer.service':{runNcaabProspectiveCalibrationShadow:async()=>{order.push('legacy');return {status:'legacy'}}},
 '@/lib/supabase-admin':{supabaseAdmin:{}}};
 new Function('exports','require','process','console',compiled.outputText)(exports,n=>deps[n],{env:{CRON_SECRET:'fixture',VERCEL_ENV:'production',NCAAB_SINGLE_PILOT_RUN:armed?'NCAAB:fixture':'another'}},{log(){}});
 const req={headers:new Headers({authorization:'Bearer fixture'}),nextUrl:{search:''}};
 const res=await exports.GET(req);assert.equal(res.status,secondaryFailure?500:200);
 assert.deepEqual(order,armed?['original','pilot','learning']:['original','learning','legacy']);
}
await check({armed:false});await check({armed:true});await check({armed:true,secondaryFailure:true});
console.log('PASS normal route preserves legacy order outside slot; armed slot invokes isolated consumer first; secondary failure occurs after freeze');
