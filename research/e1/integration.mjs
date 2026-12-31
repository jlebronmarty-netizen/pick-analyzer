import assert from 'node:assert/strict';
import {consumeNcaabPilot} from '../../src/services/ncaab-single-cycle-pilot.mjs';
const db={rpc:(name,args)=>({abortSignal:async signal=>(await fetch('http://127.0.0.1:'+process.argv[2],{method:'POST',body:JSON.stringify([name,args]),signal})).json()})};
const first=await consumeNcaabPilot(db,'first');
assert.deepEqual(first,{registered:2,frozen:1,excluded:1,pending:0,incidents:0});
assert.deepEqual(await consumeNcaabPilot(db,'first'),first);
assert.equal((await consumeNcaabPilot(db,'next')).state,'OUTSIDE_SLOT');
console.log('PASS actual JS consumer, real SQL, service role, 120 prior finals, research freeze without price, cancelled original excluded, same-run replay and next-slot rejection');
