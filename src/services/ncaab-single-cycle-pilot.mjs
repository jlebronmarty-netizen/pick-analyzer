// Called by the normal writer or a separately awakened recovery worker with the
// same authorized run ID. No schedule or slot is armed by importing this module.
import {planNcaabCalibrationShadow,ncaabVerifiedHistoricalResult} from '../lib/ncaab-prospective-calibration-core.mjs';
export async function consumeNcaabPilot(db,runId,{now=Date.now,budget=75000}={}){
 const until=now()+Math.min(75000,budget);
 async function rpc(name,args){
  if(now()>=until)throw Error('BUDGET');
  const {data,error}=await db.rpc(name,args).abortSignal(AbortSignal.timeout(Math.max(1,Math.min(15000,until-now()))));
  if(error)throw Error(error.message);return data;
 }
 const action=(op,original=null,data=null)=>rpc('ncaab_pilot_transport_v1',{target:runId,op,original,data});
 let verified;
 async function history(cut){
  const rows=[];let after='';
  for(;;){
   const page=await rpc('ncaab_calibration_pairs_v2',{cut,after_id:after,batch:500});
   if(!Array.isArray(page))throw Error('INVALID_HISTORY');
   for(const pair of page){const past=ncaabVerifiedHistoricalResult(pair.p,pair.o);if(past.status==='VERIFIED_PAST_FINAL')rows.push(past)}
   if(page.length<500)return rows;
   const key=page.at(-1).id;if(key<=after)throw Error('CURSOR_STALLED');after=key;
  }
 }
 try{
  const registered=await action('register');if(registered?.state==='OUTSIDE_SLOT')return registered;
  const cut=new Date(now()).toISOString();
  for(;;){
   const p=await action('claim');if(!p)break;
   const deadline=Math.min(Date.parse(p.created_at)+600000,Date.parse(p.scheduled_at)-3600000);
   if(now()>deadline){await action('exclude',p.id,{reason:'WINDOW_EXPIRED'});continue}
   const state=String(p.body?.state??'').toUpperCase();
   if(['CANCELLED','CANCELED','POSTPONED'].includes(state)){await action('exclude',p.id,{reason:state==='POSTPONED'?'GAME_POSTPONED':'GAME_CANCELLED'});continue}
   verified??=await history(cut);
   const plan=planNcaabCalibrationShadow({prediction:p,decisionAt:new Date(now()).toISOString(),history:verified,captureFullEvidence:true});
   if(plan.record)await action('commit',p.id,plan.record);
   else await action('exclude',p.id,{reason:now()>deadline?'WINDOW_EXPIRED':plan.reason});
  }
  return await action('audit');
 }catch(error){return {state:'INCOMPLETE',error:error.message,runId}}
}

