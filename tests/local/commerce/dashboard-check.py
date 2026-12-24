"""Exercise the isolated operator UI with a disposable demo database."""
import os, secrets, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as root, sync_playwright() as p:
    env=dict(os.environ,XDG_STATE_HOME=root)
    folder=Path(root)/'refirely-demo-2b'
    folder.mkdir()
    (folder/'orders.sqlite').touch()
    password=secrets.token_hex(16)
    server=subprocess.Popen(['node','admin.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,env=env)
    try:
        server.stdin.write(password.encode())
        server.stdin.close()
        assert server.stdout.readline()
        browser=p.chromium.launch(executable_path='/usr/bin/chromium')
        page=browser.new_page(http_credentials={'username':'admin','password':password},
                              viewport={'width':390,'height':844})
        page.goto('http://127.0.0.1:5190/')
        page.set_default_timeout(5000)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.get_by_label('Monthly · USD').fill('19.95')
        page.get_by_label('Offer duration · days').fill('60')
        page.get_by_text('Save terms').click()
        assert page.get_by_label('Monthly · USD').input_value()=='19.95'
        page.get_by_text('Pause Annual').click()
        page.get_by_text('Enable Free offer').click()
        page.reload()
        assert page.get_by_text('Enable Annual').count()==1
        assert page.get_by_label('Offer duration · days').input_value()=='60'
        assert page.get_by_text('Pause Free offer').count()==1
        browser.close()
        print('PASS mobile operator sign-in, terms, pause and promotion')
    finally:
        server.terminate()
        server.wait()
