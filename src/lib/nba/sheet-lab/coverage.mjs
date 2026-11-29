// Capture diagnostics only. Snapshot identity, selection and persistence use the original payload.
export function captureCoverage(snapshots, milestones = []) {
 const reasons = new Map();
 const quotes = new Set();
 for (const snapshot of snapshots) {
  for (const card of snapshot.payload.cards) {
   if (quotes.has(card.quoteId)) continue;
   quotes.add(card.quoteId);
   const reason = card.ot === 'NOT_VERIFIED' ? 'REGIONAL_OFFER_AND_OT_UNVERIFIED' : 'REGIONAL_BINDING_REQUIRED';
   reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
  }
 }
 const descriptive = new Set(milestones.map(m => m.quote).filter(Boolean)).size;
 return {descriptive, unit:'distinct_quote_id_in_tick', experimental:quotes.size, reasons:Object.fromEntries(reasons)};
}
