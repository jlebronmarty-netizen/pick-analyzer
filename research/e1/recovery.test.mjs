import assert from 'node:assert/strict';
import {superviseNcaabSlot} from '../../src/services/ncaab-pilot-recovery.mjs';
let t=0;const log=[];let calls=0;
const r=await superviseNcaabSlot({runId:'single',opens:5000,closes:120000,clock:()=>t,wait:async ms=>{t+=ms},record:async e=>log.push(e),consume:async(_db,id,o)=>{
 assert.equal(id,'single');assert.ok(o.budget<=75000);calls++;
 if(calls===1){t+=75000;throw Error('connection interrupted')}
 if(calls===2)return {registered:0,pending:0};
 return {registered:1,pending:0,frozen:1}
}});
assert.equal(log[0].result.state,'INCOMPLETE');assert.equal(log[1].result.registered,0);assert.equal(r.last.frozen,1);assert.equal(t,120000);
assert.equal((await superviseNcaabSlot({runId:'single',opens:1,closes:2,clock:()=>3})).attempts,0);
console.log('PASS independent recovery invocation after 75-second interruption, empty run, late admission, bounded stop');
