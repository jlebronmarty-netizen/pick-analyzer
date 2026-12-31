import sys,json
from pathlib import Path
import pandas as pd,numpy as np
data,out=map(Path,sys.argv[1:])
v=pd.read_csv(out/'probabilidades.csv.gz');opp=pd.DataFrame([q for f in data.glob('*.json') for q in json.load(open(f))])
def implied(o):return 1/(1+np.where(o>0,o/100,-100/o))
p=v[v.method=='poisson'][['id','o']].merge(opp,on='id');p['raw']=implied(p.o);p['raw_op']=implied(p.odds);p['marketp']=p.raw/(p.raw+p.raw_op)
p.to_csv(out/'cuotas_dos_lados.csv',index=False)
z=v.merge(p[['id','marketp']],on='id').dropna(subset=['y']);z['diferencia']=(z.prob-z.y)**2-(z.marketp-z.y)**2
z.groupby(['m','block','method']).agg(n=('id','size'),juegos=('g','nunique'),diferencia_brier=('diferencia','mean')).to_csv(out/'contra_mercado.csv')
