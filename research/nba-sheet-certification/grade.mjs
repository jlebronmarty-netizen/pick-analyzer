// Laboratory only. Coverage must come from the exact-entry join in review.sql.
import {settleContract} from '../../src/lib/nba/sheet-lab/tracker.mjs';

export function reviewGrade(entry, coverage, evidence, asOf) {
 const pending = {result:'pending', value:null};
 if (!coverage || !['CERTIFIED_AT_ENTRY','EXPERIMENTAL_LATER_DOCUMENTED'].includes(coverage.cohort) ||
     coverage.snapshot_id !== entry.snapshot_id || coverage.quote_id !== entry.card.quoteId ||
     Date.parse(coverage.recorded_at) !== Date.parse(entry.recorded_at) ||
     !Number.isFinite(asOf) || !(Date.parse(coverage.certified_at) <= asOf)) return pending;
 if (!['STRICT_OVER_UNDER','AT_LEAST'].includes(coverage.comparator)) return pending;
 if (coverage.comparator !== (entry.card.comparator ?? 'STRICT_OVER_UNDER')) return pending;
 if (coverage.comparator==='AT_LEAST' && (entry.card.side!=='over' || !Number.isInteger(entry.card.line))) return pending;
 const card = {...entry.card, ot:coverage.rule_ot};
 // The box cannot establish venue changes, postponements or the terms of an interruption.
 const clearance = evidence?.contractClearance;
 const isVoid = evidence?.voidReceipt?.status==='VOID' && evidence.voidReceipt.quoteId===card.quoteId &&
  evidence.voidReceipt.book===card.book && Date.parse(evidence.voidReceipt.at)>=Date.parse(entry.recorded_at) &&
  Date.parse(evidence.voidReceipt.at)<=asOf;
 if (!isVoid && !(clearance?.status==='COMPLETED_AS_OFFERED' && clearance.gameId===card.gameId &&
   clearance.quoteId===card.quoteId && /^[a-f0-9]{64}$/.test(clearance.archiveDigest ?? '') &&
   Date.parse(clearance.observedAt)>=Date.parse(card.start) && Date.parse(clearance.observedAt)<=asOf)) return pending;
 const grade = settleContract(card,evidence,entry.recorded_at,asOf);
 if (coverage.comparator==='AT_LEAST' && grade.result==='push') return {result:'win',value:grade.value};
 return grade;
}
