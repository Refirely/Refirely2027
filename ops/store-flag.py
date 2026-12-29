"""Patch only the shared card flag in the audited post-Albania build."""
import hashlib,sys,subprocess,urllib.request
from pathlib import Path
sources={'/assets/index-CgjIZ5UD.js':'3038f7ef0d251d30f154b87d75e278b4c31d3091d1927d840d4d8b60a5694a75'}
def patch(path,raw):
 if hashlib.sha256(raw).hexdigest()!=sources[path]:raise ValueError('Hosting changed')
 old=b'Z.jsx(`span`,{"aria-hidden":!0,children:e.flag})'
 new=b'''(v=>{let f=String(v??"").trim(),a=Array.from(f);if(a.length===2&&a.every(x=>x.codePointAt(0)>=127462&&x.codePointAt(0)<=127487))f=a.map(x=>String.fromCharCode(x.codePointAt(0)-127462+97)).join("");if(!/^[a-z]{2}$/i.test(f))return null;return Z.jsx("img",{alt:"","aria-hidden":true,src:"https://flagcdn.com/w80/"+f.toLowerCase()+".png",loading:"lazy",decoding:"async",referrerPolicy:"no-referrer",style:{display:"inline-block",height:"0.88em",width:"auto",verticalAlign:"-0.06em",borderRadius:"0.106em",boxShadow:"0 0 0 1px #162c4814"},onError:x=>{x.currentTarget.style.display="none"}},f)})(e.flag)'''
 anchor=b'className:`info31`,children:[Z.jsxs(`h3`,{children:['
 if raw.count(anchor+old)!=1:raise ValueError('Unexpected heading')
 out=raw.replace(anchor+old,anchor+new)
 if out.replace(new,old)!=raw:raise ValueError('Non-flag difference')
 return out
if __name__=='__main__':
 for path in sources:
  with urllib.request.urlopen('https://refirely.com'+path,timeout=20) as r:out=patch(path,r.read())
  subprocess.run(['node','--input-type=module','--check'],input=out,check=True)
  dest=Path(sys.argv[1])/path[1:]
  dest.parent.mkdir(parents=True,exist_ok=True)
  dest.write_bytes(out)
