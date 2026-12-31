"""Reconstruct a named research ranking from a complete captured, strictly specified game menu."""
import csv,glob,json,sqlite3,sys,statistics as st
from collections import defaultdict
from datetime import datetime
db=sqlite3.connect(sys.argv[3]);db.executescript("""
create table if not exists quotes(id text primary key,body text not null);
create table if not exists scores(id text primary key references quotes,body text not null);
create table if not exists ranks(scope text,method text,pos integer,id text references quotes,primary key(scope,method,pos),unique(scope,method,id));
create table if not exists grades(id text primary key references quotes,body text not null);
"""); db.execute('pragma foreign_keys=on')
stamp=lambda s:datetime.fromisoformat(s).timestamp()
cols={'points':[7],'rebounds':[8],'assists':[9],'threes':[10],'points_rebounds':[7,8],'points_assists':[7,9],'rebounds_assists':[8,9],'points_rebounds_assists':[7,8,9]}
rows=sorted(sum([json.load(open(f)) for f in glob.glob(sys.argv[2]+'/*.json')],[]),key=lambda r:r[4])
menu=sum([json.load(open(f)) for f in glob.glob(sys.argv[1]+'/*.json')],[])
assert len(menu)==len(set(q['id'] for q in menu))
game=21718333; decision=stamp('2026-12-23T00:00:31.123972+00:00')
models=['frecuencia','edge','ev','consistencia','brecha_normalizada','combinada']
groups=defaultdict(list); metrics=[]
def insert(table,values,key):
    db.execute('insert or ignore into '+table+' values ('+','.join('?'*len(values))+')',values)
    assert db.execute('select * from '+table+' where '+key,values[:key.count('?')]).fetchone()==tuple(values)
def encode(d):return json.dumps(d,sort_keys=True)
def band(o):return next((t for t in (200,250,300,400,500,650) if o>=-t),None)
with db:
 for q in menu:
    assert stamp(q['updated'])<=stamp(q['captured'])<=stamp(q['stored'])<=decision
    insert('quotes',[q['id'],encode(q)],'id=?')
    h=[r for r in rows if r[0]==q['player'] and r[4]<r[5]<decision and r[6] is not None and r[6]>0]
    if not h:continue
    team=h[-1][1];c=cols[q['market']];h=[r for r in h if r[1]==team and all(r[i] is not None for i in c)][-10:]
    if len(h)<10:continue
    vals=[sum(r[i] for i in c) for r in h];s=1 if q['side']=='over' else -1;line=float(q['line']);price=q['odds'];ret=100/-price if price<0 else price/100
    wins=sum(s*(v-line)>0 for v in vals);loss=sum(s*(v-line)<0 for v in vals)
    if not wins+loss:continue
    p=wins/(wins+loss);e=p-1/(1+ret);ev=(wins*ret-loss)/10
    gap=s*(st.mean(vals)-line)/max(1,st.pstdev(vals));stability=1/(1+st.pstdev(vals)/max(1,st.mean(vals)))
    factors=dict(zip(models,[p,e,ev,stability,gap,(2*p-1+max(-1,min(1,ev))+max(-1,min(1,gap)))/3]))
    insert('scores',[q['id'],encode(dict(factors=factors,model='empirical-L10-v1',history=[r[3] for r in h],decision=decision,projection=st.mean(vals)))],'id=?')
    for scope in ('general',q['market']):groups[scope].append((q,factors))
 for scope,items in groups.items():
    for m in models:
        for pos,(q,_) in enumerate(sorted(items,key=lambda x:(-x[1][m],x[0]['id'])),1):
            insert('ranks',[scope,m,pos,q['id']],'scope=? and method=? and pos=?')
 # Box scores become visible only after forecasts and ranks have been frozen.
 for q in menu:
    target=[r for r in rows if r[0]==q['player'] and r[3]==game and r[4]>decision and r[5]>r[4]]
    actual=None;u=None;grade='PENDING'
    if len(target)==1 and target[0][6] and all(target[0][i] is not None for i in cols[q['market']]):
        actual=sum(target[0][i] for i in cols[q['market']]); v=(actual-float(q['line']))*(1 if q['side']=='over' else -1)
        grade='W' if v>0 else 'L' if v<0 else 'PUSH';o=q['odds'];u=(100/-o if o<0 else o/100) if v>0 else -1 if v<0 else 0
    insert('grades',[q['id'],encode(dict(actual=actual,grade=grade,u=u,official=False))],'id=?')
 for scope,items in groups.items():
    for method in models:
        ranked=db.execute('select r.pos,q.body,g.body from ranks r join quotes q using(id) join grades g using(id) where r.scope=? and method=? order by pos',(scope,method)).fetchall()
        for k in [1,3,5,7,10,25,50,len(items)]:
            obs=[(json.loads(q),json.loads(g)) for pos,q,g in ranked if pos<=k]
            for key in ['todos']+sorted({str(band(q['odds'])) for q,g in obs}):
                v=[g for q,g in obs if key=='todos' or str(band(q['odds']))==key]
                dec=[g for g in v if g['u'] is not None];wins=sum(g['grade']=='W' for g in dec);loss=sum(g['grade']=='L' for g in dec);units=sum(g['u'] for g in dec)
                metrics.append([scope,method,k,key,len(v),wins,loss,len(dec)-wins-loss,len(v)-len(dec),wins/(wins+loss) if wins+loss else None,units,units/len(dec) if dec else None])
writer=csv.writer(sys.stdout);writer.writerow(['mercado','orden','top','banda_hasta','n','W','L','push','pendiente','accuracy','unidades_sim','roi_sim']);writer.writerows(metrics)
