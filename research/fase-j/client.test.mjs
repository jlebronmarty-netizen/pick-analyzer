import test from 'node:test';
import assert from 'node:assert/strict';
import {createResearchClient,pages} from './client.mjs';
const req={sport:'NHL',route:'/v2/fixtures'};
const make=(transport,state={},options={})=>createResearchClient({transport,state,enabled:true,billingPeriod:()=>"invoice-1",...options});
for(const [status,type] of Object.entries({400:'bad_request',401:'credentials',402:'payment',403:'permission',404:'missing',408:'timeout',422:'parameters',429:'rate',500:'server',502:'gateway',503:'unavailable',504:'gateway_timeout'})){
 test(status,async()=>{let calls=0;const read=make(()=>{calls++;return new Response(null,{status:Number(status),headers:{'Retry-After':'120'}})});
 assert.equal((await read(req)).receipt.type,type);
 if([401,402,403,408,429,500,502,503,504].includes(Number(status))){await read(req);assert.equal(calls,1)}});
}
for(const [body,type] of [['','empty'],['<html>','html'],['{','invalid_json'],['{"items":[]}','schema'],['{"data":[]}','ok'],['{"data":[{"id":1},{"id":1},{"id":"x"}]}','partial']]){
 test(type,async()=>assert.equal((await make(()=>new Response(body))(req)).receipt.type,type));
}
test('disabled, budget, clock, route',async()=>{let t=0;const state={},transport=()=>new Response('{"data":[]}');
 const read=make(transport,state,{clock:()=>t,limit:2,perMinute:1});
 assert.equal((await make(transport,{}, {enabled:false})(req)).receipt.type,'disabled');
 await read(req);assert.equal((await read(req)).receipt.type,'budget_or_wait');t+=60000;
 assert.equal((await read(req)).receipt.type,'ok');t+=60001;assert.equal((await read(req)).receipt.type,'budget_or_wait');
 await assert.rejects(read({...req,route:'/billing'}));});
test('network, timeout',async()=>{for(const name of ['Error','TimeoutError']){
 const result=await make(()=>{throw Object.assign(Error('secret'),{name})})(req);assert.equal(result.receipt.type,name==='Error'?'network':'timeout');assert.ok(!JSON.stringify(result).includes('secret'))}});
test('repeated cursor',async()=>{const read=make(()=>new Response('{"data":[],"meta":{"nextCursor":"a"}}'));await assert.rejects(async()=>{for await(const result of pages(read,req,4))assert.ok(result.receipt)},/cursor_loop/)});
import {normalize,licensedCache} from './normalize.mjs';
test('fixture identities, UTC and rematches',()=>{const row={id:1,sport:'table-tennis',league:{id:1},home:{id:7},away:{id:8},startTime:'2026-12-02T19:00:00-04:00',players:[{id:7},{id:8}]};
 const t='2026-12-02T23:02:00Z';assert.equal(normalize(row,row.sport,t).scheduled,'2026-12-02T23:00:00.000Z');
 assert.notEqual(normalize(row,row.sport,t).id,normalize({...row,id:2},row.sport,t).id);
 assert.equal(normalize({...row,startTime:'2026-12-02'},row.sport,t),null)});
test('cache bounded by license',()=>{let t=100;const c=licensedCache(()=>t);c.set('a',1,1000,150);assert.equal(c.get('a'),1);t=150;assert.equal(c.get('a'),null)});
test('search page uses numeric pagination',async()=>{const calls=[];const read=make((_,p)=>{calls.push(p.page??0);return new Response(JSON.stringify({data:[],meta:{hasNextPage:calls.length===1}}))});for await(const item of pages(read,{...req,route:'/v2/search'},2))assert.ok(item.receipt);assert.deepEqual(calls,[0,1])});
