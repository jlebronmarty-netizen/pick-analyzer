import assert from 'node:assert/strict';
import {periodLedger} from './period-ledger.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
const folder=mkdtempSync(tmpdir()+'/period-');
try{
 const path=folder+'/records.db';let l=periodLedger(path);
 const base={id:'x',game:'g1',version:'fixture',period:'h1',market:'total',side:'over',line:100,odds:-110,book:'fixture',quoteAt:'2026-12-01T00:00Z',at:'2026-12-01T00:01Z',tip:'2026-12-01T01:00Z',projection:101};
 const final={source:'isolated',game:'g1',tip:base.tip,at:'2026-12-01T04:00Z',status:'FINAL',regulation:[[20,20],[30,30],[25,25],[25,25]],ot:[[14,8]]};
 for(const period of ['q1','q2','q3','q4','h1','h2'])for(const market of ['moneyline','spread','total','team_total_home','team_total_away']){
  const f={...base,id:period+market,period,market,side:['spread','moneyline'].includes(market)?'away':'under',line:market==='spread'?.5:base.line,tieRule:'PUSH',overtime:'EXCLUDE'};
  l.freeze(f);l.freeze(f);assert.equal(l.settle(f.id,{...final,status:'POSTPONED'}),'PENDING');
  assert.equal(l.settle(f.id,{...final,regulation:[]}), 'PENDING');
  const outcome=l.settle(f.id,final);assert.equal(outcome,market==='moneyline'?'PUSH':market==='total'&&period[0]==='h'?'PUSH':'WIN');
  assert.equal(l.settle(f.id,final),outcome);
 }
 const includes={...base,id:'including-ot',period:'h2',overtime:'INCLUDE'};l.freeze(includes);assert.equal(l.settle(includes.id,final),'WIN');assert.throws(()=>l.freeze({...includes,overtime:null}),/OVERTIME_RULE_REQUIRED/);
 l.freeze(base);assert.throws(()=>l.freeze({...base,line:101}),/CONFLICT/);
 for(const delta of [{odds:null},{at:base.tip},{quoteAt:base.tip}])assert.throws(()=>l.freeze({...base,...delta}));
 l.close();l=periodLedger(path);assert.equal(l.settle(base.id,final),'PUSH');assert.throws(()=>l.settle(base.id,{...final,tip:base.at}));l.close();
 console.log('PASS 30 combinations, duplicate delivery, archive reopen, pushes, period sums exclude overtime, partials, postponement, clock, price, identity and conflicting lines');
}finally{rmSync(folder,{recursive:true,force:true})}
