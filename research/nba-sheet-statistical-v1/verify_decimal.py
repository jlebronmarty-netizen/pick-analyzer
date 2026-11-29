from decimal import Decimal as D
from pathlib import Path
import sys
import json,csv,collections,gzip
p=Path(sys.argv[1])
input_path=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'2026-11-27.input.json.gz'
packet=json.load(gzip.open(input_path,'rt'))
rows=list(csv.DictReader((p/'inscripciones.csv').open()))
fields={'points':['pts'],'rebounds':['reb'],'assists':['ast'],'threes':['fg3m'],'points_assists':['pts','ast'],'points_rebounds':['pts','reb'],'points_rebounds_assists':['pts','reb','ast'],'rebounds_assists':['reb','ast']}
entry={(e['snapshot_id'],e['quote_id']):e for e in packet['entries']}
assert len(entry)==packet['expectedEntries']
assert len(rows)==2*len(entry) and len({(r['snapshot_id'],r['quote_id'],r['scenario']) for r in rows})==len(rows)
for a in rows:
 e=entry[a['snapshot_id'],a['quote_id']];g=packet['games'][str(e['game_id'])]
 if a['result'] not in ['win','loss','push']:assert a['net']=='';continue
 if e['period']=='FT':
  ps=[p for p in g['boxes'][0]['player_stats']['data'] if p['player']['id']==e['player_id']]
  assert len(ps)==1
  if a['scenario']=='SIN_OT':
   assert ps[0]['game']['period']==4, 'Independent regulation check requires individual OT splits for games with overtime'
  val=sum(D(str(ps[0][k])) for k in fields[e['market']])
 else:
  val=sum(D(str(x['score_value'])) for x in g['pbp']['events'] if x.get('period')==1 and x.get('participants',[None])[:1]==[e['player_id']] and x.get('scoring_play') is True)
 assert val==D(a['value'])
 line=D(str(e['line']));odds=D(e['odds'])
 winner=(val>line)==(e['side']=='over')
 result='push' if val==line else 'win' if winner else 'loss'
 assert result==a['result']
 net=D(0) if result=='push' else (odds/100 if odds>0 else 100/abs(odds)) if result=='win' else D(-1)
 assert abs(net-D(a['net']))<D('1e-12')
gr=collections.defaultdict(list)
for a in rows:
 for market,period in [(a['market'],a['period']),('TODOS','TODOS')]:
  gr[tuple(a[k] for k in ['scenario','methodology','scope','band'])+(market,period)].append(a)
for c in csv.DictReader((p/'clasificaciones.csv').open()):
 sub=[a for a in gr[tuple(c[k] for k in ['scenario','methodology','scope','band','market','period'])] if (int(a['position'])==int(c['rank_n']) if c['type']=='posicion' else int(a['position'])<=int(c['rank_n']))]
 w=sum(a['result']=='win' for a in sub);l=sum(a['result']=='loss' for a in sub);n=sum(D(a['net']) for a in sub if a['net'])
 assert len(sub)==int(c['entries']) and w==int(c['wins']) and l==int(c['losses']) and abs(n-D(c['net']))<D('1e-10')
 if w+l: assert abs(n/D(c['stake'])-D(c['roi']))<D('1e-12') and abs(D(w)/D(w+l)-D(c['accuracy']))<D('1e-12')
 else:assert c['accuracy']=='' and c['roi']==''
print('Independent Decimal replay OK:',len(entry),'entries;',sum(1 for _ in csv.DictReader((p/'clasificaciones.csv').open())),'rank groups in the two scenarios')
