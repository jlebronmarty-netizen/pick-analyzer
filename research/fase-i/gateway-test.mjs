import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {createRequire} from 'node:module';
import {accessLog} from './access-log.mjs';
import {supervise} from './gateway.mjs';
if(process.argv[2]==='worker'){
 assert.deepEqual(Object.keys(process.env),[]);
 const stream=createInterface({input:process.stdin})[Symbol.asyncIterator]();
 const init=JSON.parse((await stream.next()).value);let seq=0;
 async function ask(op,changes={},expected='OK'){
  process.stdout.write(JSON.stringify({...init,id:++seq,op,...changes})+'\n');
  const r=JSON.parse((await stream.next()).value);assert.equal(r.status,expected);return r.result;
 }
 await ask('audit',{slot:'foreign'},'DENIED');await ask('sql',{},'DENIED');await ask('audit',{cap:'x'.repeat(64)},'DENIED');
 await ask('register');await ask('register',{id:4},'DENIED');
 const row=await ask('claim');assert.equal(row.id,'i-postponed');
 await ask('exclude',{original:row.id,data:{reason:'GAME_POSTPONED'}});
 assert.equal((await ask('audit')).excluded,1);
 await ask('finish');await ask('audit',{},'DENIED');process.exit(0);
}else{
 const require=createRequire(import.meta.url);const {Client}=require(process.env.PG_DRIVER);
 const db=new Client({host:'127.0.0.1',port:Number(process.env.I_PORT),user:'i_bridge',database:'postgres',password:process.env.I_PASSWORD});await db.connect();
 const child=spawn(process.execPath,[new URL(import.meta.url).pathname,'worker'],{stdio:['pipe','pipe','inherit'],env:{}}),finished=once(child,'exit'),logs=[];
 const journal=await accessLog(process.env.I_JOURNAL);
 try{await supervise(child,{slot:'i-cycle',query:(q,v)=>db.query(q,v),audit:async r=>{await journal.write(r);logs.push(r)}});}finally{await journal.close();}
 assert.equal((await finished)[0],0);assert.equal(logs.filter(r=>r.status==='DENIED').length,5);await db.end();
 console.log(JSON.stringify(logs));console.log('PASS independent private pipe, PG17 scoped login, original receipt, denied foreign cycle, raw SQL, wrong token, replay and post-close access');
}
