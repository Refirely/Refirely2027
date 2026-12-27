"""Run after npm run build. Check canonical URLs, metadata, social images and JSON-LD."""
import html
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1] / 'dist'
urls = [e.text for e in ElementTree.parse(root / 'sitemap.xml').iterfind('.//{*}loc')]
assert urls and len(set(urls)) == len(urls)
titles, descriptions = set(), set()
for url in urls:
    assert url.startswith('https://refirely.com/')
    path = unquote(urlsplit(url).path)
    file = root / ('index.html' if path == '/' else path.lstrip('/') + '.html')
    head = file.read_text(encoding='utf-8').split('</head>')[0]

    def single(pattern):
        values = re.findall(pattern, head)
        assert len(values) == 1, (url, pattern)
        return html.unescape(values[0]).strip()

    assert 'noindex' not in head.lower(), url
    assert single(r'<link rel="canonical"[^>]*href="([^"]+)"') == url, url
    title = single(r'<title>([^<]+)</title>')
    description = single(r'<meta name="description" content="([^"]+)"')
    assert title and title not in titles, url
    assert description and description not in descriptions, url
    titles.add(title)
    descriptions.add(description)
    for tag, value in [('title', title), ('description', description), ('url', url)]:
        assert single(f'<meta property="og:{tag}"[^>]*content="([^"]+)"') == value, url
    image = single('<meta property="og:image"[^>]*content="([^"]+)"')
    assert image.startswith('https://'), url
    if urlsplit(image).hostname == 'refirely.com':
        assert (root / unquote(urlsplit(image).path).lstrip('/')).is_file(), image
    blocks = re.findall(r'<script [^>]*type="application/ld\+json"[^>]*>(.*?)</script>', head, re.S)
    assert blocks and all(json.loads(data) for data in blocks), url
print(f'Checked {len(urls)} canonical pages')
