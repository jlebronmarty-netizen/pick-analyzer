"""Immutable context updates from a separately timestamped receipt. No new vendor calls."""
import sqlite3,json,hashlib,math
def setup(c):
 c.executescript("""
 create table if not exists versions(offer text, context_receipt text, observed real, payload text, primary key(offer,context_receipt),foreign key(offer) references offers(id));
 create trigger if not exists versions_update before update on versions begin select raise(abort,'append only');end;
 create trigger if not exists versions_delete before delete on versions begin select raise(abort,'append only');end;
 """)
def update(c,offer,receipt,at,delta):
 old=c.execute('select seen,payload from offers where id=?',(offer,)).fetchone()
 if not old or not receipt or not math.isfinite(at):raise ValueError('unknown offer or time')
 first=json.loads(old[1]);allowed={'availability','minutes','odds','line','probability','projection','push','minutes_probability','reference_poisson','context_state','original_projection','rank'}
 if set(delta)-allowed or not old[0]<at<first['tip']:raise ValueError('out of scope')
 ident=c.execute('select observed,payload from versions where offer=? and context_receipt=?',(offer,receipt)).fetchone()
 if ident:
  if ident[0]!=at or json.loads(ident[1])['input']!=delta:raise ValueError('receipt conflict')
  return False
 last=c.execute('select observed,payload from versions where offer=? order by observed desc limit 1',(offer,)).fetchone()
 if last and at<=last[0]:raise ValueError('out of order')
 prev=json.loads(last[1])['decision'] if last else first
 if all(prev.get(k)==v for k,v in delta.items()):return False
 # Caller must recalculate on every material change. A missing price, estimate or ranking is explicit.
 must={'availability','odds','line','probability','projection','push','rank'}
 if not must.issubset(delta):raise ValueError('incomplete recalculation')
 b={**prev,**delta};p=b['probability'];od=b['odds'];a=b['availability'];push=b['push']
 if any(x is not None and (not math.isfinite(x) or not 0<=x<=1) for x in [p,a,push]) or (od is not None and (not math.isfinite(od) or abs(od)<100)):raise ValueError('range')
 dec=1+(od/100 if od>0 else -100/od) if od is not None else None
 b.update(observed=at,implied=1/dec if dec else None,edge=p-1/dec if dec and p is not None else None,ev=a*(1-push)*(p*dec-1) if all(x is not None for x in [a,p,push,dec]) else None)
 c.execute('insert into versions values(?,?,?,?)',(offer,receipt,at,json.dumps({'input':delta,'decision':b},sort_keys=True,allow_nan=False)));return True
if __name__=='__main__':
 import sys
 db=sqlite3.connect(':memory:');src=sqlite3.connect('file:i/out/ledger.sqlite?mode=ro',uri=True);src.backup(db);setup(db)
 id,t,p=db.execute('select id,seen,payload from offers order by seen limit 1').fetchone();b=json.loads(p);before=b.copy();delta={k:b.get(k) for k in ['odds','line','probability','projection','push','availability','rank']};delta['odds']=-125 if b['odds']!=-125 else -120
 assert update(db,id,'fixture-context',t+2,delta) and not update(db,id,'fixture-context',t+2,delta)
 assert json.loads(db.execute('select payload from offers where id=?',(id,)).fetchone()[0])==before
 try:update(db,id,'late',b['tip'],delta)
 except ValueError:pass
 else:raise AssertionError()
 print('PASS original preserved, new quote creates version, replay idempotent, post-start rejected (fixture)')
