import unittest
from unittest.mock import patch
import commerce_traffic as c

class Stage(unittest.TestCase):
    def setUp(self):
        self.plan={k:dict(revision=c.SERVICE+'-'+k,digest=d*64) for k,d in zip(['live','rollback','candidate'],'abc')}
        self.latest='live'
        self.writes=[]
        self.traffic=[dict(percent=100,revisionName=self.plan['live']['revision'])]
        for key,fn in [('run',self.run_command),('describe',self.describe),('smoke',lambda:True)]:
            p=patch.object(c,key,fn)
            p.start()
            self.addCleanup(p.stop)

    def describe(self,kind,name):
        role=name.split('-')[-1] if kind=='revisions' else self.latest
        obj=self.plan[role]
        return dict(metadata=dict(generation=1,labels={'serving.knative.dev/service':c.SERVICE}),
            spec=dict(containers=[{'image':obj['digest']}]),status=dict(observedGeneration=1,
            traffic=self.traffic,latestCreatedRevisionName=obj['revision'],imageDigest=c.IMAGE+obj['digest'],
            conditions=[dict(type='Ready',status='True')]))

    def run_command(self,*args):
        self.assertEqual(args[:4],('services','update',c.SERVICE,'--no-traffic'))
        self.latest=args[-1].split('=')[1]
        self.assertEqual(args[4],'--image='+c.IMAGE+self.plan[self.latest]['digest'])
        self.writes.append(self.latest)

    def test_stage_and_retry(self):
        c.prepare(self.plan)
        c.prepare(self.plan)
        self.assertEqual(self.writes,['rollback','candidate'])

    def test_resume(self):
        self.latest='rollback'
        c.prepare(self.plan)
        self.assertEqual(self.writes,['candidate'])

    def test_floating(self):
        self.traffic[0]['latestRevision']=True
        self.assertRaises(RuntimeError,c.prepare,self.plan)
        self.assertFalse(self.writes)

    def test_duplicate(self):
        self.plan['rollback']=self.plan['candidate']
        self.assertRaises(RuntimeError,c.prepare,self.plan)
        self.assertFalse(self.writes)

    def test_wrong_digest(self):
        self.plan['candidate']['digest']='latest'
        self.assertRaises(RuntimeError,c.prepare,self.plan)
        self.assertFalse(self.writes)
