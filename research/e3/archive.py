"""Private research snapshot. Rankings reference a single immutable candidate, grades are separate."""
import json,sqlite3,sys,glob,statistics
from datetime import datetime
from collections import defaultdict
db=sqlite3.connect(sys.argv[3]);db.executescript("""
create table if not exists candidates(id text primary key, body text not null);
create table if not exists placements(snapshot text, method text, band integer, position integer, id text references candidates, primary key(snapshot,method,band,position));
create table if not exists grades(id text primary key references candidates, body text not null);
""");db.execute('pragma foreign_keys=on')
def once(table,cols):
    db.execute('insert or ignore into '+table+' values ('+','.join('?'*len(cols))+')',cols)
    if table=='placements': got=db.execute('select * from placements where snapshot=? and method=? and band=? and position=?',cols[:4]).fetchone()
    else:got=db.execute('select * from '+table+' where id=?',cols[:1]).fetchone()
    if tuple(cols)!=got:raise ValueError('CONFLICT '+table)
def top(snapshot,method,band,k):
    return db.execute('select position,id from placements where snapshot=? and method=? and band=? and position<=? order by position',(snapshot,method,band,k)).fetchall()
def iso(x):return datetime.fromisoformat(x).timestamp()
hist=defaultdict(list)
for f in glob.glob(sys.argv[2]+'/*.json'):
    for r in json.load(open(f)):hist[r[0],r[1]].append(r)
stats={'points':[7],'rebounds':[8],'assists':[9],'threes':[10],'points_rebounds_assists':[7,8,9],'points_rebounds':[7,8],'points_assists':[7,9],'rebounds_assists':[8,9]}
keys={7:'pts',8:'reb',9:'ast',10:'fg3m'}
prices=lambda odds: '≥ −200' if odds>=-200 else '−201…−250' if odds>=-250 else '−251…−300' if odds>=-300 else '−301…−400' if odds>=-400 else '−401…−500' if odds>=-500 else '−501…−650' if odds>=-650 else 'fuera'
inputs=json.load(open(sys.argv[1]));out=[]
with db:
 for row in inputs:
    m=row['market']; cols=stats[m]; decision=iso(row['recorded_at']); tip=iso(row['starts_at'])
    assert iso(row['quote_at'])<=decision<=iso(row['expires_at']) and decision<tip<iso(row['final_observed'])
    if row['availability_at']:assert iso(row['availability_at'])<=decision
    h=sorted((r for r in hist[row['player'],row['team_id']] if r[4]<r[5]<decision and r[6] and r[6]>0 and all(r[i] is not None for i in cols)),key=lambda r:r[4])[-10:]
    line=float(row['line']); odds=row['odds']; direction=1 if row['side']=='over' else -1
    vs=[sum(r[i] for i in cols) for r in h];dec=[v for v in vs if v!=line]
    p=sum((v-line)*direction>0 for v in dec)/len(dec) if len(h)==10 and dec else None
    payout=(100/-odds if odds<0 else odds/100); implied=1/(1+payout)
    before={k:v for k,v in row.items() if k not in ['pts','reb','ast','fg3m','minutes_played','final_observed','example_number','position','methodology','band']}
    before.update(n=len(h),model='L10 condicional / frecuencia histórica',estimate=statistics.mean(vs) if len(h)==10 else None,empirical=p,implied=implied,edge=p-implied if p is not None else None,ev=p*payout-(1-p) if p is not None else None,price_range=prices(odds))
    uid=row['snapshot_id']+'|'+row['quote_id']
    once('candidates',(uid,json.dumps(before,sort_keys=True)))
    scope=row['snapshot_id']+'|'+m
    once('placements',(scope,row['methodology'],row['band'],row['position'],uid))
    actual=sum(row[keys[i]] for i in cols); value=(actual-line)*direction
    grade='PENDIENTE' if float(row['minutes_played'])<=0 else 'W' if value>0 else 'L' if value<0 else 'PUSH'
    settlement=dict(actual=actual,diagnostic=grade,certified=False,units=payout if grade=='W' else -1 if grade=='L' else 0 if grade=='PUSH' else None,observed=row['final_observed'])
    once('grades',(uid,json.dumps(settlement,sort_keys=True)))
    assert (row['position'],uid) in top(scope,row['methodology'],row['band'],50)
    stored=json.loads(db.execute('select body from candidates where id=?',(uid,)).fetchone()[0])
    final=json.loads(db.execute('select body from grades where id=?',(uid,)).fetchone()[0])
    out.append(dict(**stored,**final,position=row['position'],method=row['methodology'],band=row['band']))
print(json.dumps(out,ensure_ascii=False))
