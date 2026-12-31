"""Frozen H calibration, exploration of untouched H records. Run from workspace root."""
from pathlib import Path
import json,itertools
import numpy as np,pandas as pd
from scipy.special import expit,logit
from scipy.stats import norm
O=Path('i/out'); O.mkdir(exist_ok=True,parents=True)
def dump(name,x):pd.DataFrame(x).to_csv(O/(name+'.csv'),index=False)
def archive(name):return [r for f in Path('h/g/private',name).glob('*.json') for r in json.loads(f.read_text())]
v=pd.read_csv('h/output/probabilidades.csv.gz')
freeze=pd.read_csv('h/output/entrenamiento.csv')
z=v.merge(freeze,left_on=['m','method'],right_on=['m','modelo']).query("block=='confirmacion'").copy()
z['pr']=expit(z.beta*logit(z.prob.clip(.00001,.99999)));z['dec']=1+np.where(z.o<0,-100/z.o,z.o/100)
z['edge']=z.pr-1/z.dec;z['ev']=z.pplay*(1-z.push)*(z.pr*z.dec-1)
z['rank']=z.groupby(['m','d']).ev.rank(ascending=False,method='first')
z['date']=pd.to_datetime(z.d,unit='s',utc=True).dt.tz_convert('America/Puerto_Rico').dt.strftime('%Y-%m-%d')
z['week']=pd.to_datetime(z.date).dt.strftime('%G-W%V')
preg={x['id']:x for x in map(json.loads,open('h/g/metrics/pregame.ndjson'))}
ctx={r[0]:r for r in archive('ctx')};games={r['game']:r for r in archive('games')}
rows=archive('rows');hist={}
for r in sorted(rows,key=lambda r:r[4]):hist.setdefault(r[0],[]).append(r)
def features(x):
 c=ctx.get(x.id);p=preg.get(x.id,{});past=[r for r in hist.get(x.p,[]) if r[4]<x.d-1 and r[5]<x.d-1 and r[6] and r[6]>0]
 g=games.get(x.g,{});ok=float(g.get('known',1e20))<x.d-1;team=(c and c[2]) or (past[-1][1] if past else None)
 home=(team==g.get('home')) if ok and team in (g.get('home'),g.get('away')) else None
 rival=g.get('away' if home else 'home') if home is not None else None
 rest=(pd.Timestamp(g['tip'],unit='s',tz='UTC').tz_convert('America/New_York').date()-pd.Timestamp(past[-1][4],unit='s',tz='UTC').tz_convert('America/New_York').date()).days if ok and past and isinstance(g['tip'],(float,int)) else None
 if ok and past and rest is None:rest=(pd.Timestamp(float(g['tip']),unit='s',tz='UTC').tz_convert('America/New_York').date()-pd.Timestamp(past[-1][4],unit='s',tz='UTC').tz_convert('America/New_York').date()).days
 return [team,home,rest,(c or [None]*6)[3],(c or [None]*6)[5],p.get('minutos'),sum(r[12]==rival for r in past) if rival else None,p.get('modelos',{}).get('rival'),None]
z[['team','home','days_since_last_appearance','lineup','peer_absence','minutes','prior_h2h','opponent_projection','prior_start_rate']]=[features(x) for x in z.itertuples()]
def band(o):
 if abs(o)==100:return 'equilibrio'
 if o>0:return 'positivas'
 for k in [150,200,250,300,400,500,650]:
  if -o<=k:return 'hasta -'+str(k)
 return 'inferior a -650'
z['precio']=z.o.map(band)
def bins(field,edges):return pd.cut(pd.to_numeric(z[field],errors='coerce'),edges,include_lowest=True).astype(str)
for a,b,e in [('prob','pr',[0,.45,.50,.55,.6,.7,1]),('edge_band','edge',[-1,0,.025,.05,.10,1]),('ev_band','ev',[-5,0,.025,.05,.1,10]),('minutos','minutes',[0,15,25,32,42,65]),('vol_min','min_sd',[0,3,6,10,100]),('asist_media','media_L10',[-1,2,4,6,8,50]),('sd','sd_L10',[-1,1,2,3,4,50]),('consist','consistencia',[-1,.4,.6,.8,1]),('ranking','rank',[0,1,3,5,7,10,25,50,10000]),('tit_hist','prior_start_rate',[-.1,0,.5,.99,1]),('h2h','prior_h2h',[-1,0,2,5,1000])]:z[a]=bins(b,e)
z['gap']=np.where(z.s=='over',z.mu-z.l,z.l-z.mu);z['brecha']=bins('gap',[-100,-1,0,1,2,100]);z['linea']=z.l.map(lambda l:'%.1f'%l if l<9.5 or l%1==0 else '9.5+ fraccional')
z['clasificacion_linea']='Sin etiqueta prepartido verificable'
avail=z[z.y.notna()].copy();s=z[(z.ev>0)&z.real.notna()].copy()
def ci(x,cluster):
 t=x.groupby(cluster).units.agg(['sum','count']).to_numpy()
 if len(t)<2:return (None,None)
 a=t[np.random.default_rng(812).integers(0,len(t),(2400,len(t)))].sum(1);return tuple(np.quantile(a[:,0]/a[:,1],[.025,.975]))
