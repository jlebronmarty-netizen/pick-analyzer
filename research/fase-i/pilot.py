"""Offline I6 rehearsal. The issue pass never receives outcomes. All timestamps UTC seconds."""
import json,sqlite3,hashlib,sys
from pathlib import Path
import numpy as np,pandas as pd
from scipy.special import expit,logit
from collections import Counter
BETA=.09801891771335951
VERSION='ASSISTS_NB_BETA_20261216_H1'
def ledger(db):
 db.executescript("""
 create table if not exists offers(id text primary key, series text, seen real, payload text not null);
 create table if not exists grades(id text primary key references offers(id), received real, body text not null);
 create view if not exists ordered as select id,series,seen,payload,row_number() over(partition by series order by seen,id) as revision from offers;
 """)
 for table in ['offers','grades']:
  for op in ['update','delete']:
   db.execute(f"create trigger if not exists {op}_{table} before {op} on {table} begin select raise(abort,'append only'); end")
def append(db,id,series,seen,body):
 payload=json.dumps(body,allow_nan=False,sort_keys=True)
 with db:
  db.execute('insert or ignore into offers values(?,?,?,?)',(id,series,seen,payload))
  if db.execute('select series,seen,payload from offers where id=?',(id,)).fetchone()!=(series,seen,payload):raise ValueError('receipt conflict')
def run(db):
 ledger(db)
 quotes=[q for f in Path('h/g/private/quotes').glob('*.json') for q in json.load(open(f)) if q['m']=='assists']
 ctx={x['id']:x for x in map(json.loads,open('h/g/metrics/pregame.ndjson'))}
 raw=pd.read_csv('h/output/probabilidades.csv.gz',usecols=['id','m','method','prob','push','pplay','mu']).query("m=='assists'")
 predictions={(r.id,r.method):r for r in raw.itertuples()}
 future=[]
 for q in sorted(quotes,key=lambda x:(x['d'],x['id'])):
  assert q['d']<q['tip']
  i=q['id'];base=predictions.get((i,'neg_binomial'));dec=1+(q['o']/100 if q['o']>0 else -100/q['o']);c=ctx.get(i,{})
  side=q['s'];pr=float(expit(BETA*logit(np.clip(base.prob,.00001,.99999)))) if base else None
  p=lambda model: predictions[(i,model)].prob if (i,model) in predictions else None
  body=dict(version=VERSION,id=i,player=q['p'],game=q['g'],market=q['m'],side=side,line=float(q['l']),book=q['book'],odds=q['o'],observed=q['d'],tip=q['tip'],availability=c.get('p_participa'),minutes=c.get('minutos'),projection=base.mu if base else None,original_projection=q.get('orig'),original_probability=None,probability=pr,minutes_probability=p('mezcla_minutos'),reference_poisson=p('poisson'),implied=1/dec,edge=pr-1/dec if base else None,ev=base.pplay*(1-base.push)*(pr*dec-1) if base else None,push=base.push if base else None,operator_rule=q.get('ot'),official=False)
  series=json.dumps([q['g'],q['p'],q['m'],q['book'],side]);future.append((i,series,q['d'],body))
 groups={}
 for row in future:
  b=row[-1]
  if b['ev'] is not None and b['ev']>0:groups.setdefault(row[2],[]).append(b)
 for group in groups.values():
  seen=set()
  for b in sorted(group,key=lambda b:(-b['ev'],b['id'])):
   key=(b['game'],b['player'])
   if key in seen:continue
   seen.add(key);b['rank']=len(seen)
 for i,ser,d,b in future:b.setdefault('rank',None);append(db,i,ser,d,b)
 # Independent grades only after freezing, tied to real received time.
 rows={(r[3],r[0]):r for f in Path('h/g/private/rows').glob('*') for r in json.load(open(f))}
 for i,ser,d,b in future:
  r=rows.get((b['game'],b['player']))
  if not r or r[5]<=b['tip'] or not r[6] or r[9] is None:continue
  diff=(r[9]-b['line'])*(1 if b['side']=='over' else -1)
  body=json.dumps(dict(actual=r[9],status='W' if diff>0 else 'L' if diff<0 else 'PUSH',units=(b['odds']/100 if b['odds']>0 else -100/b['odds']) if diff>0 else -1 if diff<0 else 0,scope='research'))
  with db:
   db.execute('insert or ignore into grades values(?,?,?)',(i,r[5],body))
   assert db.execute('select received,body from grades where id=?',(i,)).fetchone()==(r[5],body)
 return (len(future),db.execute('select count(*) from grades').fetchone()[0])
if __name__=='__main__':
 db=sqlite3.connect(sys.argv[1]);db.execute('pragma foreign_keys=on')
 print('replay and retry',run(db),run(db))
 try:db.execute("update offers set payload='{}'")
 except sqlite3.IntegrityError:pass
 else:raise AssertionError()
 print('max revisions',db.execute('select max(revision) from ordered').fetchone()[0])
