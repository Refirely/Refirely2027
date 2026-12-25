"""Verify the private Portugal archive without writing PDFs or printing private paths."""
import hashlib
import io
import re
import subprocess

import requests
import fitz

root = 'https://firestore.googleapis.com/v1/projects/refirely2026/databases/commerce-live/documents/countryResearch/'
session = requests.Session()
session.headers['Authorization'] = 'Bearer ' + subprocess.check_output(
    ['gcloud', 'auth', 'print-access-token'], text=True
).strip()
response = session.get(root + 'portugal', timeout=30)
response.raise_for_status()
row = response.json()['fields']
version = row['version']['stringValue']
archive = row['archive']['mapValue']['fields']
assert archive['version']['stringValue'] == version
entries = archive['objects']['mapValue']['fields']
assert set(entries) == {'master', 'contents', 'preview'}
values = row['values']['mapValue'].get('fields', {})
base = row['country']['mapValue']['fields']
tagline = values.get('tagline', base['tagline'])['stringValue']

for name, entry in entries.items():
    fields = entry['mapValue']['fields']
    key = fields['object']['stringValue']
    assert re.fullmatch('research-review/portugal/' + re.escape(version) + '/[0-9a-f-]{36}/' + name + r'\.pdf', key)
    url = 'https://storage.googleapis.com/refirely2026-private-dossiers/' + key
    with requests.get(url, stream=True, timeout=30, allow_redirects=False) as public:
        assert public.status_code in (401, 403)
    private = session.get(url, timeout=60, allow_redirects=False)
    assert private.status_code == 200
    assert 'private' in private.headers.get('Cache-Control', '')
    assert hashlib.sha256(private.content).hexdigest() == fields['sha256']['stringValue']
    with fitz.open(stream=private.content, filetype='pdf') as pdf:
        text = ' '.join(' '.join(p.get_text() for p in pdf).split())
        assert version in text
        if name != 'contents':
            assert ' '.join(tagline.split()) in text
        print(version, name, len(pdf), 'pages verified')
