export { rule, candidate } from '../../../lib/ncaab-ml-pilot.mjs';
export const prDay=t=>new Date(new Date(t).getTime()-4*3600000).toISOString().slice(0,10);
export function cohort(rows){
 const decided=rows.filter(r=>!r.review_required && ['WIN','LOSS'].includes(r.settlement?.outcome));
 const wins=decided.filter(r=>r.settlement.outcome==='WIN').length;
 return {total:rows.length,decided:decided.length,wins,losses:decided.length-wins,local:decided.filter(r=>r.settlement.home_score>r.settlement.away_score).length};
}
