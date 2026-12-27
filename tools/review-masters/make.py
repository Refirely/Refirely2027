from scan import *
from corrections import correction
routes=json.load(open('../ref/src/data/routeReview.json'))
ranks=json.load(open('../ref/src/data/destinationRanks.json'))
import io,sys
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit,ImageReader
from reportlab.lib.colors import HexColor
from PIL import Image
for k,file in [('B','Outfit-Bold'),('R','Figtree-Regular'),('D','NotoSerif-Bold')]:fm.registerFont(TTFont(k,'../ref/public/fonts/'+file+'.ttf'))
life=json.load(open('../ref/src/data/life.json'))
scenes=open('../Country-Art/scenes').readlines()
warnings=[
'In Portugal, guard your drink. If the climb home feels difficult by day, plan a different return route at night.',
'In Spain, a distraction at a crowded terrace can be a pretext for theft. Keep bags off chair backs and phones off the table.',
'In Thailand, avoid unlabelled spirits. Skip drinks packages if you cannot tell what is in the glass.',
'In Colombia, criminals have used dating apps to arrange robberies. Decline a last-minute move to a private apartment.',
'In Malaysia, avoid unsealed bottles. Share your route while you still have mobile service.',
'In Greece, ask a club for prices before entering. On islands, avoid relying on the last possible ferry.',
'In Mexico, travel risks vary by state. Avoid informal lifts between towns after dark.',
'In Costa Rica, secure valuables before going to a beach or bar. Buy sealed drinks from established venues.',
'In Panama, keep identification secure in crowds. Check local transport restrictions before a late trip.',
'In Italy, watch luggage at stations. If someone offers help at a machine, keep hold of your card.',
'In Ecuador, emergency measures and curfews can change quickly. Read regional advice that day and switch to lunch if necessary.',
'In France, separate a spare payment card from your wallet. Watch for distraction theft at station exits.',
'In Indonesia, avoid informal spirits and unsealed bottles. Order a ride from inside the venue.',
'In Vietnam, avoid unlabelled drinks. Choose the pickup side of a busy road before booking.',
'In the Philippines, watch drinks being prepared. Check island-specific advice before a late crossing.']
def make(i):
 row={**rows[i],**ranks[rows[i]["id"]]};n=row['name'];cid=row['id'];a=life[cid];g=row['guide'];city=row['city'];r=a['ratios']
 d=fitz.open(path(i,n));toc=d.get_toc();ch=[p-1 for l,t,p in toc if l==1]
 ix=next((k for k,s in enumerate(scenes) if s.startswith(n+'|')),None)
 if i<3:
  color,accent=['126040 A23539','A02535 835006','29447A AE3049'][i].split()
  filename=glob.glob('../generated_images/exec-'+['8054a','13e4b','678a2'][i]+'*')[0]
  topic=['Lisbon · Fado','Seville · Flamenco','Bo Sang · Painted umbrellas'][i]
 else:
  color,accent=open('../Country-Art/palette').readlines()[ix].split()[2::3];filename='../Country-Art/'+str(ix)+'.png';topic=scenes[ix].split('|')[5].strip()
 img=Image.open(filename).convert('RGB');w,h=img.size
 art=ImageReader(img.crop((int(w*.022),int(h*.687),int(w*.477),int(h*.98))))
 navy='#182E46';ink='#2B4255';color='#'+color;accent='#'+accent
 def tint(col):return '#'+''.join('%02x'%round(234+v*.08) for v in bytes.fromhex(col[1:]))
 def text(x,y,s,sz=13,font='R',col=ink):
  assert fm.stringWidth(s,font,sz)+x<=590,(cid,s)
  b.setFillColor(HexColor(col));b.setFont(font,sz);b.drawString(x,864-y,s)
 def box(x,y,w,h,col,rad=10):
  b.setFillColor(HexColor(col));b.roundRect(x,864-y-h,w,h,rad,fill=1,stroke=0)
 def para(x,y,s,width,size=13,leading=18):
  for l in simpleSplit(s,'R',size,width):text(x,y,l,size);y+=leading
  return y
 def start(tag,title,desc):
  head.append(title)
  text(46,40,'ReFIREly   /   '+n.upper(),11,'B',color)
  text(380,40,tag,10,'B',accent)
  box(46,57,520,2,color,0)
  text(46,110,title,min(31,510/fm.stringWidth(title,'D',1)),'D',navy)
  assert para(46,144,desc,512,14,19)<208,desc
 def end():
  text(46,837,'CONTENTS   +',10,'B',color);text(209,837,'MASTER    /    PRIVATE REVIEW',10,'B',navy);b.showPage()
 def panels(parts,top=210,bottom=795):
  step=(bottom-top)/len(parts)
  for j,(title,body) in enumerate(parts):
   y=top+j*step;col=[color,accent][j%2];box(46,y,520,step-13,tint(col))
   text(64,y+30,title,16,'B',col)
   size=14
   while len(simpleSplit(body,'R',size,475))*size*1.36>step-63:size-=.2
   assert size>=10.2,(title,body)
   para(64,y+56,body,475,size,size*1.36)
 def page(tag,title,desc,parts):
  start('11'+tag+'    /    SOCIAL LIFE',title,desc);panels(parts);end()
 stream=io.BytesIO();head=[];b=Canvas(stream,pagesize=(612,864))
 start('02    /    DECISION GUIDE','Before you shortlist','Compare retiring here with working remotely. Confirm the immigration route before signing a lease.')
 panels([('Residence and employment',routes[cid]['note']),('Climate and everyday journeys',g[1]+' '+g[6]),('Community and personal safety',g[3]+' '+g[5])])
 end()
 start('02    /    NATIONAL CONTEXT','Reading the evidence','These descriptions use fixed benchmarks. A local insurance quote, lease or connection test can change your decision.')
 for j,(label,value) in enumerate(zip(['Household prices','Health services and spending','Historical safety indicators','Retirement route','Remote work route','Digital access','Climate and air quality','Transport in '+city],[row['factors'][x] for x in [0,1,2,3,4,5,7,8]])):
  y=207+j*46;box(46,y,520,39,tint(color if j%2 else accent));text(61,y+25,label,12,'B',navy);text(392,y+25,value,12)
 para(46,610,'Safety combines WHO estimates of intentional killings (2021) and road deaths (2023). Older national figures can miss rapid changes. '+warnings[i],510,12)
 para(46,716,'Derived by ReFIREly from World Bank WDI, WHO and NASA POWER. Climate uses one location over 2001–2025. Community and social life are described in Chapter 11 without proprietary network scores.',510,12)
 end()
 start('11A    /    COMMUNITY','Finding your circle',city+' is a starting point for a trial stay. Choose a routine you would enjoy even if you went alone.')
 b.drawImage(art,46,864-390,253,181,preserveAspectRatio=True,mask='auto')
 text(318,238,'A conversation starter',15,'B',color)
 para(318,268,topic+'. Ask a cultural centre about a small workshop or performance. Find out how the tradition is taught and whether visitors may take photographs.',241,12.6,17)
 panels([('Your first introduction',a['meet']+' '+g[3]),('Make the second visit easier',g[4]+' Ask when regulars usually arrive. Return at the same time next week and introduce yourself to one person by name.')],413)
 end()
 start('11B    /    DEMOGRAPHICS','Who lives here?','Women per 100 men, nationally. The line marks equal numbers. A country average includes children and can conceal large differences between age groups.')
 for j,(t,v) in enumerate(zip(['All ages','25–34','35–44','45–54','55–64','65+'],r)):
  y=225+j*49;text(46,y+12,t,13,'B');box(144,y,338,14,'#E7EFF2',6);box(144,y,v*2,14,[color,accent][j%2],6);box(343,y-5,2,24,navy,0);text(505,y+12,'%.1f'%v,14,'B',navy)
 panels([('How to read the chart',f'Among adults aged 45–54 the ratio is {r[3]:.1f}, compared with {r[5]:.1f} for people aged 65+. Neither figure describes relationship status, interest in dating or the mix at a particular event.')],536,705)
 para(46,720,'World Bank WDI, 2024. We combined national population shares with five-year age shares for each sex, then rounded to one decimal. SP.POP.TOTL.FE.ZS and SP.POP age series. Adapted under CC BY 4.0.',516,11.8,16)
 end()
 page('C','An invitation that feels easy','A place, a time and an easy way to decline make a first invitation simpler. Start with a public activity in '+city+'.',[
 ('A simple opening',a['meet']+' Try “I’m going again next Saturday. Would you like to join for an hour?” A group invitation can take the pressure off a first meeting.'),
 ('From a screen to a conversation','Keep initial messages on the platform. A brief video call can help establish familiarity. Avoid sharing your hotel, workplace, travel documents or a regular walking route. Choose a staffed meeting place you can leave independently.'),
 ('Agree on the evening','Ask whether it is a date or a group outing. Suggest separate transport and agree how to handle the bill before ordering. A paid meal creates no obligation to continue the evening.')])
 page('C','Dating across cultures','Ask about expectations directly. A person’s nationality tells you little about their boundaries, family commitments or preferred pace.',[
 ('Practical language','Learn the local wording for “separate bills”, “no, thank you” and “I need a taxi”. Save your destination in writing. For a first meeting, choose somewhere quiet enough to hear a reply.'),
 ('If the friendship grows','Discuss how often you want to meet and whether either of you expects exclusivity. If you divide the year between countries, describe that schedule before making plans together.'),
 ('When plans change',g[5]+' If a new acquaintance changes a public plan to a private address, decline and propose the original venue another day. Either person can stop at any point.')])
 page('D','Meeting people after 40','Use these as starting points at any age. Choose by energy, schedule and interests. '+a['mature'],[
 ('40s   /   A week with work in it','Block one predictable evening for an activity near home. '+g[3]+' Tell a new friend when you are usually off work so invitations do not compete with calls across time zones.'),
 ('50s   /   Starting again','Try an activity that does not require bringing a partner. If you are recently divorced or bereaved, decide how much you want to share. It is fine to say that you are looking for company first.'),
 ('60s and beyond   /   A comfortable venue',g[6]+' Call ahead about stairs, toilets and seating. A daytime gathering with a clear finish can be easier to repeat than a late dinner.')])
 page('E','A month of familiar faces','Friendship usually needs several encounters. Give yourself a month to test the pattern before deciding whether '+city+' suits you.',[
 ('Week one   /   One regular place',g[4]+' Ask about the cost for a single visit and whether a newcomer needs to register. Keep the first commitment short.'),
 ('Weeks two and three   /   A small role','Go back twice. Learn two names and introduce people who share an interest. Before volunteering formally, confirm that your immigration status permits the activity.'),
 ('Week four   /   Review the routine','Count the invitations you would genuinely repeat. If the week still feels isolated, change the format or neighbourhood. Keep a regular call home and ask a clinician for support if loneliness starts affecting your sleep or appetite.')])
 page('F','A night out in '+city,'Start with a short outing. '+a['evening']+' is one idea for the itinerary. Opening times and event schedules change.',[
 ('Before you book',g[1]+' Look up the venue’s own programme and verify the address independently. Ask about admission, minimum spend, accessibility and whether the return service is running.'),
 ('At the venue',warnings[i]+' If you suddenly feel unusually tired or disoriented, tell a trusted companion or staff member and seek urgent medical care.'),
 ('Getting home',g[6]+' '+g[5]+' Agree on a pickup point and a backup before your phone battery runs low.')])
 meal=row['c']['costOfLiving']['mealInexpensiveUSD']
 start('11F    /    SPENDING','Four weeks of outings','Use a meal allowance to set a limit for outings. These are examples in US dollars for one person. They exclude transport, tickets and drinks.')
 for j,count in enumerate([1,2,3]):
  y=237+j*86;text(46,y,f'{count} meal'+('s' if count>1 else '')+' a week',14,'B');box(46,y+15,130*count,18,[color,accent,color][j]);text(468,y+30,'$'+format(count*meal*4,'.2f'),15,'B')
 panels([('A four-week example','At $%.2f a meal, two meals each week come to eight meals in four weeks. Use your own receipt to replace this planning amount. Include any applicable service charge.'%meal),
 ('Keep one invitation inexpensive',a['mature']+' Agree on an end time so you can take the planned route home. Check how much of your monthly budget already covers eating out before adding a separate allowance.')],490)
 end()
 page('G','LGBTQ+ life and privacy','Local travel advice is a starting point for a decision about personal safety, housing and privacy.',[
 ('Local context',a['lgbt']+' Check current official travel advice for '+n+' and the specific region. Silence in an advisory cannot establish safety or equal treatment.'),
 ('Meeting someone privately','Review location sharing, photo metadata and notification previews. Ask before sharing someone’s photo or mentioning a relationship in a public group. Keep a separate account for new contacts if your normal profile reveals your home address.'),
 ('For couples moving together','Ask the relevant authority how your relationship is treated for dependent visas, health decisions and succession. Arrange independent legal advice before relying on a marriage or partnership recognised elsewhere.')])
 page('H','When affection turns to pressure','Fraud can begin with ordinary conversation. Act on the request being made, regardless of how long you have been in touch.',[
 ('A sudden emergency','A contact asks for a hospital payment or a fare to visit you. Pause. Use a number you independently obtain to check any institution. Never hand over a banking code, arrange a transfer or accept money to forward.'),
 ('An investment invitation','Someone offers to teach you to trade, then asks you to pay a withdrawal fee. Stop sending money. Do not install screen-sharing software or trust a balance displayed by a site they control.'),
 ('If you already paid','Contact the bank or payment provider immediately and ask whether it can stop the payment. Save receipts, messages and account names. Report the profile and contact local police. Be wary of paid recovery promises.')])
 page('H','Protect your independence','Moving, dating and sharing expenses can happen quickly. Make the important decisions separately, while both people have time to think.',[
 ('A shared lease','Read the contract in a language you understand. Check the owner, deposit terms and your own right to leave. Keep copies of receipts and a separate fund for alternative accommodation.'),
 ('A request for sponsorship',row['route']+' A relationship does not automatically change either person’s status. Before signing a guarantee, ask an independent adviser about its duration and financial consequences.'),
 ('A private exit plan','Keep your passport, bank access and return travel under your own control. If threatened, move to a staffed public place and get help. Save a trusted contact and the emergency number from the healthcare chapter offline.')])
 if os.getenv('ADULT_REVIEW')=='1':
  page('I','Before a late evening','Optional 18+ safety guidance. This page makes no recommendation about a specific establishment.',[('Local limits','An entertainment district does not establish which activities are lawful. Check age limits, venue licensing, photography rules and local restrictions for '+city+'. '+g[5]),('Consent and safety','Everyone involved must be an adult freely able to consent. Leave if anyone seems pressured, intoxicated or unable to leave. Do not confront a suspected exploiter. Contact emergency services from safety if someone is at immediate risk.'),('Decide before entering','Agree on a spending ceiling and confirm the currency, admission and minimum order in writing. Keep control of cards and identification. Leave if anyone asks to retain your passport or insists on an unexplained charge.')])
 start('11J    /    WORKSHEET','My first month in '+city,'Fill these boxes in a PDF reader and save a private copy. Keep names, contact information and banking details out of this worksheet.')
 for j,t in enumerate(['An activity I would return to','A public meeting point and a backup','My limit for four weeks, including transport','How I will get home if plans change','A weekly connection with friends or family','After a month, what would I repeat or change?']):
  y=217+95*j;text(46,y,t,14,'B',color);box(46,y+13,520,52,tint(color))
 text(46,808,'Six editable fields   /   Save a copy to keep your notes.',11,'B',navy)
 end()
 start('14    /    RESEARCH','About these comparisons','Open a source below. National indicators describe populations. A local quote or a current official decision takes priority for your move.')
 sources=[('World Bank · Development Indicators','https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators'),('WHO · Data terms and attribution','https://data.who.int/about/data/terms-and-conditions'),('NASA POWER · Local climatology',rows[i]['sources'][0][1]),('FCDO · Safety in '+n,rows[i]['sources'][2][1]),('FCDO · Medical guidance',rows[i]['sources'][3][1]),('FTC · Romance scams','https://consumer.ftc.gov/articles/what-know-about-romance-scams'),('CC BY 4.0 · Attribution terms','https://creativecommons.org/licenses/by/4.0/')]
 sources.append(('Application guidance · '+n,routes[cid]['url']))
 for j,(t,url) in enumerate(sources):
  y=202+j*56;box(46,y,520,46,tint(color));text(64,y+28,t,14,'B',color);text(493,y+27,'OPEN  +',11,'B',navy)
 para(46,670,'Adapted by ReFIREly. World Bank WDI, 2024 except health spending and air pollution (2023). WHO Global Health Observatory, UHC_INDEX_REPORTED and RS_198 (2023), VIOLENCE_HOMICIDERATE (2021). CC BY 4.0 subject to provider terms. No endorsement implied.',518,11,14)
 para(46,744,'NASA POWER v2.10.2 · MERRA-2, 2001–25. NASA Langley Research Center, funded by NASA Earth Science Division. Reviewed 27 Dec 2026. UK FCDO safety guidance, Open Government Licence v3.0. Prices are planning examples.',518,11,14)
 end();b.save()
 extra=fitz.open(stream=stream.getvalue(),filetype='pdf')
 A,B=ch[10:12];cut=6 if i>=12 else ch[2];resume=cut+3 if i>=12 else cut
 seq=list(range(cut))+['x0','x1']+list(range(resume,A))+['x'+str(j) for j in range(2,len(head)-1)]+list(range(B,len(d)))+['x'+str(len(head)-1)]
 out=fitz.open()
 for doc,l,h in [(d,0,cut-1),(extra,0,1),(d,resume,A-1),(extra,2,len(head)-2),(d,B,len(d)-1),(extra,len(head)-1,len(head)-1)]:
  out.insert_pdf(doc,from_page=l,to_page=h,links=False,final=0)
 assert len(out)==len(seq)
 newch=[seq.index(t if t!=A else 'x2') for t in ch]
 nt=[[l,t,seq.index(p-1)+1] for l,t,p in toc if p-1 in seq]
 for j,title in enumerate(head):
  pos=seq.index('x'+str(j))
  nt.append([1 if j==2 else 2,'Lifestyle, dating and nightlife' if j==2 else title,pos+1])
 nt.sort(key=lambda x:x[2])
 assert len([v for v in nt if v[0]==1])==14
 newlinks=[]
 for k,orig in enumerate(seq):
  p=out[k];repl=[];links=[]
  def red(rect,s='',size=10,col=(.15,.24,.31),font='helv'):
   rect=fitz.Rect(rect);p.add_redact_annot(rect,fill=False)
   if s:repl.append((rect.x0,rect.y1-1,s,size,col,font))
  def uri(rect,url):
   if 'data.worldbank.org/indicator/' in url:url=url.split('?')[0]
   if 'aminhacartadeconducao' in url:url='https://www.gov.pt/en/servicos/trocar-carta-de-conducao-estrangeira-por-portuguesa'
   if 'internations.org' in url or 'wikivoyage.org' in url or 'power.larc.nasa.gov' in url and k!=len(seq)-1:return
   links.append(dict(kind=2,uri=url,**{'from':fitz.Rect(rect)}))
  if isinstance(orig,int):
   for l in d[orig].get_links():
    if 'uri' in l:uri(l['from'],l['uri'])
   if k==1:
    nums=[w for w in p.get_text('words') if w[0]>520 and w[1]<800 and w[4].isdigit()]
    assert len(nums)==14,(n,len(nums))
    for j,w in enumerate(nums):
     red(w[:4],str(newch[j]+1),12,(.08,.27,.32),'hebo')
     links.append({'kind':1,'from':fitz.Rect(42,172+j*43.5,570,211+j*43.5),'page':newch[j],'to':fitz.Point(0,0)})
   if k:
    for block in p.get_text('dict',flags=0)['blocks']:
     for line in block.get('lines',[]):
      s=''.join(z['text'] for z in line['spans']).strip()
      rect=fitz.Rect(line['bbox'])
      changed=correction(cid,s)
      if changed:
       size=min(line['spans'][0]['size'],(560-rect.x0)/fitz.get_text_length(changed,fontsize=1))
       assert size>9,(cid,changed,size)
       p.add_redact_annot(rect,fill=False)
       repl.append((rect.x0,line['spans'][0]['origin'][1],changed,size,(.15,.24,.31),'helv'));continue
      if rect.y0>816 and rect.x0>500 and s.isdigit():red(rect);continue
      if re.search(r'(?i)^(.*?(score|rating|openness|young population|population under 30|median age|warmth|social ease) · [0-9]|[0-9]+ / 100$|Editorial rating$|Country guide rating$)',s):
       hints={'Safety':'Plan a well-lit return route.','Walkability':'Test the route on foot in daylight.','Healthcare':'Confirm insurer and clinic access.','Overall':'Compare the practical details below.','Ease':'Start with a recurring local activity.','Response':'Save emergency contacts offline.','Public':'Check the last departure.','Female':'Choose a staffed pickup point.','Solo':'Share your route with a trusted contact.','Night':'Check lighting and transport before dark.','Warmth':'Ask about local group activities.','Social':'Try a small group before a large event.','Eating':'Ask how dishes are prepared.','Population':'See Chapter 11 for the age breakdown.','Median':'Age mix varies by neighbourhood.','Dating':'Start with a public introduction.','Vegan':'Ask about stock and sauces.','Vegetarian':'Ask about stock and sauces.','Gluten':'Confirm cross-contact precautions.'}
       msg=hints.get(s.split()[0],'')
       if s=='88 / 100':msg='Local routes'
       if s in ['Editorial rating','Country guide rating']:msg='Plan by district'
       red(rect,msg,9);continue
      if s.startswith('Women per 100 men ·'):red(rect,'Women per 100 men (WDI 2024)  /  %.1f'%r[0],10)
      if 'aminhacartadeconducao.imt-ip.pt' in s:red(rect,'gov.pt    /    Driving licence exchange',9)
      if 'Population indicators refer to' in s:red(rect,'Population ratios use World Bank WDI 2024. See Chapter 11 for age groups.',10)
      if 'InterNations' in s and i<12:red(rect,s.replace('InterNations','local groups'),9)
      if i>=12 and k>=newch[13] and re.search('InterNations|Wikivoyage|internations.org|wikivoyage.org',s):red(rect)
  if p.first_annot:p.apply_redactions(images=0,graphics=0)
  for x,y,s,sz,col,fo in repl:p.insert_text((x,y),s,fontsize=sz,fontname=fo,color=col)
  if k:
   p.insert_text((546,840),str(k+1).zfill(3),fontsize=10,fontname='hebo',color=(.12,.23,.31))
   links.append({'kind':1,'from':fitz.Rect(40,817,132,852),'page':1,'to':fitz.Point(0,0)})
  if k==len(seq)-1:
   for j,(_,url) in enumerate(sources):uri((46,202+j*56,566,248+j*56),url)
  if isinstance(orig,int) and not p.first_widget:
   sourcepage=d[orig]
   for field in sourcepage.widgets():
    w=fitz.Widget();w.field_name=field.field_name;w.field_label=field.field_label or field.field_name;w.field_type=field.field_type;w.field_flags=field.field_flags;w.text_fontsize=field.text_fontsize;w.rect=field.rect;p.add_widget(w)
  if k==newch[11]-1:
   for j,title in enumerate(['Activity','Meeting place','Monthly limit','Transport','Connection','Review']):
    w=fitz.Widget();w.field_name=cid+'_social_'+str(j);w.field_label=title;w.field_type=fitz.PDF_WIDGET_TYPE_TEXT;w.field_flags=fitz.PDF_TX_FIELD_IS_MULTILINE;w.text_fontsize=12;w.rect=fitz.Rect(54,232+95*j,558,278+95*j);p.add_widget(w)
  for link in links:p.insert_link(link)
 out.set_toc(nt)
 out.set_metadata({'title':'ReFIREly | '+n+' Master | 2026.12 R2 | Private review','author':'ReFIREly'})
 P('Final').mkdir(exist_ok=True)
 dest='Final/'+cid+'.pdf';out.save(dest,garbage=3,deflate=True);out.close()
 q=fitz.open(dest)
 assert len([w for p in q for w in p.widgets()])==61
 assert [l['page'] for l in q[1].get_links() if l['kind']==1 and l['page']!=1]==newch
 print(n,len(q),newch[10]+1,newch[11],flush=True)
if __name__=='__main__':
 import traceback
 for j in list(map(int,sys.argv[1:])) or range(15):
  try:make(j)
  except Exception:traceback.print_exc()
