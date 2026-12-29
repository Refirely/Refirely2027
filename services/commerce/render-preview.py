"""Render the public six-page sample in an isolated working directory."""
import re, resource, subprocess
from pathlib import Path
from PIL import Image

resource.setrlimit(resource.RLIMIT_AS,(384*1024**2,)*2)
resource.setrlimit(resource.RLIMIT_FSIZE,(24*1024**2,)*2)
resource.setrlimit(resource.RLIMIT_CPU,(12,)*2)
Image.MAX_IMAGE_PIXELS=12_000_000
def run(*cmd):
    return subprocess.check_output(cmd,timeout=12,stderr=subprocess.DEVNULL)
info=run("pdfinfo","preview.pdf")
if not re.search(rb"^Pages:\s+6\s*$",info,re.M) or not re.search(rb"^Encrypted:\s+no",info,re.M):
    raise ValueError("Expected an unencrypted six-page public preview")
def emit(im,name,box,quality):
    im.thumbnail(box,Image.Resampling.LANCZOS)
    im.save(name+".webp",quality=quality,method=3)
for n in range(1,7):
    run("pdftoppm","-f",str(n),"-l",str(n),"-singlefile","-scale-to","1250","-png","preview.pdf","page")
    with Image.open("page.png") as im:
        emit(im,str(n),(1250,1250),86)
        emit(im,"thumb-"+str(n),(320,460),80)
# Only consider wide, high-resolution pictures on the first page.
listing=run("pdfimages","-f","1","-l","1","-list","preview.pdf").splitlines()[2:]
if not 1<=len(listing)<=20: raise ValueError("Review cover")
pixels=0
for line in listing:
    fields=line.split()
    pixels+=int(fields[3])*int(fields[4])
if pixels>12000000: raise ValueError("Oversized cover")
run("pdfimages","-f","1","-l","1","-png","preview.pdf","image")
choices=[]
for path in Path(".").glob("image-*.png"):
    with Image.open(path) as im:
        if im.mode=="RGB" and im.width>=640 and 1.5<=im.width/im.height<=2.6:
            choices.append((im.width*im.height,path))
if not choices: raise ValueError("Missing cover art")
with Image.open(max(choices)[1]) as im:
    emit(im,"cover",(1024,720),86)
    emit(im,"card",(384,280),82)
