import unittest
from unittest.mock import patch
import commerce_traffic as c

class Release(unittest.TestCase):
    def test_tags(self):
        s={'metadata':{'generation':1},'status':{'observedGeneration':1,'conditions':[{'type':'Ready','status':'True'}],'traffic':[{'percent':100,'revisionName':'a'},{'tag':'historical'}]}}
        self.assertEqual(c.serving(s),'a')
        s['status']['traffic'][0]['percent']=80
        self.assertRaises(RuntimeError,c.serving,s)
    def test_missing_plan(self):
        self.assertRaises(RuntimeError,c.validate,{})
    def setUp(self):
        self.state='a'
        self.writes=[]
        def write(*args):
            self.state=args[-1].split('=')[1]
            self.writes.append(self.state)
        for obj,attr,fn in [(c,'run',write),(c,'current',lambda:self.state),(c.time,'sleep',lambda t:None)]:
            p=patch.object(obj,attr,fn)
            p.start()
            self.addCleanup(p.stop)
    def drive(self,mode,checks):
        with patch.object(c,'validate',return_value=['a','b','c']),patch.object(c,'smoke',side_effect=checks):
            c.execute(mode,{})
    def test_verify(self):
        self.drive('verify',[1])
        self.assertEqual(self.writes,[])
    def test_promote(self):
        self.drive('publish',[1]*4)
        self.assertEqual(self.writes,['b'])
    def test_degraded(self):
        self.assertRaises(RuntimeError,self.drive,'publish',[1,2,1])
        self.assertEqual(self.writes,['b','c'])
    def test_rollback(self):
        self.state='b'
        self.drive('rollback',[1])
        self.assertEqual(self.writes,['c'])
    def test_unrelated(self):
        self.state='other'
        self.assertRaises(RuntimeError,self.drive,'publish',[])
        self.assertEqual(self.writes,[])
