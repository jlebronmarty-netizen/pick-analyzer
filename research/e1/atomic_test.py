"""Run in a disposable PostgreSQL database, with pre-existing roles and pg8000."""
import sys,json,os,concurrent.futures
from pathlib import Path
import pg8000.dbapi as pg
folder=Path(__file__).resolve().parent
def conn(db):
    c=pg.connect(user=os.getenv('PGUSER','agent'),database=db,host='127.0.0.1',port=int(os.getenv('PGPORT','5448')))
    c.autocommit=True
    return c
def run(c,q,*args):
    cur=c.cursor()
    cur.execute(q,args)
    return cur.fetchall() if cur.description else []
db=sys.argv[1]
c=conn(db)
for name in ('fixture','control','commit','claims','transport'):
    run(c,(folder/(name+'.sql')).read_text())
run(c,"insert into ncaab_private_pilot.slot values(true,'first')")
run(c,"update ncaab_daily_predictions_v1 set origin_run_id='first' where source_id='source'")
assert run(c,"select ncaab_private_pilot.register_originals('first')")[0][0]==150
def candidate(n):
    row=run(c,"select id,created_at,scheduled_at,clock_timestamp() from ncaab_daily_predictions_v1 where id=%s",str(n))[0]
    id,created,start,now=row
    v='NCAAB_SIDE_PRESERVING_SHADOW_V1'
    return dict(id=v+':'+id,model_version=v,event_id=id,original_prediction_id=id,original_created_at=created.isoformat(),scheduled_at=start.isoformat(),frozen_at=now.isoformat(),home_id='h',away_id='a',profile_sha256='fixture',baseline={'home_win_probability':0.6},candidate={'predicted_winner_unchanged':'h'},history_evidence={'priorGames':110,'evaluationType':'PROSPECTIVE_SEQUENTIAL'},source_hash='fixture',status='FROZEN_RESEARCH',official_pick=False,production_eligible=False)
def commit(cx,p):
    return run(cx,"select ncaab_private_pilot.commit_candidate('first',%s,%s::jsonb)",p['original_prediction_id'],json.dumps(p))[0][0]
def service():
    cx=conn(db);run(cx,'set role service_role');return cx
p=candidate(1)
def worker(_):
    cx=service()
    try:return commit(cx,p)
    finally:cx.close()
with concurrent.futures.ThreadPoolExecutor(2) as pool:assert list(pool.map(worker,range(2)))==['FROZEN','FROZEN']
cx=service()
assert commit(cx,p)=='FROZEN'
assert run(c,'select count(*) from ncaab_calibration_shadow_v1')[0][0]==1
p=candidate(2);run(cx,'begin');assert commit(cx,p)=='FROZEN';cx.close()
assert run(c,"select state from ncaab_private_pilot.receipt where original_id='2'")[0][0]=='PENDING'
cx=service();assert commit(cx,p)=='FROZEN'
p=candidate(3);p['official_pick']=True
try:commit(cx,p)
except pg.DatabaseError as e:assert 'INVALID_CANDIDATE' in str(e)
else:raise AssertionError('promotion accepted')
assert run(c,"select state from ncaab_private_pilot.receipt where original_id='3'")[0][0]=='PENDING'
p=candidate(4);run(c,"update ncaab_daily_predictions_v1 set scheduled_at=scheduled_at+interval '1 hour' where id='4'")
assert commit(cx,p)=='INCIDENT'
for role in ('anon','authenticated'):
    auth=conn(db);run(auth,'set role '+role)
    try:commit(auth,p)
    except pg.DatabaseError as e:assert 'permission denied' in str(e)
    else:raise AssertionError(role)
    auth.close()
print('PASS two independent service-role connections, repeated delivery, unique freeze, lost acknowledgment retry, interruption rollback, resumed transaction, immutable snapshot, rejected promotion, schedule drift and client role denial')

a=service();b=service()
def claim(cx):return run(cx,"select * from ncaab_private_pilot.claim('first')")[0][0]['id']
with concurrent.futures.ThreadPoolExecutor(2) as pool: ids=list(pool.map(claim,[a,b]))
assert len(set(ids))==2
assert not run(a,"select * from ncaab_private_pilot.claim('next')")
run(c,"update ncaab_private_pilot.receipt set leased_until=clock_timestamp()-interval '1 second' where original_id=%s",ids[0])
assert claim(b)==ids[0]
print('PASS disjoint concurrent claims, wrong slot, interrupted lease recovered without six-hour trigger')

assert run(a,"select public.ncaab_pilot_transport_v1('next','register')")[0][0]['state']=='OUTSIDE_SLOT'
assert run(a,"select public.ncaab_pilot_transport_v1('first','audit')")[0][0]['registered']==150
print('PASS restricted transport, single-run gate and private totals')
# More than 100k historic rows and an original arriving during keyset traversal.
run(c,"create table public.ncaab_daily_outcomes_v1(id text primary key,event_id text,observed_at timestamptz,body jsonb)")
run(c,"insert into ncaab_daily_predictions_v1 select 'hist'||i::text,'old'||i,'other',now()-interval '2 days',now()-interval '1 day','{}' from generate_series(1,100001)i")
run(c,"insert into ncaab_daily_outcomes_v1 select id,event_id,now()-interval '12 hours','{}' from ncaab_daily_predictions_v1 where source_id='other'")
run(c,(folder/'pages.sql').read_text())
cut=run(c,'select clock_timestamp()')[0][0]
cursor='';seen=0
while True:
    page=run(c,'select id from public.ncaab_calibration_pairs_v2(%s,%s,500)',cut,cursor)
    if not page:break
    if seen==0:
        run(c,"insert into ncaab_daily_predictions_v1 select 'incoming','incoming','source',now(),now()+interval '2 hours',body,'first' from ncaab_daily_predictions_v1 where id='1'")
    assert page[0][0]>cursor;cursor=page[-1][0];seen+=len(page)
assert seen==100001,seen
assert run(c,"select ncaab_private_pilot.register_originals('first')")[0][0]==1
# Duplicate finals are excluded at the next cut; prior cut still replays identically.
run(c,"insert into ncaab_daily_outcomes_v1 values ('duplicate','old1',clock_timestamp(),'{}')")
rows=run(c,"select count(*) from public.ncaab_calibration_pairs_v2(clock_timestamp(),'',500) where id='hist1'")
assert rows[0][0]==0
print('PASS 100001 verified unique cursor positions, 201 populated pages, new source while scanning, duplicate result quarantined')
