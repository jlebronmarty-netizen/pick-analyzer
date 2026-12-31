import {readFileSync} from 'node:fs';
import {periodLedger} from './period-ledger.mjs';
import assert from 'node:assert/strict';
const rows=JSON.parse(readFileSync(process.argv[2]));
for(const r of rows){
 const q=Object.values(r.scores).map((pair,i,all)=>pair.map((n,j)=>n-(i?all[i-1][j]:0)));
 for(const overtime of r.period==='h2'?['EXCLUDE','INCLUDE']:['EXCLUDE']){
  const db=periodLedger(':memory:');
  const {id,game,version,book,period,market,side,quoteAt,at,tip}=r;
  const f={id,game,version,book,period,market,side,quoteAt,at,tip,projection:Number(r.projection),odds:Number(r.odds),line:r.line===null?null:Number(r.line),overtime};
  const final={game:r.game,tip:r.tip,at:r.receipt,source:'archived PBP end of each regulation period',regulation:q,ot:[],status:'FINAL'};
  db.freeze(f);db.freeze(f);
  const grade=db.settle(r.id,final);assert.equal(db.settle(r.id,final),grade);db.close();
  console.log([r.id,r.game,r.period,r.market,overtime,grade,r.reported,grade===r.reported.toUpperCase()].join(','));
 }
}
