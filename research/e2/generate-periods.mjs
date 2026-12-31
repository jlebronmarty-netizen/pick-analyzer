import {readFileSync} from 'node:fs';
import {periodLedger} from './period-ledger.mjs';
const read=p=>JSON.parse(readFileSync(p));
const history=read(process.argv[2]), quotes=read(process.argv[3]),ledger=periodLedger(':memory:');
const pts=(scores,period)=>{const end=period==='h1'?2:period==='h2'?4:Number(period[1]),begin=period==='h1'?0:period==='h2'?2:end-1;return scores[end].map((n,i)=>n-(begin?scores[begin][i]:0))};
const avg=a=>a.reduce((a,b)=>a+b,0)/a.length;
for(const q of quotes){
 if(!q.matchup||q.period==='h2')continue; // No authenticated second-half overtime convention.
 const teams=q.matchup.split(' @ ');
 if(teams.length!==2)continue;
 const samples=teams.map(t=>history.filter(g=>g.matchup.split(' @ ').includes(t)&&Date.parse(g.captured_at)<Date.parse(q.at)&&g.game_id!==q.game).sort((a,b)=>Date.parse(b.tip)-Date.parse(a.tip)).slice(0,10).map(g=>{
    const i=g.matchup.split(' @ ')[0]===t?1:0,points=pts(g.scores,q.period);return [points[i],points[1-i]];}));
 if(samples.some(a=>a.length<3))continue;
 const [away,home]=samples.map((h,i)=>(avg(h.map(v=>v[0]))+avg(samples[1-i].map(v=>v[1])))/2);
 const margin=home-away;
 const projection=q.market==='moneyline'||q.market==='spread'?margin:q.market==='total'?home+away:q.market==='team_total_home'?home:away;
 const {game,book,period,market,side,quoteAt,at,tip}=q;
 const f={game,book,period,market,side,quoteAt,at,tip,id:'private-rival-'+q.id,version:'period-offense-defense-v1',projection,odds:Number(q.odds),line:q.line===null?null:Number(q.line)};
 // Exercise observed contract regardless of direction; keep favorability separate.
 const edge=q.market==='moneyline'?(q.side==='home'?margin:-margin):q.market==='spread'?(q.side==='home'?margin:-margin)+f.line:(projection-f.line)*(q.side==='over'?1:-1);
 ledger.freeze(f);ledger.freeze(f);
 const regulation=Object.values(q.scores).map((v,i,a)=>v.map((n,j)=>n-(i?a[i-1][j]:0)));
 const grade=ledger.settle(f.id,{game:q.game,tip:q.tip,at:q.receipt,source:'end-period PBP archive',regulation,ot:[],status:'FINAL'});
 console.log(JSON.stringify({period:q.period,market:q.market,quote:q.id,game:q.game,projection,favorable:edge>0,grade,agrees:grade===q.reported.toUpperCase(),n:samples.map(a=>a.length)}))
}
ledger.close();
