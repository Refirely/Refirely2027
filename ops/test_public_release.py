import unittest
from unittest.mock import patch, Mock
import public_release as p
import verify_parent as gate

old = 'sites/refirely2026/versions/old'
new = old.replace('old', 'new')
path = '/index.html'
original = {path:'a','/sitemap.xml':'b','/assets/legacy.js':'c'}
delta = {path:b'updated'}
entry = dict(path=path, before=p.sha(b'first'), after=p.sha(b'updated'), replace=[['first','updated']])
spec = dict(mode='publish', baseline=old, parent='abc', changes=[entry])


class Artwork(unittest.TestCase):
    def test_create_only(self):
        image = '/sample-pages/paraguay/1.webp'
        files, _ = p.plan(original, {image:b'test'}, {image})
        self.assertEqual(set(files)-set(original), {image})
        with self.assertRaises(RuntimeError):
            p.plan(files, {image:b'overwrite'}, {image})
        with self.assertRaises(RuntimeError):
            p.plan(original, {'/master.pdf':b'no'}, {'/master.pdf'})


class CleanUrls(unittest.TestCase):
    def test_thailand_clean_urls_only(self):
        with patch.object(p.api.opener, 'open') as op:
            response = op.return_value.__enter__.return_value
            response.status = 200
            response.read.return_value = b'html'
            for path, target in [('/plan/thailand.html', '/plan/thailand'),
                                 ('/dossier/thailand.html', '/dossier/thailand'),
                                 ('/index.html', '/index.html'),
                                 ('/other.html', '/other.html')]:
                self.assertEqual(p.fetch(path), b'html')
                op.assert_called_with(p.origin + target, timeout=30)


class LiveChecks(unittest.TestCase):
    @patch.dict(p.os.environ, PROBE='test')
    @patch.object(p.subprocess, 'run')
    @patch.object(p.time, 'sleep')
    @patch.object(p, 'fetch')
    def test_canonical_must_converge(self, fetch, sleep, run):
        previous = {path:p.sha(b'old')}
        fetch.side_effect = [b'old', b'updated', b'updated']
        p.check_live(delta, previous, p.time.monotonic()+30)
        sleep.assert_called_once()
        run.assert_called_once()
        for actual, fresh, deadline in [(b'other', b'updated', 30),
                                       (b'old', b'updated', -1), (b'old', b'old', 30)]:
            fetch.side_effect = [actual, fresh]
            with self.assertRaises(RuntimeError):
                p.check_live(delta, previous, p.time.monotonic()+deadline)
        run.assert_called_once()
        sleep.assert_called_once()


