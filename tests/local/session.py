"""Exercise the React provider in a fresh browser restricted to loopback."""
import os, secrets, subprocess, time, urllib.request
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

assert os.environ['FIRESTORE_EMULATOR_HOST'] == '127.0.0.1:8080'
assert os.environ['FIREBASE_AUTH_EMULATOR_HOST'] == '127.0.0.1:9099'
base = 'http://127.0.0.1:5178'
server = subprocess.Popen(['node_modules/.bin/vite', '--host', '127.0.0.1', '--port', '5178', '--strictPort'])
try:
    for _ in range(100):
        if server.poll() is not None:
            raise RuntimeError('Local server stopped')
        try:
            urllib.request.urlopen(base, timeout=1).close()
            break
        except OSError:
            time.sleep(.2)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),
            args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-background-networking'])
        page = browser.new_page(service_workers='block')
        def route(request):
            url = urlparse(request.request.url)
            if url.hostname == '127.0.0.1' and url.port in (5178,8080,9099):
                request.continue_()
            else:
                request.abort()
        page.route('**/*', route)
        page.on('pageerror', lambda err: print('Page error', err.name))
        page.goto(base)
        wait = page.wait_for_function
        run = page.evaluate
        wait('window.member !== undefined')
        run("""() => {
          localStorage.setItem('refirely_app_state_v1_explicit_auth_v2','true');
          localStorage.setItem('refirely_app_state_v1_current_user_id','usr-ganesh');
          const key = 'refirely_app_state_v1_registered_accounts';
          const accounts = JSON.parse(localStorage.getItem(key));
          accounts[0].password = 'fictional';
          localStorage.setItem(key,JSON.stringify(accounts));
        }""")
        page.reload()
        wait('window.member !== undefined')
        assert run("!member.isAuthenticated && !member.isOwnerAdmin && member.currentUserId==='guest'")
        assert run("!localStorage.refirely_app_state_v1_registered_accounts.includes('fictional')")
        email = 'test-' + secrets.token_hex(5) + '@example.invalid'
        password = secrets.token_hex(18)
        account = dict(name='Test Member',customUserId='usr-baseline',email=email,password=password)
        assert run('async a => (await member.signup(a)).success',account)
        wait("member.isAuthenticated && member.currentUserId==='usr-baseline' && !member.isFirebaseSyncing")
        assert run('p => !JSON.stringify(localStorage).includes(p) && !member.isOwnerAdmin',password)
        assert run("member.userProfile.name==='Test Member'")
        assert run("member.saveJournalEntry({countryId:'portugal',countryName:'Portugal',countryFlag:'PT',interestLevel:'Strong Interest', privateNotes:'fictional trip'})")['success']
        wait("member.journalEntries.portugal?.privateNotes==='fictional trip'")
        page.reload()
        wait("window.member?.isAuthenticated && member.currentUserId==='usr-baseline' && !member.isFirebaseSyncing")
        assert run("member.journalEntries.portugal?.privateNotes==='fictional trip'")
        run('member.logout()')
        wait("!member.isAuthenticated && member.currentUserId==='guest'")
        assert not run('async a => (await member.login(a.email,"incorrect")).success',account)
        assert not run('async a => (await member.signup(a)).success',account)
        assert run('!member.isAuthenticated')
        # Signing out must also survive a full reload.
        page.reload()
        wait('window.member !== undefined')
        assert run('!member.isAuthenticated')
        assert run('async a => (await member.login(a.customUserId,a.password)).success',account)
        wait("member.isAuthenticated && member.currentUserId==='usr-baseline'")
        run('firebaseSignOut()')
        wait("!member.isAuthenticated && member.currentUserId==='guest'")
        assert run('!member.isOwnerAdmin && Object.keys(member.journalEntries).length===0')
        other = dict(name='Another Member',customUserId='usr-another', email='other-' + email, password=secrets.token_hex(18))
        assert run('async a => (await member.signup(a)).success',other)
        wait("member.isAuthenticated && member.currentUserId==='usr-another' && !member.isFirebaseSyncing")
        assert run("!member.journalEntries.portugal && !member.isOwnerAdmin")
        run('member.logout()')
        wait("!member.isAuthenticated")
        assert run('async a => (await member.login(a.email,a.password)).success',account)
        wait("member.isAuthenticated && !member.isFirebaseSyncing")
        assert run("member.journalEntries.portugal?.privateNotes==='fictional trip'")
        browser.close()
        print('PASS React session, cache cleanup, registration, failed credentials, alias login and Firebase logout')
finally:
    server.terminate()
    server.wait()
