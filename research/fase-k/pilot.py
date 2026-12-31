"""Private research on archived, normalized offers. Never connects to a bookmaker."""
from decimal import Decimal
from receipts import capture, instant, clv

WINDOWS = (360, 180, 60, 30, 15)
RANKS = (1, 3, 5, 7, 10, 25, 50)

def normalize_offer(row, identities):
    player = identities.get((row['source'], row['player_ref']))
    if not player:
        raise ValueError('unresolved crosswalk')
    line = Decimal(str(row['line']))
    if not line.is_finite():
        raise ValueError('invalid line')
    return capture(row['event'], row['book'], row.get('region'), row['market'],
                   player, row['side'], line, row['price'], row['updated'],
                   row['seen'], row['tip'], row['version'])

def windows(first, archive):
    history = [s for s in archive if s['key'] == first['key'] and
               s['tip'] == first['tip'] and s['seen'] < first['tip']]
    history.sort(key=lambda s: (s['seen'], s['updated']))
    result = {}
    for minutes in WINDOWS:
        eligible = [s for s in history if (first['tip'] - s['seen']).total_seconds() >= minutes * 60]
        result[minutes] = eligible[-1] if eligible else None
    result['first'] = history[0] if history else None
    result['last_observed_clv'] = clv(first, history[-1]) if history else None
    return result

def rankings(predictions, cutoff):
    by_key = {}
    for row in predictions:
        p = Decimal(str(row['p']))
        if not p.is_finite() or not 0 <= p <= 1:
            raise ValueError('probability')
        if instant(row['frozen']) > instant(cutoff) or instant(cutoff) >= instant(row['tip']):
            continue
        key = row['contract']
        if key in by_key and by_key[key] != (p, row):
            raise ValueError('conflicting prediction')
        by_key[key] = (p, row)
    ordered = [x[1] for x in sorted(by_key.values(), key=lambda x: (-x[0], x[1]['contract']))]
    return {**{n: ordered[:n] for n in RANKS}, 'all': ordered}
