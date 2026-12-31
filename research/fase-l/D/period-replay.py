import json,glob,sys,csv,sqlite3
from statistics import mean
from datetime import datetime
from collections import defaultdict
from pathlib import Path
def stamp(s):return datetime.fromisoformat(s)
h=json.load(open(sys.argv[1]));by={x['game_id']:x for x in h};out=[]
def totals(g,period):
 s={int(k):v for k,v in g['scores'].items()};end={'h1':2,'h2':max(s)}.get(period) or int(period[1]);begin={'h2':2,'h1':0}.get(period,end-1)
 if sorted(s)!=list(range(1,max(s)+1)) or max(s)<4 or (s[4][0]==s[4][1] and (max(s)==4 or s[max(s)][0]==s[max(s)][1])):return None
 return [v-u for v,u in zip(s[end],s.get(begin,[0,0]))]
db=sqlite3.connect(":memory:");db.execute("create table originals(id primary key,body)")
for f in glob.glob(sys.argv[2]+'/*.json'):
 for q in json.load(open(f)):
  g=by[q['game']];p=q['period']; teams=g['matchup'].split(' @ '); decision=stamp(q['at']);assert stamp(q['quoteAt'])<=decision<stamp(q['tip'])
  hist=[t for t in h if stamp(t['captured_at'])<decision and t['game_id']!=q['game'] and totals(t,p) is not None]; hist.sort(key=lambda s:stamp(s['tip']))
  samples=[]
  for team in teams:
   prior=[t for t in hist if team in t['matchup'].split(' @ ')][-10:];sample=[]
   for t in prior:
    idx=1-t['matchup'].split(' @ ').index(team);v=totals(t,p);sample.append([v[idx],v[1-idx]])
   samples.append(sample)
  method='rival-L10'
  if len(samples)!=2:continue
  if min(map(len,samples))<3:
   if p!='h2' or len(hist)<3:continue
   method='prior-liga-H2';samples=[[[totals(t,p)[idx],totals(t,p)[1-idx]] for t in hist[-30:]] for idx in (1,0)]
  a,b=samples;away=(mean(x[0] for x in a)+mean(x[1] for x in b))/2;home=(mean(x[0] for x in b)+mean(x[1] for x in a))/2
  m=q['market'];side=q['side'];line=float(q['line'] or 0)
  def value(h,a):return h-a if m in ('spread','moneyline') else h+a if m=='total' else h if m=='team_total_home' else a
  def edge(v):return v*(1 if side=='home' else -1)+(line if m=='spread' else 0) if m in ('spread','moneyline') else (v-line)*(1 if side=='over' else -1)
  projection=value(home,away)
  body=json.dumps([q['id'],q['at'],q['tip'],q['odds'],line,projection,method,p]);db.execute('insert or ignore into originals values(?,?)',(q['id'],body));assert db.execute('select body from originals where id=?',(q['id'],)).fetchone()[0]==body
  if not totals(g,p):continue
  actual=value(*totals(g,p));v=edge(actual);grade='win' if v>0 else 'loss' if v<0 else 'tie_review' if m=='moneyline' else 'push'
  out.append(dict(id=q['id'],game=q['game'],period=p,market=m,method=method,projection=projection,actual=actual,favorable=edge(projection)>0,grade=grade,archive=q['reported'],book=q['book'],odds=q['odds'],OT='incluida_simulacion' if p=='h2' else 'regulacion'))
assert len({r['id'] for r in out})==len(out)
with open(sys.argv[3],'w') as f:
 w=csv.DictWriter(f,fieldnames=out[0]);w.writeheader();w.writerows(out)
