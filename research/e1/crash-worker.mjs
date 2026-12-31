import {consumeNcaabPilot} from '../../src/services/ncaab-single-cycle-pilot.mjs';
import assert from 'node:assert/strict';
const [port,mode]=process.argv.slice(2);
const db={rpc:(name,args)=>({abortSignal:async signal=>{
 const res=await fetch('http://127.0.0.1:'+port,{method:'POST',body:JSON.stringify([name,args]),signal});
 const json=await res.json();
 if(mode==='primary'&&args.op==='claim'&&json.data?.id){console.error('PRIMARY_USAGE',JSON.stringify(process.resourceUsage()));console.error('INCIDENT: leased before forced primary death');process.kill(process.pid,'SIGKILL')}
 return json;
}})};
const audit=await consumeNcaabPilot(db,'first');
assert.deepEqual(audit,{registered:4,frozen:2,excluded:2,pending:0,incidents:0});
console.log('RECOVERY_USAGE',JSON.stringify(process.resourceUsage()));
console.log('RECOVERY_COMPLETE',JSON.stringify(audit));
