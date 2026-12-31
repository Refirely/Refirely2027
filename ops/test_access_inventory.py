from unittest import TestCase,main
import access_inventory as a
class Inventory(TestCase):
    def test_exact_shell(self):
        app=b'<script src="'+a.old_js+b'"></script><link href="'+a.old_css+b'">'
        self.assertEqual(a.classify(app),'app')
        self.assertEqual(a.classify(app*2),'different')
        self.assertEqual(a.classify(app.replace(a.old_js,b'/assets/index-old.js')),'different')
        self.assertEqual(a.classify(b'<title>Standalone</title>'),'standalone')
        seen=[]
        def read(name):
            seen.append(name)
            return app if name=='/dashboard' else None
        out=a.report({'/dashboard.html':'x','/dashboard/index.html':'x','/gone.html':'y','/other.js':'z'},{},read)
        self.assertEqual(out['/dashboard.html'],out['/dashboard/index.html'])
        self.assertEqual(out['/gone.html'][1],'unresolved')
        self.assertEqual(len(seen),2)
    def test_route(self):
        for raw,canonical in [('/index.html','/'),('/dashboard/index.html','/dashboard/'),('/country/ireland.html','/country/ireland')]:
            self.assertEqual(a.route(raw),canonical)
        for path in ['/api/private','//example.com','/../','/a?b','/__/auth']:
            self.assertIsNone(a.read(path))
if __name__=='__main__':main()
