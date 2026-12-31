"""Chronological H1 experiment on first priced forecast per independent game."""
import json, sys, glob, math
from datetime import datetime
import numpy as np
def dt(s): return datetime.fromisoformat(s).timestamp()
def teams(r): return r['matchup'].split(' @ ')
def histories(prior,team,decision):
    result=[]
    for g in prior:
        if team not in teams(g): continue
        idx=teams(g).index(team)
        comp=g.get('components') or {}
        pairs=[comp.get('h1team_total_'+s) for s in ('away','home')]
        if all(p and dt(p[1])<decision for p in pairs):
            result.append((pairs[idx][0],pairs[1-idx][0],dt(g['tip'])))
    return result[-10:]
def avg(hist,col,base):
    w=np.power(.90,np.arange(len(hist))[::-1])
    return (4*base+sum(a[col]*b for a,b in zip(hist,w)))/(4+sum(w))
rows=sum((json.load(open(p)) for p in glob.glob(sys.argv[1]+'/*.json')),[])
assert len(set(g['game_id'] for g in rows))==len(rows)
rows.sort(key=lambda g:dt(g['decision']))
training=[]; out=[]
for r in rows:
    decision=dt(r['decision'])
    assert decision<dt(r['tip'])<=dt(r['known'])
    prior=sorted([g for g in rows if dt(g['known'])<decision],key=lambda g:dt(g['tip']))
    if len(prior)<10:continue
    base=np.mean([float(g['actual']) for g in prior[-35:]])/2
    a,h=[histories(prior,t,decision) for t in teams(r)]
    own=sum((avg(a,0,base),avg(h,1,base),avg(h,0,base),avg(a,1,base)))/2
    line=float(r['line']);original=float(r['projection'])
    rest=lambda hist: min(5,(dt(r['tip'])-hist[-1][2])/86400) if hist else 2
    x=np.array([1.,(own-line)/5,(original-line)/5,(rest(h)+rest(a)-4)/3])
    observed=[t for t in training if t[0]<decision]
    preds={'linea':line,'archivado':original,'propio_rival':own,'liga':2*base,'mezcla_fija':.8*line+.2*own}
    for name,subset in [('residuo',observed),('residuo_por_lado',[t for t in observed if t[3]==r['side']])]:
        if len(subset)>=8:
            X=np.stack([v[1] for v in subset]); y=np.array([v[2] for v in subset])
            preds[name]=line+x@np.linalg.solve(X.T@X+20*np.eye(len(x)),X.T@y)
    actual=float(r['actual'])
    training.append((dt(r['known']),x,actual-line,r['side']))
    if r['decision']>='2026-12-01' and len(preds)==7:out.append((r['game_id'],r['side'],actual,line,preds))
rng=np.random.default_rng(317)
result=[]
for side in ['todos','over','under']:
    sample=[r for r in out if side=='todos' or side==r[1]]
    for k in out[0][-1]:
        e=np.array([abs(r[-1][k]-r[2]) for r in sample])
        d=e-np.array([abs(r[3]-r[2]) for r in sample])
        ci=np.percentile(rng.choice(d,(3000,len(d)),replace=True).mean(axis=1),[2.5,97.5])
        active=[r for r in sample if r[-1][k]!=r[3] and r[2]!=r[3]]
        result.append(dict(grupo=side,modelo=k,juegos=len(e),mae=round(e.mean(),4),delta=round(d.mean(),4),ic95=list(ci.round(4)),aciertos=sum((r[-1][k]>r[3])==(r[2]>r[3]) for r in active),decisiones=len(active)))
print(json.dumps(result,indent=2,default=lambda x:x.item()))
