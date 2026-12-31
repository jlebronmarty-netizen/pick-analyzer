"""Write-once private weekly receipts, including actual availability after reconstruction."""
import json,sys,sqlite3
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
def freeze(db,receipt,phase,model):
 d=lambda t:datetime.fromisoformat(t).astimezone(ZoneInfo('America/Puerto_Rico'))
 cutoff=d(receipt['cutoff']);built=d(receipt['built_at'])
 if phase not in ('regular','postseason') or not model or cutoff.weekday()!=0 or any((cutoff.hour,cutoff.minute,cutoff.second,cutoff.microsecond)) or d(receipt['captured_at'])>cutoff or built<cutoff or receipt['week']!=cutoff.strftime('%G-W%V'):raise ValueError('invalid weekly receipt')
 key=(receipt['season'],phase,receipt['week'],model)
 body=json.dumps(receipt,sort_keys=True,allow_nan=False)
 db.execute('create table if not exists profiles(season,phase,week,model,available real,payload text,primary key(season,phase,week,model))')
 with db:
  db.execute('insert or ignore into profiles values(?,?,?,?,?,?)',(*key,built.timestamp(),body))
  if db.execute('select payload from profiles where (season,phase,week,model)=(?,?,?,?)',key).fetchone()[0]!=body:raise ValueError('original already frozen')
 return key
def select(db,key,at):
 return db.execute('select payload from profiles where (season,phase,week,model)=(?,?,?,?) and available<=?',(*key,at.timestamp())).fetchone()
if __name__=='__main__':
 r=json.load(open(sys.argv[1]));db=sqlite3.connect(':memory:');k=freeze(db,r,'postseason','ridge-v1');freeze(db,r,'postseason','ridge-v1')
 assert not select(db,k,datetime.fromisoformat(r['cutoff'])) and select(db,k,datetime.fromisoformat(r['built_at']))
 freeze(db,r,'regular','ridge-v1');freeze(db,r,'postseason','ridge-v2')
 for bad in ({'week':'2027-W01'},{'profile':{}},{'captured_at':r['built_at']}):
  try:freeze(db,{**r,**bad},'postseason','ridge-v1')
  except ValueError:continue
  raise AssertionError(bad)
 print('PASS W53 original, retry, phase, model, conflict, future receipt and availability')
