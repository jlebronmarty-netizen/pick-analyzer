"""Use private read-only SQL extracts and the project's existing local incident inbox."""
import json, pathlib,sys,sqlite3,importlib.util
root=pathlib.Path(sys.argv[1]); spec=importlib.util.spec_from_file_location('monitor',sys.argv[2]);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
def read(name):return json.loads((root/name).read_text())
rows=read('monitor-verified.json'); ages=read('tt-age-verified.json')
tt=next(r for r in rows if r['sport']=='TT')
for market in sorted({a['market'] for a in ages}):
 overdue=sum(a['contratos'] for a in ages if a['market']==market and a['edad']=='>24 h')
 rows.append(dict(sport='TT',scope=market+' aging',unsettled=overdue,
                  verifiedHealthy=[] if overdue else ['UNSETTLED'],at=tt['at']))
db=sqlite3.connect(sys.argv[3]);print(json.dumps(m.run(db,rows),ensure_ascii=False));db.close()