def metrics(x):
 w=int((x.y==1).sum());l=int((x.y==0).sum());lo,hi=ci(x,'g')
 return dict(n=len(x),juegos=x.g.nunique(),dias=x.date.nunique(),W=w,L=l,push=len(x)-w-l,accuracy=w/(w+l) if w+l else None,decimal_media=x.dec.mean(),equilibrio=(1/x.dec).mean(),unidades=x.units.sum(),roi=x.units.mean(),brier=((x.pr-x.y)**2).mean(),ic_roi_inf=lo,ic_roi_sup=hi)
segments=[]
for m,x in s.groupby('m'):
 for field in ['s','precio','linea','clasificacion_linea','prob','ev_band','edge_band','brecha','vol_min','sd','consist','ranking','minutos','asist_media','lineup','peer_absence','home','days_since_last_appearance','h2h','tit_hist','team','p','g','date','week']:
  for k,grp in x.groupby(field,dropna=False):segments.append(dict(mercado=m,segmento=field,valor=k,**metrics(grp)))
dump('segmentos',segments);s.to_csv(O/'selecciones.csv.gz',index=False)
a=s[s.m=='assists'].sort_values(['d','id']).copy();assert len(a)==204 and abs(a.units.sum()-6.042585)<1e-5
st=[]
def add(name,x):st.append(dict(prueba=name,**metrics(x)))
add('original',a)
for field,n in [('date',1),('date',3),('p',1),('g',1),('team',1)]:
 best=a.groupby(field).units.sum().nlargest(n).index
 add('excluir '+str(n)+' '+field+' '+str(list(best)),a[~a[field].isin(best)])
for i,ds in enumerate(np.array_split(sorted(a.date.unique()),3)):add('bloque '+str(i+1),a[a.date.isin(ds)])
dump('estabilidad',st)
daily=a.groupby('date').units.sum().sort_index().cumsum();daily.rename('acumulado').to_csv(O/'curva.csv')
peak=daily.cummax().clip(lower=0);d_draw=float((peak-daily).max())
def streak(arr):return max([sum(1 for _ in g) for k,g in itertools.groupby(arr) if k]+[0])
sensitivity=[]
for delta in [-.05,-.02,0,.02,.05]:
 b=a.copy();b['units']=np.where(b.y==1,b.dec-1+delta,b.units);sensitivity.append(dict(tipo='precio decimal · mismas selecciones',delta=delta,**metrics(b)))
for delta in [-1,-.5,.5,1]:
 b=a.copy();outcome=(b.real-b.l-delta)*np.where(b.s=='over',1,-1);b['units']=np.select([outcome>0,outcome<0],[b.dec-1,-1],0);b['y']=np.select([outcome>0,outcome<0],[1,0],np.nan);sensitivity.append(dict(tipo='línea hipotética con precio fijo',delta=delta,**metrics(b)))
dump('sensibilidad',sensitivity)
bs=ci(a,'date');pop=avail[avail.m=='assists'];groups=[]
for key,item in a[a.y.notna()].groupby(['week','s','precio']):
 pool=pop[(pop.week==key[0])&(pop.s==key[1])&(pop.precio==key[2])].units.to_numpy();groups.append((pool,len(item)))
rg=np.random.default_rng(55);null=np.array([sum(rg.choice(pool,size=n,replace=False).sum() for pool,n in groups) for _ in range(3000)])
res=dict(n=len(a),dias=a.date.nunique(),juegos=a.g.nunique(),drawdown_fin_jornada=d_draw,racha_en_orden_captura_id=streak(a.units.to_numpy()<0),ic_jornada=bs,mediana_unidades_azar=np.median(null),p_azar=(1+sum(null>=a.units.sum()))/(1+len(null)),varianza_unidad=a.units.var(),resumen=metrics(a))
(O/'estabilidad.json').write_text(json.dumps(res,default=float,indent=2))
sigma=a.units.std()
power=[]
for edge in [.015,.03,.05]:
 for tests in [1,4,11]:
  n=int(np.ceil(((norm.ppf(1-.05/tests)+norm.ppf(.8))*sigma/edge)**2));power.append(dict(ventaja=edge,estrategias=tests,desviacion=sigma,decisiones_independientes=n))
dump('potencia',power)
# H data's simple reference on the identical 204 picks, plus its own EV decisions.
base=v[(v.m=='assists')&(v.method=='poisson')&(v.block=='confirmacion')].merge(a[['id','pr']],on='id')
dump('referencias',[dict(metodo=k,n=len(base),brier=((pr-base.y)**2).mean(),logloss=-(base.y*np.log(pr.clip(1e-8,1-1e-8))+(1-base.y)*np.log(1-pr.clip(1e-8,1-1e-8))).mean()) for k,pr in [('Poisson',base.prob),('calibrado',base.pr),('precio con margen',1/(1+np.where(base.o>0,base.o/100,-100/base.o)))]])
print(json.dumps(res,default=float))
