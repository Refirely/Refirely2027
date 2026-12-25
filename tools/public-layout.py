"""Check the static production output across wide and narrow screens without external requests."""
import os,sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
root=Path('dist').resolve()
def asset(route):
    u=urlsplit(route.request.url)
    if u.netloc!='refirely.com':return route.abort()
    file=(root/u.path.strip('/')).resolve()
    if root not in file.parents and file!=root:return route.abort()
    if file.is_dir():file=file/'index.html'
    if file.is_file():return route.fulfill(path=str(file))
    route.abort()
with sync_playwright() as p:
    name=os.getenv('QA_ENGINE','chromium')
    browser=getattr(p,name).launch(**({'executable_path':'/usr/bin/chromium'} if name=='chromium' else {}))
    errors=[]
    for width in (390,1366):
        page=browser.new_page(viewport={'width':width,'height':860},service_workers='block')
        page.route('**/*',asset)
        for path in ['','dossiers','pricing','delivery-policy','refund-policy','privacy','terms','contact']:
            page.goto('https://refirely.com/'+path,timeout=30000)
            page.locator('body').wait_for()
            page.evaluate('document.fonts.ready')
            info=page.evaluate("""()=>[document.documentElement.scrollWidth,document.body.innerText.length,document.title.length,!!document.querySelector('script[src*="checkout.razorpay.com"]')]""")
            print(name,width,path or 'home',info,flush=True)
            if info[0]>width+1 or info[1]<120 or not info[2] or info[3]:errors.append((width,path))
        page.close()
    browser.close()
    if errors:sys.exit(str(errors))
