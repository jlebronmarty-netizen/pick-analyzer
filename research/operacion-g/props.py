"""Replay point-in-time offers. Input folders match the accompanying SQL extracts."""
import json, csv, sqlite3, sys
from pathlib import Path
from collections import defaultdict
from statistics import mean, pstdev
from functools import lru_cache
root=Path(sys.argv[1]); out=Path(sys.argv[2]);out.mkdir(exist_ok=True)
def load(k): return sum((json.loads(f.read_text()) for f in (root/k).glob('*.json')),[])
def write(name,rs):
 if rs:
  with (out/name).open('w') as f:
   w=csv.DictWriter(f,fieldnames=rs[0]);w.writeheader();w.writerows(rs)
quotes=sorted(load('quotes'),key=lambda q:(q['d'],q['id']))
context={r[0]:r for r in load('ctx')}; games={r['game']:r for r in load('games')}
hist=defaultdict(list);target={}; opp=defaultdict(dict)
for r in load('rows'):
 hist[r[0]].append(r);target[r[3],r[0]]=r
 if r[6] is not None and all(r[c] is not None for c in (8,9)):
  entry=opp[r[12]].setdefault(r[3],[0,0,0,0]);entry[0]=max(entry[0],r[5]);entry[1]+=r[8];entry[2]+=r[9];entry[3]+=r[6]>0
for h in hist.values():h.sort(key=lambda r:r[4])
@lru_cache(None)
def opponent(team,d,idx):
 def values(group):return [r[idx] for r in group.values() if r[0]<d-1 and r[3]>=8]
 own=values(opp[team]); league=[x for group in opp.values() for x in values(group)]
 if len(own)<3 or not league:return None
 return (sum(own)+8*mean(league))/(len(own)+8)/mean(league)
prior_context=defaultdict(dict)
for q in quotes:
 key=(q['p'],q['g']);c=context[q['id']];r=target.get((q['g'],q['p']))
 if r and c[1] and c[1]<=q['d']-1 and r[5]>q['tip']:
  prior_context[q['p']].setdefault(q['g'],(c,r))
rows=[];prices=[];group=defaultdict(list); db=sqlite3.connect(':memory:')
db.execute('create table frozen(quote primary key,payload text not null)')
for q in quotes:
 d=q['d'];p=q['p'];gid=q['g']; c=context[q['id']];assert not c[1] or c[1]<=d-1
 h=[r for r in hist[p] if r[3]!=gid and r[4]<d-1 and r[5]<d-1 and r[6] is not None]
 col=9 if q['m']=='assists' else 8
 played=[r for r in h if r[6]>0 and r[col] is not None]
 base=dict(id=q['id'],juego=gid,jugador=p,mercado=q['m'],lado=q['s'],linea=float(q['l']),cuota=q['o'],decision=d)
 if len(played)<5:
  prices.append(dict(**base,elegible=False,motivo='historial inferior a cinco'));continue
 prices.append(dict(**base,elegible=True,motivo=''));values=[r[col] for r in played[-10:]]
 team=c[2] or played[-1][1]; gm=games.get(gid); rival=None
 if gm and float(gm['known'])<d-1 and team in (gm['home'],gm['away']):rival=gm['away'] if team==gm['home'] else gm['home']
 rate=sum(r[col] for r in played[-10:])/sum(r[6] for r in played[-10:])
 pp=(1+sum(r[6]>0 for r in h[-10:]))/(2+len(h[-10:]))
 comparable=[(a,b) for a,b in prior_context[p].values() if b[5]<d-1 and b[3]!=gid]
 if c[4]:
  similar=[b for a,b in comparable if a[4]==c[4] and b[6] is not None]
  pp=(4*pp+sum(r[6]>0 for r in similar))/(4+len(similar))
 mins=mean(r[6] for r in played[-5:]);cond=rate*mins
 adj=opponent(rival,d,2 if col==9 else 1) if rival else None
 peers=[b[col] for a,b in comparable if c[5] is not None and a[5] is not None and abs(c[5]-a[5])<=1 and b[6] and b[col] is not None]
 absent=(4*cond+sum(peers))/(4+len(peers)) if peers else None
 predictions={'L5':mean([r[col] for r in played[-5:]]),'L10':mean(values) if len(values)==10 else None,'temporada':mean(r[col] for r in played),'original':float(q['orig']) if q['orig'] is not None else None,'minutos':cond,'rival':cond*adj if adj else None,'ausencias':absent,'combinado':mean([cond,mean(values)]+([cond*adj] if adj else [])+([absent] if absent is not None else []))}
 receipt=dict(**base,modelos=predictions,p_participa=pp,p_titular=1. if str(c[3]).lower()=='confirmed' else None,minutos=mins,por_minuto=rate,dispersion=pstdev(values),contexto=c[1],ultima_estadistica=max(r[5] for r in h))
 payload=json.dumps(receipt,sort_keys=True);db.execute('insert into frozen values(?,?)',(q['id'],payload))
 orig=target.get((gid,p));actual=orig[col] if orig and orig[6] and orig[5]>q['tip'] else None
 line=base['linea']; mult=1 if q['s']=='over' else -1; decimal=1+(q['o']/100 if q['o']>0 else 100/-q['o'])
 for model,proj in predictions.items():
  if proj is None:continue
  draws=[(v-mean(values)+proj-line)*mult for v in values]
  win=(sum(v>1e-9 for v in draws)+1)/(len(draws)+2); loss=(sum(v< -1e-9 for v in draws)+1)/(len(draws)+2)
  prob=win/(win+loss);ev=win*(decimal-1)-loss
  grade=None if actual is None else (actual-line)*mult
  row=dict(**base,modelo=model,p_participa=pp,p_titular=receipt['p_titular'],minutos=mins,por_minuto=rate,proyeccion=proj,proyeccion_general=pp*proj,desviacion=pstdev(values),prob=prob,implicita=1/decimal,justa_decimal=1/prob,edge=prob-1/decimal,ev=ev,consistencia=sum(mult*(v-line)>0 for v in values)/len(values),real=actual,grado='PENDIENTE' if grade is None else 'W' if grade>0 else 'L' if grade<0 else 'PUSH',unidades=None if grade is None else decimal-1 if grade>0 else -1 if grade<0 else 0,banda='-251 a -650' if -650<=q['o']<=-251 else 'mejor o igual a -250' if q['o']>=-250 else 'menor a -650')
  rows.append(row)
  if model=='combinado':group[d].append(row)
