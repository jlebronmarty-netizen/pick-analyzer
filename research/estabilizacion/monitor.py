"""Local private incident inbox. Input: JSON array from monitor.sql, optionally enriched with evidence."""
import sqlite3, json, sys
from datetime import datetime,timezone
def issues(r):
 found=set()
 if str(r.get('status')).upper() in ('ERROR','FAILED','FAIL'): found.add('FAILED_RUN')
 # Historical debt and corruption survive the off-season. Missing fields are unknown.
 checks={'scheduleErrors':'CALENDAR_SOURCE_ERROR','missingCalibrationReview':'CALIBRATION_TO_REVIEW','unlinked':'UNLINKED','unsettled':'UNSETTLED','duplicateIds':'DUPLICATE','identityConflicts':'IDENTITY','capHits':'LIMIT','overBudget':'RESOURCE','viewMismatches':'DISPLAY','missingLearningReceipts':'LEARNING'}
 for key,issue in checks.items():
  if isinstance(r.get(key),int) and r[key]>0:found.add(issue)
 if isinstance(r.get('expected'),int) and r['expected']>0 and r.get('calendarConfirmed') is True and r.get('deadlinePassed') is True:
  for key,label in [('observed','CALENDAR'),('analyzed','ANALYSIS')]:
   if isinstance(r.get(key),int) and r[key]<r['expected']:found.add(label)
  if isinstance(r.get('emitted'),int) and isinstance(r.get('passes'),int) and r['emitted']+r['passes']<r['expected']:found.add('PROJECTIONS')
  if r.get('fresh') is False:found.add('STALE')
 return found
def run(db,rows):
 db.execute('create table if not exists incidents(sport text,scope text,reason text,first_seen text,last_seen text,active int, primary key(sport,scope,reason))')
 db.execute("create table if not exists watermark(sport text,scope text,epoch real,primary key(sport,scope))")
 changes=[]
 with db:
  for r in rows:
   sport=r['sport'];scope=r.get('scope','cycle');now=datetime.now(timezone.utc).isoformat()
   observed=r.get('at')
   if observed:
    moment=datetime.fromisoformat(observed.replace('Z','+00:00'))
    if moment.tzinfo is None:raise ValueError('Timestamp without UTC offset')
    epoch=moment.timestamp()
    prev=db.execute('select epoch from watermark where sport=? and scope=?',(sport,scope)).fetchone()
    if prev and epoch<prev[0]:continue
    db.execute('insert into watermark values(?,?,?) on conflict(sport,scope) do update set epoch=excluded.epoch',(sport,scope,epoch))
   existing={x[0] for x in db.execute('select reason from incidents where sport=? and scope=? and active=1',(sport,scope))}
   active=issues(r)
   for reason in active:
    db.execute('insert into incidents values(?,?,?,?,?,1) on conflict(sport,scope,reason) do update set last_seen=excluded.last_seen,active=1',(sport,scope,reason,now,now))
    if reason not in existing:changes.append((sport,scope,reason,'OPEN'))
   # A partial or missing receipt cannot clear an earlier incident.
   healthy=set(r.get('verifiedHealthy',[]))
   if r.get('ended') and str(r.get('status')).upper() in ('COMPLETED','OK','PASS','SUCCESS'):healthy.add('FAILED_RUN')
   for reason in healthy - active:
    if reason in existing:
     db.execute('update incidents set active=0,last_seen=? where sport=? and scope=? and reason=?',(now,sport,scope,reason));changes.append((sport,scope,reason,'CLOSED'))
 return changes
if __name__=='__main__':
 print(json.dumps(run(sqlite3.connect(sys.argv[1]),json.load(sys.stdin))))
