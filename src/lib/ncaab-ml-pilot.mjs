export const rule = Object.freeze({ id: 'NCAAB_ML_75_V1', min: 0.75, model: 'NCAAB_PRESEASON_V1' });

export function candidate(forecast) {
  const { predicted_winner: side, home_id: home, away_id: away } = forecast;
  if (!home || !away || home === away || (side !== home && side !== away)) return false;
  const probability = side === home ? forecast.home_win_probability : forecast.away_win_probability;
  return forecast.state === 'FORECAST' && forecast.model === rule.model &&
    Date.parse(forecast.created_at) < Date.parse(forecast.scheduled_at) &&
    Number.isFinite(probability) && probability >= rule.min && probability <= 1;
}

function americanPrice(price) {
  if (typeof price !== 'string' || !/^[+-]\d+$/.test(price)) return null;
  const value = Number(price);
  return Number.isSafeInteger(value) && Math.abs(value) >= 100 ? value : null;
}

export function freezePilot(forecast, event, capturedAt) {
  const selected = candidate(forecast);
  const receipt = { rule_id: rule.id, selected, recorded_at: forecast.created_at, quote: null };
  const competition = event.competitions?.[0];
  const status = competition?.status ?? event.status;
  if (status?.type?.state !== 'pre' || 'espn:' + event.id !== forecast.event_id ||
      !(Date.parse(capturedAt) <= Date.parse(forecast.created_at)) ||
      !(Date.parse(forecast.created_at) < Date.parse(forecast.scheduled_at))) return receipt;
  const books = Array.isArray(competition?.odds) ? competition.odds : [];
  const quotes = books.filter(book => book?.provider?.name === 'DraftKings');
  if (quotes.length !== 1) return receipt;
  const home = americanPrice(quotes[0].moneyline?.home?.close?.odds);
  const away = americanPrice(quotes[0].moneyline?.away?.close?.odds);
  if (home === null || away === null) return receipt;
  return { ...receipt, quote: { book: 'DraftKings', home, away, captured_at: capturedAt } };
}
