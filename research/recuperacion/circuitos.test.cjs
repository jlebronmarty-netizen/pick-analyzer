// In-memory adapters for the two changed server entry points. No networking.
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),assert=require('node:assert/strict'),{test}=require('node:test');
const root=path.join(__dirname,'../..');
function load(file,replacements){
 const source=fs.readFileSync(path.join(root,file),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
 assert.equal(compiled.diagnostics.length,0);
 const exports={};new Function('require','exports',compiled.outputText)(id=>{
  if(id.startsWith('node:'))return require(id);
  if(!(id in replacements))throw Error('Unexpected import '+id);return replacements[id];
 },exports);return exports;
}
test('calibration and durable receipt precede causal-stage failure',async t=>{
 const names=['CRON_SECRET','VERCEL_ENV'],old=names.map(k=>process.env[k]);t.after(()=>names.forEach((k,i)=>{if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i]}));
 process.env.CRON_SECRET='fixture';process.env.VERCEL_ENV='production';const order=[];
 const db={from:()=>({update:value=>{assert.equal(value.calibration_receipt.written,1);return {eq:()=>({is:()=>({select:async()=>{order.push('receipt');return {data:[{id:'s'}]}}})})}}})};
 const route=load('src/app/api/cron/ncaab-daily/route.ts',{
 'next/server':{NextResponse:{json:(body,opt)=>({body,...opt})}},'@/lib/supabase-admin':{supabaseAdmin:db},
 '@/services/ncaab-daily.service':{runNcaabDaily:async()=>({status:'PASS',runSlot:'s',insertedIds:['id'],forecasts:1})},
 '@/services/ncaab-calibration-shadow-writer.service':{runNcaabProspectiveCalibrationShadow:async core=>{assert.deepEqual(core.insertedIds,['id']);order.push('freeze');return {status:'FROZEN_RESEARCH_ONLY',written:1}}},
 '@/services/ncaab-causal-learning.service':{runNcaabCausalLearning:async()=>{order.push('context');throw Error('fixture outage')}}});
 const response=await route.GET({headers:new Map([['authorization','Bearer fixture']]),nextUrl:{search:''}});
 assert.equal(response.status,500);assert.deepEqual(order,['freeze','receipt','context']);
});
test('NBA contract and game accuracy stay distinct, pushes excluded',()=>{
 const fn=load('src/lib/data-quality/game-metrics.mjs',{}).gameMetrics;
 const source=fs.readFileSync(path.join(root,'src/services/nba-decision-board.service.ts'),'utf8');
 const body=source.slice(source.indexOf('function accuracy('),source.indexOf('\n}',source.indexOf('function accuracy('))+2);
 const js=ts.transpile(body,{target:ts.ScriptTarget.ES2022});
 const calc=new Function('gameMetrics','stamp',js+';return accuracy')(fn,Date.parse);
 const rows=['win','win','loss','push'].map((result,i)=>({market:'total',model_version:'nba_prediction_engine_v1',game_id:[1,1,2,3][i],settled_at:'2026-12-01T00:00Z',result}));
 const v=calc(rows,'2026-12-30T00:00Z').total;
 assert.equal(v.decisionContracts,3);assert.equal(v.decisionGames,2);assert.equal(v.gameAccuracy,50);assert.equal(v.contractAccuracy,200/3);
});
test('writer resumes exclusively from the database inbox when a cycle has no new IDs',async t=>{
 const key='NCAAB_CALIBRATION_SHADOW_ENABLED',prior=process.env[key];process.env[key]='true';
 t.after(()=>{if(prior===undefined)delete process.env[key];else process.env[key]=prior});
 const calls=[];const db={rpc(name,args){calls.push({name,args});return {abortSignal:async()=>({data:[]})}}};
 const {pages}=await import('../../src/lib/archive-keyset.mjs');
 const {runNcaabProspectiveCalibrationShadow:run}=load('src/services/ncaab-calibration-shadow-writer.service.ts',{
 'server-only':{},'@/lib/supabase-admin':{supabaseAdmin:db},
 '@/lib/ncaab-prospective-calibration-core.mjs':{},'@/lib/archive-keyset.mjs':{pages}});
 assert.equal((await run({status:'PASS',forecasts:0})).status,'NO_FRESH_FROZEN_FORECASTS');
 assert.equal(calls.length,1);assert.equal(calls[0].name,'ncaab_calibration_inbox_v2');
});
