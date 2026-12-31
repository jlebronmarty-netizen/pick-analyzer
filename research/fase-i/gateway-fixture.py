"""Only a new disposable PG17 cluster. Does not connect to an existing database."""
import os,subprocess,tempfile,secrets,socket,glob
from pathlib import Path
bins=Path(os.environ['PG17_BIN']);src=Path('h/ncaab-release/research/h1')
with tempfile.TemporaryDirectory() as tmp:
 db=Path(tmp)/'db';pw=secrets.token_hex(32)
 def proc(cmd,**kw):return subprocess.run(cmd,check=True,**kw)
 proc([bins/'initdb','-D',db,'--no-sync','--no-locale'],stdout=subprocess.DEVNULL)
 def single(sql):
  r=proc([bins/'postgres','--single','-j','-D',db,'postgres'],input=sql.replace('\n\n','\n')+'\n\n',capture_output=True,text=True)
  if 'ERROR:' in r.stderr:raise RuntimeError(r.stderr.replace(pw,'[private]'))
 single('create role anon;create role authenticated;create role service_role;')
 for name in ['fixture','control','claims','commit','transport']:single((src/(name+'.sql')).read_text())
 single('create table public.ncaab_daily_outcomes_v1(id text primary key,event_id text,observed_at timestamptz,body jsonb);')
 for name in ['pages','limited-worker','role-test']:single((src/(name+'.sql')).read_text())
 single("create user i_bridge password '"+pw+"' in role ncaab_h1_capability;")
 single("""insert into public.ncaab_daily_runs_v1 values('i-cycle'); insert into public.ncaab_daily_source_v1 values('s','i-cycle'); insert into ncaab_private_pilot.slot values(true,'i-cycle');
 insert into ncaab_daily_predictions_v1(id,event_id,source_id,origin_run_id,created_at,scheduled_at,body) values ('i-postponed','e','s','i-cycle',now(),now()+interval '4 hours','{"state":"POSTPONED","pilot":{"quote":{"odds":-125}}}');""")
 (db/'pg_hba.conf').write_text('host postgres i_bridge 127.0.0.1/32 scram-sha-256\n')
 with socket.socket() as s:s.bind(('127.0.0.1',0));port=s.getsockname()[1]
 proc([bins/'pg_ctl','-D',db,'-l',Path(tmp)/'log','-o',f"-h 127.0.0.1 -p {port} -k ''",'start'],stdout=subprocess.DEVNULL)
 try:proc(['node','i/dev/gateway-test.mjs'],env={**os.environ,'I_JOURNAL':str(Path(tmp)/'access.ndjson'),'I_PORT':str(port),'I_PASSWORD':pw})
 finally:proc([bins/'pg_ctl','-D',db,'stop'],stdout=subprocess.DEVNULL)
 single("""do $$begin assert (select body->'pilot'->'quote'->>'odds' from ncaab_daily_predictions_v1 where id='i-postponed')='-125';end$$;""")
 assert len((Path(tmp)/'access.ndjson').read_text().splitlines())==10
 print('PASS original odds preserved, disposable cluster removed')
