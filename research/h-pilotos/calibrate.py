"""Earlier verified outcomes only. A single slope shrinks opposing sides symmetrically."""
from pathlib import Path
import json,sys
import pandas as pd,numpy as np
from scipy.special import expit,logit
from scipy.optimize import minimize_scalar
out,rows=map(Path,sys.argv[1:]);t={ (x[3],x[0]):x[5] for f in rows.glob('*') for x in json.load(open(f))}
v=pd.read_csv(out/'probabilidades.csv.gz');v['known']=[t.get(k,np.inf) for k in zip(v.g,v.p)]
cut=1797379200;result=[];freeze=[]
for m,z in v[v.method!='original_media_empirica'].groupby('m'):
 train=z[(z.known<cut)&(z.d<cut)&z.y.notna()].copy()
 train['squared']=(train.prob-train.y)**2
 chosen=train.groupby('method').squared.mean().idxmin();tr=train[train.method==chosen].copy()
 logits=logit(tr.prob.clip(.00001,.99999));ww=1/tr.groupby('g').id.transform('size')
 def loss(beta):return np.average(np.logaddexp(0,beta*logits)-tr.y*beta*logits,weights=ww)+.001*(beta-1)**2
 beta=minimize_scalar(loss,bounds=(0,2),method='bounded').x;freeze.append(dict(m=m,modelo=chosen,entrenamiento=len(tr),juegos=tr.g.nunique(),corte=cut,beta=beta))
 test=z[(z.method==chosen)&(z.d>=cut)&z.real.notna()].copy()
 for name,pr in [('base',test.prob),('recalibrado',pd.Series(expit(beta*logit(test.prob.clip(.00001,.99999))),index=test.index))]:
  dec=1+np.where(test.o>0,test.o/100,-100/test.o)
  ev=test.pplay*(1-test.push)*(pr*dec-1); bets=test[ev>0]
  settle=test.y.notna();p=pr[settle].clip(1e-10,1-1e-10);y=test.loc[settle,'y']
  by=bets.groupby('g').units.agg(['sum','count']).to_numpy()
  if len(by)>1:
   sim=by[np.random.default_rng(48).integers(0,len(by),(3000,len(by)))].sum(axis=1);ci=np.quantile(sim[:,0]/sim[:,1],[.025,.975])
  else:ci=[None,None]
  result.append(dict(m=m,modelo=chosen,version=name,beta=beta,n=len(y),juegos=test.g.nunique(),brier=((p-y)**2).mean(),logloss=-(y*np.log(p)+(1-y)*np.log(1-p)).mean(),pmedia=p.mean(),observado=y.mean(),apuestas=len(bets),unidades=bets.units.sum(),roi=bets.units.mean(),ic_bajo=ci[0],ic_alto=ci[1]))
pd.DataFrame(result).to_csv(out/'recalibracion.csv',index=False);pd.DataFrame(freeze).to_csv(out/'entrenamiento.csv',index=False)
