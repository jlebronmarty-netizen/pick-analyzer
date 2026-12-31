"""Durable date/league queue for a single upstream day. SQL is local development only."""
import sqlite3,json,datetime
def create(c):
 c.executescript("""
 create table if not exists feed(provider text primary key, state text not null);
 create table if not exists tt_job(provider text, day text, league text, page integer not null default 1, due integer not null, attempts integer not null default 0,status text not null default 'queued',primary key(provider,day,league));
 """)
def claim(c,provider,now):
 with c:
  return c.execute("""update tt_job set due=?,attempts=attempts+1,status='active' where rowid=(select rowid from tt_job where provider=? and due<=? and status in ('queued','active') and not exists(select 1 from feed where provider=? and state='blocked') order by due,day limit 1) returning day,league,page,attempts""",(now+120,provider,now,provider)).fetchone()
def finish(c,provider,receipt,now,status,next_page=None,retry_after=0):
 day,league,page,attempt=receipt
 with c:
  cur=c.execute("""select attempts,page,status from tt_job where provider=? and day=? and league=?""",(provider,day,league)).fetchone()
  if cur!=(attempt,page,'active'):return False
  if status in [401,402,403]:c.execute("insert or replace into feed values(?,'blocked')",(provider,))
  later=now+max(retry_after,min(86400,300*2**min(8,attempt-1)))
  state='done' if status==200 and next_page is None else 'queued'
  if next_page is not None and (status!=200 or next_page!=page+1):raise ValueError('invalid continuation')
  c.execute('update tt_job set due=?,page=?,status=? where provider=? and day=? and league=?',(now if next_page else later,next_page or page,state,provider,day,league))
 return True
if __name__=='__main__':
 c=sqlite3.connect(':memory:');create(c);c.execute("insert into tt_job(provider,day,league,due) values('p','2026-12-31','verified',0)")
 x=claim(c,'p',1);assert claim(c,'p',2) is None
 assert finish(c,'p',x,3,200,2);assert not finish(c,'p',x,3,200,2)
 x=claim(c,'p',4);assert x[2]==2;assert finish(c,'p',x,5,429,retry_after=4000)
 assert claim(c,'p',4004) is None;x=claim(c,'p',4005);assert finish(c,'p',x,4006,402)
 assert claim(c,'p',10000000) is None
 print('PASS page continuation, one lease, stale receipt ignored, Retry-After and payment stop')
