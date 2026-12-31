import {loadNcaafSchedules} from '../../src/lib/edge-lab/ncaaf-sources.mjs';
const results=await loadNcaafSchedules({deadlineMs:325000});
console.log('CALENDAR',JSON.stringify({cut:results.captured_at,coverage:results.coverage,requests:results.requests,groups:results.conferences.length,conflicts:results.conflicts,errors:results.errors.slice(0,4),provisional:results.excluded.length,final:results.events.filter(e=>e.outcome_validation==='PASS').length}));
const games=['401874429','401874396','401874430','401874431'];
for(const id of games){
 const response=await fetch('https://site.api.espn.com/apis/site/v2/sports/football/college-football/summary?event='+id,{signal:AbortSignal.timeout(12000)});
 if(!response.ok){console.log('BOWL',id,response.status);continue}
 const game=(await response.json()).header?.competitions?.find(g=>g.id===id);
 console.log('BOWL',JSON.stringify({id,tip:game?.date,state:game?.status?.type?.name,teams:game?.competitors?.map(t=>[t.team.id,t.homeAway,game.status?.type?.completed?t.score:null])}));
}
if(!results.coverage.complete||results.conflicts.length)process.exitCode=1;
