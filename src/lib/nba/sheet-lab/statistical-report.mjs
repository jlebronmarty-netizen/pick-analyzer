import {summarize} from './statistical-v1.mjs';
export const tops=[1,3,5,7,10];
export function limits(day,grain){
 const start=new Date(day+'T12:00:00Z');
 if(grain==='all')return [];
 if(grain==='week')start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);
 if(grain==='month')start.setUTCDate(1);
 const end=new Date(start);
 if(grain==='month')end.setUTCMonth(end.getUTCMonth()+1);
 else end.setUTCDate(end.getUTCDate()+(grain==='week'?7:1));
 return [start,end].map(d=>d.toISOString().slice(0,10));
}
function counts(rows,key){
 const map=new Map();
 for(const row of rows)map.set(row[key],1+(map.get(row[key])??0));
 return map;
}
const largest=map=>Array.from(map.values()).reduce((a,b)=>Math.max(a,b),0);
// Conservative two-way clustered ratio variance. Add the two one-way variances
// without subtracting the game-player intersections. Suppress sparse clusters.
function interval(rows,metric){
 const subset=rows.filter(r=>r.result==='win'||r.result==='loss'||(metric==='roi'&&r.result==='push'));
 const n=subset.length,y=r=>metric==='roi'?r.net:Number(r.result==='win');
 if(!n||counts(subset,'day_local').size<10)return null;
 const mean=subset.reduce((s,r)=>s+y(r),0)/n;
 let variance=0;
 for(const key of ['game_id','player_id']){
  const groups=counts(subset,key),k=groups.size;
  if(k<30||largest(groups)/n>.2)return null;
  const scores=new Map();
  for(const r of subset)scores.set(r[key],(scores.get(r[key])??0)+y(r)-mean);
  variance+=Array.from(scores.values()).reduce((s,x)=>s+x*x,0)*k/(k-1)/(n*n);
 }
 if(!variance)return null;
 const width=2.045*Math.sqrt(variance);
 return metric==='roi'?[mean-width,mean+width]:[Math.max(0,mean-width),Math.min(1,mean+width)];
}
export function describe(rows){
 const a=summarize(rows),games=counts(rows,'game_id'),players=counts(rows,'player_id');
 const unique=new Set(rows.map(e=>JSON.stringify([e.game_id,e.player_id,e.market,e.period,e.side,Number(e.line),e.book])));
 const byDay=new Map();
 for(const r of rows){
  if(!byDay.has(r.day_local))byDay.set(r.day_local,[]);
  byDay.get(r.day_local).push(r);
 }
 let stake=0,net=0;
 const series=[...byDay.keys()].sort().map(day=>{
  const part=summarize(byDay.get(day));net+=part.net;stake+=part.stake;
  return {day,net:stake?net:null,roi:stake?net/stake:null};
 });
 return {...a,unique:unique.size,games:games.size,players:players.size,gameShare:rows.length?largest(games)/rows.length:null,
 playerShare:rows.length?largest(players)/rows.length:null,coverage:a.entries?(a.entries-a.pending)/a.entries:null,
 accuracyCI:interval(rows,'accuracy'),roiCI:interval(rows,'roi'),series};
}
