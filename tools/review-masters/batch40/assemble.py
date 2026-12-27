from pathlib import Path as P
s=P('../NextFive/Approval/render.py').read_text().replace('../ref/src/data/fiveEditions.json','../Batch40/records.json').replace('AI illustration','ReFIREly illustration')
s=s[:s.index('layout=local')]+"""capital,pal,scenes,captions,flag=json.load(open('../Batch40/'+cid+'.art'))
dark,main,yellow,red=pal.split()
from PIL import Image
im=Image.open('../Batch40/'+cid+'.png')
src=src.replace("{'croatia':2,'philippines':2,'brazil':10/7}.get(c['id'],1.5)",str(im.width/im.height))
src=src.replace("json.load(open('src/data/guidePalettes.json'))[c['id']]","('#'+dark,'#'+main,'#FAF3DE','#'+yellow,'sun',extra['landmark'],'Retiring or working remotely?')")
src=src.replace('public/guide-art/', '../Batch40/').replace("if c['id'] in json.load(open('src/data/sixReviews.json'))","if True")
"""+s[s.index('layout=local'):]
s=s[:s.index('root=Path')]+"""ix=12
"""+s[s.index("navy='#'+dark"):]
s=s.replace("'../Country-Art/'+str(ix)+'.png'","'../Batch40/'+cid+'-sheet.png'")
s=s[:s.index('def scrub')]+P('payload').read_text()+s[s.index('def add_guides'):]
s=s.replace('for group in extra','for group in extra')
P('render.py').write_text(s)
s=s.replace('layout=local(src',"""if cid=='india':src=src.replace('Retirement & remote work','NRI & FIRE edition').replace('A practical guide to choosing a home and planning your first year','Returning to India, funding retirement and choosing where to live')
layout=local(src""")
a=s.index(" heading('Who lives here?");b=s.index(" start(11,'Your social calendar')")
s=s[:a]+""" if cid=='taiwan':
  heading('Three generations, one route','Population by age is unavailable in the comparable series. Try this accessibility test instead.')
  steps(219,[('A student in Taipei','Time the last train home from a language exchange. Include the walk from the station and identify a staffed alternative if you miss the connection.'),('A working parent in Taichung','Map a school pickup, a food shop and an evening appointment in sequence. Test the route with shopping bags and a realistic time limit.'),('A retired neighbour in Kaohsiung','Try the walk to the light rail at midday. Record the longest stretch without shade and mark a comfortable place to rest.'),('Compare your own week','Repeat each journey in your district. Compare walking time, steps, cost and how often you would make the trip.'),('Meeting people',extra['social'])],107);end()
 else:
"""+''.join(' '+l for l in s[a:b].splitlines(True))+s[b:]
s=s.replace("population='World Bank,", "population='Local access exercises are illustrative. No national age ratios are supplied for Taiwan.' if cid=='taiwan' else 'World Bank,").replace('Read the national age chart alongside the local activities you can join.', 'Consider the local activities you can join.').replace('created with generative AI','drawn with original vector shapes').replace('The ticket examples multiply one fare by 16 and 40.', 'Compare individual fares with a pass for the same route.')
P('render.py').write_text(s)
