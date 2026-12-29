"""Browser release check on local production build or live site. No payments."""
from playwright.sync_api import sync_playwright
import os,re
origin=os.environ.get('SITE','https://refirely.com').rstrip('/')
def fits(p):
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
def image(locator):
    locator.scroll_into_view_if_needed()
    locator.evaluate('(img)=>img.decode()')
    assert locator.evaluate('img=>img.naturalWidth>0')
with sync_playwright() as w:
    b=w.chromium.launch()
    for width in [360,768,1366]:
        p=b.new_page(viewport=dict(width=width,height=900))
        for country in ['Brazil','Albania']:
            p.goto(origin+'/dossier/'+country.lower())
            h=p.get_by_text('Inside the '+country+' guide',exact=True)
            h.wait_for()
            assert h.count()==1
            p.get_by_text(re.compile(r'December 2026 edition\s*·\s*v1\.0')).first.wait_for()
            fits(p)
            if country=='Albania':
                for i in range(1,7):
                    btn=p.get_by_role('button',name='Enlarge preview page '+str(i),exact=True)
                    image(btn.locator('img'))
                    btn.click()
                    image(p.get_by_role('dialog').locator('img'))
                    p.keyboard.press('Escape')
            p.goto(origin+'/dossiers')
            p.get_by_role('button',name=re.compile('Bundle|Build your own collection',re.I)).first.click()
            choice=p.get_by_role('button',name=re.compile(r'\b'+country+r'\b')).filter(has=p.locator('img')).first
            image(choice.locator('img').first)
            fits(p)
        p.close()
    b.close()
