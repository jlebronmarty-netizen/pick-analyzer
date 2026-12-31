from pathlib import Path
import pandas as pd,numpy as np,json,itertools,sys
root,out=map(Path,sys.argv[1:]);data=pd.read_csv(root/'metrics/modelos.csv');univ=pd.read_csv(root/'metrics/universo.csv')
prices={x['id']:x for f in (root/'private/quotes').glob('*') for x in json.load(open(f))};schedule={x['game']:x for f in (root/'private/games').glob('*') for x in json.load(open(f))}
res=[];pairs=[];reasons=[]
for m,g in data.groupby('mercado'):
 u=univ[univ.mercado==m].set_index('id');p=g.pivot(index='id',columns='modelo',values='proyeccion').reindex(u.index);y=g.groupby('id').real.first().reindex(u.index)
 tests={'original':np.ones(len(u),bool),'única':~u.index.duplicated(),'identidad de jugador archivada':u.jugador.notna(),'partido en oferta prepartido':u.juego.notna(),'≥5 actuaciones previas':u.elegible,'participación estimable':g.groupby('id').p_participa.first().reindex(u.index).notna(),'cuota válida':u.cuota.abs()>=100,'resultado verificable con juego':y.notna()}
 cuts={'L10': 'diez actuaciones','original':'proyección original archivada','rival':'equipo/rival con antecedentes','ausencias':'antecedente de bajas comparable'};tests.update({label:p[k].notna() for k,label in cuts.items()});tests['intersección de ocho']=p.notna().all(axis=1)
 mask=np.ones(len(u),bool)
 for step,t in tests.items():
  mask=mask&np.array(t);res.append(dict(m=m,paso=step,n=int(mask.sum()),retenido=mask.mean(),n_criterio_aislado=int(np.sum(t))))
 for id,row in p.iterrows():
  reasons.append(dict(id=id,m=m,resultado=bool(pd.notna(y[id])),faltan='|'.join(row.index[row.isna()]),calendario_con_recibo_previo=u.loc[id,'juego'] in schedule and float(schedule[u.loc[id,'juego']]['known'])<u.loc[id,'decision']-1))
 for a,b in itertools.combinations(p.columns,2):
  for block,v in [('todo',p),('desde16dic',p[u.decision>=1797379200])]:
   keep=v[[a,b]].dropna().join(y.rename('real')).dropna();pairs.append(dict(m=m,a=a,b=b,bloque=block,n=len(keep),juegos=u.loc[keep.index].juego.nunique(),mae_a=(keep[a]-keep.real).abs().mean(),mae_b=(keep[b]-keep.real).abs().mean()))
 for a in p:
  keep=p[[a]].dropna().join(y.rename('real')).dropna();pairs.append(dict(m=m,a=a,b='línea observada',bloque='todo',n=len(keep),juegos=u.loc[keep.index].juego.nunique(),mae_a=(keep[a]-keep.real).abs().mean(),mae_b=(u.loc[keep.index].linea-keep.real).abs().mean()))
pd.DataFrame(res).to_csv(out/'embudo.csv',index=False);pd.DataFrame(pairs).to_csv(out/'parejas.csv',index=False);pd.DataFrame(reasons).to_csv(out/'exclusiones.csv.gz',index=False)
