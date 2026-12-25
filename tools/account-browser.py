from playwright.sync_api import sync_playwright
from sys import argv
from json import dumps
order=dict(id='test-order',edition='Portugal Master',countryId='portugal',pages=41,date='2026-01-03',total='₹999',status='Ready')
def route(r):
    token=r.request.headers.get('authorization')
    if r.request.url=='https://refirely.com/dashboard':
        return r.fulfill(content_type='text/html',body='<main id="app"></main>')
    if r.request.url=='https://refirely.com/api/dossiers':
        assert token in ['Bearer customer','Bearer wrong']
        data=dict(ownerId='customer',orders=[order])
    elif r.request.url=='https://refirely.com/api/operations/orders':
        assert token=='Bearer operator'
        data=dict(records=[dict(order,order='refunded',delivery='blocked')])
    else:
        return r.abort()
    r.fulfill(content_type='application/json',body=dumps(data))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium')
    page=b.new_page(viewport={'width':390,'height':844})
    page.set_default_timeout(9000)
    page.route('**/*',route)
    page.goto('https://refirely.com/dashboard')
    page.add_script_tag(path=argv[1])
    page.get_by_role('button',name='View in My Library').click()
    page.get_by_text('PDF ready',exact=True).wait_for()
    page.evaluate("display('wrong')")
    page.get_by_role('alert').wait_for()
    assert 'test-order' not in page.locator('body').inner_text()
    page.evaluate("display('operator')")
    page.get_by_text('Download access revoked').wait_for()
    page.get_by_role('searchbox').fill('missing')
    page.get_by_text('0 of 1 orders').wait_for()
    page.get_by_role('searchbox').fill('test-order')
    page.get_by_text('1 of 1 orders').wait_for()
    assert page.get_by_text('Download PDF',exact=True).count()==0
    print('Library, wrong-owner rejection and operator order search passed')
    b.close()
