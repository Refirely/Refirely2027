"""Isolated Chromium test for TestCheckout. All non-local traffic is intercepted."""
import os, hashlib, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

script, port, result, digest = sys.argv[1:]
callback = json.loads(result)
api = 'https://refirely-test.asia-south1.run.app'
with sync_playwright() as p:
    engine=os.getenv('QA_ENGINE','chromium')
    width=int(os.getenv('QA_WIDTH','1280'))
    browser = getattr(p,engine).launch(**({'executable_path':'/usr/bin/chromium'} if engine=='chromium' else {}))
    page = browser.new_page(service_workers='block',viewport={'width':width,'height':844})
    page.set_default_timeout(15000)
    refunded=False
    def route_request(route):
        req = route.request
        if req.url == 'https://refirely.com/dossiers':
            return route.fulfill(content_type='text/html',body='<div id="root"></div>')
        if req.url == 'https://checkout.razorpay.com/v1/checkout.js':
            return route.fulfill(content_type='application/javascript',body="""
                window.Razorpay=class {
                  constructor(options){ this.o=options }
                  open(){
                    const o=this.o;
                    if(!o.key.startsWith('rzp_test_') || o.amount!==99900 || o.currency!=='INR'
                      || o.order_id!==window.result.razorpay_order_id) throw Error();
                    if(window.cancel) o.modal.ondismiss();
                    else o.handler(window.result);
                  }
                }
            """)
        if req.url.startswith(api+'/api/dossiers'):
            response=route.fetch(url='http://127.0.0.1:'+str(int(port))+req.url[len(api):],max_redirects=0)
            if refunded and req.url==api+'/api/dossiers' and req.method=='GET':
                account=response.json()
                account['orders'][0]['status']='Refunded'
                return route.fulfill(response=response,json=account)
            return route.fulfill(response=response)
        route.abort()
    page.route('**/*',route_request)
    page.goto('https://refirely.com/dossiers')
    page.evaluate("""r=>{sessionStorage.setItem('refirely-private-test','yes');
                    window.result=r;window.cancel=true}""",callback)
    page.add_script_tag(path=script)
    buy=page.get_by_role('button',name='Test Portugal checkout')
    buy.click()
    page.get_by_text('Checkout unconfirmed.',exact=False).wait_for()
    page.evaluate('window.cancel=false')
    buy.click()
    page.get_by_text('Order details and support',exact=True).click()
    assert page.get_by_text('Contact support', exact=True).get_attribute('href').startswith('mailto:hola@refirely.com')
    page.get_by_role('button',name='View in My Library').click()
    page.get_by_text('PDF ready', exact=True).wait_for()
    for _ in range(2):
        with page.expect_download() as download:
            page.get_by_role('button',name='Download PDF').click()
        assert hashlib.sha256(Path(download.value.path()).read_bytes()).hexdigest()==digest
        download.value.delete()
    # Simulate an updated order after an external refund, without reloading the page.
    ready=page.get_by_text('Your test dossier is ready.',exact=True)
    assert ready.is_visible()
    refunded=True
    page.get_by_role('button',name='Refresh purchases').click()
    page.get_by_text('Refunded',exact=True).wait_for()
    assert ready.count()==0
    assert page.get_by_role('button',name='Download PDF').count()==0
    browser.close()
