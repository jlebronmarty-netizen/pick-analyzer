import unittest
from tt_partial import evaluate
class T(unittest.TestCase):
 def test_independent(self):
  args=dict(verified=True,final=True,score=[3,1]);self.assertEqual(len(evaluate(**args)),2)
  self.assertEqual(evaluate(**args,sets=[(11,7),(5,11),(13,11),(11,9)])['TOTAL_POINTS'],78)
  self.assertNotIn('TOTAL_POINTS',evaluate(**args,sets=[(11,7),(5,11),(13,10),(11,9)]))
  self.assertEqual(evaluate(**dict(args,verified=False)),{})
