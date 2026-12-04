import {rankThresholds} from './windows.mjs';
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
   const parts=windows.map((r,i)=>fraction(['L5','L10','Contra el rival'][i],r?.hits??0,r?.n??0));
   parts.push(fraction('Condiciones',conditions.filter(c=>c.ok).length,conditions.filter(c=>c.ok!=null).length));
   rows.push({fixture,key:[game.id,q.market,q.line,q.side].join('|'),title:({home:game.home,away:game.away,over:'Más de',under:'Menos de'}[q.side])+' '+(q.market==='spread'&&q.line>0?'+'+q.line:(q.line??'')),context:({ml:'Moneyline',spread:'Puck line',total:'Total'}[q.market])+' · Partido completo · Circa '+(q.price>0?'+':'')+q.price,parts,conditions,expires:q.expiresAt});
  }
 }
 return rows;
}