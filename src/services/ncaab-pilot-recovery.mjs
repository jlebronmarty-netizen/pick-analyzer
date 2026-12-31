// Start independently before the authorized natural run. The caller supplies
// the run-specific database client. No production cron or schedule is installed.
import {setTimeout as delay} from 'node:timers/promises';
import {consumeNcaabPilot} from './ncaab-single-cycle-pilot.mjs';
export async function superviseNcaabSlot({runId,opens,closes,db,clock=Date.now,wait=delay,consume=consumeNcaabPilot,record}){
 if(!runId||!Number.isFinite(opens)||!Number.isFinite(closes)||closes<=opens||closes-opens>600000)throw Error('INVALID_SLOT');
 let attempts=0,last;
 while(clock()<closes){
  if(clock()<opens){await wait(Math.min(5000,opens-clock()));continue}
  const budget=Math.min(75000,closes-clock());
  try{last=await consume(db,runId,{now:clock,budget})}
  catch(e){last={state:'INCOMPLETE',error:e.message}}
  attempts++;await record({runId,at:new Date(clock()).toISOString(),attempts,result:last});
  // Keep observing an empty or temporarily completed inbox until the slot
  // closes: another original from the same natural run may still be committed.
  if(clock()<closes)await wait(Math.min(5000,closes-clock()));
 }
 return {runId,attempts,last,closed:true};
}
