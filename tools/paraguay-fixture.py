"""Synthetic inputs for isolated CI only. No customer files or network."""
from reportlab.pdfgen import canvas
from PIL import Image
from pathlib import Path
import sys
folder=Path(sys.argv[1])
art=folder/'test.png'
Image.new('RGB',(960,540),'#194462').save(art)
for role,n in [('none',89),('preview',6),('contents',1)]:
 pdf=canvas.Canvas(str(folder/(role+'.pdf')),invariant=True)
 for i in range(n):
  pdf.drawString(50,770,'TEST Paraguay v1.0 - %s - %d'%(role,i+1))
  pdf.drawString(50,740,'Visitor / temporary residence / permanent residence / MERCOSUR')
  pdf.drawString(50,710,'Remote work - migraciones.gov.py - synthetic test only')
  if i==0:pdf.drawImage(str(art),50,410,480,270)
  pdf.showPage()
 pdf.save()
