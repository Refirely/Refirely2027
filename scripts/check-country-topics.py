"""After npm run build, run with Python Playwright and Chromium. No network requests leave the browser."""
import json,re,shutil
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
countries='thailand portugal spain malaysia vietnam indonesia philippines greece mexico costa-rica'.split()
topics='cost-of-living retirement visas healthcare digital-nomad'.split()
root=Path('dist')
origin='https://refirely.com'
sitemap=(root/'sitemap.xml').read_text()
names=set()
for id in countries:
    for key in topics:
        path='/country/'+id+'/'+key
        page=(root/path[1:] / 'index.html').read_text()
        url=origin+path
        assert sitemap.count('<loc>'+url+'</loc>')==1,url
        assert 'id="canonical-link" href="'+url+'"' in page and 'property="og:url" content="'+url+'"' in page,url
        assert 'data-country-topic="'+key+'"' in page and 'BreadcrumbList' in page
        assert (root/'assets/og/countries'/f'{id}.jpg').exists()
        assert page.count('<h1')==1
        names.add(re.search('<title>(.*?)</title>',page)[1])
        for link in topics: assert 'href="/country/'+id+'/'+link+'"' in page
assert len(names)==50
print('50 unique pages, canonical URLs, social tags, breadcrumbs, links and sitemap passed',flush=True)
def serve(r):
    u=urlparse(r.request.url)
    if u.netloc=='commerce-live-api-795180907285.asia-south1.run.app' and u.path=='/api/catalog':
        return r.fulfill(json={'products':[{'countryId':'thailand','name':'Thailand','revision':1,'pages':104,'version':'v1.0','regular':{'INR':249900,'USD':3499,'EUR':3499},'prices':{'INR':99900,'USD':999,'EUR':999}}]},headers={'Access-Control-Allow-Origin':origin})
    if u.netloc!='refirely.com' or r.request.method!='GET':return r.abort()
    f=root/u.path[1:]
    if f.is_dir():f=f/'index.html'
    if not f.resolve().is_relative_to(root.resolve()) or not f.is_file():return r.abort()
    r.fulfill(path=f)
with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=shutil.which('chromium'))
    for width in [1280,390,768]:
        t=browser.new_page(viewport={'width':width,'height':1000},service_workers='block',reduced_motion='reduce')
        t.set_default_timeout(8000)
        t.route('**/*',serve)
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        for key in topics:
            url=origin+'/country/thailand/'+key
            t.goto(url,wait_until='domcontentloaded')
            t.get_by_text('Share Link',exact=True).first.wait_for()
            if t.get_by_text('Decline',exact=True).count():t.get_by_text('Decline',exact=True).first.click()
            panel=t.locator('[data-country-topic="'+key+'"]')
            panel.wait_for()
            t.wait_for_function('()=>document.querySelector("#canonical-link").href===location.href')
            assert t.url==url,(url,t.url)
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(key,width)
            assert t.locator('h1').count()==1
            if width!=768:
                t.wait_for_timeout(600)
                if key=='cost-of-living':t.screenshot(path=f'/tmp/top-{width}.jpg',quality=88)
                y=t.get_by_text('Overview',exact=True).first.bounding_box()['y']
                t.evaluate('(y)=>window.scrollTo({top:y-(innerWidth<640?198:142),behavior:"instant"})',y)
                t.wait_for_timeout(350)
                t.screenshot(path=f'/tmp/{key}-{width}.jpg',quality=88)
        t.get_by_text('Visas',exact=True).first.click()
        t.locator('[data-country-topic=visas]').wait_for()
        assert t.url.endswith('/visas')
        t.go_back()
        t.locator('[data-country-topic=digital-nomad]').wait_for()
        t.go_forward()
        t.locator('[data-country-topic=visas]').wait_for()
        assert not errors,errors[:2]
        print('Passed',width,flush=True)
        t.close()
