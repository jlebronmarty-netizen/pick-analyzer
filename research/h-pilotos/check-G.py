from pathlib import Path
import sys,json,math
import pandas as pd,numpy as np
from collections import defaultdict
root,out=map(Path,sys.argv[1:]);old=pd.read_csv(root/'metrics/modelos.csv')
hist=defaultdict(list)
for f in (root/'private/rows').glob('*'):
 for r in json.load(open(f)):hist[r[0]].append(r)
for a in hist.values():a.sort(key=lambda r:r[4])
res=[]
for id,v in old.groupby('id',sort=False):
 r=v.iloc[0];c=9 if r.mercado=='assists' else 8
 past=[t[c] for t in hist[r.jugador] if t[3]!=r.juego and t[4]<r.decision-1 and t[5]<r.decision-1 and t[6] and t[c] is not None][-10:]
 x=np.array(past)
 for row in v.itertuples():
  corrected=np.maximum(0,np.floor(x-x.mean()+row.proyeccion+.5));v1=(corrected-row.linea)*(1 if row.lado=='over' else -1);n=len(v1)+2;pw=((v1>0).sum()+1)/n;pl=((v1<0).sum()+1)/n
  net=row.cuota/100 if row.cuota>0 else -100/row.cuota
  ev=pw*net-pl;res.append((id,row.modelo,row.mercado,row.ev,ev,(v1==0).sum()/n))
d=pd.DataFrame(res,columns=['id','modelo','mercado','ev_G','ev_discreto','push_discreto']);assert not d['push_discreto'].lt(0).any()
d['ev_positivo_G']=d.ev_G>1e-9;d['ev_positivo_discreto']=d.ev_discreto>1e-9;d['sale']=d.ev_positivo_G&~d.ev_positivo_discreto;d['entra']=~d.ev_positivo_G&d.ev_positivo_discreto
d.groupby(['mercado','modelo']).agg(ofertas=('id','size'),positivas_G=('ev_positivo_G','sum'),positivas_discretas=('ev_positivo_discreto','sum'),pierden_EV_positivo=('sale','sum'),adquieren_EV_positivo=('entra','sum')).to_csv(out/'sensibilidad_ev.csv')
