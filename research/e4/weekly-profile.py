"""Build a private weekly profile from the associated timestamp-bound SQL export."""
import datetime as dt,hashlib,json,pathlib,subprocess,sys
path,source,observed,cutoff,dest=sys.argv[1:]
seen=dt.datetime.fromisoformat(observed);start=dt.datetime.fromisoformat(cutoff)
if seen>start or start.weekday()!=0 or any([start.hour,start.minute,start.second,start.microsecond]):raise ValueError('invalid week start or future receipt')
rows=json.loads(pathlib.Path(path).read_bytes())
if len({r['event_id'] for r in rows})!=len(rows) or not rows:raise ValueError('duplicate/empty')
season=start.year-(start.month<7)
if season!=2026 or any(r['season']!=season for r in rows):raise ValueError('unsupported season')
solver=pathlib.Path(__file__).with_name('solver.py')
profile=json.loads(subprocess.check_output([sys.executable,str(solver),path]))
week=start.isocalendar()
data=dict(week=f'{week.year}-W{week.week:02}',season=season,source=source,captured_at=observed,cutoff=cutoff,age_days=(start-seen).total_seconds()/86400,built_at=dt.datetime.now(dt.timezone.utc).isoformat(),solver_sha256=hashlib.sha256(solver.read_bytes()).hexdigest(),input_sha256=hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest(),profile=profile)
with open(dest,'x') as f:json.dump(data,f)
