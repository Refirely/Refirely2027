"""Run after production verification. Pass changed sitemap paths, or --initial once."""
import argparse
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit

host = 'refirely.com'
origin = 'https://' + host
key = '9bdf380c1d67cdcca4a18a94da089557'
location = origin + '/' + key + '.txt'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--initial', action='store_true')
parser.add_argument('--submit', action='store_true', help='Actually notify IndexNow')
parser.add_argument('paths', nargs='*')
args = parser.parse_args()
if args.initial == bool(args.paths):
    parser.error('Specify either updated paths or --initial')

def fetch(url):
    return subprocess.check_output(['curl','-fsS','--compressed','--max-time','60',url])

if fetch(location) != key.encode():
    raise SystemExit('Live key mismatch')
xml = fetch(origin + '/sitemap.xml')
if xml != (Path(__file__).resolve().parents[1] / 'public/sitemap.xml').read_bytes():
    raise SystemExit('Published sitemap differs from local sitemap')
urls = [node.text for node in ET.fromstring(xml).findall('./{*}url/{*}loc')]
for url in urls:
    parts = urlsplit(url)
    if parts.scheme != 'https' or parts.netloc != host or parts.query or parts.fragment:
        raise SystemExit('Unexpected sitemap URL')
selected = list(dict.fromkeys(urls if args.initial else [origin + p for p in args.paths]))
if not 0 < len(selected) <= 10000 or set(selected) - set(urls):
    raise SystemExit('Check the number and canonical paths of submitted pages')
print('Verified live key and sitemap. Selected',len(selected),flush=True)
if args.submit:
    body = json.dumps(dict(host=host,key=key,keyLocation=location,urlList=selected))
    result = subprocess.check_output(['curl','-sS','--max-time','60','-H',
        'Content-Type: application/json; charset=utf-8','--data-binary','@-','-w',
        '\n%{http_code}','https://api.indexnow.org/indexnow'],input=body,text=True)
    message, code = result.rsplit('\n',1)
    print('IndexNow HTTP',code,message[:300])
    if code not in ('200','202'):
        raise SystemExit(1)
