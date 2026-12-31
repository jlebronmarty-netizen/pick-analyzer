from pathlib import Path
import json
import pandas as pd,numpy as np
from scipy.special import expit,logit
v=pd.read_csv('h/output/probabilidades.csv.gz');fr=pd.read_csv('h/output/entrenamiento.csv');s=pd.read_csv('i/out/selecciones.csv.gz')
economic=[]
for r in fr.itertuples():
 b=s[s.m==r.m];q=v[(v.m==r.m)&(v.method==r.modelo)&v.y.notna()&(v.d>=r.corte)].copy()
 q['pr']=expit(r.beta*logit(q.prob.clip(.00001,.99999)));delta=q.pr-q.y
 sel=b.dropna(subset=['y']);bins=np.minimum(9,(sel.pr*10).astype(int));ece=(sel.pr-sel.y).groupby(bins).sum().abs().sum()/len(sel)
 reported=pd.read_csv('h/output/recalibracion.csv').query("version=='recalibrado'").set_index('m').loc[r.m]
 economic.append(dict(deporte='NBA',mercado=r.m,modelo=r.modelo,version='H beta '+str(r.beta),muestra_modelo=len(q),selecciones=len(b),W=int((b.y==1).sum()),L=int((b.y==0).sum()),accuracy=sel.y.mean(),ROI=b.units.mean(),unidades=b.units.sum(),Brier_seleccion=((sel.pr-sel.y)**2).mean(),ECE_10_bins_seleccion=ece,IC_ROI_inferior=reported.ic_bajo,IC_ROI_superior=reported.ic_alto,estado='🔵 Investigación retrospectiva',proxima_revision='Primera jornada independiente tras autorización del piloto; fecha pendiente'))
pd.DataFrame(economic).to_csv('i/out/economia.csv',index=False)