write('universo.csv',prices);write('modelos.csv',rows)
with (out/'pregame.ndjson').open('w') as f:
 for (body,) in db.execute('select payload from frozen order by quote'):f.write(body+'\n')
from collections import Counter
supports=Counter(r['id'] for r in rows)
def metrics(rs):
 v=[r for r in rs if r['real'] is not None];w=sum(r['grado']=='W' for r in v);l=sum(r['grado']=='L' for r in v)
 return dict(ofertas=len(rs),evaluadas=len(v),juegos=len(set(r['juego'] for r in v)),mae=mean(abs(r['proyeccion']-r['real']) for r in v) if v else None,accuracy=w/(w+l) if w+l else None,unidades=sum(r['unidades'] for r in v),roi=mean(r['unidades'] for r in v) if v else None)
summary=[]
for market in ('assists','rebounds'):
 for model in predictions:
  for mode in ('disponibles','ocho_comunes','ocho_comunes_ev_positivo'):
   rs=[r for r in rows if r['mercado']==market and r['modelo']==model and (mode=='disponibles' or supports[r['id']]==8) and ('ev_positivo' not in mode or r['ev']>0)]
   summary.append(dict(mercado=market,modelo=model,muestra=mode,**metrics(rs)))
write('comparacion.csv',summary)
rank=[];assign=[]
for scope in ('general','assists','rebounds'):
 for by in ('prob','edge','ev','consistencia'):
  levels=defaultdict(list)
  for ds in group.values():
   selected=sorted([r for r in ds if scope=='general' or r['mercado']==scope],key=lambda r:(-r[by],r['id']))
   for i,r in enumerate(selected,1):assign.append(dict(id=r['id'],grupo=scope,criterio=by,posicion=i))
   for n in (1,3,5,7,10,25,50,0):levels[n].extend(selected[:n or None])
  for n,v in levels.items():rank.append(dict(grupo=scope,criterio=by,top=n or 'Todos',**metrics(v)))
write('rangos.csv',rank);write('posiciones.csv',assign)
assert len(set(q['id'] for q in quotes))==len(prices) and all(r['decision']<nextq for r,nextq in zip(prices,[q['tip'] for q in quotes]))
