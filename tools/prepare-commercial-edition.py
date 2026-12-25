"""Print a private upload plan for separately approved dossier files. Never uploads."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

def plan(country, version, files):
    if country == "portugal" or not re.fullmatch("[a-z][a-z0-9-]{1,63}",country):
        raise ValueError("Use a new destination ID")
    if not re.fullmatch(r"v[0-9]{1,4}\.[0-9]{1,4}",version):
        raise ValueError("Use a version such as v1.0")
    seen=set()
    output={}
    for role, path in zip(("none","preview","contents"),files,strict=True):
        path=path.resolve(strict=True)
        info=subprocess.check_output(["pdfinfo",str(path)],text=True)
        pages=int(re.search(r"^Pages:\s+(\d+)",info,re.M)[1])
        if not re.search(r"^Encrypted:\s+no",info,re.M):
            raise ValueError("Review encryption before staging")
        if not {"none":11<=pages<=1000,"preview":pages==6,"contents":pages==1}[role]:
            raise ValueError("Unexpected page count for "+role)
        digest=hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in seen:
            raise ValueError("Duplicate file")
        seen.add(digest)
        dest=f"gs://refirely2026-private-dossiers/editions/{country}/{version}/{role}/{digest}.pdf"
        output[role]={"pages":pages,"sha256":digest,"destination":dest}
    return output

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("country")
    parser.add_argument("version")
    parser.add_argument("files",nargs=3,type=Path,help="Master, preview, contents in that order")
    args=parser.parse_args()
    print(json.dumps(plan(args.country,args.version,args.files),indent=2))
