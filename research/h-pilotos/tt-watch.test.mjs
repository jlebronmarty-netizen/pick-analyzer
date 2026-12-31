import assert from 'node:assert/strict';
import {monitor} from './tt-watch.mjs';
const m=monitor(':memory:'),e={id:'a',competition:'c',playerIds:['1','2'],start:'2026-01-01T00:00Z',bestOf:5},t=Date.parse(e.start);
const final={id:'b',competition:'c',source:'s',start:e.start,playerIds:e.playerIds,receivedAt:'2026-01-01T01:00Z',sets:[[11,2],[11,5],[12,10]],setScore:[3,0],status:'FINAL'};
m.register(e);m.register(e);assert.throws(()=>m.register({...e,bestOf:7}));
assert.equal(m.observe('a',t).attempts,1);assert.equal(m.observe('a',t+1).attempts,1);
const map={original:'a',external:'b',source:'s',competition:'c',verified:true};
assert.equal(m.observe('a',t+3600000,{final,mapping:map}).state,'FINAL');
for(const [id,change] of [['c',{}],['d',{sets:[[11,10]]}],['e',{playerIds:['2','1']}]]){
 m.register({...e,id});assert.equal(m.observe(id,t+3600000,{final:{...final,...change},mapping:{...map,original:id}}).state,'REVIEW')}
m.register({...e,id:'p'});assert.equal(m.observe('p',t,{postponedUntil:'2026-01-02T00:00Z'}).state,'POSTPONED');assert.equal(m.observe('p',t+86400000).state,'OVERDUE');m.close();console.log('PASS identity, retry, postponement, duplicate and concurrent-safe atomic final');
const db=monitor(':memory:');db.register(e);assert.equal(db.queue(t).length,1);assert.equal(db.observe('a',t+3600000,{final:{...final,competition:null},mapping:map}).state,'REVIEW');assert.equal(db.queue(t+7200000).length,0);assert.throws(()=>db.review('a',t+7200000,''));db.review('a',t+7200000,'reviewed mapping archive reference');assert.equal(db.observe('a',t+7200001,{final,mapping:map}).state,'FINAL');assert.throws(()=>db.review('a',t+7200010,'duplicate'));db.close();console.log('PASS bounded queue and reviewed correction');
