import 'server-only';
import {supabaseAdmin as db} from '@/lib/supabase-admin';
import {pages} from '@/lib/archive-keyset.mjs';
import {ncaabVerifiedHistoricalResult,planNcaabCalibrationShadow} from '@/lib/ncaab-prospective-calibration-core.mjs';

// The inbox includes only original, recent forecasts linked to a persisted run.
// Retries consult the same durable originals and skip already-frozen primary keys.
export async function runNcaabProspectiveCalibrationShadow(_core:unknown){
 const stats={providerCalls:0,written:0,examined:0,history:0,readCalls:0,reasons:{} as Record<string,number>};
 if(process.env.NCAAB_CALIBRATION_SHADOW_ENABLED!=='true')return {...stats,status:'DISABLED'};
 const start=Date.now(),deadline=start+75_000,cut=new Date(start).toISOString();
 function scan(name:string,size:number){
  return pages(async(after:string,batch:number)=>{
   stats.readCalls++;
   return await db.rpc(name,{cut,after_id:after,batch}).abortSignal(AbortSignal.timeout(Math.max(1,Math.min(15000,deadline-Date.now()))));
  },size,deadline);
 }
 const history:any[]=[];
 let loaded=false;
 try{
  for await(const incoming of scan('ncaab_calibration_inbox_v2',100)){
   if(!loaded){
    for await(const page of scan('ncaab_calibration_pairs_v2',500)){
     for(const pair of page){
      const row=ncaabVerifiedHistoricalResult(pair.p,pair.o);
      if(row.status==='VERIFIED_PAST_FINAL')history.push(row);
     }
    }
    stats.history=history.length;loaded=true;
   }
   // Commit each decision before processing the next expensive history digest.
   for(const prediction of incoming){
    if(Date.now()>=deadline)throw Error('CYCLE_BUDGET');
    const decisionAt=new Date().toISOString();
    const plan=planNcaabCalibrationShadow({prediction,decisionAt,history,captureFullEvidence:true});
    stats.examined++;
    if(!('record' in plan)){const key=plan.reason??'UNKNOWN';stats.reasons[key]=(stats.reasons[key]??0)+1;continue;}
    const readyAt=Date.now();
    if(readyAt>=deadline)throw Error('CYCLE_BUDGET');
    if(readyAt-Date.parse(prediction.created_at)>600000||Date.parse(prediction.scheduled_at)-readyAt<3600000){
     stats.reasons.EXPIRED_DURING_CALCULATION=(stats.reasons.EXPIRED_DURING_CALCULATION??0)+1;
     continue;
    }
    const saved=await db.from('ncaab_calibration_shadow_v1').upsert(plan.record,{onConflict:'id',ignoreDuplicates:true})
     .select('id').abortSignal(AbortSignal.timeout(Math.max(1,Math.min(15000,deadline-Date.now()))));
    if(saved.error||!Array.isArray(saved.data))throw Error('FREEZE_UNCONFIRMED');
    stats.written+=saved.data.length;
   }
  }
  return {...stats,status:stats.written?'FROZEN_RESEARCH_ONLY':stats.examined?'NO_NEW_VALID_FREEZES':'NO_FRESH_FROZEN_FORECASTS'};
 }catch(error){
  return {...stats,status:'INCOMPLETE',reason:error instanceof Error?error.message:'UNKNOWN',retryWhileFresh:true};
 }
}
