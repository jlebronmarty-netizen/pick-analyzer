// Frozen research rule from the A/B comparison. Both event date and receipt date
// must precede the prediction day in UTC, as in the retrospective benchmark.
export function teamPoints(game,history,decisionAt){
 const at=Date.parse(decisionAt),tip=Date.parse(game.scheduled_at),capture=Date.parse(game.captured_at);
 if(!Number.isFinite(at)||!(capture<=at&&at<tip)||game.status!=='SCHEDULED'||game.time_verified!==true||!game.home_id||!game.away_id||game.home_id===game.away_id)return [];
 const cutoff=new Date(at).toISOString().slice(0,10),seen=new Map(),excluded=new Set();
 for(const g of history){
  if(!g.event_id||g.event_id===game.event_id||g.sport!==game.sport||g.season!==game.season||g.status!=='FINAL'||g.outcome_validation!=='PASS'||!g.time_verified||!g.home_id||!g.away_id||g.home_id===g.away_id||
   !(Date.parse(g.scheduled_at)<Date.parse(g.captured_at)&&Date.parse(g.captured_at)<Date.parse(cutoff+'T00:00:00Z'))||
   ![g.home_score,g.away_score].every(x=>Number.isSafeInteger(x)&&x>=0))continue;
  const prev=seen.get(g.event_id);
  if(prev&&['home_id','away_id','home_score','away_score','scheduled_at'].some(k=>prev[k]!==g[k]))excluded.add(g.event_id);
  else if(!prev)seen.set(g.event_id,g);
 }
 const rows=[...seen.values()].filter(g=>!excluded.has(g.event_id)).sort((a,b)=>a.scheduled_at.localeCompare(b.scheduled_at)||a.event_id.localeCompare(b.event_id));
 function scores(team,against){
  return rows.filter(g=>[g.home_id,g.away_id].includes(team)).map(g=>({id:g.event_id,value:(g.home_id===team)!==against?g.home_score:g.away_score}));
 }
 return [game.home_id,game.away_id].flatMap((team,i)=>{
  const own=scores(team,false).slice(-5),opp=scores(i?game.home_id:game.away_id,true);
  if(own.length<2||opp.length<2)return [];
  const recent=own.reduce((s,r,j)=>s+(j+1)*r.value,0)/(own.length*(own.length+1)/2);
  return [{id:'TEAM_POINTS_OPP_V1:'+game.event_id+':'+team,team,event:game.event_id,decisionAt,tip:game.scheduled_at,
   projection:(recent+opp.reduce((s,r)=>s+r.value,0)/opp.length)/2,
   ownIds:own.map(r=>r.id),opponentIds:opp.map(r=>r.id),official:false}];
 });
}
