from pathlib import Path
import sys,pandas as pd,numpy as np,json
src=Path('h/dev/research/h-pilotos/check-G.py').read_text().rsplit('d.groupby(',1)[0]
sys.argv=['check-G','h/g','i/out']
exec(compile(src,'check-G','exec'))
v=d.query("modelo=='combinado'").merge(old[old.modelo=='combinado'][['id','decision']],on='id');result=[]
for (m,ts),s in v.groupby(['mercado','decision']):
 a=s.sort_values(['ev_G','id'],ascending=[False,True]).id.tolist();b=s.sort_values(['ev_discreto','id'],ascending=[False,True]).id.tolist()
 for k in [1,3,5,7,10,25,50]:result.append([m,k,int(set(a[:k])!=set(b[:k])),len(set(a[:k])-set(b[:k]))])
pd.DataFrame(result,columns=['mercado','top','cambia','reemplazos']).groupby(['mercado','top']).agg(capturas=('cambia','size'),capturas_cambian=('cambia','sum'),reemplazos=('reemplazos','sum')).to_csv('i/out/impacto_ranking.csv')
