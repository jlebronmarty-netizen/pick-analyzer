import {open} from 'node:fs/promises';
// Supervisor-owned mount, outside the worker sandbox. Never record credentials or request payloads.
export async function accessLog(path){
 const f=await open(path,'ax',0o600);
 return {close:()=>f.close(),write:async({at,slot,id,op,status})=>{
   await f.write(JSON.stringify({at,slot,id:Number.isSafeInteger(id)?id:null,op,status})+'\n');
   await f.sync();
 }};
}
