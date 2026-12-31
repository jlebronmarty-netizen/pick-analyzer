"""Private server-side, manually invoked Odds-API.net development client."""
import hashlib,json,os,re,sqlite3,time,uuid
from datetime import datetime,timezone
from urllib import request,error,parse
from email.utils import parsedate_to_datetime
from pathlib import Path
BASE='https://api.odds-api.net/v1/'
LIMITS=dict(auth=30,catalog=70,nba_props=300,nba_periods=100,ncaab=100,nhl=50,tt=50,other=50,closing=100)
class Refuse(Exception):pass
class NoRedirect(request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
def transport(path,token):
 req=request.Request(BASE+path,headers={'X-API-Key':token,'Accept':'application/json'})
 with request.build_opener(NoRedirect).open(req,timeout=12) as resp:
  raw=resp.read(8_000_001)
  if len(raw)>8_000_000:raise Refuse('response too large')
  return raw
def open_db(path):
 db=sqlite3.connect(path,isolation_level=None,timeout=8)
 db.executescript("""
 create table if not exists calls(id text primary key,period text,bucket text,ts integer,path text,status text);
 create table if not exists entitlement(id integer primary key check(id=1),start integer,end integer,remaining integer,lastcheck integer,blocked_until integer);
 create table if not exists captures(call_id text primary key,received integer,sha text,body blob);
 """)
 return db
def stamp(x):return int(datetime.fromisoformat(x.replace('Z','+00:00')).timestamp())
def inspect_usage(db,d,now):
 if str(d.get('plan','')).lower()!='sandbox' or d.get('api_credits_limit')!=1000:raise Refuse('Sandbox not verified')
 start,end=map(stamp,[d['period_start_utc'],d['period_end_utc']]);used=d['api_credits_used']
 if type(used)!=int or not 0<=used<=1000 or not start<=now<end:raise Refuse('invalid usage')
 db.execute('insert or replace into entitlement values(1,?,?,?,?,?)',(start,end,1000-used,now,0))
def get(db,bucket,route,params=None,*,allow_store=False,send=transport,now=None):
 token=os.environ.get('ODDS_API_NET_SANDBOX_KEY')
 if not token:raise Refuse('missing dedicated sandbox key')
 if bucket not in LIMITS or not re.fullmatch(r'(account/usage|sports|leagues|bookmakers|events|coverage|events/[a-zA-Z0-9_-]+/odds/snapshot)',route):raise Refuse('unsupported')
 params=params or {}
 if any(k not in {'sport','league','bookmakers','types','periods','metrics','cursor','limit','price_fields','include_unavailable'} for k in params):raise Refuse('parameter')
 clock=int(time.time()) if now is None else now
 usage=route=='account/usage'
 if usage!=(bucket=='auth'):raise Refuse('budget class')
 path=route+('?'+parse.urlencode(params) if params else '')
 db.execute('begin immediate')
 try:
  ent=db.execute('select start,end,remaining,lastcheck,blocked_until from entitlement').fetchone()
  if ent and clock<ent[4]:raise Refuse('backoff')
  if not usage and (not ent or not ent[0]<=clock<ent[1] or clock-ent[3]>900):raise Refuse('refresh account usage')
  since=ent[0] if ent and ent[0]<=clock<ent[1] else clock-31*86400
  count=lambda where,args:db.execute('select count(*) from calls where '+where,args).fetchone()[0]
  if count('ts>=?',(since,))>=850 or (ent and clock<ent[1] and ent[2]<=150):raise Refuse('reserve')
  if count('ts>=? and bucket=?',(since,bucket))>=LIMITS[bucket]:raise Refuse('category')
  if count('ts>?',(clock-60,))>=2:raise Refuse('local pace')
  if count("status='pending' and ts>?",(clock-60,)):raise Refuse('call in progress')
  ident=uuid.uuid4().hex
  db.execute('insert into calls values(?,?,?,?,?,?)',(ident,str(since),bucket,clock,path,'pending'))
  if ent:db.execute('update entitlement set remaining=max(remaining-1,0)')
  db.commit()
 except BaseException:
  db.rollback();raise
 try:
  raw=send(path,token);d=json.loads(raw)
  if not isinstance(d,dict):raise Refuse('invalid envelope')
  received=int(time.time()) if now is None else now
  db.execute('begin immediate')
  if usage:inspect_usage(db,d,received)
  elif allow_store:db.execute('insert into captures values(?,?,?,?)',(ident,received,hashlib.sha256(raw).hexdigest(),raw))
  db.execute("update calls set status='OK' where id=?",(ident,));db.commit();return d
 except Exception as ex:
  if db.in_transaction:db.rollback()
  code=ex.code if isinstance(ex,error.HTTPError) else type(ex).__name__
  if code in (401,402,403) or (usage and isinstance(ex,Refuse)):db.execute('delete from entitlement')
  if code==429 or isinstance(code,int) and 500<=code<600:
   wait=ex.headers.get('Retry-After','60')
   try:delay=max(1,int(wait))
   except ValueError:
    try:delay=max(1,int(parsedate_to_datetime(wait).timestamp())-clock)
    except (ValueError,TypeError):delay=60
   db.execute('insert into entitlement values(1,0,0,0,0,?) on conflict(id) do update set blocked_until=max(blocked_until,excluded.blocked_until)',(clock+delay,))
  db.execute('update calls set status=? where id=?',(str(code),ident));raise Refuse(str(code)) from None
if __name__=='__main__':
 # Bootstrap reads entitlements only. No paid keys, raw storage, pagination or scheduled jobs.
 import argparse
 p=argparse.ArgumentParser();p.add_argument('--db',required=True);args=p.parse_args()
 os.umask(0o077)
 with open_db(args.db) as db:
  d=get(db,'auth','account/usage')
  print({k:d.get(k) for k in ('plan','api_credits_used','api_credits_limit','period_end_utc')})
