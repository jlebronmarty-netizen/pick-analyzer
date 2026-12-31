import json,csv,sys
from pathlib import Path
from collections import defaultdict
from statistics import mean
root,out=map(Path,sys.argv[1:])
def get(k):return sum((json.load(open(f)) for f in (root/k).glob('*')),[])
ctx={x[0]:x for x in get('ctx')}; boxes={(r[3],r[0]):r for r in get('rows')}; bids={x['id']:x for x in get('quotes')}; groups=defaultdict(list);seen=set()
for line in open(out/'pregame.ndjson'):
 p=json.loads(line);key=(p['juego'],p['jugador'],p['mercado']);r=boxes.get(key[:2])
 if key in seen or not r or r[6] is None or r[5]<=bids[p['id']]['tip']:continue
 seen.add(key);c=ctx[p['id']];col=9 if key[-1]=='assists' else 8
 if r[col] is None:continue
 for tag in {'todos',c[3] or 'fuera_de_lista',c[4] or 'sin_estado_individual'}:
  groups[key[-1],tag].append((float(r[6]>0),p['p_participa'],p['minutos'],r[6],p['modelos']['combinado'],r[col]))
with (out/'participacion.csv').open('w') as f:
 w=csv.writer(f);w.writerow(['mercado','subgrupo','jugador_partidos','participaron','brier_participa','mae_min_si_juega','mae_cond_si_juega','mae_general_todos','mae_cond_todos'])
 for (m,g),rs in groups.items():
  played=[r for r in rs if r[0]];w.writerow([m,g,len(rs),len(played),mean((a-b)**2 for a,b,*_ in rs),mean(abs(r[2]-r[3]) for r in played) if played else None,mean(abs(r[4]-r[5]) for r in played) if played else None,mean(abs(r[1]*r[4]-r[5]) for r in rs),mean(abs(r[4]-r[5]) for r in rs)])
