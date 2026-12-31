"""Postgame verification only. Never supply adjudicated rows to forecast generation."""
import json,csv,sys
from pathlib import Path
from collections import defaultdict
from statistics import mean
raw,out=map(Path,sys.argv[1:]);quotes={q['id']:q for f in raw.glob('*.json') for q in json.load(open(f))}
official={'21718300':([33,27,30,28],[26,27,27,29],'https://www.nba.com/game/0022600389'),'21718336':([30,25,30,29],[31,29,39,30],'https://www.nba.com/game/0022600424')}
rows=list(csv.DictReader(open(out/'replay.csv')));changes=[];agg=defaultdict(list)
for r in rows:
 q=quotes[r['id']];m=r['market'];p=r['period'];v=float(r['actual']);source='PBP';old=v
 if r['game'] in official:
  h,a,source=official[r['game']]; sl=slice(0,2) if p=='h1' else slice(2,4) if p=='h2' else slice(int(p[1])-1,int(p[1]));home=sum(h[sl]);away=sum(a[sl]);v=home-away if m in ('moneyline','spread') else home+away if m=='total' else home if m=='team_total_home' else away
 line=float(q['line'] or 0);side=q['side'];edge=v*(1 if side=='home' else -1)+(line if m=='spread' else 0) if m in ('moneyline','spread') else (v-line)*(1 if side=='over' else -1)
 grade='win' if edge>0 else 'loss' if edge<0 else 'push';units=(q['odds']/100 if q['odds']>0 else -100/q['odds']) if grade=='win' else -1 if grade=='loss' else 0
 if old!=v or r['grade']!=r['archive']:changes.append(dict(id=r['id'],game=r['game'],period=p,market=m,source=source,raw=old,verified=v,raw_grade=r['grade'],statistical=grade,archived=r['archive']))
 if r['favorable']=='True':
  base=q['line'] is not None and 'total' in m
  agg[p,m].append((r['game'],grade,units,abs(float(r['projection'])-v),abs(v-line) if base else None))
def save(n,rs):
 with (out/n).open('w') as f:
  w=csv.DictWriter(f,fieldnames=rs[0]);w.writeheader();w.writerows(rs)
save('adjudicacion.csv',changes)
save('periodos_favorables.csv',[dict(periodo=p,mercado=m,juegos=len(set(r[0] for r in rs)),ofertas=len(rs),wins=sum(r[1]=='win' for r in rs),losses=sum(r[1]=='loss' for r in rs),pushes=sum(r[1]=='push' for r in rs),unidades=sum(r[2] for r in rs),roi=mean(r[2] for r in rs),mae=mean(r[3] for r in rs),mae_linea=mean(r[4] for r in rs) if rs[0][4] is not None else None) for (p,m),rs in sorted(agg.items())])
bad=[x for x in changes if x['raw_grade'] not in (x['archived'],'tie_review')];assert len(bad)==8 and all(x['statistical']==x['archived'] for x in bad)
print('PASS eight adjudications; changes of target:',sum(x['raw']!=x['verified'] for x in changes))
