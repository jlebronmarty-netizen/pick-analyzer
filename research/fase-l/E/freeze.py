"""Run from project root. New batch path required; never reads outcomes."""
import csv,sys,json,hashlib,math
from pathlib import Path
from datetime import datetime,timezone
from collections import Counter
import numpy as np
from scipy.special import expit,logit,pdtr
sys.path.insert(0,'h/dev/research/h-pilotos')
from probability import masses,counts_cdf,settlement,decimal
P=Path('l')
def load(name):return json.loads((P/name).read_text())
def dt(s):return datetime.fromisoformat(s.replace('Z','+00:00'))
def emit(path):
 quotes=load('prior_quotes.json');hist={r['p']:r['hist'] for r in load('prior_history.json')};ctx={(r['g'],r['p']):r for r in load('prior_context.json')}
 beta=float(next(r['beta'] for r in csv.DictReader(open('h/output/entrenamiento.csv')) if r['m']=='assists')); now=datetime.now(timezone.utc);res=[]
 hashes=load('version.json'); assert all(hashlib.sha256(Path(n).read_bytes()).hexdigest()==v for n,v in hashes.items())
 version='AST-H-I-'+hashlib.sha256(json.dumps(hashes,sort_keys=True).encode()).hexdigest()[:12]
 for q in quotes:
  assert now<dt(q['tip']) and dt(q['receipt'])<=now
  cut=dt(q['research_at']);past=[r for r in hist.get(q['p'],[]) if r[0]!=q['g'] and max(dt(r[1]),dt(r[2])).timestamp()<cut.timestamp()-1 and r[3] is not None]
  assert len(past)==len({r[0] for r in past})
  valid=[r for r in past if r[3]>0 and r[4] is not None][-10:]; r=dict(q,version=version,frozen=now.isoformat(),region=None,local=False,actual=None,units=None,roi=None,clv=None,context=ctx.get((q['g'],q['p'])),models={},rank=None,selection=False)
  if len(valid)<5:r['reason']='historial insuficiente';res.append(r);continue
  x=np.array([v[4] for v in valid]);mins=np.array([v[3] for v in valid]);l=float(q['l']);o=q['o'];pp=(1+sum(v[3]>0 for v in past[-10:]))/(2+len(past[-10:]));r.update(minutes_L10=float(mins.mean()),pplay=pp,projection=float(x.mean()),history_n=len(valid))
  def score(cdf):
   over,push,under=masses(cdf,l);w=over if q['s']=='over' else under
   p,f,e,v=settlement(w,push,o,pp);return p,push
  calc=lambda mode:score(lambda k:counts_cdf(mode,k,x,mins))[0]
  p,push=score(lambda k:counts_cdf('neg_binomial',k,x,mins));pc=float(expit(beta*logit(np.clip(p,.00001,.99999))));d=decimal(o)
  other=[z for z in quotes if z['g']==q['g'] and z['p']==q['p'] and z['l']==q['l'] and z['book']==q['book'] and z['s']!=q['s'] and z['captured']==q['captured'] and z['receipt']==q['receipt']]
  market=(1/d)/((1/d)+1/decimal(other[0]['o'])) if len(other)==1 else None
  r['models']={'binomial_negativa':p,'calibrado':pc,'poisson':calc('poisson'),'L5_media':float(x[-5:].mean()),'L10_media':float(x.mean()),'minutos_condicional':calc('mezcla_minutos'),'implicita':1/d,'mercado_sin_margen':market,'original_archivado':q['orig']}
  r.update(probability=pc,implied=1/d,no_vig=market,push=push,fair_conditional=1/pc,edge=pc-1/d,ev=pp*(1-push)*(pc*d-1))
  fresh=q['captured'] and q['expires'] and dt(q['captured'])<=dt(q['receipt']) and dt(q['expires'])>now
  r['selection']=bool(fresh and r['ev']>0);r['reason']='EV positivo de referencia' if r['selection'] else 'precio vencido o sin hora' if not fresh else 'EV no positivo'
  res.append(r)
 for n,r in enumerate(sorted((r for r in res if r['selection']),key=lambda r:(-r['ev'],r['id'])),1):r['rank']=n
 with open(path,'x') as f:json.dump(res,f,ensure_ascii=False,allow_nan=False)
 print(len(res),sum('ev' in r for r in res),sum(r['selection'] for r in res),Counter(r['reason'] for r in res),len(set(r['g'] for r in res)),len(set(r['p'] for r in res)),now,version)
if __name__=='__main__':emit(sys.argv[1])
