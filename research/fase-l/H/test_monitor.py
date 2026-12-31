import unittest
from monitor import assess
class M(unittest.TestCase):
 def test_offseason(self):
  self.assertEqual(assess(0,0,None,1000,60,10,0),['sin jornada'])
  self.assertIn('resultados atrasados',assess(0,0,None,1000,60,10,2))
  self.assertIn('revisar ciclo',assess(2,1,10,1000,60,10,0))
