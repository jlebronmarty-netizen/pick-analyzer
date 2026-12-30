// Offline evaluator of natural-cycle receipts. Keys are (sport, market, version).
// Pass expectedEvents from a verified calendar, never from forecasts themselves.
export function evaluate(r){
 const issues=[];
 if(r.runFailed===true)issues.push('FAILED_RUN');
 if(r.identityErrors>0)issues.push('IDENTITY_CONFLICT');
 if(r.overdueFinals>0)issues.push('MISSING_FINAL');
 if(r.finalWithoutSettlement>0)issues.push('UNSETTLED_FINAL');
 if(r.calendarConfirmed!==true||!Number.isInteger(r.expectedEvents)||r.expectedEvents<0)
  return {state:issues.length?'ALERT':'UNKNOWN_CALENDAR',issues};
 if(!r.expectedEvents)return {state:issues.length?'ALERT':'NO_EVENTS_EXPECTED',issues};
 for(const k of ['now','dueAt','freshUntil'])if(!Number.isFinite(Date.parse(r[k])))return {state:issues.length?'ALERT':'UNKNOWN_CLOCK',issues};
 if(Date.parse(r.now)>Date.parse(r.freshUntil))issues.push('STALE_SOURCE');
 if(Date.parse(r.now)>Date.parse(r.dueAt)){
  if(!Number.isInteger(r.observedEvents)||!Number.isInteger(r.emitted)||!Number.isInteger(r.explainedPasses))issues.push('MISSING_RECEIPT');
  else {
   if(r.observedEvents<r.expectedEvents)issues.push('COVERAGE_DROP');
   if(!r.emitted&&r.explainedPasses<r.expectedEvents)issues.push('NO_EXPLAINED_OUTPUT');
   if(r.collectorDue===true&&r.sampleReceipt!==true)issues.push('MISSING_MARKET_SAMPLE');
  }
 }
 return {state:issues.length?'ALERT':'OK',issues};
}
