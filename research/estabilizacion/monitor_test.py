import sqlite3,unittest
from monitor import issues,run
class Health(unittest.TestCase):
 def test_budget_and_data(self):
  self.assertEqual(issues(dict(duplicateIds=1,unsettled=3,unlinked=1,overBudget=2,viewMismatches=1,capHits=1)),{'DUPLICATE','UNSETTLED','UNLINKED','RESOURCE','DISPLAY','LIMIT'})
 def test_calendar(self):
  self.assertEqual(issues(dict(expected=0,calendarConfirmed=True,deadlinePassed=True,emitted=0)),set())
  self.assertEqual(issues(dict(expected=2,deadlinePassed=True,observed=0)),set())
  self.assertEqual(issues(dict(expected=2,deadlinePassed=True,calendarConfirmed=True,observed=1,analyzed=1,emitted=0,passes=1,fresh=False)),{'CALENDAR','ANALYSIS','PROJECTIONS','STALE'})
 def test_retry_and_old_receipt(self):
  db=sqlite3.connect(':memory:');r=dict(sport='NBA',status='ERROR',at='2026-12-29T00:00Z')
  self.assertEqual(len(run(db,[r])),1);self.assertFalse(run(db,[r]))
  self.assertFalse(run(db,[dict(sport='NBA',status=None)]))
  self.assertEqual(len(run(db,[{**r,'status':'PASS','at':'2026-12-30T00:00Z','ended':'2026-12-30T01:00Z'}])),1)
  self.assertFalse(run(db,[r]))
if __name__=='__main__':unittest.main()
