import pandas as pd,numpy as np,json,itertools,sys
from pathlib import Path
from collections import defaultdict,Counter
from datetime import datetime
import re,unicodedata
root,out,win=map(Path,sys.argv[1:])
v=pd.read_csv(out/'probabilidades.csv.gz')
matched=pd.read_csv(out/'cuotas_dos_lados.csv');bins=v.dropna(subset=['y']).copy();bins['bin']=np.minimum(9,(bins.prob*10).astype(int))
bins.groupby(['m','block','method','bin']).agg(ofertas=('id','size'),juegos=('g','nunique'),probabilidad=('prob','mean'),observada=('y','mean')).to_csv(out/'calibracion.csv')
res=[]
for m,z in v.groupby('m'):
 # Select method using earlier observations only.
 methods=z[z.method!='original_media_empirica'];a=methods[(methods.block=='anterior')&methods.y.notna()].copy()
 best=((a.prob-a.y)**2).groupby(a.method).mean().idxmin()
 b=methods[(methods.block=='confirmacion')&(methods.method==best)].dropna(subset=['y']);money=b[b.ev>0]
 def boot(data,field):
  sums=data.groupby('g')[field].agg(['sum','count']).to_numpy();rng=np.random.default_rng(904)
  if len(sums)<2:return [None,None]
  picks=sums[rng.integers(0,len(sums),(5000,len(sums)))].sum(axis=1);return np.quantile(picks[:,0]/picks[:,1],[.025,.975]).tolist()
 market=b.merge(matched,on='id');market['delta']=(market.prob-market.y)**2-(market.marketp-market.y)**2
 res.append(dict(mercado=m,elegido_en_anterior=best,n=len(b),juegos=b.g.nunique(),brier=((b.prob-b.y)**2).mean(),n_selecciones=len(money),unidades=money.units.sum(),roi=money.units.mean(),ic_roi=boot(money,'units'),n_mercado=len(market),delta_brier=market.delta.mean(),ic_delta=boot(market,'delta')))
pd.DataFrame(res).to_csv(out/'confirmacion.csv',index=False)
olds=pd.read_csv(root/'metrics/modelos.csv');# reconstruct implied G push from net conditional EV and saved p, avoiding division near zero.
od=olds.cuota.to_numpy();dec=1+np.where(od>0,od/100,-100/od);denom=olds.prob*dec-1
pp=1-olds.ev/denom.mask(denom.abs()<1e-9);off=olds[(olds.linea%1!=0)&(pp>1e-7)].copy()
off[['id','mercado','modelo','linea','prob','ev']].assign(push_implicito=pp[off.index]).to_csv(out/'G_push_fraccional.csv.gz',index=False)
by={}
for p in win.glob('*.json'):
 z=json.load(open(p));by[p.stem]={(q['g'],q['p'],q['m'],q['s'],q['book']):q for q in z if q['id']}
mov=[]
for a,b in itertools.combinations(['primera','6h','3h','1h','30m','15m'],2):
 common=by[a].keys()&by[b].keys()
 for k in common:
  x,y=by[a][k],by[b][k]
  if float(x['cut'])>=float(y['cut']):continue
  mov.append(dict(desde=a,hasta=b,juego=k[0],jugador=k[1],mercado=k[2],lado=k[3],delta_linea=float(y['l'])-float(x['l']),cuota_inicial=x['o'],cuota_final=y['o']))
pd.DataFrame(mov).to_csv(out/'movimientos.csv',index=False)
def load(k):return sum([json.load(open(f)) for f in (root/'private'/k).glob('*')],[])
def norm(s):return tuple(sorted(re.findall(r'[a-z0-9]+',unicodedata.normalize('NFKD',s.casefold().replace('ł','l')).encode('ascii','ignore').decode())))
def pair(q):return tuple(sorted((norm(q['a']),norm(q['b']))))
finals=defaultdict(list)
for f in load('finals'): finals[pair(f)].append(f)
r=[]
for p in load('pending'):
 hits=[x for x in finals[pair(p)] if abs((datetime.fromisoformat(x['tip'])-datetime.fromisoformat(p['tip'])).total_seconds())<=86400]
 r.append(dict(id=p['id'],libres=sum(not x['used'] for x in hits),ocupados=sum(x['used'] for x in hits),misma_hora=sum(x['tip']==p['tip'] for x in hits)))
pd.DataFrame(r).to_csv(out/'tt_candidatos.csv',index=False)
d=pd.read_json(out/'emit.json').merge(pd.read_json(out/'settle.json'),on='fecha',how='outer').fillna({'creados':0,'liquidados':0}).sort_values('fecha');d['saldo_acumulado']=(d.creados-d.liquidados).cumsum();d.to_csv(out/'tt_diario.csv',index=False)
print('G fractional push cases',len(off),'observations',off.id.nunique())
