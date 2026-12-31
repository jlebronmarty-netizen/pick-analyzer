import os,unittest,json,tempfile
from unittest.mock import patch
from sandbox import *
class S(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.db=open_db(self.t.name+'/ledger');self.key=patch.dict(os.environ,ODDS_API_NET_SANDBOX_KEY='fixture');self.key.start()
 def tearDown(self):self.db.close();self.key.stop();self.t.cleanup()
 def usage(self,n=0,plan='sandbox'):
  return lambda *a:json.dumps(dict(plan=plan,api_credits_used=n,api_credits_limit=1000,period_start_utc='2026-12-01T00:00:00Z',period_end_utc='2027-01-01T00:00:00Z')).encode()
 def test_retention_and_pacing(self):
  t=1798750800
  get(self.db,'auth','account/usage',send=self.usage(),now=t)
  get(self.db,'nba_props','events/1/odds/snapshot',send=lambda *a:b'{"items":[]}',now=t)
  self.assertEqual(self.db.execute('select count(*) from captures').fetchone()[0],0)
  with self.assertRaises(Refuse):get(self.db,'catalog','sports',now=t,send=lambda *a:None)
 def test_paid_and_reserve(self):
  t=1798750800
  with self.assertRaises(Refuse):get(self.db,'auth','account/usage',send=self.usage(plan='starter'),now=t)
  get(self.db,'auth','account/usage',send=self.usage(850),now=t+61)
  with self.assertRaises(Refuse):get(self.db,'catalog','sports',now=t+80)
 def test_no_redirect_or_other_host(self):
  self.assertIsNone(NoRedirect().redirect_request(None,None,None,None,None,None))
  with self.assertRaises(Refuse):get(self.db,'catalog','https://example.org')
