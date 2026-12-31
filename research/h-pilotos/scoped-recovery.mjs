// adapter to a private connection already restricted to the single-slot role.
// Nothing from the caller is used as an identifier or SQL fragment.
export function recoveryRpc(query,slot) {
 return {rpc(name,args){return {async abortSignal(signal){
  if(signal.aborted)throw Error('ABORTED');
  if(name==='ncaab_calibration_pairs_v2'){
   const {rows}=await query({text:'select * from ncaab_private_pilot.history_for_slot($1,$2,$3)',values:[slot,String(args.after_id),Math.min(500,args.batch)],signal});
   return {data:rows,error:null};
  }
  if(name!=='ncaab_pilot_transport_v1'||args.target!==slot||!['register','claim','commit','exclude','audit'].includes(args.op))throw Error('OUTSIDE_CAPABILITY');
  const {rows}=await query({text:'select public.ncaab_pilot_transport_v1($1,$2,$3,$4::jsonb) as result',values:[slot,args.op,args.original??null,args.data==null?null:JSON.stringify(args.data)],signal});
  return {data:rows[0].result,error:null};
 }}}};
}
