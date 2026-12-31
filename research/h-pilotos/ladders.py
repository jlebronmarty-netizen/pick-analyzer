import json,sys
from collections import defaultdict
from pathlib import Path
import numpy as np,pandas as pd
from scipy.special import pdtr
from probability import decimal
ladder,rows,tips,out=map(Path,sys.argv[1:]);tips={x['game']:x['tip'] for x in json.load(open(tips))}
hist=defaultdict(list);targets={}
for f in rows.glob('*'):
 for r in json.load(open(f)):
  hist[r[0]].append(r);targets[r[3],r[0]]=r
for a in hist.values():a.sort(key=lambda r:r[4])
offers=[]
for f in ladder.glob('*'):
 g=int(f.stem)
 for id,p,m,t,o,cut,book,reg,contract,side,phase in json.load(open(f)):
  if p is None or t is None:continue
  col={'points':7,'rebounds':8,'assists':9,'threes':10}[m];cut=float(cut);t=float(t);o=int(o)
  if t!=int(t) or t<1 or cut>=tips[g]:continue
  previous=[x for x in hist[int(p)] if x[3]!=g and x[4]<cut and x[5]<cut and x[6] and x[col] is not None][-10:]
  if len(previous)<5:continue
  actual=targets.get((g,int(p)));a=actual[col] if actual and actual[6] and actual[5]>tips[g] else None
  vals=np.array([x[col] for x in previous]);mins=np.array([float(x[6]) for x in previous]);rate=vals.sum()/mins.sum();prob=float(np.mean(1-pdtr(t-1,np.maximum(1e-8,rate*mins))));d=decimal(o);ev=d*prob-1
  offers.append(dict(id=id,g=g,p=p,m=m,d=cut,book=book,umbral=t,o=o,regla=contract,regional=reg,prob=prob,edge=prob-1/d,ev=ev,consistencia=np.mean(vals>=t),estabilidad_minutos=-mins.std(),certidumbre=-prob*(1-prob),combinado=ev/(1+mins.std()/10),real=a,w=None if a is None else a>=t,units=None if a is None else d-1 if a>=t else -1,block='confirmacion' if cut>=1797379200 else 'anterior'))
v=pd.DataFrame(offers);v.to_csv(out/'hitos_ofertas.csv.gz',index=False);key=['g','p','m','book','d'];v=v[v.groupby(key).umbral.transform('nunique')>1];cols=[]
for rule in ('prob','edge','ev','consistencia','estabilidad_minutos','certidumbre','combinado'):
 sel=v.sort_values([rule,'id'],ascending=[False,True]).drop_duplicates(key).copy()
 sel['banda']=np.select([sel.o>=-200,sel.o>=-250,sel.o>=-300,sel.o>=-400,sel.o>=-500,sel.o>=-650],['200','250','300','400','500','650'],default='fuera')
 for (m,b),z in sel.groupby(['m','block']):
  for band,items in [('todos',z)]+[(name,z[z.banda==name]) for name in ('200','250','300','400','500','650','fuera')]:
   a=items.dropna(subset=['real']);cols.append(dict(m=m,bloque=b,criterio=rule,banda=band,ofertas=len(items),evaluadas=len(a),juegos=a.g.nunique(),accuracy=a.w.mean(),unidades=a.units.sum(),roi=a.units.mean()))
pd.DataFrame(cols).to_csv(out/'lineas_alternas.csv',index=False)
print('observed menus',len(v.groupby(key)),'quotes',len(offers),'confirmed PR',sum(v.regional.astype(str).str.lower()=='true'))
