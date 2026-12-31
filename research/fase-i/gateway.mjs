// Private inherited pipes only. A fresh supervisor issues one short capability per worker.
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {createInterface} from 'node:readline';
export async function supervise(child,{slot,query,audit,ttlMs=300000,limit=250,now=Date.now}){
 if(!slot||!Number.isInteger(ttlMs)||ttlMs<=0||ttlMs>600000)throw Error('invalid slot or lifetime');
 const cap=randomBytes(32).toString('hex'),until=now()+ttlMs,seen=new Set();
 const allowed=new Set(['register','claim','exclude','commit','history','audit','finish']);
 let closed=false,calls=0;
 const send=o=>child.stdin.write(JSON.stringify(o)+'\n');
 send({cap,slot,until});
 for await(const raw of createInterface({input:child.stdout})){
  let op='invalid',status='DENIED',id=null;
  try{
   if(raw.length>32768||++calls>limit)throw Error();
   const r=JSON.parse(raw);id=r.id;op=allowed.has(r.op)?r.op:'invalid';
   if(closed||now()>=until||r.slot!==slot||typeof r.cap!=='string'||r.cap.length!==64||!timingSafeEqual(Buffer.from(cap),Buffer.from(r.cap))||!Number.isSafeInteger(id)||seen.has(id)||!allowed.has(op))throw Error();
   seen.add(id);
   let result;
   if(op==='history'){
    if(typeof r.after!=='string'||r.after.length>160||!Number.isInteger(r.batch)||r.batch<1||r.batch>500)throw Error();
    result=(await query('select * from ncaab_private_pilot.history_for_slot($1,$2,$3)',[slot,r.after,r.batch])).rows;
   }else{
    const action=op==='finish'?'audit':op;
    result=(await query('select public.ncaab_pilot_transport_v1($1,$2,$3,$4::jsonb) as v',[slot,action,r.original??null,r.data==null?null:JSON.stringify(r.data)])).rows[0].v;
    if(op==='finish'){if(!result||result.pending!==0||result.incidents!==0)throw Error();closed=true;}
   }
   status='OK';send({id,result,status});
  }catch{send({id,status});}finally{await audit({at:now(),slot,id,op,status});}
 }
 closed=true;
}
