import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,ranking,original,score,summarizeTeam,historicalRow} from '../src/lib/nba/team-sheets/analysis.mjs';
import {snapshots,evaluateTeam} from '../src/lib/nba/team-sheets/tracker.mjs';
import prior from '../src/lib/nba/team-sheets/season-2025.json' with {type:'json'};
const now=Date.parse('2026-11-28T20:00Z'),start=new Date(now+1e7).toISOString();
const history=Array.from({length:10},(_,i)=>({id:i,home:1,away:2,h:[25,25,25,30],a:[23,25,25,27],original:[-6,201,'2026-11-10T12:00Z']}));
const quote={market:'total',period:'ft',side:'over',line:200,odds:-110,decimal:null,id:'abc',expires:start};
const f={id:5,home:1,away:2,state:'scheduled',valid:true,rest:{1:1,2:1},history,quotes:[quote],start};
test('shared total games are counted once and venue reversal preserves symmetric conditions',()=>{
 const a=assess(f,quote),b=assess({...f,home:2,away:1},quote);
 assert.equal(a.n,10);assert.equal(a.rate,1);assert.deepEqual(a.conditions,b.conditions);assert.equal(a.gap,b.gap);
 assert.equal(original(history[0],1,{market:'spread',period:'ft',side:'home'}).result,'loss');
 assert.equal(assess({...f,valid:false},quote).scores.rate,null);
});
test('only real upcoming offers qualify before rank limit, and rankings retain the original price',()=>{
 const fs=Array.from({length:12},(_,i)=>({...f,id:i,quotes:[{...quote,id:String(i),expires:i===5?'2026-11-27':start}]}));
 assert.equal(ranking(fs,'total','ft','rate',-250,now).length,10);
 assert.ok(ranking(fs,'total','ft','rate',-250,now).every(r=>r.f.id!==5));
 assert.equal(ranking(fs,'total','ft','rate',-650,now).length,0);
 const batches=snapshots([f],now);assert.equal(batches.length,6);assert.ok(batches.every(b=>b.cards[0].position===1&&b.cards[0].id===quote.id));
 assert.deepEqual(snapshots([f],Date.parse(start)),[]);
});
test('overtime reconciles; H2 is Q3+Q4; decimal returns keep original precision; tied ML holds',()=>{
 const g={id:5,home_team:{id:1},visitor_team:{id:2},datetime:start,status_state:'final',postponed:false,period:5,home_team_score:111,visitor_team_score:108,home_ot1:11,visitor_ot1:8};
 for(let n=1;n<=4;n++){g['home_q'+n]=25;g['visitor_q'+n]=25;}
 const e={...quote,home:1,away:2,game_id:5,start,decimal:1.913,odds:-110,line:207};
 assert.equal(evaluateTeam(e,g,'FINAL_CON_OT').value,219);assert.equal(evaluateTeam(e,g,'SIN_OT').result,'loss');
 assert.ok(Math.abs(evaluateTeam(e,g,'FINAL_CON_OT').net-.913)<1e-10);
 assert.equal(evaluateTeam({...e,period:'h2'},g,'FINAL_CON_OT').value,100);
 assert.equal(evaluateTeam({...e,market:'moneyline',side:'home',line:null},g,'SIN_OT'),null);
 assert.equal(evaluateTeam(e,{...g,home_q1:-1},'FINAL_CON_OT'),null);
 assert.equal(evaluateTeam(e,{...g,id:7},'FINAL_CON_OT'),null);
 assert.equal(summarizeTeam([],1).pf,null);
});
test('archive has unique final identities and separate quarantine',()=>{
 assert.equal(new Set(prior.games.map(g=>g[0])).size,1321);assert.equal(prior.games.length+prior.excluded.length,1322);
});

import {displayTeamLine,teamMatchSamples,teamRivalEvidence,teamMarketAlternatives} from '../src/lib/nba/team-sheets/analysis.mjs';
test('NBA market views share H2H and alternatives without altering ranking or tracker',()=>{
 const old={...history[0],id:99,h:[25,25,25,25],a:[25,25,25,25]};
 const f2={...f,history:[history[0]],previous:[old]};
 const q={...quote,market:'spread',line:1.5,side:'home',captured:new Date(now-60000).toISOString(),book:'Archive'};
 const fx={...f2,quotes:[q]};
 assert.equal(displayTeamLine('spread',1.5),'+1.5');
 assert.equal(displayTeamLine('spread',-1.5),-1.5);
 assert.equal(teamMatchSamples(fx,q)[3].hits,1);
 assert.equal(teamRivalEvidence(fx,q)[0].stats.n,1);
 assert.equal(teamRivalEvidence(fx,q)[2].stats.n,2);
 const a=teamMarketAlternatives(fx,q,now);
 assert.equal(a[0].price,-110);
 assert.equal(a.find(x=>x.quote.market==='moneyline').price,null);
 assert.equal(a.find(x=>x.quote.market==='moneyline').rival[2].stats.ties,1);
 assert.equal(assess(fx,q).rate,null);
});
