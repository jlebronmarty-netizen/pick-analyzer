"""Rank only archived offers sharing a capture instant; no result used in sorting."""
from pathlib import Path
import sys
import numpy as np
import pandas as pd
from scipy.special import expit, logit
out=Path(sys.argv[1])
v=pd.read_csv(out/'probabilidades.csv.gz').merge(pd.read_csv(out/'entrenamiento.csv'),left_on=['m','method'],right_on=['m','modelo'])
v=v[(v.block=='confirmacion') & (v.d>=v.corte)].copy()
v['pr']=expit(v.beta*logit(v.prob.clip(.00001,.99999)))
v['ev_h']=v.pplay*(1-v.push)*(v.pr*(1+np.where(v.o>0,v.o/100,-100/v.o))-1)
v=v[v.ev_h>0].sort_values(['ev_h','id'],ascending=[False,True]).drop_duplicates(['d','m','g','p'])
v['rank']=v.groupby(['d','m']).cumcount()+1
rows=[]
for m,z in v.groupby('m'):
 for k in [1,3,5,7,10,25,50,'todos']:
  s=z if k=='todos' else z[z['rank']<=k]
  a=s[s.units.notna()]
  rows.append(dict(mercado=m,top=k,capturas=s.d.nunique(),selecciones=len(s),liquidadas=len(a),juegos=a.g.nunique(),accuracy=a.y.mean(),unidades=a.units.sum(),roi=a.units.mean()))
pd.DataFrame(rows).to_csv(out/'rankings.csv',index=False)
