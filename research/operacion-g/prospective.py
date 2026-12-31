"""Local private pilot. Use one price receipt for baseline, original and challenger."""
import sqlite3,json,sys
def freeze(db,payload,now):
 from math import isfinite
 required=('id','decision','juego','jugador','mercado','cuota','linea','modelos','ultima_estadistica')
 if any(k not in payload for k in required) or not (payload['ultima_estadistica']<payload['decision']<=now<payload['tip']) or payload.get('contexto') and payload['contexto']>payload['decision'] or not isfinite(payload['linea']) or abs(payload['cuota'])<100:raise ValueError('missing or late receipt')
 if {'real','grado','resultado','unidades'}&payload.keys():raise ValueError('result fields prohibited')
 if not {'L5','original','combinado'}<=payload['modelos'].keys():raise ValueError('missing comparison')
 db.execute('create table if not exists forecast(id primary key, frozen integer, body text not null)')
 body=json.dumps(payload,sort_keys=True,allow_nan=False)
 with db:
  db.execute('insert or ignore into forecast values(?,?,?)',(payload['id'],now,body))
  if db.execute('select body from forecast where id=?',(payload['id'],)).fetchone()[0]!=body:raise ValueError('conflicting original')
if __name__=='__main__':
 db=sqlite3.connect(':memory:');quotes={q['id']:q for batch in __import__('pathlib').Path(sys.argv[2]).glob('*.json') for q in json.loads(batch.read_text())}
 for raw in open(sys.argv[1]):
  r=json.loads(raw);q=quotes[r['id']];r.update(tip=q['tip'],version='G1',operador=q['book'],regla=q['ot']);freeze(db,r,r['decision']);freeze(db,r,r['decision'])
 for patch,now in [({'linea':r['linea']+1},r['decision']),({},r['tip']),({'real':1},r['decision'])]:
  try:freeze(db,{**r,**patch},now)
  except ValueError:continue
  raise AssertionError('conflict or leak accepted')
 print('PASS',db.execute('select count(*) from forecast').fetchone()[0],'immutable real quotes with replay clock; no prospective claims')
