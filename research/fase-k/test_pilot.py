import unittest
from pilot import *

class TestPilot(unittest.TestCase):
    def test_replay(self):
        stamp = lambda hour: f'2026-12-31T{hour}:00:00Z'
        r = dict(source='synthetic',player_ref='a',event='1',book='b',market='AST',side='over',
                 line=6.5,price=2.1,seen=stamp('12'),updated=stamp('12'),tip=stamp('18'),version='v1')
        ids = {('synthetic','a'): 'local:7'}
        with self.assertRaises(ValueError): normalize_offer(r,{})
        a=normalize_offer(r,ids)
        b=normalize_offer(dict(r,seen=stamp('17'),updated=stamp('17'),price=2),ids)
        w=windows(a,[b,a]); self.assertEqual(w[360],a); self.assertEqual(w[60],b)
        self.assertEqual(w['last_observed_clv'],Decimal('.05'))
        pred=dict(p='.7',contract='a',frozen=stamp('12'),tip=stamp('18'))
        rs=rankings([pred,pred,dict(pred,p='.8',contract='b'),dict(pred,frozen=stamp('17'))],stamp('13'))
        self.assertEqual([p['contract'] for p in rs['all']],['b','a'])
        self.assertEqual(rs[1][0]['contract'],'b')
        self.assertEqual(rankings([pred],stamp('18'))['all'],[])
