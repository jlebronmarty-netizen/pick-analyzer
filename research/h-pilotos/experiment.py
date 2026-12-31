"""Run from workspace with paths to the G bundle, extra offers, windows and output."""
import json,sys,csv,hashlib
from pathlib import Path
from collections import defaultdict
from functools import lru_cache
import numpy as np,pandas as pd
from probability import *
root,extra,windows,out=map(Path,sys.argv[1:]);out.mkdir(exist_ok=True)
def read(p):return sum([json.loads(f.read_text()) for f in p.glob('*.json')],[])
q=read(root/'private/quotes')+read(extra); hist=defaultdict(list);targets={}
for r in read(root/'private/rows'):
 hist[r[0]].append(r);targets[r[3],r[0]]=r
for rows in hist.values():rows.sort(key=lambda r:r[4])
mcols={'assists':9,'rebounds':8,'threes':10,'points':7}
moment=1797379200 # 16 December, UTC
def predictions(q):
 m=q['m'];p=int(q['p']);g=int(q['g']);d=float(q['d']);l=float(q['l']);s=q['s'];col=mcols[m];o=int(q['o'])
 previous=[r for r in hist[p] if r[3]!=g and max(r[5],r[4])<d-1 and r[6] is not None]
 valid=[r for r in previous if r[6]>0 and r[col] is not None][-10:]
 if len(valid)<5:return []
 x=np.array([r[col] for r in valid]);mins=np.array([r[6] for r in valid]);mu=x.mean();rate=x.sum()/mins.sum();pp=(1+sum(r[6]>0 for r in previous[-10:]))/(2+len(previous[-10:]))
 target=targets.get((g,p));real=target[col] if target and target[6] and target[5]>float(q['tip']) else None
 methods=['normal','poisson','neg_binomial','empirica','gamma_poisson','mezcla_minutos','MC_minutos']
 if q.get('orig') is not None:methods.append('original_media_empirica')
 result=[]
 for method in methods:
  proj=mu
  if method=='MC_minutos':
   cache=(p,g,m,tuple(x),tuple(mins));seed=int.from_bytes(hashlib.sha256(repr(cache).encode()).digest()[:4],'big')
   sim=np.random.default_rng(seed);draws=sim.poisson(rate*sim.choice(mins,size=4096));cdf=lambda k:np.mean(draws<=k);proj=mu
  elif method=='original_media_empirica':
   proj=float(q['orig']);sample=np.maximum(0,np.floor(x-mu+proj+.5));cdf=lambda k:(sum(sample<=k)+pdtr(k,max(.000001,proj)))/(len(sample)+1) if k>=0 else 0.
  else:
   cdf=lambda k:counts_cdf(method,k,x,mins)
   if method=='gamma_poisson':proj=(1+sum(x))/(.5+len(x))
  po,pu,un=masses(cdf,l);win=po if s=='over' else un;prob,fair,edge,ev=settlement(win,pu,o,pp)
  if prob is None:continue
  y=None if real is None or real==l else int((real>l)==(s=='over'))
  units=None if real is None else 0. if y is None else decimal(o)-1 if y else -1.
  result.append(dict(id=q['id'],g=g,p=p,m=m,s=s,l=l,o=o,d=d,book=q['book'],method=method,block='confirmacion' if d>=moment else 'anterior',mu=proj,media_L10=mu,mediana_L10=np.median(x),var_L10=np.var(x,ddof=1),sd_L10=np.std(x,ddof=1),min_sd=np.std(mins),pplay=pp,over=po,under=un,push=pu,prob=prob,fair=fair,edge=edge,ev=ev,real=real,y=y,units=units,consistencia=np.mean(x>l if s=='over' else x<l)))
 return result
def metrics(v):
 a=v.dropna(subset=['real']);b=a.dropna(subset=['y']);p=b.prob.clip(1e-10,1-1e-10);y=b.y;active=a[a.ev>0];binid=np.minimum(9,np.floor(p*10));ece=(b.assign(bin=binid).groupby('bin').apply(lambda z:len(z)*abs(z.prob.mean()-z.y.mean()),include_groups=False).sum()/len(b)) if len(b) else None
 return dict(ofertas=len(v),evaluadas=len(a),juegos=a.g.nunique(),mae=(a.real-a.mu).abs().mean(),accuracy=((p>=.5)==y).mean(),brier=((p-y)**2).mean(),logloss=-(y*np.log(p)+(1-y)*np.log(1-p)).mean(),ece=ece,confianza=p.mean(),frecuencia=y.mean(),selecciones=len(active),juegos_EV=active.g.nunique(),roi=active.units.mean(),unidades=active.units.sum())
