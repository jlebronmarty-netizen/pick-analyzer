// Empirical history only. Missing matches do not count as losses or zero scores.
export function reviewLine(history,line,{asOf,side='over',milestone=false,limit=10}){
 if(!Number.isFinite(line)||!['over','under'].includes(side)||!Number.isInteger(limit)||limit<=0||!Number.isFinite(Date.parse(asOf)))throw Error('INVALID_INPUT');
 const verified=new Map();
 for(const game of history){
  if(!game.id||!(game.minutes>0)||!Number.isFinite(game.value)||!(Date.parse(game.known)<Date.parse(asOf))||!(Date.parse(game.tip)<Date.parse(game.known)))continue;
  const previous=verified.get(game.id);
  if(previous&&(previous.value!==game.value||previous.minutes!==game.minutes||previous.tip!==game.tip))throw Error('CONFLICTING_FINAL');
  verified.set(game.id,game);
 }
 const games=[...verified.values()].sort((a,b)=>Date.parse(b.tip)-Date.parse(a.tip)||String(a.id).localeCompare(String(b.id))).slice(0,limit);
 const wins=games.filter(g=>side==='over'?(milestone?g.value>=line:g.value>line):(milestone?g.value<=line:g.value<line)).length;
 const pushes=milestone?0:games.filter(g=>g.value===line).length;
 return {games:games.length,wins,pushes,losses:games.length-wins-pushes,frequency:games.length>pushes?wins/(games.length-pushes):null};
}
