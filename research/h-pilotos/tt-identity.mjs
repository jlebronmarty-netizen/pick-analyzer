// Accept a final only from a previously verified cross-provider event mapping.
export function classifyFinal(original,mapping,final,used) {
 if (!original.competition || !final?.competition || !mapping?.competition || !final?.source || !final.id || !mapping || mapping.verified!==true || mapping.original!==original.id ||
     mapping.external!==final?.id || mapping.source!==final.source ||
     original.competition!==final.competition || mapping.competition!==original.competition ||
     !Array.isArray(original.playerIds) || !Array.isArray(final.playerIds) ||
     original.playerIds.length!==2 || new Set(original.playerIds).size!==2 ||
     original.playerIds.some((id,i)=>!id || id!==final.playerIds[i])) return 'IDENTITY_REVIEW';
 if (used.has(final.source+':'+final.id)) return 'PREVIOUSLY_USED';
 if (final.status!=='FINAL' || Date.parse(final.receivedAt)<=Date.parse(original.start) ||
     !Number.isFinite(Date.parse(original.start)) || !Number.isFinite(Date.parse(final.receivedAt)) ||
     Date.parse(final.start)!==Date.parse(original.start)) return 'TIME_OR_FINAL_REVIEW';
 const target=(original.bestOf+1)/2;
 if(![2,3,4].includes(target)||!Array.isArray(final.sets))return 'SETS_REVIEW';
 const wins=[0,0];
 for(const set of final.sets){
  if(wins.includes(target)||!Array.isArray(set)||set.length!==2||
    !set.every(x=>Number.isSafeInteger(x)&&x>=0))return 'SETS_REVIEW';
  const lo=Math.min(...set),hi=Math.max(...set);
  if(hi!==Math.max(11,lo+2))return 'SETS_REVIEW';wins[set[0]>set[1]?0:1]++;
 }
 return wins.includes(target)&&wins.every((x,i)=>x===final.setScore?.[i])?'VERIFIED':'SETS_REVIEW';
}
