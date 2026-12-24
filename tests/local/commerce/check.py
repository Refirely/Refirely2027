from concurrent.futures import ThreadPoolExecutor
from urllib.error import HTTPError
import secrets, subprocess, urllib.request, time
from playwright.sync_api import sync_playwright

base='http://127.0.0.1:5186'
server=subprocess.Popen(['node','server.mjs'])
password=secrets.token_hex(12)
try:
    for _ in range(60):
        if server.poll() is not None: raise RuntimeError('Server stopped')
        try:
            urllib.request.urlopen(base,timeout=1).close()
            break
        except OSError: time.sleep(.2)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--disable-background-networking',
            '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
        def visit():
            page=b.new_page(viewport={'width':390,'height':844})
            page.set_default_timeout(5000)
            page.goto(base)
            return page
        def click(page,label):
            with page.expect_navigation():
                page.get_by_role('button',name=label,exact=True).click()
        def auth(page,name,action='Create demo account'):
            page.get_by_label('Alias').fill(name)
            page.get_by_label('Test password').fill(password)
            click(page,action)
            assert 'My Library' in page.content()
        def pdf(page,label):
            with page.expect_download() as result:
                page.get_by_text(label,exact=True).click()
            return subprocess.check_output(['pdftotext',result.value.path(),'-']).decode()
        a=visit()
        assert 'PT-R7' not in a.content()
        preview=pdf(a,'Download free 5-page preview')
        assert preview.count(chr(12))==5 and 'PT-R7' not in preview
        url=base+'/library/portugal-v1'
        assert a.request.get(url).status==403
        auth(a,'aster')
        assert 'PT-R7' not in a.content()
        click(a,'Simulate portugal')
        assert 'PT-R7' not in a.content()
        def restart():
            global server
            server.terminate()
            server.wait()
            server=subprocess.Popen(['node','server.mjs'])
            for _ in range(60):
                try:
                    urllib.request.urlopen(base,timeout=1).close()
                    break
                except OSError: time.sleep(.2)
            a.goto(base)
            assert 'My Library' not in a.content()
            auth(a,'aster','Sign in')
        restart()
        click(a,'Confirm simulated portugal payment')
        assert 'PT-R7' in a.content() and '2029-01-31' in a.content()
        text=pdf(a,'Download portugal-v1')
        assert 'aster' in text and 'PT-R7' in text and text.count(chr(12))==8
        restart()
        assert 'Completed' in a.content() and pdf(a,'Download portugal-v1')==text
        print('PASS pending order and completed purchase across server restarts')
        other=visit()
        auth(other,'birch')
        assert other.request.get(url).status==403 and 'PT-R7' not in other.content()
        assert other.request.post(base+'/',form={'action':'redeem','edition':'portugal-v1'}).status==403
        a.goto(base+'/member')
        a.get_by_text('View purchased PDF',exact=True).click(timeout=4000)
        assert a.url==base+'/library#portugal-v1'
        assert 'PDF ready' in a.content() and 'Delivery notice ready' in a.content()
        assert pdf(a,'Download portugal-v1')==text
        a.goto(base+'/inbox')
        assert a.get_by_text('Your Portugal dossier is ready').count()==1
        assert 'hola@refirely.com' in a.content()
        assert not a.locator('a[href^="/library/"]').count()
        assert 'PT-R7' not in a.content()
        a.get_by_text('Open My Library',exact=True).click()
        assert a.url==base+'/library'
        assert pdf(a,'Download portugal-v1')==text
        other.goto(base+'/inbox')
        assert 'No messages yet' in other.content()
        other.goto(base+'/library')
        assert 'Download portugal-v1' not in other.content()
        other.goto(base)
        assert a.request.get(base+'/private-catalogue.json').status==403
        assert 'Premium section' in a.request.get(base+'/countries/spain').text()
        assert 'Premium section' not in a.request.get(base+'/countries/portugal').text()
        print('PASS private inbox, library, repeated PDF and country boundaries')
        cookie=a.context.cookies()[0]
        click(a,'Sign out')
        assert a.request.get(url,headers={'Cookie':cookie['name']+'='+cookie['value']}).status==403
        a.goto(base+'/library')
        assert 'Sign in to open My Library' in a.content()
        auth(a,'aster','Sign in')
        assert a.url==base+'/library'
        a.goto(base)
        click(a,'Simulate next billing or expiry date')
        assert 'PT-R7' not in a.content() and pdf(a,'Download portugal-v1')==text
        print('PASS public preview, cross-account denial, revoked session, expiry and library')
        click(other,'Simulate monthly')
        click(other,'Confirm simulated monthly payment')
        assert 'PT-R7' in other.content()
        session=other.context.cookies()[0]
        def redeem(n):
            req=urllib.request.Request(base+'/',data=f'action=redeem&edition=portugal-v{n}'.encode(),
                headers={'Origin':base,'Cookie':session['name']+'='+session['value']})
            try:
                with urllib.request.urlopen(req,timeout=5) as r: return r.status
            except HTTPError as error: return error.code
        with ThreadPoolExecutor(max_workers=5) as pool:
            statuses=list(pool.map(redeem,[1,1,2,3,4]))
        other.reload()
        assert 403 in statuses and '0 credits remaining' in other.content()
        assert other.locator('a[href^="/library/"]').count()==3
        assert other.evaluate('document.documentElement.scrollWidth<=innerWidth')
        click(other,'Cancel renewal')
        click(other,'Simulate next billing or expiry date')
        assert 'PT-R7' not in other.content()
        assert other.locator('a[href^="/library/"]').count()==3
        print('PASS concurrent credit limit, mobile width, cancellation and retained editions')
        subprocess.run(['node','--input-type=module','-e',
            "import {Store} from './store.mjs'; import {configure} from './membership.mjs'; configure(new Store('orders.sqlite').db,'promo','on')"],check=True)
        other.reload()
        click(other,'Claim 90 days online · no PDF credits')
        assert 'Complimentary online access' in other.content()
        click(other,'Simulate next billing or expiry date')
        assert 'Claim 90 days' not in other.content() and 'Free Explorer' in other.content()
        click(other,'Simulate monthly')
        click(other,'Confirm simulated monthly payment')
        click(other,'Switch to annual at renewal · USD 99 simulated')
        click(other,'Simulate next billing or expiry date')
        assert 'Premium annual · 5 credits' in other.content()
        print('PASS one-time offer, expiry and scheduled annual upgrade')
        other.goto(base+'/member')
        assert '5 of 5' in other.content() and 'Annual' in other.content()
        assert other.evaluate('document.documentElement.scrollWidth<=innerWidth')
        a.goto(base+'/member')
        assert 'Free Explorer' in a.content() and 'Paid ·' in a.content()
        assert 'Redeemed' not in a.content()
        click(a,'Claim complimentary access')
        assert '90 days left' in a.content()
        click(a,'Choose Monthly')
        click(a,'Confirm demo payment')
        assert '3 of 3' in a.content()
        a.get_by_text('Redeem a PDF credit').click()
        click(a,'Portugal v2 · 1 credit')
        assert '2 of 3' in a.content() and 'Redeemed' in a.content()
        click(a,'Switch at renewal')
        assert 'ANNUAL STARTS' in a.content()
        a.get_by_text('Manage subscription').click()
        click(a,'Cancel renewal')
        click(a,'Advance to next demo date')
        assert 'Free Explorer' in a.content() and '2 saved' in a.content()
        a.goto(base+'/countries/spain')
        a.get_by_text('Compare subscriptions and PDF access').click()
        assert a.url==base+'/member#plans'
        click(a,'Sign out')
        assert a.request.get(base+'/member').status==403
        print('PASS membership dashboard, trial conversion, credit, switch, cancellation and sign-out')
        a.goto(base+'/pricing')
        assert 'Save USD 80.88' in a.content()
        a.goto(base)
        auth(a,'cedar')
        a.goto(base+'/pricing')
        assert a.evaluate('document.documentElement.scrollWidth<=innerWidth')
        click(a,'Review Portugal dossier')
        receipt=a.url
        assert 'Review your order' in a.content()
        assert other.request.get(receipt).status==403
        click(a,'Confirm simulated purchase')
        assert 'Demo payment confirmed' in a.content()
        a.get_by_text('Open My Library').click()
        assert 'Download portugal-v1' in a.content()
        a.goto(base+'/pricing')
        click(a,'Review Annual')
        assert '5 PDF credits per month' in a.content()
        click(a,'Confirm simulated purchase')
        assert 'Membership purchase recorded' in a.content()
        print('PASS pricing, private order review, Portugal delivery and annual receipt')
        b.close()
finally:
    server.terminate()
    server.wait()
