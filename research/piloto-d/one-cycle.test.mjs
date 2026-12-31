import assert from 'node:assert/strict';import {oneCycle} from './one-cycle.mjs';
const base=Date.parse('2026-12-30T23:00:00Z');let t=base,fail=true,pause=false;
const keys=['valid','pass','expires','late'],source=keys.map((id,i)=>({id,created_at:new Date(base-(i===3?610000:0)).toISOString(),scheduled_at:new Date(base+(i===2?3601000:7200000)).toISOString()}));
const frozen=new Map(),receipts=new Map(),before=JSON.stringify(source);
const io={register:async()=>{},nextPending:async()=>source.find(p=>!receipts.has(p.id)),
 commit:async({id,action,last})=>{
  if(receipts.has(id))return 'ALREADY';
  const state=action.state==='FROZEN'&&t>last?'INCIDENT':action.state;
  if(state==='FROZEN')frozen.set(id,action.record);
  receipts.set(id,state);if(id==='valid'&&fail){fail=false;throw Error('COMMITTED_REPLY_LOST')}return state;
 },reconcile:async()=>({pending:source.length-receipts.size,missing:0,duplicates:0,changed:Number(before!==JSON.stringify(source))})};
const plan=async p=>{if(p.id==='pass'){if(pause)t+=75001;return {reason:'NO_PRICE'};}
 if(p.id==='expires')t+=1100;return {record:{id:p.id}}};
const opts={runId:'one',authorizedId:'one',io,plan,now:()=>t};
assert.equal((await oneCycle({...opts,runId:'two'})).state,'OUTSIDE_SLOT');
pause=true;assert.equal((await oneCycle(opts)).state,'INCOMPLETE');
assert.equal(receipts.size,1);pause=false;
assert.equal((await oneCycle(opts)).state,'RECONCILED');
assert.equal(receipts.size,4);assert.equal(frozen.size,1);assert.equal(receipts.get('late'),'INCIDENT');
assert.equal(receipts.get('expires'),'INCIDENT');assert.equal(receipts.get('pass'),'EXCLUDED');
assert.equal((await oneCycle(opts)).written,0);
console.log('75s interrupt, ambiguous committed reply, expired original, excluded original, research freeze, exact slot and idempotent restart: PASS');
