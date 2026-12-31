import unittest,numpy as np
from probability import *
class MathTests(unittest.TestCase):
 def test_payout(self):
  for o,d in [(100,2),(-100,2),(150,2.5),(-200,1.5),(-650,1+100/650)]:self.assertAlmostEqual(decimal(o),d)
  with self.assertRaises(ValueError):decimal(0)
 def test_vig(self):self.assertEqual(novig(-110,-110),.5);self.assertAlmostEqual(novig(-200,160)+novig(160,-200),1)
 def test_return(self):
  self.assertAlmostEqual(settlement(.4,.2,150)[3],.2);self.assertAlmostEqual(settlement(.4,.2,-200)[3],-.2);self.assertEqual(settlement(.4,.2,150,0)[3],0);self.assertEqual(settlement(0,1,150)[3],0)
 def test_discrete(self):
  x=np.array([1,2,0,4,9]);m=np.array([20,25,12,36,30])
  for method in ('normal','poisson','neg_binomial','empirica','gamma_poisson','mezcla_minutos'):
   cdf=lambda k:counts_cdf(method,k,x,m)
   for l in (0,2,2.5,15):
    over,push,under=masses(cdf,l);self.assertAlmostEqual(over+push+under,1);self.assertGreaterEqual(min(over,push,under),0)
    if l%1:self.assertEqual(push,0)
   self.assertGreater(masses(cdf,2)[0],masses(cdf,5)[0])
 def test_zero(self):
  for o in (0,20,-99):self.assertRaises(ValueError,decimal,o)
  self.assertRaises(ValueError,settlement,.9,.2,-110)
if __name__=='__main__':unittest.main()
