"""Fixed market-specific distributions plus price-anchored recalibration, trained before cutoff."""
from pathlib import Path
import json
import pandas as pd,numpy as np
from scipy.optimize import minimize
from scipy.special import expit,logit
v=pd.read_csv('h/output/probabilidades.csv.gz');rows={ (r[3],r[0]):r[5] for f in Path('h/g/private/rows').glob('*.json') for r in json.load(open(f))}
result=[]
for m,method in [('rebounds','mezcla_minutos'),('points','neg_binomial'),('threes','gamma_poisson')]:
 z=v[(v.m==m)&(v.method==method)].copy()
 z['known']=[rows.get((r.g,r.p),np.inf) for r in z.itertuples()];z['dec']=1+np.where(z.o>0,z.o/100,-100/z.o)
 z['market']=1/z.dec
 def features(t):
  return np.column_stack([logit(t.prob.clip(.0001,.9999)),logit(t.market.clip(.0001,.9999)),np.where(t.s=='over',1.,-1.)])
 train=z[(z.known<1797379200)&(z.d<1797379200)&z.y.notna()];x=features(train);w=1/train.groupby('g').id.transform('size').to_numpy()
 def loss(b):return np.average(np.logaddexp(0,x@b)-train.y*(x@b),weights=w)+.015*((b-[.3,.7,0])**2).sum()
 beta=minimize(loss,[.3,.7,0],bounds=[(0,1),(0,1),(-.5,.5)]).x
 test=z[(z.d>=1797379200)&z.real.notna()].copy();test['pred']=expit(features(test)@beta);bets=test[(test.pred*test.dec>1)&(test.push<1)]
 for direction in ['todos','over','under']:
  s=bets if direction=='todos' else bets[bets.s==direction]
  result.append(dict(m=m,method=method,lado=direction,entreno=len(train),coef=beta.tolist(),decisiones=len(s),juegos=s.g.nunique(),Brier_todas=((test.pred-test.y)**2).mean(),unidades=s.units.sum(),roi=s.units.mean()))
pd.DataFrame(result).to_csv('i/out/alternativas.csv',index=False)