class Release(unittest.TestCase):
    def setUp(self):
        self.api = Mock(site='sites/refirely2026')
        self.active = old
        self.api.current.side_effect = lambda: self.active
        self.api.inventory.side_effect = [original, p.plan(original, delta)[0]]
        def request(url, *args):
            if '/releases?' in url:
                self.active = url.split('=')[1]
            return dict(config={'rewrites':['legacy']}, name=new, status='FINALIZED')
        self.api.request.side_effect = request
        for ctx in [patch.object(p,'api',self.api), patch.object(p,'check_live'),
                    patch.object(p.time,'sleep'), patch.dict(p.os.environ, PUSH_PARENT='abc', GITHUB_SHA='reviewed')]:
            ctx.start()
            self.addCleanup(ctx.stop)

    def test_prior_approval(self):
        parent = '1'*40
        prior = dict(mode='verify', baseline=old, changes=[entry])
        request = dict(prior, mode='publish', parent=parent)
        run = dict(head_sha=parent, head_branch=gate.BRANCH, path=gate.WORKFLOW,
                   event='push', conclusion='success', protected=True)
        gate.validate(request, prior, parent, [run])
        for bad in [dict(protected=False),dict(conclusion='skipped'),dict(head_sha='2'*40),dict(path='other'),
                    dict(event='pull_request'),dict(head_branch='main')]:
            with self.assertRaises(ValueError):
                gate.validate(request, prior, parent, [dict(run, **bad)])
        with self.assertRaises(ValueError):
            gate.validate(dict(request,baseline=new), prior, parent, [run])

    def test_success(self):
        p.deploy(spec,delta)
        self.assertEqual(self.active,new)
        self.assertEqual(p.plan(original,delta)[0]['/assets/legacy.js'],'c')

    def test_verify_read_only(self):
        p.deploy(dict(spec,mode='verify'),delta)
        self.api.request.assert_called_once_with(old)

    def test_rollback(self):
        p.check_live.side_effect = RuntimeError('failed')
        with self.assertRaises(RuntimeError): p.deploy(spec,delta)
        self.assertEqual(p.check_live.call_count,3)
        self.assertEqual(self.active,old)

    def test_concurrent(self):
        self.api.current.side_effect = [old, 'other']
        with self.assertRaises(RuntimeError): p.deploy(spec,delta)
        self.assertEqual(self.active,old)

    def test_drift(self):
        self.api.inventory.side_effect = [original, {}]
        with self.assertRaises(RuntimeError): p.deploy(spec,delta)
        self.assertEqual(self.active,old)

    def test_stale(self):
        self.active = new
        with self.assertRaises(RuntimeError): p.deploy(spec,delta)
        self.api.request.assert_not_called()

    def test_replay(self):
        with self.assertRaises(RuntimeError): p.deploy(dict(spec,parent='past'),delta)
        self.api.request.assert_called_once_with(old)

    def test_no_new_paths(self):
        with self.assertRaises(RuntimeError): p.plan(original,{'/missing.js':b'new'})

    @patch.object(p,'fetch',return_value=b'first')
    def test_edits(self,fetch):
        self.assertEqual(p.prepare(spec),delta)
        for bad in [dict(path='/../private.js'),dict(before='stale'),dict(after='wrong'),dict(replace=[['missing','x']])]:
            with self.assertRaises(RuntimeError): p.prepare(dict(spec,changes=[dict(entry,**bad)]))

class CountrySource(unittest.TestCase):
    def test_shared_review_cannot_publish(self):
        for mode, entries in [('publish',[]),('verify',[entry])]:
            with self.assertRaisesRegex(RuntimeError,'read only'):
                p.prepare(dict(spec,mode=mode,scope='shared-review',changes=entries))
        with self.assertRaises(ValueError):
            gate.validate(spec,dict(spec,scope='shared-review',mode='verify',changes=[]),'a'*40,[])


    def test_access_review_cannot_publish(self):
        for mode, entries in [('publish',[]),('verify',[entry])]:
            with self.assertRaisesRegex(RuntimeError,'read only'):
                p.prepare(dict(spec,mode=mode,scope='access-review',changes=entries))
        with self.assertRaises(ValueError):
            gate.validate(spec,dict(spec,scope='access-review',mode='verify',changes=[]),'a'*40,[])


    def test_source_addition_is_scoped(self):
        asset = '/assets/index-1234Abcd.js'
        files, _ = p.plan(original,{asset:b'new'},{asset},{asset})
        self.assertEqual(files[path],original[path])
        for forbidden in ['/private.pdf','/assets/../index-1234Abcd.js','/assets/file.map','/assets/file.js']:
            with self.assertRaises(RuntimeError):
                p.plan(original,{forbidden:b'bad'},{forbidden},{forbidden})
        with self.assertRaises(RuntimeError):
            p.plan(files,{asset:b'changed'},{asset},{asset})

    def test_source_manifest_drift(self):
        with patch.object(p.cb,'assets',return_value={'/assets/a-1234Abcd.js':b'new'}):
            with self.assertRaisesRegex(ValueError,'hashes'):
                p.cb.prepare({'buildHashes':{}},Mock())
            with self.assertRaisesRegex(ValueError,'paths'):
                p.cb.prepare({'buildHashes':{'/assets/a-1234Abcd.js':p.sha(b'new')},'changes':[]},Mock())

    def test_source_artifact_rejects_private_files(self):
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as folder:
            root=p.Path(folder)
            (root/'assets').mkdir()
            (root/'assets/guide-1234Abcd.js').write_bytes(b'%PDF-1.6')
            with self.assertRaises(ValueError):
                p.cb.assets(root)

if __name__ == '__main__':
    unittest.main()
