"""Pregame histories with explicit zero-minute registry rows. The target roster is retrospective."""
import json,glob,sys,statistics as st
from collections import defaultdict
from datetime import datetime,timezone
import numpy as np
rows=sorted(sum([json.load(open(f)) for f in glob.glob(sys.argv[1]+'/*.json')],[]),key=lambda r:r[4])
assert len({(r[0],r[3]) for r in rows})==len(rows)
h=defaultdict(list); scores=defaultdict(list)
for r in rows:
    hist=h[r[0],r[1],r[2]]
    prior=[a for a in hist if a[5]<r[4] and a[4]<r[4] and a[6] is not None]
    played=[a for a in prior if a[6]>0]
    eligible=[a for a in played if a[11]]
    if r[4]>=datetime(2026,12,1,tzinfo=timezone.utc).timestamp() and len(eligible)>=10 and r[6] is not None:
        for col in [8,9]:
            if r[col] is None or not all(a[col] is not None for a in played[-10:]+eligible[-10:]):continue
            cut=played[-10:]
            share=(1+sum(a[6]>0 for a in prior[-10:]))/12
            base=st.mean(a[col] for a in eligible[-10:])
            expanded=st.mean(a[col] for a in cut)
            rate=sum(a[col] for a in cut)/sum(a[6] for a in cut)
            scores[col].append((r[3],r[6]==0,*[abs(v-r[col]) for v in [base,expanded,share*expanded,rate*st.mean(a[6] for a in played[-5:])*share]]))
    hist.append(r)
out=[]
for col,vs in scores.items():
    a=np.array(vs); group=np.unique(a[:,0]); rng=np.random.default_rng(col)
    d=np.array([[np.sum(x[:,3]-x[:,2]),len(x)] for g in group if len(x:=a[a[:,0]==g])])
    sample=d[rng.integers(0,len(d),size=(3000,len(d)))].sum(axis=1)
    out.append(dict(market={8:'REB',9:'AST'}[col],n=len(a),games=len(group),zero=int(a[:,1].sum()),mae=dict(zip(['elegible','ampliado','ampliado_con_participacion','minutos_y_tasa'],a[:,2:].mean(axis=0).round(5))),ci_delta=np.percentile(sample[:,0]/sample[:,1],[2.5,97.5]).round(5).tolist()))
print(json.dumps(out,indent=2))
