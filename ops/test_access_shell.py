import unittest
import access_shell as s

class Shell(unittest.TestCase):
    def test_preserves_page(self):
        for path,styles in [('/dashboard.html',s.style),('/index.html',s.preload+s.deferred+b'<noscript>'+s.style+b'</noscript>')]:
            original=b'<title>Keep</title>'+s.script+styles+b'<aside>Keep</aside>'
            result=s.prepare(path,original,s.digest(original))
            self.assertEqual(result.replace(s.new_js,s.old_js).replace(s.new_css,s.old_css),original)
            self.assertEqual(result,original.replace(s.old_js,s.new_js).replace(s.old_css,s.new_css))
            self.assertNotIn(s.old_js,result)
            with self.assertRaises(ValueError):s.prepare(path,original,'stale')
    def test_rejects_unknown(self):
        for data in [s.style,s.script,s.script+s.style*2,s.script*2+s.style,s.script+s.style+s.old_js,s.script+s.style+s.new_js,s.script+s.style+b'<script src="/assets/index-other.js"></script>']:
            with self.assertRaises(ValueError):s.prepare('/dashboard.html',data,s.digest(data))
