export const rule={id:'NCAAB_ML_75_V1',min:.75,model:'NCAAB_PRESEASON_V1'};
export const prDay=t=>new Date(new Date(t).getTime()-4*3600000).toISOString().slice(0,10);
export function candidate(r){
 const side=r.predicted_winner;
 const probability=side===r.home_id?r.home_win_probability:side===r.away_id?r.away_win_probability:null;
 return r.state==='FORECAST' && r.model===rule.model && Date.parse(r.created_at)<Date.parse(r.scheduled_at) && Number.isFinite(probability) && probability>=rule.min && probability<=1;
}
export function cohort(rows){
 const decided=rows.filter(r=>!r.review_required && ['WIN','LOSS'].includes(r.settlement?.outcome));
 const wins=decided.filter(r=>r.settlement.outcome==='WIN').length;
 return {total:rows.length,decided:decided.length,wins,losses:decided.length-wins,local:decided.filter(r=>r.settlement.home_score>r.settlement.away_score).length};
}
