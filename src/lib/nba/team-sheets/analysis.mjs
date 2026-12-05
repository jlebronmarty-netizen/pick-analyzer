import {reconciledPeriods,verifiedArchivedPlayerFinal} from '../decision-archived-final-core.mjs';
import {readableWindow} from '../decision-integrity.mjs';
import {inOddsBand} from '../cheat-ranking.mjs';
export const markets={moneyline:'Moneyline',spread:'Spread',total:'Total',team_total_home:'Total local',team_total_away:'Total visitante',alternate_spread:'Spread alternativo',alternate_total:'Total alternativo',parity:'Odd/Even'};
export const periods={ft:'Partido completo',h1:'Primera mitad',h2:'Segunda mitad',q1:'Primer cuarto',q2:'Segundo cuarto',q3:'Tercer cuarto',q4:'Cuarto cuarto'};
export const methods={rate:'Frecuencia histórica',conditions:'Condiciones favorables',gap:'Brecha en puntos',pct:'Brecha porcentual',projection_five:'Proyección L5',projection_ten:'Proyección L10'};
const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
const validInt=n=>Number.isSafeInteger(n)&&n>=0;
export function score(g,p){
 const f=q=>p==='ft'?q.reduce((a,b)=>a+b,0):p==='h1'?q[0]+q[1]:p==='h2'?q[2]+q[3]:q[Number(p.slice(1))-1];
 return [f(g.h),f(g.a)];
}
export function boxTotals(g,c){
 if(!verifiedArchivedPlayerFinal({context:c,final:g,providerGameId:g.id,allowPartialComponents:true}))return null;
 const totals=id=>{
  const rows=c.player_stats.data.filter(r=>r.team.id===id && parseInt(r.min,10)+Number(String(r.min).split(':')[1]??0)/60>0);
  const stats={};
  for(const k of ['fgm','fga','fg3m','fg3a','ftm','fta','reb','ast','stl','blk','turnover','oreb']){
   const values=rows.map(r=>r[k]);stats[k]=values.length&&values.every(validInt)?values.reduce((a,b)=>a+b,0):null;
  }
  for(const [m,a] of [['fgm','fga'],['fg3m','fg3a'],['ftm','fta']])if(stats[m]>stats[a]||stats[m]===null||stats[a]===null)stats[m]=stats[a]=null;
  return stats;
 };
 return [totals(g.home_team.id),totals(g.visitor_team.id)];
}
export function summarizeTeam(rows,id,p='ft'){
 let w=0,l=0;const pf=[],pa=[],fields={};let poss=0,mins=0,op=0,dp=0,paired=0;
 for(const g of rows){
  const home=g.home===id,i=home?0:1,s=score(g,p),against=1-i;
  pf.push(s[i]);pa.push(s[against]);w+=Number(s[i]>s[against]);l+=Number(s[i]<s[against]);
  if(!g.box||p!=='ft')continue;
  const own=g.box[i],opponent=g.box[against];
  for(const k of ['reb','ast','stl','blk','turnover'])if(validInt(own[k]))(fields[k]??=[]).push(own[k]);
  for(const [k,m,a] of [['fg','fgm','fga'],['three','fg3m','fg3a'],['ft','ftm','fta']])if(validInt(own[m])&&validInt(own[a]))(fields[k]??=[]).push([own[m],own[a]]);
  const possession=b=>['fga','fta','oreb','turnover'].every(k=>validInt(b[k]))?b.fga+.44*b.fta-b.oreb+b.turnover:null;
  const left=possession(own),right=possession(opponent);
  if(left>0&&right>0){paired++;poss+=(left+right)/2;mins+=48+5*(g.h.length-4);op+=s[i];dp+=s[against];}
 }
 const values={};
 for(const [k,v] of Object.entries(fields)){
  if(Array.isArray(v[0])){const attempts=v.reduce((s,x)=>s+x[1],0);values[k]=[attempts?100*v.reduce((s,x)=>s+x[0],0)/attempts:null,v.length];}
  else values[k]=[avg(v),v.length];
 }
 for(const [k,v] of Object.entries({off:100*op/poss,def:100*dp/poss,net:100*(op-dp)/poss,pace:48*poss/mins}))values[k]=[paired?v:null,paired];
 return {n:rows.length,w,l,ties:rows.length-w-l,pf:avg(pf),pa:avg(pa),diff:pf.length?avg(pf)-avg(pa):null,values};
}
export function valueOf(g,id,q){
 const [h,a]=score(g,q.period),home=g.home===id;
 if(q.market==='spread'||q.market==='moneyline')return home?h-a:a-h;
 if(q.market==='total')return h+a;
 return home?h:a;
}
const difference=(v,q)=>q.market==='moneyline'?v:q.market==='spread'?v+q.line:(q.side==='under'?-1:1)*(v-q.line);
export function reference(v,q){const d=difference(v,q);return d===0?'push':d>0?'win':'loss';}
export function displayTeamLine(market,line){
 return market==='spread'||market==='alternate_spread' ? (line>0?'+'+line:line??'') : line??'';
}
// Read-only evidence for the UI; do not change assess/ranking or tracker enrollment.
function sampleForMarket(games,id,q){
 const grades=games.map(g=>valueOf(g,id,q)).filter(Number.isFinite).map(v=>reference(v,q));
 const ties=grades.filter(v=>v==='push').length;
 return {hits:grades.filter(v=>v==='win').length,n:grades.length-ties,ties};
}
function marketWindows(f,q){
 const id=q.side==='away'||q.market==='team_total_away'?f.away:f.home,other=id===f.home?f.away:f.home;
 const involves=(g,t)=>g.home===t||g.away===t;
 const own=f.history.filter(g=>involves(g,id)),opp=f.history.filter(g=>involves(g,other));
 const unique=games=>Array.from(new Map(games.map(g=>[g.id,g])).values());
 const recent=n=>q.market==='total'?unique([...own.slice(0,n),...opp.slice(0,n)]):own.slice(0,n);
 const venue=(games,t)=>games.filter(g=>(g.home===t)===(f.home===t)).slice(0,10);
 const current=own.filter(g=>involves(g,other)).slice(0,10),prior=(f.previous??[]).filter(g=>involves(g,id)&&involves(g,other)).slice(0,10);
 return {id,recent5:recent(5),recent10:recent(10),venue:q.market==='total'?unique([...venue(own,id),...venue(opp,other)]):venue(own,id),current,prior,combined:unique([...current,...prior])};
}
export function teamMatchSamples(f,q){
 const w=marketWindows(f,q);
 return [['Forma L5',w.recent5],['Forma L10',w.recent10],['Localía',w.venue],['Contra el rival · temporada actual',w.current],['Contra el rival · temporada anterior',w.prior]].map(([label,games])=>({label,...sampleForMarket(games,w.id,q)}));
}
export function teamRivalEvidence(f,q){
 const w=marketWindows(f,q);
 return [['Temporada actual (hasta 10)',w.current],['H2H L5 · archivo disponible',w.combined.slice(0,5)],['H2H L10 · archivo disponible',w.combined.slice(0,10)],['Temporada anterior · archivo disponible',w.prior]].map(([label,games])=>({label,stats:sampleForMarket(games,w.id,q)}));
}
export function teamMarketAlternatives(f,q,now){
 const supported=['moneyline','spread','total','team_total_home','team_total_away'];
 if(!supported.includes(q.market)||!periods[q.period]||!(Date.parse(f.start)>now))return [];
 const active=x=>Number.isInteger(x.odds)&&Math.abs(x.odds)>=100&&x.odds>=-650&&Date.parse(x.captured)<=now&&Date.parse(x.expires)>now;
 if(!active(q))return [];
 const same=x=>x.period===q.period&&x.book===q.book&&x.side===q.side&&(x.market===q.market||(['moneyline','spread'].includes(q.market)&&['moneyline','spread'].includes(x.market)));
 const rows=[],seen=new Set();
 const add=(x,priced,original=false)=>{
  if(x.market!=='moneyline'&&(!Number.isFinite(x.line)||(!['spread'].includes(x.market)&&x.line<=0)))return;
  const key=x.market+'|'+(x.market==='moneyline'?null:x.line);
  if(seen.has(key))return;seen.add(key);
  rows.push({quote:x,price:priced?x.odds:null,original,samples:teamMatchSamples(f,x),rival:teamRivalEvidence(f,x)});
 };
 add(q,true,true);
 for(const x of f.quotes)if(same(x)&&active(x))add(x,true);
 if(q.market==='moneyline'||q.market==='spread'){
  add({...q,market:'moneyline',line:null,odds:null},false);
  if(q.market==='spread')add({...q,line:q.line+5,odds:null},false);
  else {add({...q,market:'spread',line:5.5,odds:null},false);add({...q,market:'spread',line:-5.5,odds:null},false);}
 }else add({...q,line:q.line+(q.side==='under'?5:-5),odds:null},false);
 return rows;
}
export function original(g,id,q){
 if(q.period!=='ft'||!g.original||!['spread','total'].includes(q.market))return null;
 const line=q.market==='spread'?g.original[0]:g.original[1];
 if(!Number.isFinite(line))return null;
 const signed=q.market==='spread'&&g.home!==id?-line:line;
 return {line:signed,result:reference(valueOf(g,id,q),{...q,line:signed}),captured:g.original[2]};
}
const pct=results=>{const graded=results.filter(x=>x==='win'||x==='loss');return graded.length?graded.filter(x=>x==='win').length/graded.length:null;};
export function assess(f,q,n=10){
 const id=q.side==='away'||q.market==='team_total_away'?f.away:f.home,other=id===f.home?f.away:f.home;
 const own=f.history.filter(g=>g.home===id||g.away===id),opp=f.history.filter(g=>g.home===other||g.away===other);
 const enough=f.valid&&own.length>=n&&opp.length>=n;
 const sample=(list,count)=>list.slice(0,count);
 const unique=gs=>Array.from(new Map(gs.map(g=>[g.id,g])).values());
 const sampleFor=(size)=>q.market==='total'?unique([...sample(own,size),...sample(opp,size)]):sample(own,size);
 const group=sampleFor(n),rate=pct(group.map(g=>reference(valueOf(g,id,q),q)));
 const project=size=>{
  if(!f.valid||own.length<size||opp.length<size)return null;
  const a=summarizeTeam(own.slice(0,size),id,q.period),b=summarizeTeam(opp.slice(0,size),other,q.period);
  const scored=(a.pf+b.pa)/2,allowed=(a.pa+b.pf)/2;
  return ['spread','moneyline'].includes(q.market)?scored-allowed:q.market==='total'?scored+allowed:scored;
 };
 const l5=project(5),l10=project(10),expected=l10==null?null:.4*l5+.6*l10;
 const gap=expected==null?null:difference(expected,q);
 const head=own.filter(g=>[g.home,g.away].includes(other)).slice(0,10);
 const venue=own.filter(g=>(g.home===id)===(f.home===id)).slice(0,10);
 const frequency=gs=>gs.length>=5?pct(gs.map(g=>reference(valueOf(g,id,q),q))):null;
 const testRate=x=>x===null?null:x>.5;
 const originalValues=group.map(g=>original(g,id,q)?.result).filter(Boolean);
 const recent=summarizeTeam(own.slice(0,n),id),rival=summarizeTeam(opp.slice(0,n),other);
 const conditions={'Frecuencia L5':testRate(frequency(sampleFor(5))),'Frecuencia L10':enough?testRate(rate):null,
 'Proyección frente a línea':gap==null?null:gap>0,'Enfrentamientos directos':testRate(frequency(head))};
 if(q.market!=='total')conditions['Rendimiento en su sede']=testRate(frequency(venue));
 if(q.market==='spread'||q.market==='total')conditions['Líneas originales']=originalValues.length>=5?testRate(pct(originalValues)):null;
 if(q.market==='moneyline'||q.market==='spread'){
  conditions['Eficiencia neta']=recent.values.net[1]>=5&&rival.values.net[1]>=5?recent.values.net[0]>rival.values.net[0]:null;
  conditions['Ventaja de descanso']=Number.isInteger(f.rest[id])&&Number.isInteger(f.rest[other])?f.rest[id]>f.rest[other]:null;
  const starters=f.availability?.lineups?.filter(x=>x.team===id&&/^(confirmed|official)$/i.test(x.status)&&x.players.length===5)??[];
  conditions['Titulares confirmados sin bajas informadas']=starters.length===1&&Array.isArray(f.availability?.injuries)?
    !f.availability.injuries.some(x=>x.team===id&&/^(out|inactive)$/i.test(x.status)):null;
 }else if(q.market==='total'){
  const enoughPace=recent.values.pace[1]>=5&&rival.values.pace[1]>=5;
  const efficiency=recent.values.off[1]>=5&&rival.values.off[1]>=5;
  conditions['Ritmo y eficiencia frente al total']=enoughPace&&efficiency&&q.period==='ft'?difference((recent.values.pace[0]+rival.values.pace[0])/2*(recent.values.off[0]+rival.values.off[0]+recent.values.def[0]+rival.values.def[0])/200,q)>0:null;
 }
 const tests=Object.values(conditions),ev=tests.filter(x=>x!=null).length;
 const scores={rate:enough?rate:null,conditions:enough&&ev>=3?tests.filter(Boolean).length:null,gap:enough&&q.market!=='moneyline'?gap:null,
 pct:enough&&['total','team_total_home','team_total_away'].includes(q.market)&&q.line>0?gap/q.line:null,
 projection_five:l5==null?null:difference(l5,q),projection_ten:l10==null?null:difference(l10,q)};
 return {scores,rate:enough?rate:null,n:group.length,conditions,ev,l5,l10,gap};
}
export function ranking(fixtures,market,period,method,band,at){
 const rows=[];
 for(const f of fixtures)for(const q of f.quotes){
  if(q.market!==market||q.period!==period||!inOddsBand(q.odds,band)||Date.parse(q.expires)<=at||Date.parse(f.start)<=at||f.state!=='scheduled')continue;
  const a=assess(f,q);
  if(Number.isFinite(a.scores[method]))rows.push({f,q,a});
 }
 return rows.sort((a,b)=>b.a.scores[method]-a.a.scores[method]||b.a.ev-a.a.ev||b.q.odds-a.q.odds||a.q.id.localeCompare(b.q.id)).slice(0,10);
}
export function historicalRow(g,box,original){
 const s=reconciledPeriods(g);
 if(!s||!Number.isInteger(g.period)||g.period<4||g.period>7||![g.id,g.home_team?.id,g.visitor_team?.id].every(Number.isSafeInteger)||g.status_state!=='final'||g.postponed||g.home_team?.id===g.visitor_team?.id)return null;
 const periods=Array.from({length:g.period-4},(_,i)=>i+1);
 return {id:g.id,start:g.datetime,home:g.home_team.id,away:g.visitor_team.id,season:g.season,postseason:g.postseason,
 h:[...s.home,...periods.map(n=>g['home_ot'+n])],a:[...s.away,...periods.map(n=>g['visitor_ot'+n])],box,original};
}
export function validWindows(e){return Boolean(e?.home&&e?.away&&readableWindow(e.home)&&readableWindow(e.away));}
