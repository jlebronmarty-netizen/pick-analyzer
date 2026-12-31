"""Offline collection manifest: one result page per league/date, independent event crosswalk."""
import json,sqlite3
from pathlib import Path
from datetime import datetime,timezone
from collections import defaultdict
rows=[r for f in Path('h/g/private/pending').glob('*.json') for r in json.load(open(f))]
groups=defaultdict(list);ids=set()
for r in rows:
 if r['id'] in ids:continue
 ids.add(r['id'])
 time=datetime.fromisoformat(r['tip']).astimezone(timezone.utc)
 key=(time.date().isoformat(),r['id'].split(':')[0],r.get('country'),r.get('competition'),r.get('tournament'))
 groups[key].append({'id':r['id'],'start_utc':time.isoformat(),'players':[r['a'],r['b']]})
jobs=[dict(date=k[0],origin=k[1],country=k[2],competition=k[3],tournament=k[4],state='discover league' if k[3] is None else 'ready',events=v) for k,v in sorted(groups.items())]
Path('i/out/tt_lotes.json').write_text(json.dumps(jobs,ensure_ascii=False))
assert sum(len(x['events']) for x in jobs)==len(ids)==1205
print(len(jobs),'date-source groups',len(ids),'distinct match IDs, no provider calls')
