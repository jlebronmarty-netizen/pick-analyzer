import {recoveryRpc} from './scoped-recovery.mjs';
import assert from 'node:assert/strict';
let called=0;const db=recoveryRpc(async ({text,values})=>{called++;assert.equal(values[0],'one');assert.ok(text.includes('$1'));return {rows:[{result:4}]};},'one');
const invoke=(name,args,signal=new AbortController().signal)=>db.rpc(name,args).abortSignal(signal);
assert.deepEqual(await invoke('ncaab_pilot_transport_v1',{target:'one',op:'register'}),{data:4,error:null});
await invoke('ncaab_calibration_pairs_v2',{cut:'2099-01-01',after_id:'',batch:10000});
for(const [name,args] of [['other',{}],['ncaab_pilot_transport_v1',{target:'two',op:'claim'}],['ncaab_pilot_transport_v1',{target:'one',op:'arm'}]])await assert.rejects(invoke(name,args));
assert.equal(called,2);console.log('PASS scoped RPC adapter, blocked operation, other slot and raw RPC');
