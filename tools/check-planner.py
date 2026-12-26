"""Check blank, independent, printable fields in a private staging build."""
import sys,fitz,pathlib,subprocess
for manifest in pathlib.Path(sys.argv[1]).glob('*/*/*/manifest.json'):
 f=manifest.parent
 print(f,flush=True)
 subprocess.run([sys.executable,'tools/check-portugal-index.py',f],check=True)
 for k in ['contents','preview']:
  with fitz.open(f/(k+'.pdf')) as doc:assert not doc.is_form_pdf
 with fitz.open(f/'none.pdf') as doc:
  originals={}
  for p in doc:
   boxes=[]
   for w in p.widgets():
    assert not w.field_value and not w.script and w.field_name not in originals
    assert p.rect.contains(w.rect) and all(not w.rect.intersects(b) for b in boxes)
    boxes.append(w.rect)
    w.field_value='test '+str(len(originals))
    originals[w.field_name]=w.field_value
    w.update()
   if boxes:assert len(boxes)==11
  assert len(originals)==55
  with fitz.open(stream=doc.tobytes(),filetype='pdf') as reopened:
   assert originals=={w.field_name:w.field_value for page in reopened for w in page.widgets()}
 print('55 fields passed',flush=True)
