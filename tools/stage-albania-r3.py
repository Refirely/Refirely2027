"""Operator fallback for approved Albania R3 only. Default read-only.
Run in an authenticated Google Cloud Shell with pdfinfo and the three approved
PDFs in Master, Preview, Contents order. --stage permits immutable writes only.
Does not modify IAM, Firestore, publication state or payment settings.
"""
import argparse
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import urllib.request

PROJECT = 'refirely2026'
DOC = ('https://firestore.googleapis.com/v1/projects/refirely2026/databases/'
       'commerce-live/documents/commerceProducts/albania')
ROLES = [('none','sha256',11644045),('preview','previewSha256',1472018),
         ('contents','contentsSha256',54845)]

def check(ok, reason):
    if not ok:
        raise SystemExit(reason)

def draft():
    token = subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    request = urllib.request.Request(DOC,headers={'Authorization':'Bearer '+token,
                                                 'x-goog-user-project':PROJECT})
    with urllib.request.urlopen(request,timeout=30) as response:
        fields = json.load(response)['fields']
    check(fields['revision']['integerValue']=='3','Revision changed')
    d = fields['draft']['mapValue']['fields']
    check(d['countryId']['stringValue']=='albania' and d['version']['stringValue']=='v1.0'
          and d['pages']['integerValue']=='114' and d['rightsApproved']['booleanValue'] is True,
          'Unexpected edition or rights state')
    return d

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf',nargs=3,type=Path)
    parser.add_argument('--stage',action='store_true')
    args=parser.parse_args()
    saved=draft()
    with tempfile.TemporaryDirectory() as root:
        paths=[]
        for (role,key,size),source in zip(ROLES,args.pdf,strict=True):
            data=source.read_bytes()
            check(len(data)==size and data.startswith(b'%PDF-') and data.rstrip().endswith(b'%%EOF')
                  and hashlib.sha256(data).hexdigest()==saved[key]['stringValue'],
                  'Archive mismatch for '+role)
            path=Path(root)/(role+'.pdf')
            path.write_bytes(data)
            paths.append(path)
        plan=runpy.run_path(str(Path(__file__).with_name('prepare-commercial-edition.py')))['plan']
        objects=plan('albania','v1.0',paths)
        check(objects['none']['pages']==114,'Master page count changed')
        print('All three files match the saved revision and page counts.')
        if not args.stage:
            return
        cli=['gcloud','--project='+PROJECT,'storage']
        for (role,key,_),path in zip(ROLES,paths,strict=True):
            check(draft()==saved,'Draft changed during staging')
            uri=objects[role]['destination']
            result=subprocess.run(cli+['cp','--if-generation-match=0','--content-type=application/pdf',
                                       '--cache-control=private,no-store',str(path),uri],
                                  capture_output=True)
            if result.returncode:
                print('Create did not succeed. Checking for an identical existing object.')
            data=subprocess.check_output(cli+['cat',uri])
            check(hashlib.sha256(data).hexdigest()==saved[key]['stringValue'],'Readback failed')
            print(role,'verified with operator access')
        check(draft()==saved,'Draft changed. Do not publish.')
        print('Verify service read access and publish separately via the authenticated admin panel.')

if __name__=='__main__':
    main()
