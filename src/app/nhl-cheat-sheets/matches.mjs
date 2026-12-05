import {rankThresholds,displayLine,rivalEvidence} from './windows.mjs';
import {fraction,playerRows} from '@/lib/cheat-sheets/coincidencias.mjs';
export function hockeyMatches(data,mode){
 const rows=[];
 for(const game of data.games){
  if(!game.fixture)continue;
  const {fixture:detail,...fixture}=game;
  if(mode==='players'){
   for(const team of Object.values(detail.teams)){
    const stats=(hist,key)=>(hist??[]).map(g=>g?.[key]??[]);
    for(const [key,thresholds] of [['skaters',[['s',2,'tiros a puerta'],['g',1,'gol'],['a',1,'asistencia']]],['goalies',[['saves',25,'atajadas']]]]){
     rows.push(...playerRows(fixture,team.abbrev,stats(team.history,key),stats(team.direct,key),thresholds));
    }
   }
   continue;
  }
  for(const q of data.prices.filter(q=>q.id===game.id&&['ml','spread','total'].includes(q.market))){
   const windows=['5','10','direct10'].map(window=>rankThresholds([game],[q],q.market,'all',window,'frequency',true)[0]);
   if(!windows[1])continue;
   const conditions=windows[1].conditions.map(c=>({label:c.name,ok:c.pass}));
   const parts=windows.map((r,i)=>fraction(['L5','L10','H2H L10 (índice, mínimo 5)'][i],r?.hits??0,r?.n??0));
   if(!parts[2].n){
    const [current,,expanded]=rivalEvidence(game,q);
    if(expanded.stats?.n)parts[2].note=expanded.stats.hits+'/'+expanded.stats.n+' · muestra pequeña, no puntúa';
    else if(current.stats?.n)parts[2].note='historial actual observado '+current.stats.hits+'/'+current.stats.n+' · ventana no verificable, no puntúa';
   }
   parts.push(fraction('Condiciones',conditions.filter(c=>c.ok).length,conditions.filter(c=>c.ok!=null).length));
   rows.push({fixture,key:[game.id,q.market,q.line,q.side].join('|'),title:({home:game.home,away:game.away,over:'Más de',under:'Menos de'}[q.side])+' '+displayLine(q),context:({ml:'Moneyline',spread:'Puck line',total:'Total'}[q.market])+' · Partido completo · Circa '+(q.price>0?'+':'')+q.price,parts,conditions,quote:q,expires:q.expiresAt});
  }
 }
 return rows;
}
// Do not serialize player box scores and matchup arrays into each market card.
export function hockeyMarketDetails(data) {
 const compact=t=>({
  season:t.season,homeRecord:t.homeRecord,awayRecord:t.awayRecord,goalie:t.goalie,rest:t.rest,injuries:t.injuries,
  abbrev:t.abbrev,history:(t.history??[]).map(score),direct:(t.direct??[]).map(score),priorMeetings:(t.priorMeetings??[]).map(score)
 });
 function score(g){if(!g)return null;const {id,date,opp,score,against,goals,allowed,ending,finish}=g;return {id,date,opp,score,against,goals,allowed,ending,finish};}
 return Object.fromEntries(data.games.filter(g=>g.fixture?.teams?.home&&g.fixture?.teams?.away).map(g=>[g.id,{
  game:{id:g.id,home:g.home,away:g.away,fixture:{teams:{home:compact(g.fixture.teams.home),away:compact(g.fixture.teams.away)}}},
  prices:data.prices.filter(q=>q.id===g.id)
 }]));
}
