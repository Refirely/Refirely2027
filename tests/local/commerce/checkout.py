"""Run only in the disposable copy, with fictional API and browser fixtures."""
import secrets, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

base='http://127.0.0.1:5186'
server=subprocess.Popen(['node','--import','./fixture.mjs','server.mjs','--razorpay-test'])
try:
    for _ in range(60):
        if server.poll() is not None: raise RuntimeError('Server stopped')
        try:
            urllib.request.urlopen(base,timeout=1).close()
            break
        except OSError: time.sleep(.2)
    signature=Path('fixture-signature').read_text()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-background-networking',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
        a=b.new_page()
        a.set_default_timeout(6000)
        a.goto(base)
        def click(label):
            with a.expect_navigation():
                a.get_by_role('button',name=label,exact=True).click()
        a.get_by_label('Alias').fill('maple')
        a.get_by_label('Test password').fill(secrets.token_hex(12))
        click('Create demo account')
        assert 'Simulate portugal' not in a.content()
        assert a.request.post(base+'/',headers={'Origin':base},form={'action':'buy','plan':'portugal'}).status==403
        click('Create Razorpay test order')
        def mock(route):
            route.fulfill(content_type='application/javascript',body="""
            window.Razorpay=class {
              constructor(opts){this.opts=opts;}
              on(name,fn){this.failed=fn;}
              open(){
                if(this.opts.amount!==49900 || this.opts.key!=='rzp_test_Fixture') throw Error();
                if(!sessionStorage.attempt){sessionStorage.attempt=1;this.failed();return}
                this.opts.handler({razorpay_order_id:this.opts.order_id,razorpay_payment_id:'pay_ABC',
                  razorpay_signature:'SIGNATURE'});
              }
            }""".replace('SIGNATURE',signature))
        a.route('https://checkout.razorpay.com/v1/checkout.js',mock)
        a.get_by_text('Open Test Mode checkout').click()
        a.locator('#pay').click()
        a.get_by_text('Payment failed.',exact=False).wait_for()
        assert a.request.get(base+'/library/portugal-v1').status==403
        a.goto(base+'/checkout')
        with a.expect_navigation():
            a.locator('#pay').click()
        assert 'PT-R7' in a.content() and 'Test payment verified' in a.content()
        with a.expect_download() as result:
            a.get_by_text('Download portugal-v1').click()
        assert 'maple' in subprocess.check_output(['pdftotext',result.value.path(),'-']).decode()
        print('PASS offline Test Mode UI, simulator disabled, failed checkout locked, verified PDF delivered')
        b.close()
finally:
    server.terminate()
    server.wait()
