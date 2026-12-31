// Worker contract for isolated replay. The production adapter must implement
// atomic freeze-and-receipt, guard its clock inside the transaction, and support
// timeouts on every call. A missing readiness prerequisite never widens scope.
export async function oneCycle({runId,authorizedId,io,plan,now=Date.now,timeout=75000}){
 if(!runId||runId!==authorizedId)return {state:'OUTSIDE_SLOT'};
 const deadline=now()+Math.min(75000,timeout);
 const budget=()=>{const ms=deadline-now();if(ms<=0)throw Error('BUDGET');return AbortSignal.timeout(ms)};
 let written=0,excluded=0,incidents=0,retries=0;
 try{
  await io.register(runId,budget());
  for(;;){
   const p=await io.nextPending(runId,budget());if(!p)break;
   const last=Math.min(Date.parse(p.created_at)+600000,Date.parse(p.scheduled_at)-3600000);
   const eligible=Number.isFinite(last)&&now()<=last;
   const proposal=eligible?await plan(p,budget()):null;
   const action=!eligible||now()>last?{state:'INCIDENT',reason:'WINDOW_EXPIRED'}:
    proposal?.record?{state:'FROZEN',record:proposal.record}:
    {state:'EXCLUDED',reason:proposal?.reason||'NO_VALID_MODEL_OUTPUT'};
   try{
    const result=await io.commit({runId,id:p.id,action,last},budget());
    if(result==='FROZEN')written++;if(result==='EXCLUDED')excluded++;if(result==='INCIDENT')incidents++;
   }catch(e){
    // Re-read the durable receipt on an ambiguous commit. Never recreate a
    // forecast outside its window, even if the previous write lost its reply.
    if(++retries>2||now()>=deadline)throw e;
   }
  }
  const audit=await io.reconcile(runId,budget());
  return {state:audit.pending||audit.missing||audit.changed||audit.duplicates?'INCOMPLETE':'RECONCILED',audit,written,excluded,incidents,retries};
 }catch(e){return {state:'INCOMPLETE',reason:e.message,written,excluded,incidents,retries};}
}
