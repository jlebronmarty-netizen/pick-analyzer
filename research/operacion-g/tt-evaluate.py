from pathlib import Path
import json,csv,sys,unicodedata,re,heapq
from collections import defaultdict,Counter
from datetime import datetime
root,prior,out=map(Path,sys.argv[1:])
def read(files):return sum((json.loads(p.read_text()) for p in files),[])
def save(n,rows):
 with (out/n).open('w') as f:
  w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
def norm(x):return tuple(sorted(re.findall(r'[a-z0-9]+',unicodedata.normalize('NFKD',x.casefold().replace('ł','l')).encode('ascii','ignore').decode())))
def pair(a,b):return tuple(sorted([norm(a),norm(b)]))
def ts(x):return datetime.fromisoformat(x).timestamp()
final=defaultdict(list)
for r in read((root/'finals').glob('*')):final[pair(r['a'],r['b'])].append(r)
pending={r['id'] for r in read((root/'pending').glob('*'))}
audit=[]
for r in read(prior.glob('tt-check-*')):
 hits=[x for x in final[pair(r['a'],r['b'])] if abs(ts(x['tip'])-ts(r['scheduled_at']))<=86400]
 free=[x for x in hits if not x['used']]
 audit.append(dict(id=r['event_id'],pendiente=r['event_id'] in pending,candidatos_libres=len(free),ocupados=len(hits)-len(free),clasificacion='multiple' if len(free)>1 else 'provisional' if free else 'usado' if hits else 'sin cruce',ids='|'.join(x['source']+'/'+x['id'] for x in hits)))
save('tt_originales.csv',audit)
records=read((root/'tt').glob('*'));assert len({r['id'] for r in records})==len(records)
players=defaultdict(Counter);pairs=defaultdict(Counter); queue=[];hist=defaultdict(Counter);hh=defaultdict(Counter);elo=defaultdict(lambda:1500.)
matches=[];evaluation=defaultdict(Counter)
for r in sorted(records,key=lambda x:ts(x['emitted'])):
 a,b=r['a'],r['b']; rid=r['id']; cut=ts(r['emitted'])
 assert cut<ts(r['tip'])<ts(r['checked'])
 while queue and queue[0][0]<cut:
  _,_,w,l=heapq.heappop(queue);hist[w]['W']+=1;hist[l]['L']+=1;hh[tuple(sorted([w,l]))][w]+=1
  move=20*(1-1/(1+10**((elo[l]-elo[w])/400)));elo[w]+=move;elo[l]-=move
 pick=a if r['selection']=='A' else b; winner=pick if r['result']=='W' else b if pick==a else a; loser=b if winner==a else a
 fav=a if float(r['pa'])>.5 else b if float(r['pa'])<.5 else None;key=tuple(sorted([a,b]))
 estimates={'archivo':pick,'lado_A':a,'Elo':a if elo[a]>=elo[b] else b,'historial':max([a,b],key=lambda t:(1+hist[t]['W'])/(2+hist[t].total())),'H2H':max([a,b],key=lambda t:hh[key][t])}
 for model,pred in estimates.items():evaluation[model]['W' if pred==winner else 'L']+=1
 matches.append(dict(id=rid,a=a,b=b,ganador=winner,perdedor=loser,favorito_modelo=fav,favorito_cuota=None,seleccion=pick,h2h_pre_a=hh[key][a],h2h_pre_b=hh[key][b],sets=r['sets'],puntos=None,paridad=None))
 heapq.heappush(queue,(ts(r['checked']),rid,winner,loser))
 for t in (a,b):
  p=players[t];p['W' if t==winner else 'L']+=1;p['acierto']+=pick==winner
  if fav:p['como_fav' if t==fav else 'como_no_fav']+=1;p['w_fav' if t==fav else 'w_no_fav']+=t==winner
 pairs[key][winner]+=1
 sets=r['sets'] or []; aw=sum(i>j for i,j in sets);bw=len(sets)-aw
 if not sets or any(min(i,j)<0 or max(i,j)<11 or (max(i,j)!=11 and abs(i-j)!=2) or abs(i-j)<2 for i,j in sets) or (aw==bw or (a if aw>bw else b)!=winner):continue
 if max(aw,bw)!=3 or ((aw-(sets[-1][0]>sets[-1][1]))>=3 or (bw-(sets[-1][1]>sets[-1][0]))>=3):continue
 total=sum(i+j for i,j in sets);matches[-1].update(puntos=total,paridad='impar' if total%2 else 'par')
 for t,ss,ll in [(a,aw,bw),(b,bw,aw)]:
  players[t].update(dict(sets_W=ss,sets_L=ll));players[t]['partidos_sets']+=1;players[t]['sets_'+str(len(sets))]+=1;players[t]['puntos_impares']+=total%2
save('tt_partidos.csv',matches)
pr=[]
for t,c in players.items():
 n=c['W']+c['L']; ns=c['partidos_sets']
 pr.append(dict(jugador=t,juegos=n,w=c['W'],l=c['L'],victorias=c['W']/n,accuracy=c['acierto']/n,sets_ganados=c['sets_W'],sets_perdidos=c['sets_L'],n_sets=ns,p_3=c['sets_3']/ns if ns else None,p_4=c['sets_4']/ns if ns else None,p_5=c['sets_5']/ns if ns else None,p_impar=c['puntos_impares']/ns if ns else None,fav_modelo=c['como_fav'],w_fav=c['w_fav'],no_fav=c['como_no_fav'],w_no_fav=c['w_no_fav']))
save('tt_jugadores.csv',sorted(pr,key=lambda x:(-x['accuracy'],-x['juegos'],x['jugador'])))
save('tt_rivales.csv',[dict(a=a,b=b,w_a=c[a],w_b=c[b]) for (a,b),c in pairs.items()])
save('tt_referencias.csv',[dict(modelo=k,w=c['W'],l=c['L'],accuracy=c['W']/c.total()) for k,c in evaluation.items()])
print(Counter(r['clasificacion'] for r in audit),sum(r['pendiente'] for r in audit),len(players),sum(m['puntos'] is not None for m in matches))
