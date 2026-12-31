import {DatabaseSync} from 'node:sqlite';
import {classifyFinal} from './tt-identity.mjs';
export function monitor(path){
 const db=new DatabaseSync(path);
 db.exec("pragma foreign_keys=on; create table if not exists events(id text primary key,original text not null,state text not null,attempts integer not null,next integer not null);create table if not exists finals(id text primary key,event text unique references events(id),body text not null);create table if not exists receipts(event text references events(id),at integer,detail text not null,primary key(event,at));");
 function register(e){if(!e.id||!Number.isFinite(Date.parse(e.start)))throw Error('INVALID_EVENT');const original=JSON.stringify(e);
 db.prepare("insert or ignore into events values(?,?,'WAIT',0,?)").run(e.id,original,Date.parse(e.start));
 if(db.prepare('select original from events where id=?').get(e.id).original!==original)throw Error('IDENTITY_CONFLICT')}
 function observe(id,at,options={}){
  if(!Number.isSafeInteger(at))throw Error('INVALID_CLOCK');
  db.exec('begin immediate');
  try{const row=db.prepare('select * from events where id=?').get(id);if(!row)throw Error('UNKNOWN_EVENT');
   const {final,mapping,postponedUntil}=options;
   let state=row.state,next=row.next,attempts=row.attempts;
   const due=at>=next&&!['FINAL','REVIEW'].includes(state);
   if(due){attempts++;next=at+Math.min(24,2**Math.min(attempts-1,5))*3600000;
    if(postponedUntil){if(!Number.isFinite(Date.parse(postponedUntil))||Date.parse(postponedUntil)<=at)throw Error('INVALID_POSTPONEMENT');state='POSTPONED';next=Date.parse(postponedUntil)}
    else if(final){const key=final.source+':'+final.id;const used=new Set(db.prepare('select id from finals where id=?').all(key).map(x=>x.id));
     const evidence=Date.parse(final.receivedAt)<=at?classifyFinal(JSON.parse(row.original),mapping,final,used):'FUTURE_RECEIPT';
     state=evidence==='VERIFIED'?'FINAL':'REVIEW';if(state==='FINAL')db.prepare('insert into finals values(?,?,?)').run(key,id,JSON.stringify(final));
     db.prepare('insert into receipts values(?,?,?)').run(id,at,evidence);
    }else state=at-Date.parse(JSON.parse(row.original).start)>=86400000?'OVERDUE':'WAIT';
    db.prepare('update events set state=?,next=?,attempts=? where id=?').run(state,next,attempts,id)}
   db.exec('commit');return {state,next,attempts}
  }catch(e){db.exec('rollback');throw e}}
 function queue(at,limit=100){
  if(!Number.isSafeInteger(at)||!Number.isInteger(limit)||limit<1||limit>500)throw Error('INVALID_BATCH');
  return db.prepare("select id,state,attempts,next from events where state in ('WAIT','POSTPONED','OVERDUE') and next<=? order by next,id limit ?").all(at,limit);
 }
 function review(id,at,sourceRef){
  if(!Number.isSafeInteger(at)||!sourceRef?.trim())throw Error('EVIDENCE_REQUIRED');
  db.exec('begin immediate');
  try{
   const row=db.prepare("update events set state='WAIT',next=? where id=? and state='REVIEW' returning id").get(at,id);
   if(!row)throw Error('NOT_IN_REVIEW');
   db.prepare('insert into receipts values(?,?,?)').run(id,at,'REOPENED '+sourceRef);db.exec('commit');
  }catch(error){db.exec('rollback');throw error}
 }
 return {register,observe,queue,review,close:()=>db.close()}}