df=pd.DataFrame(r for z in q for r in predictions(z));df.to_csv(out/'probabilidades.csv.gz',index=False)
metricrows=[]
for (m,b,method),v in df.groupby(['m','block','method']):metricrows.append(dict(m=m,ventana=b,modelo=method,**metrics(v)))
pd.DataFrame(metricrows).to_csv(out/'distribuciones.csv',index=False)
# Pair price normalization only with both opposing sides at same retained second, book and line.
prices=df[df.method=='poisson'].copy();prices['raw']=prices.o.map(lambda o:1/decimal(o))
paired=prices.merge(prices[['g','p','m','l','book','d','s','raw']],on=['g','p','m','l','book','d'],suffixes=('','_op'));paired=paired[paired.s!=paired.s_op];paired=paired[~paired.id.duplicated(keep=False)].copy()
paired['marketp']=paired.raw/(paired.raw+paired.raw_op);paired[['id','marketp','raw','raw_op']].to_csv(out/'cuotas_dos_lados.csv',index=False)
both=df.merge(paired[['id','marketp']],on='id').dropna(subset=['y']);both['dbrier']=(both.prob-both.y)**2-(both.marketp-both.y)**2
both.groupby(['m','block','method']).agg(n=('id','size'),juegos=('g','nunique'),diferencia_brier=('dbrier','mean')).to_csv(out/'contra_mercado.csv')
# One decision per player/game/market from their first simultaneous menu of two distinct lines.
a=df[(df.method=='mezcla_minutos')].copy();k=['g','p','m','d','book'];a=a[a.groupby(k).l.transform('nunique')>=2];a=a[a.d==a.groupby(['g','p','m']).d.transform('min')];a['incertidumbre']=a.prob*(1-a.prob);a['combinacion']=a.ev/(1+a.min_sd/10);ranks=[]
for rule,desc in [('prob',True),('edge',True),('ev',True),('consistencia',True),('min_sd',False),('incertidumbre',False),('combinacion',True)]:
 selected=a.sort_values([rule,'id'],ascending=[not desc,True]).drop_duplicates(['g','p','m']);selected=selected.copy()
 selected['band']=np.select([selected.o>=-200,selected.o>=-250,selected.o>=-300,selected.o>=-400,selected.o>=-500,selected.o>=-650],['200','250','300','400','500','650'],default='fuera')
 for (m,b),v in selected.groupby(['m','block']):
  for band,z in [('todos',v),*list(v.groupby('band'))]:
   ranks.append(dict(regla=rule,m=m,bloque=b,banda=band,**metrics(z)))
pd.DataFrame(ranks).to_csv(out/'lineas_alternas.csv',index=False)
windowsummary=[]
for name in ['primera','6h','3h','1h','30m','15m']:
 z=json.loads((windows/(name+'.json')).read_text());rr=[];ids=set()
 for t in z:
  if not t['id']:continue
  donor=dict(t,d=float(t['cut']),tip=next((j['tip'] for j in q if j['g']==t['g']),float('inf')))
  rr.extend(r for r in predictions(donor) if r['method']=='mezcla_minutos');ids.add((t['g'],t['p']))
 ps=pd.DataFrame(rr,columns=df.columns);available={(r['g'],r['p']):r for r in z}
 windowsummary.append(dict(ventana=name,jugadores=len(available),jugadores_con_precio=len(ids),alineados=sum(bool(t['status']) for t in available.values()),lesion=sum(bool(t['injury']) for t in available.values()),edad_contexto_min=np.mean([(float(t['cut'])-float(t['context']))/60 for t in available.values() if t['context']]),ev_medio=ps.ev.mean(),**metrics(ps)))
pd.DataFrame(windowsummary).to_csv(out/'ventanas.csv',index=False)
