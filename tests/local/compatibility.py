"""Full app, synthetic data, loopback only. Invoked from the disposable demo tree."""
import datetime, json, os, re, secrets, subprocess, time, urllib.request
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

assert os.environ['FIRESTORE_EMULATOR_HOST']=='127.0.0.1:8080'
assert os.environ['FIREBASE_AUTH_EMULATOR_HOST']=='127.0.0.1:9099'
assert json.loads(Path('firebase-applet-config.json').read_text())['projectId']=='demo-refirely'
base='http://127.0.0.1:5178'
store='http://127.0.0.1:8080/v1/projects/demo-refirely/databases/local-baseline/documents/'
def fixture(path, fields=None):
    data=None if fields is None else json.dumps({'fields':fields}).encode()
    req=urllib.request.Request(store+path,data=data,method='PATCH' if fields else 'GET',
        headers={'Content-Type':'application/json','Authorization':'Bearer owner'})
    with urllib.request.urlopen(req,timeout=20) as response:
        return json.load(response)['fields']

def guard(r):
    u=urlparse(r.request.url)
    if u.hostname=='127.0.0.1' and u.port in (5178,8080,9099): r.continue_()
    else: r.abort()

def checks(browser, section):
    c=browser.new_context(service_workers='block',viewport={'width':1440,'height':960})
    c.route(re.compile(r'^https?://(?!127\.0\.0\.1:(?:5178\b|8080\b|9099\b)/)'),guard)
    page=c.new_page()
    page.on("console", lambda msg: print("Browser:",msg.text[:80]) if "profile sync" in msg.text or "Could not reach" in msg.text else None)
    page.set_default_timeout(45000)
    def go(path):
        page.goto(base+path,wait_until='domcontentloaded',timeout=90000)
        page.wait_for_selector('button:visible')
    def btn(name): return page.get_by_role('button',name=name,exact=True).first
    def provider(action, email=None):
        return page.evaluate("async ([action,email]) => (await import('/tests/local/provider.ts'))[action](email)",[action,email])
    def signed(value):
        page.wait_for_function("expected=>localStorage.refirely_app_state_v1_explicit_auth_v2===expected",arg=value)
    def checktext(text): page.get_by_text(text,exact=True).first.wait_for()
    if section == 'recovery':
        go('/compare')
        legacy='previous'+secrets.token_hex(5)+'@example.invalid'
        page.evaluate("""email=>{
          const key='refirely_app_state_v1_registered_accounts';
          const accounts=JSON.parse(localStorage.getItem(key)||'[]');
          const record=id=>({countryId:id,userId:'usr-old',privateNotes:'local '+id,interestLevel:'Strong Interest'});
          accounts.push({email,id:'usr-old',name:'Former Member',createdAt:'2025-01-01',
            profile:{id:'usr-old',name:'Former Member',email,originCity:'Florence',role:'admin'},
            journalEntries:{portugal:record('portugal'),spain:record('spain')}});
          localStorage.setItem(key,JSON.stringify(accounts));
        }""",legacy)
        go('/compare')
        assert provider('google',legacy)
        signed('true')
        uid=provider('uid')
        path='users/'+uid
        for _ in range(120):
            try:
                root=fixture(path)
                break
            except urllib.error.HTTPError as error:
                if error.code!=404: raise
                page.wait_for_timeout(500)
        else: raise AssertionError("No UID profile was synced within 60 seconds")
        assert root['activeAccountId']['stringValue']!='usr-old'
        assert root['role']['stringValue']=='member'
        assert not page.get_by_role('dialog',name='Recover local profile').count()
        fixture(path+'/journalEntries/spain',{k:{'stringValue':v} for k,v in dict(
            userId=uid,countryId='spain',countryName='Spain',interestLevel='Strong Interest',privateNotes='cloud Spain').items()})
        grant='legacyRecovery/'+uid
        expires=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(minutes=20)
        fixture(grant,dict(status={'stringValue':'approved'},legacyId={'stringValue':'usr-old'},
                           email={'stringValue':legacy},expiresAt={'timestampValue':expires.isoformat()}))
        go('/compare')
        dialog=page.get_by_role('dialog',name='Recover local profile')
        dialog.wait_for()
        assert '1 journal conflicts skipped' in dialog.inner_text()
        assert btn('Copy selected once').is_disabled()
        dialog.get_by_label(re.compile('Home city')).check()
        dialog.get_by_label(re.compile('Portugal journal')).check()
        btn('Copy selected once').click()
        dialog.wait_for(state='hidden')
        assert fixture(grant)['status']['stringValue']=='completed'
        assert fixture(path)['originCity']['stringValue']=='Florence'
        assert fixture(path+'/journalEntries/spain')['privateNotes']['stringValue']=='cloud Spain'
        assert fixture(path+'/journalEntries/portugal')['privateNotes']['stringValue']=='local portugal'
        signed('true')
        page.wait_for_timeout(2000)
        assert not dialog.count()
        assert fixture(path)['originCity']['stringValue']=='Florence'
        print('PASS verified mock Google member, approval, opt-in, conflict preservation and receipt')
        provider('logout')
        signed('false')
    if section == 'admin':
        go('/compare')
        assert provider('google','owner@example.invalid')
        page.get_by_role('button',name=re.compile('Fictional')).first.click()
        btn('Admin CMS Console').click()
        page.get_by_text('Dossier Manager',exact=True).first.click()
        checktext('Products (209)')
        btn('Global & Tiers').click()
        assert btn('Save Global Settings').is_visible()
        assert not page.get_by_label(re.compile('Checkout ready flag')).is_checked()
        print('PASS verified fictional admin, 209 products, global pricing controls, checkout off')
        provider('logout')
        signed('false')
    if section == 'member':
        go('/compare')
        email='qa'+secrets.token_hex(5)+'@example.invalid'
        password=secrets.token_hex(12)
        btn('Sign Up').click()
        form=page.locator('form:visible').filter(has=page.locator('input[type=password]')).first
        form.locator('input[type=text]').first.fill('Aster Member')
        form.locator('input[type=email]').fill(email)
        form.locator('input[type=password]').fill(password)
        checktext('Next: Avatar & Profile Bio')
        page.get_by_text('Next: Avatar & Profile Bio',exact=True).click()
        btn('Save User ID & Sign In').click()
        signed('true')
        page.get_by_role("button",name=re.compile("Aster")).first.click()
        btn('Log Out').click()
        signed('false')
        page.get_by_placeholder('Email or a User ID saved on this device').fill(email)
        page.get_by_placeholder('Enter your password').fill(password)
        btn('Sign In with Password').click()
        signed('true')
        print('PASS registration, member logout and email login forms')
        go('/dossier/portugal')
        with page.expect_download(timeout=120000) as event:
            btn('Download Full PDF').click()
        pdf=event.value.path()
        text=subprocess.check_output(['pdftotext',pdf,'-'],stderr=subprocess.DEVNULL).decode()
        assert 'Aster' in text and 'Portugal' in text
        print('PASS personalised PDF',text.count(chr(12)),'pages')
        for _ in range(40):
            with urllib.request.urlopen(urllib.request.Request(store+'dossierDownloads',
                    headers={'Authorization':'Bearer owner'}),timeout=5) as response:
                events=json.load(response).get('documents',[])
            if events: break
            page.wait_for_timeout(250)
        assert len(events)==1
        fields=events[0]['fields']
        assert fields['countryId']['stringValue']=='portugal'
        assert fields['userId']['stringValue']==provider('uid')
        assert 'recordedAt' in fields and not {'userName','userEmail','deviceInfo'}.intersection(fields)
        assert not page.evaluate("localStorage.getItem('refirely_app_state_v1_dossier_downloads')")
        print('PASS one member activity record without sample rows or contact details')
        provider('logout')
        signed('false')
    if section == 'public':
        go('/fire-calculator')
        checktext('$720,000')
        btn('Lean (80%)').click()
        checktext('$576,000')
        page.get_by_role('button',name=re.compile('Tab 2: Nomad')).first.click()
        checktext('Calculate Your Nomad Runway & Monthly Burn')
        print('PASS standard and lean FIRE targets and nomad tab')
        go('/compare')
        btn('Clear All').click()
        for name in ['Spain','Portugal']:
            page.get_by_role('button',name=re.compile(name+'$')).first.click()
        for name in ['Spain','Portugal']:
            page.get_by_title('Remove '+name+' from comparison').first.wait_for()
        assert page.locator('table').first.is_visible()
        print('PASS Spain and Portugal comparison')
        go('/dossiers')
        page.get_by_placeholder(re.compile('Search any country')).fill('Portugal')
        cover=page.get_by_role('button',name=re.compile('Open Portugal')).first
        cover.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        page.wait_for_timeout(600)
        before=cover.evaluate('e=>e.style.transform')
        box=cover.bounding_box()
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        page.wait_for_timeout(900)
        assert before!=cover.evaluate('e=>e.style.transform')
        cover.focus()
        page.keyboard.press('Enter')
        page.wait_for_url('**/dossier/portugal*')
        print('PASS cover animation and keyboard navigation')
    c.close()

server=subprocess.Popen(['node_modules/.bin/vite','--host','127.0.0.1','--port','5178','--strictPort'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite stopped')
        try:
            urllib.request.urlopen(base,timeout=1).close()
            break
        except OSError: time.sleep(.2)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-background-networking'])
        for section in os.getenv('LOCAL_CHECKS','recovery admin member public').split():
            assert section in {'recovery','admin','member','public'}
            print('Checking',section)
            checks(browser,section)
        browser.close()
finally:
    server.terminate()
    server.wait()
