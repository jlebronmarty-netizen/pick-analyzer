"""Local HTTP test bridge for the production-shaped RPC consumer on PostgreSQL."""
import pg8000.dbapi as pg
import sys,json,os,threading,subprocess
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
folder=Path(__file__).resolve().parent
def db():
    c=pg.connect(host='127.0.0.1',port=int(os.getenv('PGPORT','5448')),database=sys.argv[1],user=os.getenv('PGUSER','agent'));c.autocommit=True;return c
c=db();cur=c.cursor()
# Distinct database for this integration. Only the functional fixture creates data.
for name in ['fixture','control','claims','commit','transport']:
    cur.execute((folder/(name+'.sql')).read_text())
cur.execute("create table ncaab_daily_outcomes_v1(id text primary key,event_id text,observed_at timestamptz,body jsonb)")
cur.execute((folder/'pages.sql').read_text())
cur.execute("grant select on public.ncaab_daily_predictions_v1,public.ncaab_daily_outcomes_v1 to service_role")
cur.execute("insert into ncaab_private_pilot.slot values(true,'first')")
cur.execute("delete from ncaab_daily_predictions_v1")
cur.execute("""with schedule as (select i,'espn:'||(401900000+i) event_id,case when i<=120 then now()-interval '48 hours' else now()-interval '1 minute' end created_at,case when i<=120 then now()-interval '44 hours' else now()+interval '4 hours' end scheduled_at from generate_series(1,124)i)
insert into ncaab_daily_predictions_v1(id,event_id,source_id,created_at,scheduled_at,body) select 'NCAAB_PRESEASON_V1:'||event_id,event_id,case when i<=120 then 'history' else 'source' end,created_at,scheduled_at,
jsonb_build_object('event_id',event_id,'model','NCAAB_PRESEASON_V1','state',case when i=122 then 'CANCELLED' when i=124 then 'POSTPONED' else 'FORECAST' end,'home_id','1','away_id','2','home_win_probability',0.55,'away_win_probability',0.45,'predicted_winner','1','projected_margin',2,'projected_total',142,'home_score',72,'away_score',70,'created_at',created_at,'scheduled_at',scheduled_at,'profile_sha256',repeat('a',64)) from schedule""")
cur.execute("""insert into ncaab_daily_outcomes_v1 select id,event_id,scheduled_at+interval '3 hours',jsonb_build_object('event_id',event_id,'status','FINAL','home_id','1','away_id','2','scheduled_at',scheduled_at,'captured_at',scheduled_at+interval '3 hours','home_score',80,'away_score',72) from ncaab_daily_predictions_v1 where source_id='history'""")
cur.execute("""update ncaab_daily_predictions_v1 set body=body||jsonb_build_object('pilot',jsonb_build_object('quote',jsonb_build_object('home',-150,'away',130,'book','fixture','captured_at',created_at))) where event_id='espn:401900123'""")
cur.execute("update ncaab_daily_predictions_v1 set origin_run_id='first' where source_id='source'")
class Bridge(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_POST(self):
        name,args=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        con=db()
        try:
            cr=con.cursor();cr.execute('set role service_role')
            if name=='ncaab_calibration_pairs_v2':
                cr.execute("select to_jsonb(t) from public.ncaab_calibration_pairs_v2(%s,%s,%s) t",(args['cut'],args['after_id'],args['batch']));data=[r[0] for r in cr.fetchall()]
            else:
                assert name=='ncaab_pilot_transport_v1'
                cr.execute("select public.ncaab_pilot_transport_v1(%s,%s,%s,%s::jsonb)",(args['target'],args['op'],args['original'],json.dumps(args['data'])));data=cr.fetchone()[0]
            body=json.dumps({'data':data,'error':None}).encode()
        except Exception as err:body=json.dumps({'error':{'message':str(err)}}).encode()
        finally:con.close()
        self.send_response(200);self.end_headers();self.wfile.write(body)
s=ThreadingHTTPServer(('127.0.0.1',0),Bridge);threading.Thread(target=s.serve_forever,daemon=True).start()
# The timer belongs to the OS service manager and is armed before the primary.
import time,signal,tempfile,shutil
node=shutil.which('node')
timer='pick-e1-isolated-recovery'
module=str(folder/'crash-worker.mjs')
start=time.monotonic()
subprocess.run(['sudo','systemd-run','--unit='+timer,'--on-active=32s','--timer-property=AccuracySec=100ms','--property=CPUAccounting=yes','--property=MemoryAccounting=yes',node,module,str(s.server_port),'recover'],check=True)
try:
    primary=subprocess.run([node,module,str(s.server_port),'primary'])
    assert primary.returncode==-signal.SIGKILL,primary.returncode
    cur.execute("select count(*) from ncaab_private_pilot.receipt where state='PENDING' and leased_until is not null")
    assert cur.fetchone()[0]==1
    while time.monotonic()-start<95:
        cur.execute("select count(*) from ncaab_private_pilot.receipt where state='PENDING'")
        if cur.fetchone()[0]==0:break
        time.sleep(0.25)
    else:raise RuntimeError('NO_AUTOMATIC_RECOVERY')
    cur.execute("select state,count(*) from ncaab_private_pilot.receipt group by state")
    assert dict(cur.fetchall())=={'FROZEN':2,'EXCLUDED':2}
    cur.execute("select count(*),count(distinct original_prediction_id) from ncaab_calibration_shadow_v1")
    assert tuple(cur.fetchone())==(2,2)
    print('AUTOMATIC_RECOVERY',round(time.monotonic()-start,3),'seconds from timer arm, SIGKILL confirmed, pending 0, duplicated freezes 0',flush=True)
    subprocess.run(['sudo','systemctl','show',timer+'.service','-p','CPUUsageNSec','-p','MemoryPeak','-p','Result'])
    subprocess.run(['sudo','journalctl','-u',timer+'.service','--no-pager','-o','cat'])
finally:s.shutdown();s.server_close()
cur.execute("select count(*) from ncaab_private_pilot.receipt r join ncaab_daily_predictions_v1 p on p.id=r.original_id where snapshot=to_jsonb(p)")
assert cur.fetchone()[0]==4

cur.execute("select snapshot->'body'->'pilot'->'quote'->>'home' from ncaab_private_pilot.receipt where original_id like '%401900123'")
assert cur.fetchone()[0]=='-150'
cur.execute("select count(*) from ncaab_private_pilot.receipt where reason in ('GAME_CANCELLED','GAME_POSTPONED')")
assert cur.fetchone()[0]==2
