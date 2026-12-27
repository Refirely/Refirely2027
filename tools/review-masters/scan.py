import fitz,json,re,pathlib,glob,os
P=pathlib.Path
rows=json.load(open('../Life/in.json'))
def path(i,n):
 return '../Chapter-Review/'+n+'-Master.pdf' if i<3 else '../'+['Clearance/final','Trio/Final','IEF/Final','Life/Final'][i//3-1]+'/'+n+'/'+n+'-Master.pdf'
if __name__=='__main__':
 for i,r in enumerate(rows):
  n=r['name'];d=fitz.open(path(i,n));t=[x[2]-1 for x in d.get_toc() if x[0]==1];print(n,len(d),t[10:12],len(d[1].get_links()),d[1].rect.height,[(j+1,re.findall('numbeo|internations|homicide|female[s]? per|ratio of|nightlife score|dating rating|wiki[vmp]|/ 100|female ratio',p.get_text(),re.I)[:3]) for j,p in enumerate(d) if (j<t[10] or j>=t[11]) and re.search('numbeo|internations|homicide|female[s]? per|ratio of|nightlife score|dating rating|wiki[vmp]|/ 100|female ratio',p.get_text(),re.I)])
  json.dump([l['uri'] for p in d for l in p.get_links() if l.get('uri')],open(r['id']+'.urls','w'))
  open(r['id']+'.txt','w').write('\n'.join(p.get_text() for p in d))
