import pandas as pd,numpy as np,json
from pathlib import Path
from collections import defaultdict
def load(k):return [r for f in Path('h/g/private',k).glob('*.json') for r in json.load(open(f))]
games={r['game']:r for r in load('games')};hist=defaultdict(list);opp=defaultdict(dict);by={}
for r in load('rows'):
 hist[r[0]].append(r);by[r[3],r[0]]=r
 if r[6] and r[9] is not None:
  g=opp[r[12]].setdefault(r[3],[0,0,0]);g[0]=max(g[0],r[5]);g[1]+=r[9];g[2]+=1
v=pd.read_csv('i/out/selecciones.csv.gz');ls=[]
for t in v.itertuples():
 old=sorted([r for r in hist[t.p] if r[4]<t.d-1 and r[5]<t.d-1 and r[6] and r[6]>0],key=lambda r:r[4]);g=games.get(t.g,{})
 if not old:continue
 avg=np.mean([r[6] for r in old[-5:]]);change=avg-np.mean([r[6] for r in old[-10:-5]]) if len(old)>=10 else None
 team=t.team;valid=float(g.get('known',1e25))<t.d-1 and team in [g.get('home'),g.get('away')]
 rival=(g['home'] if g['away']==team else g['away']) if valid else None
 coverage=[r for r in opp.get(rival,{}).values() if r[0]<t.d-1 and r[2]>=8]
 past=[np.mean([r[9] for r in old if r[12]==rival])] if any(r[12]==rival for r in old) else []
 def day(x):return pd.Timestamp(float(x),unit='s',tz='UTC').tz_convert('America/New_York').date()
 prev=[float(j['tip']) for j in games.values() if team in (j['home'],j['away']) and float(j['known'])<t.d-1 and float(j['tip'])<t.d-1]
 teamgap=(day(g['tip'])-day(max(prev))).days if valid and prev else None
 real=by.get((t.g,t.p));md=abs(real[6]-avg) if real and real[6] else None
 ls.append([t.id,teamgap,np.mean([r[1] for r in coverage]) if coverage else None,len(coverage),change,past[0] if past else None,md])
c=pd.DataFrame(ls,columns=['id','gap_calendario','asist_concedidas','juegos_rival','cambio_minutos','h2h_asist','error_min_post'])
v=v.merge(c,on='id')
dims={'gap_calendario':[-1,0,1,2,3,999],'asist_concedidas':[0,22,25,28,100],'cambio_minutos':[-65,-3,3,65],'h2h_asist':[-1,2,4,6,100],'error_min_post':[-1,3,7,12,100]}
out=[]
for f,bins in dims.items():
 v['seg']=pd.cut(v[f],bins,include_lowest=True).astype(str)
 for (m,k),x in v.groupby(['m','seg']):
  t=x.groupby('g').units.agg(['sum','count']).to_numpy();rng=np.random.default_rng(87)
  boot=t[rng.integers(len(t),size=(2000,len(t)))].sum(1) if len(t)>1 else None
  ci=np.quantile(boot[:,0]/boot[:,1],[.025,.975]) if boot is not None else [None,None]
  out.append(dict(mercado=m,segmento=f,valor=k,n=len(x),juegos=len(t),W=int((x.y==1).sum()),L=int((x.y==0).sum()),accuracy=x.y.mean(),decimal_media=x.dec.mean(),equilibrio=(1/x.dec).mean(),unidades=x.units.sum(),roi=x.units.mean(),brier=((x.pr-x.y)**2).mean(),ic_inf=ci[0],ic_sup=ci[1]))
pd.DataFrame(out).to_csv('i/out/contexto.csv',index=False)
