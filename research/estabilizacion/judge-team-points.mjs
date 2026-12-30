// Read-only adjudication of the independent research journal. Require the schedule
// archived at freeze, exact event and teams, and independently validated final.
export function judgeTeamPoints(receipt, schedule, observations, asOf) {
  const pending = reason => ({id: receipt.id, status:'PENDING', reason});
  if (!schedule || schedule.event_id !== receipt.event || schedule.sport !== 'NCAAF' ||
      schedule.time_verified !== true || schedule.status !== 'SCHEDULED' ||
      Date.parse(schedule.scheduled_at) !== Date.parse(receipt.tip) ||
      !(Date.parse(schedule.captured_at) <= Date.parse(receipt.decisionAt) &&
        Date.parse(receipt.decisionAt) < Date.parse(receipt.tip)) ||
      ![schedule.home_id, schedule.away_id].includes(receipt.team)) return pending('schedule');
  const rows = observations.filter(r => r.event_id === receipt.event && r.status === 'FINAL' &&
    r.outcome_validation === 'PASS' && r.time_verified === true &&
    Date.parse(r.captured_at) <= Date.parse(asOf) && Date.parse(receipt.tip) < Date.parse(r.captured_at));
  if (!rows.length) return pending('final');
  if (rows.some(r => r.sport !== schedule.sport || r.season !== schedule.season ||
      r.home_id !== schedule.home_id || r.away_id !== schedule.away_id ||
      Date.parse(r.scheduled_at) !== Date.parse(receipt.tip) ||
      ![r.home_score,r.away_score].every(s => Number.isSafeInteger(s) && s >= 0) ||
      r.home_score === r.away_score || r.home_score !== rows[0].home_score ||
      r.away_score !== rows[0].away_score)) return pending('conflicting final');
  const actual = receipt.team === schedule.home_id ? rows[0].home_score : rows[0].away_score;
  return {id: receipt.id, status:'SETTLED', actual, absoluteError:Math.abs(actual-receipt.projection)};
}
