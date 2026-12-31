import unittest
from quotes import *
class Q(unittest.TestCase):
 def test_pair(self):
  row=dict(id='o',event_id='2',bookmaker='book',market_key='ast',period='ft',player_name='local7',side='over',line=6.5,odds=1.9,is_available=True)
  body=dict(event_id='2',items=[row,row],bookmaker_as_of_ts_ms={'book':100000});a,=snapshot(body,110,500)
  b=dict(a,region='PR',evidence='receipt',seen=170);self.assertEqual(compare(a,b),'local verificada')
  self.assertEqual(compare(a,dict(b,seen=171)),'no comparable')
  self.assertEqual(compare(a,dict(b,price=1.91)),'discrepancia')
  self.assertEqual(compare(a,dict(b,player=None)),'identidad pendiente')
  self.assertFalse(snapshot(body,230,500)[0]['available'])
