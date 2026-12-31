"""Offline provider fixtures and process-shared SQLite credit admission. No network or scheduler."""
import sqlite3, math
from datetime import datetime, timezone
from decimal import Decimal

def connect(path):
 db=sqlite3.connect(path,isolation_level=None,timeout=5)
 db.execute('create table if not exists calls(provider text,period text,id text,issued integer,primary key(provider,period,id))')
 return db

def reserve(db,provider,period,key,now,cap,rpm):
 if not all(isinstance(x,int) and x>0 for x in (cap,rpm)) or not period or not key:raise ValueError('config')
 db.execute('begin immediate')
 try:
  if db.execute('select 1 from calls where provider=? and period=? and id=?',(provider,period,key)).fetchone():result='duplicate'
  elif db.execute('select count(*) from calls where provider=? and period=?',(provider,period)).fetchone()[0]>=cap*4//5:result='reserve'
  elif db.execute('select count(*) from calls where provider=? and issued>?',(provider,now-60)).fetchone()[0]>=rpm:result='minute'
  else:
   db.execute('insert into calls values(?,?,?,?)',(provider,period,key,now));result='granted'
  db.commit();return result
 except BaseException:
  db.rollback();raise

def dec(price,american=False):
 x=Decimal(str(price))
 if not x.is_finite():raise ValueError('price')
 if american:
  if abs(x)<100:raise ValueError('american')
  x=1+(x/100 if x>0 else 100/-x)
 if x<=1:raise ValueError('decimal')
 return x

def instant(s):
 d=datetime.fromisoformat(s.replace('Z','+00:00'))
 if d.tzinfo is None:raise ValueError('timezone')
 return d.astimezone(timezone.utc)

def capture(event,book,region,market,player,side,line,price,updated,seen,tip,version):
 if not all((event,book,market,player,version)) or side not in ('over','under'):raise ValueError('identity')
 if not instant(updated)<=instant(seen)<instant(tip):raise ValueError('late')
 return dict(key=(event,book,region,market,player,side,Decimal(str(line))),price=dec(price),seen=instant(seen),updated=instant(updated),tip=instant(tip),version=version,region=region)

def clv(first,last):
 if first['key']!=last['key'] or first['seen']>=last['seen'] or first['updated']>last['updated'] or first['tip']!=last['tip']:return None
 return first['price']/last['price']-1

def replay(provider,obj,*,allowed=False):
 if not allowed:return []
 if provider=='SportsAPI':rows=obj['data'];cols=('id','startTime')
 elif provider=='TheSportsDB':rows=obj['events'] or [];cols=('idEvent','strTimestamp')
 elif provider=='Odds-API.net':rows=obj['items'];cols=('event_id','start_time')
 else:raise ValueError('provider')
 out={}
 for r in rows:
  ident=r.get(cols[0]);value=r.get(cols[1])
  if not ident or not value:continue
  dt=datetime.fromtimestamp(value,timezone.utc) if isinstance(value,int) else instant(value)
  k=(provider,str(ident))
  if k in out and out[k]!=dt:raise ValueError('conflicting event')
  out[k]=dt
 return list(out.items())

def fallback(sources):
 for provider,read,allowed in sources:
  if not allowed:continue
  try:data=replay(provider,read(),allowed=True)
  except (ValueError,KeyError,TimeoutError):continue
  if data:return data
 return []
