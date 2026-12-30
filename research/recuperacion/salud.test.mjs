import assert from 'node:assert/strict';
import {test} from 'node:test';
import {evaluate} from './salud.mjs';
const base={now:'2026-12-30T14:00Z',dueAt:'2026-12-30T13:00Z',freshUntil:'2026-12-30T15:00Z',calendarConfirmed:true,expectedEvents:4,observedEvents:4,emitted:0,explainedPasses:4};
for(const [name,extra,state,reason] of [
 ['legitimate abstentions',{},'OK'],['off season',{expectedEvents:0},'NO_EVENTS_EXPECTED'],
 ['missing calendar',{calendarConfirmed:false},'UNKNOWN_CALENDAR'],['failed job',{runFailed:true},'ALERT','FAILED_RUN'],
 ['missing market',{collectorDue:true},'ALERT','MISSING_MARKET_SAMPLE'],['unexplained drop',{observedEvents:2},'ALERT','COVERAGE_DROP'],
 ['stale input',{freshUntil:'2026-12-29T12:00Z'},'ALERT','STALE_SOURCE'],
 ['missing outcome off season',{expectedEvents:0,overdueFinals:1},'ALERT','MISSING_FINAL'],
 ['forecast without settlement',{finalWithoutSettlement:1},'ALERT','UNSETTLED_FINAL'],
 ['identity',{identityErrors:1},'ALERT','IDENTITY_CONFLICT'],['missing evidence',{emitted:null},'ALERT','MISSING_RECEIPT'],
 ['before weekly cutoff',{explainedPasses:0,dueAt:'2026-12-31T00:00Z'},'OK']]){
 test(name,()=>{const out=evaluate({...base,...extra});assert.equal(out.state,state);if(reason)assert.ok(out.issues.includes(reason));});
}
