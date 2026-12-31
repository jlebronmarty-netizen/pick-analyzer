"""Build comparison evidence from synchronized local research receipts."""
from decimal import Decimal
from datetime import datetime,timezone
from collections import defaultdict
def snapshot(body,seen,tip,max_age=120):
 if seen>=tip:raise ValueError('game started')
 rows=[];ids=set()
 for x in body['items']:
  if str(x.get('event_id'))!=str(body['event_id']):raise ValueError('event mismatch')
  if not x.get('id') or x['id'] in ids:continue
  ids.add(x['id']);book=x.get('bookmaker');ts=body.get('bookmaker_as_of_ts_ms',{}).get(book)
  age=seen-ts/1000 if ts is not None else None
  stale=book in body.get('stale_bookmakers',[]) or age is None or not 0<=age<=max_age
  rows.append(dict(offer=x['id'],event=x['event_id'],book=book,market=x.get('market_key'),period=x.get('period'),player=x.get('player_name'),side=x.get('side'),line=x.get('line'),price=x.get('odds'),available=x.get('is_available') is True and not stale,age=age,kind='vencida' if stale else 'jurisdicción desconocida',seen=seen,tip=tip))
 return rows
def compare(a,b):
 fields=('event','player','market','period','side','book')
 if not all(a.get(k) is not None and a.get(k)==b.get(k) for k in fields):return 'identidad pendiente'
 if b.get('region')!='PR' or not b.get('evidence') or not a['available'] or not b.get('available') or abs(a['seen']-b['seen'])>60 or b['seen']>=a['tip']:return 'no comparable'
 if any(x.get(k) is None for x in (a,b) for k in ('line','price')):return 'incompleta'
 return 'local verificada' if all(Decimal(str(a[k]))==Decimal(str(b[k])) for k in ('line','price')) else 'discrepancia'
