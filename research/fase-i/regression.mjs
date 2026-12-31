import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';
const base='i/source/src/lib/',fix='i/overlay/src/lib/',tmp=mkdtempSync(join(tmpdir(),'pick-reg-'));
async function module(name,src,changes={}){
 let s=readFileSync(src,'utf8');if(src.endsWith('.ts'))s=stripTypeScriptTypes(s);
 for(const [a,b] of Object.entries(changes))s=s.replaceAll(a,b);
 writeFileSync(join(tmp,name+'.mjs'),s);return import(pathToFileURL(join(tmp,name+'.mjs')));
}
try{
 const eng=await module('engines',base+'edge-lab/engines.mjs'),ppg=await module('ncaaf',base+'edge-lab/ncaaf-ppg.mjs');
 const elo=await module('elo',base+'ufc/elo-v2.ts');
 const mlb=await module('outcome',fix+'mlb-pending-outcome.ts');
 for(const n of [' ',[],{},true,null,Infinity])assert.equal(mlb.outcomeNumber(n),null);
 assert.equal(mlb.outcomeNumber('0'),0);
 for(const h of [.2,1,2,4])for(const a of [.2,1,2,4]){
  const s=eng.soccerDistribution(h,a),b=eng.mlbMoneyline(h,a);
  for(const xs of [Object.values(s.oneXTwo),Object.values(s.total25),Object.values(s.btts),Object.values(b.regulation),[b.home,b.away],[ppg.ppgProbability(h-a),ppg.ppgProbability(a-h)],[elo.eloProbability(h*300,a*300),elo.eloProbability(a*300,h*300)]]){
   assert(xs.every(x=>x>=0&&x<=1));assert(Math.abs(xs.reduce((x,y)=>x+y)-1)<1e-10);
  }
 }
 const price=readFileSync(base+'ufc/free-v2.ts','utf8').match(/export (?:const|function) decimalOdds[^\n]+/)[0];writeFileSync(join(tmp,'price.mjs'),stripTypeScriptTypes(price));
 const sports=await module('stage',fix+'free-sports/model.ts',{'../ufc/elo-v2':'./elo.mjs','../ufc/free-v2':'./price.mjs'});
 const start='2026-12-30T02:00:00Z',issuedAt='2026-12-30T00:00:00Z',now='2026-12-30T08:00:00Z',event={id:'e',a:{id:'a'},b:{id:'b'},start,quote:null},f={event,selectedId:'a',issuedAt};
 for(const t of ['2026-12-30T01:00:00Z','2026-12-30T09:00:00Z',null])assert.equal(sports.resolve(f,[{start_at:start,a_id:'a',b_id:'b',outcome:'a',observed_at:t}],now).outcome,'AWAITING_RESULT');
 assert.equal(sports.resolve(f,[{start_at:start,a_id:'a',b_id:'b',outcome:'a',observed_at:now}],now).outcome,'WIN');
 assert.equal(sports.resolve(f,[{start_at:start,a_id:'a',b_id:'b',outcome:'IDENTITY_CHANGED',observed_at:'2026-12-30T01:00:00Z'}],now).outcome,'REVIEW');
 copyFileSync(base+'edge-lab/tt-sportsapi-results.mjs',join(tmp,'tt-sportsapi-results.mjs'));
 const client=await module('client',fix+'edge-lab/tt-sportsapi-client.mjs');
 for(const [http,expected] of [[402,'PAYMENT_REQUIRED'],[404,'ROUTE_NOT_FOUND'],[400,'BAD_REQUEST'],[429,'QUOTA_OR_RATE_LIMIT']]){
 const f={sport:'TT',status:'FORECAST',id:'f',event_id:'e',scheduled_at:'2026-12-30T09:00:00Z'};
 const v=await client.sportsApiTtSupplement({key:'fixture',forecasts:[f],outcomes:[],now:'2026-12-31T12:00:00Z',fetchFn:async()=>({ok:false,status:http})});
 assert.deepEqual(v.errors,['SPORTSAPI_TT_'+expected]);assert.equal(v.calls,1);
 }
 console.log('PASS four upstream status codes; 112 closure checks, zero/missing MLB and Elo as-of regression');
}finally{rmSync(tmp,{recursive:true,force:true})}
