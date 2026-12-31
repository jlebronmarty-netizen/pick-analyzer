"""Verify a scoped logical export on a fresh, isolated PostgreSQL instance."""
from pathlib import Path
import sys,os,json,pg8000.dbapi as pg
c=pg.connect(host='127.0.0.1',port=int(os.getenv('PGPORT','5448')),database=sys.argv[1],user=os.getenv('PGUSER','agent'));cur=c.cursor()
fixture=(Path(__file__).parent/'fixture.sql').read_text().split('insert into')[0];cur.execute(fixture)
cur.execute("set timezone='UTC'");cur.execute("alter table ncaab_calibration_shadow_v1 add column created_at timestamptz")
directory=Path(sys.argv[2])
for page in directory.glob('*.ndjson'):
    for row in page.read_text().splitlines():
        cur.execute("insert into ncaab_calibration_shadow_v1 select * from jsonb_populate_record(null::ncaab_calibration_shadow_v1,%s::jsonb)",(row,))
cur.execute("select count(*),md5(string_agg(to_jsonb(t)::text,E'\\n' order by id)) from ncaab_calibration_shadow_v1 t")
n,digest=cur.fetchone();meta=json.loads((directory/'meta.json').read_text())[0]
assert (n,digest)==(meta['n'],meta['digest']),(n,digest,meta)
c.commit();print('PASS scoped logical restore:',n,'rows; every persisted column matches production aggregate checksum')
