import unittest,tempfile,concurrent.futures
from receipts import *
class Test(unittest.TestCase):
 def test_budget(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=tmp+'/db';connect(p).close()
   def f(i):
    db=connect(p)
    try:return reserve(db,'p','1','same',100,10,5)
    finally:db.close()
   with concurrent.futures.ThreadPoolExecutor(5) as ex:r=list(ex.map(f,range(10)))
   self.assertEqual(r.count('granted'),1)
   db=connect(p)
   for i in range(4):self.assertEqual(reserve(db,'p','1',str(i),100,10,5),'granted')
   self.assertEqual(reserve(db,'p','1','other',159,10,5),'minute')
   for i in range(3):self.assertEqual(reserve(db,'p','1','b'+str(i),160,10,5),'granted')
   self.assertEqual(reserve(db,'p','1','over',221,10,5),'reserve')
   self.assertEqual(reserve(db,'p','2','new',221,10,5),'granted');db.close()
 def test_price(self):
  self.assertEqual(dec(-200,True),Decimal('1.5'));self.assertEqual(dec(125,True),Decimal('2.25'))
  for x in [0,1,float('nan')]:
   with self.assertRaises(ValueError):dec(x)
 def test_clv(self):
  def snap(hour,price,line=5.5,region=None):
   t=f'2026-12-31T{hour}:00:00Z'
   return capture('ev','book',region,'AST','p','over',line,price,t,t,'2026-12-31T18:00:00Z','frozen')
  a=snap('12',2.1);b=snap('17',2.0);self.assertEqual(clv(a,b),Decimal('.05'))
  self.assertIsNone(clv(a,snap('17',2,6.5)));self.assertIsNone(clv(a,snap('17',2,region='PR')))
  with self.assertRaises(ValueError):snap('18',2)
 def test_adapters(self):
  t='2026-12-31T10:00:00Z';bad=lambda:(_ for _ in ()).throw(TimeoutError())
  for name,body in [('Odds-API.net',{'items':[{'event_id':'1','start_time':1798750000}]}),('SportsAPI',{'data':[{'id':1,'startTime':t}]}),('TheSportsDB',{'events':[{'idEvent':'1','strTimestamp':t}]})]:
   self.assertFalse(replay(name,body));self.assertEqual(fallback([('x',bad,False),(name,bad,True),(name,lambda:body,True)])[0][0],(name,'1'))
 def test_conflicting(self):
  with self.assertRaises(ValueError):replay('SportsAPI',{'data':[{'id':7,'startTime':'2026-12-31T10:00:00Z'},{'id':7,'startTime':'2026-12-31T11:00:00Z'}]},allowed=True)
if __name__=='__main__':unittest.main()
