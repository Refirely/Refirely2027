"""Render private reviews with the same layout primitives and sample builder as Portugal."""
from pathlib import Path
import json,sys
src=Path('tools/portugal-atlas.py').read_text()
cid=json.load(open(sys.argv[1]))['country']['id']
if cid=='costa-rica':src=src.replace('data=json.load(open(sys.argv[1]))',"data=json.loads(open(sys.argv[1]).read().replace('₡','CRC'))")
if cid in ('philippines','vietnam'):src=src.replace("'malaysia':2","'philippines':2,'malaysia':2").replace("data=json.load(open(sys.argv[1]))","data=json.loads(open(sys.argv[1]).read().replace('₱','PHP ').replace('₫','VND '))")
extra=json.load(open('src/data/sixReviews.json')).get(cid)
name=cid.replace('-',' ').title()
currency=extra['currency'] if extra else {'spain':'EUR','colombia':'COP','malaysia':'MYR','greece':'EUR','thailand':'THB'}[cid]
def local(s):
 return s.replace('PORTUGAL',name.upper()).replace('Portugal',name).replace('portugal',cid).replace('in Portuguese','in the local language').replace('winter visit','trial stay').replace("'EUR'",repr(currency)).replace("'euros'","'local currency'").replace('Two ways to live on the Atlantic','Retiring or working remotely?').replace('Lisbon by Deensel  /  Crop  /  CC BY 2.0','ReFIREly').replace("b.linkURL('https://creativecommons.","#b.linkURL('https://creativecommons.").replace("b.linkURL('https://commons.","#b.linkURL('https://commons.")
layout=local(src[:src.index('def prepare()')])
if extra:layout=layout.replace("'ReFIREly',9,white","('SAMPLE' if sample else 'PRIVATE REVIEW'),9,white")
layout=layout.replace(" #b.linkURL('https://creativecommons.", """ txt(46,846,author if extra or cid=='colombia' else author+'   /   Wikimedia Commons   /   cropped photo',9,white,'Body',width=390)
 txt(566,846,lic,9,white,'Bold','right')
 if photo:b.linkURL(photo,(46,10,440,29),relative=0,thickness=0)
 if licurl:b.linkURL(licurl,(460,10,570,29),relative=0,thickness=0)
 #b.linkURL('https://creativecommons.""")
exec(layout[:layout.index('def illustration(')]+layout[layout.index('def country_flag('):])
# Country-led chapter panels. No destination-specific artwork is inherited.
def illustration(y,idx):
 a,t=palette[(idx-1)%4]
 box(0,y,612,173,t)
 cities=[v['name'].split(' (')[0] for v in c['topCities'][:3]]
 dishes=[v['name'] for v in data['countryFoodAndGastronomy']['nationalDishes'][:3]]
 if not dishes:dishes={'panama':['Sancocho','Carimañolas','Arroz con pollo'],'france':['Ratatouille','Cassoulet','Galettes'],'ecuador':['Locro de papa','Bolón de verde','Encebollado'],'greece':['Spanakopita','Fasolada','Moussaka'],'colombia':['Arepas','Ajiaco','Bandeja paisa']}[cid]
 labels={7:('Money in '+name,[currency,'Transfer fees','Net deposit']),8:('A care plan for '+name,['Clinic','Pharmacy','Hospital']),9:('Dishes to explore in '+name,dishes),10:('Places to compare in '+name,cities),11:('Meeting people in '+name,['Local groups','Shared interests','Public venues'])}
 title,items=labels[idx]
 assert len(items)==3
 txt(306,y+32,title,16,navy,'Display','center')
 for j,label in enumerate(items):
  x=119+187*j;v=y+87
  dot(x,v,35,white)
  if idx==7:
   dot(x,v,27,gold);dot(x,v,23,white);txt(x,v+5,[currency,'%','+'][j],14,a,'Bold','center')
  elif idx==8:
   b.setLineWidth(3);b.setStrokeColor(col(a));b.circle(x,H-v,22,fill=0,stroke=1)
   line(x-28,v,x-10,v,a,3);line(x-10,v,x-4,v-12,a,3);line(x-4,v-12,x+3,v+13,a,3);line(x+3,v+13,x+10,v,a,3);line(x+10,v,x+28,v,a,3)
  elif idx==9:
   dot(x,v,26,a);dot(x,v,23,white);dot(x,v,18,t)
   for k in range(5):dot(x+10*cos(k*1.26),v+10*sin(k*1.26),5,[terra,teal,gold][(k+j)%3])
  elif idx==10:
   poly([(x-16,v-2),(x+16,v-2),(x,v+25)],a);dot(x,v-6,17,a);dot(x,v-6,7,white)
  else:
   for k in [-1,1,0]:
    h=v+6*(k==0);cc=teal if k else navy
    dot(x+k*16,h-11,8,cc);box(x+k*16-10,h,20,16,cc,7)
  txt(x,y+148,label,12,navy,'Bold','center',164)

if extra:
 ignore.update(['groceriesIndex','minimumIncomeUSD','remoteWorkVisaIncomeUSD','allowedToWork','processingMonths'])
ignore.difference_update(['typicalCostUSD','incomeThresholdUSD','rating','type','severity','category'])
if extra:ignore.add('incomeThresholdUSD')
clearing=cid in ('colombia','greece','malaysia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines')
if clearing:
 ignore.update(['travelMedicalInsuranceRecommendation','powerAndBackupStability','minimumIncomeUSD','incomeThresholdUSD','remoteWorkVisaIncomeUSD','averageMonthlyFxCostOn3000USD','fintechCostOn3000USD','refNum','verifiedInternetMbps','safetyRating','walkabilityScore','youngPopulationPercent','medianAge'])
if clearing:
 aliases.update(femalesPer100Males='Females per 100 males (World Bank, 2024)',avgRent1BedUSD='One-bedroom scenario',avgRent2BedUSD='Two-bedroom scenario')
review=data.get('review',{})
if clearing:
 ignore.update(['overallScore','easeScore','easeVerdict','responseReliabilityScore','responseVerdict','headlineVerdict','eatingOutHygieneScore','publicTransitScore','socialEaseRating','warmthScore','nightlifeScore','adultEntertainmentScore','rideshareReliabilityVerdict','healthcareScore','safetyScore','femaleSafetyScore','soloFemaleSafetyScore','nightWalkabilityScore','nightWalkabilityVerdict','safetyVerdict','streetHarassmentLevel','whyGenericScoresMissTheMark','datingRating'])

info=json.load(open('src/data/guideCredits.json')).get(cid)
if extra:
 author,lic,photo,licurl=extra['landmark']+' · ReFIREly','AI illustration','',''
elif info:
 author,lic,photo,licurl,_=info
elif review:
 photo,author,lic,licurl=map(review.get,['image','credit','licenseName','license'])
else:
 photo,author,lic,licurl='https://commons.wikimedia.org/w/index.php?title=File:Railay_Beach_5.jpg&oldid=1312103811','Railay Beach 5 · kallerna','CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'
if cid=='thailand':
 import uharfbuzz
 for style,file in [('Thai','Regular'),('ThaiBold','Bold')]:
  pm.registerFont(TTFont(style,'/usr/share/fonts/truetype/noto/NotoSansThai-'+file+'.ttf',shapable=True))
 plain_text=txt
 def runs(text,font):
  return [(s,('ThaiBold' if font in ['Bold','Display'] else 'Thai') if '\u0e00'<=s[0]<='\u0e7f' else font) for s in re.findall(r'[\u0e00-\u0e7f]+|[^\u0e00-\u0e7f]+',str(text))]
 def measure_text(text,font,size):
  return sum(pm.stringWidth(s,f,size) for s,f in runs(text,font))
 def txt(x,y,t,size=12,color=ink,font='Body',anchor='left',width=None):
  if not re.search(r'[\u0e00-\u0e7f]',str(t)):return plain_text(x,y,t,size,color,font,anchor,width)
  length=measure_text(t,font,size)
  if width and length>width:size*=width/length;length=width
  x-={'left':0,'right':length,'center':length/2}[anchor]
  for part,face in runs(t,font):
   b.setFont(face,size);b.setFillColor(col(color))
   b.drawString(x,H-y,part,shaping=face.startswith('Thai'))
   x+=pm.stringWidth(part,face,size)
 def wrap(t,w,sz=12,font='Body'):
  if not re.search(r'[\u0e00-\u0e7f]',str(t)):return simpleSplit(str(t),font,sz,w)
  rows=[];row=''
  for word in str(t).split():
   new=(row+' '+word).strip()
   if row and measure_text(new,font,sz)>w:rows.append(row);row=word
   else:row=new
  return rows+[row]

fit=data.get('fit')
if fit:
 ignore.update(['expatCommunitySize','verifiedInternetMbps','internetSpeedMbps','internetReliability','difficultyRating'])
def build(entries):
 global b,toc
 import io
 b=Canvas(output if entries else io.BytesIO(),pagesize=(W,H),pageCompression=1)
 b.setTitle(name+' Master v1.0 | ReFIREly');b.setAuthor('ReFIREly');toc=[]
 cover();contents(entries)
 special('Two ways to live in '+name,'Illustrative limits in US dollars. City amounts are spending tests, not market rents. Get dated quotes before committing.' if extra or clearing else 'Use these monthly estimates as starting points in US dollars. Compare like for like before choosing a long lease or furnished stay.',1,'Compare the costs of retirement and working remotely')
 stats(202,[('Retiree',money(single),'One adult per month'),('Remote worker',money(burn),'One adult per month'),('Couple',money(pair),'Retirement budget')])
 txt(46,355,'Compare monthly plans',18,navy,'Display')
 bars(391,[('One retiree',single),('Remote worker',burn),('Retired couple',pair)])
 steps(575,[('Choose a neighbourhood','Get a written quote for your dates. Ask which utilities, taxes and service charges are included.'),('Compare the annual costs','Set aside '+money(single*12)+' for twelve months on the single retirement plan or '+money(burn*12)+' on the remote work plan, before one-off costs.'),('Leave room for change','Test your plan with rent 10% higher. Check whether your income would still cover medical care and a flight home.')],78);end()
 def section(i,title,desc,arr):
  article(i,title,arr,desc,desc)
 section(2,'Getting your bearings','Climate, local life and a shortlist of cities',pairs(overview=c['overview'],capital=c['capital'],language=c['language'],currency=c['currency'],climate=c['climate'],localLife=c['lifestyle'],advantages=c['pros'],tradeOffs=c['cons'],cities=c['topCities']))
 if fit:
  start(2,'Destination fit')
  heading('Destination fit','Start with the route that fits your plans. The two residence rows are alternatives. Each profile uses nine factors. Ratings describe conditions, not your personal eligibility.')
  for i,(title,value) in enumerate(zip(['Everyday prices','Health coverage and spending','Personal safety indicators','Retirement route','Remote work route','Digital access','International networks','Climate and air quality','Getting around · '+fit['city'],'Social group variety'],fit['factors'])):
   y=207+i*40
   box(46,y,520,34,palette[i%4][1],8)
   txt(60,y+22,title,11,navy,'Bold')
   txt(550,y+22,value,11,ink,'Body','right')
  steps(639,[('Residence and work',fit['route']),('Daily life in context',fit['guide'][6])],step=78)
  end()
  article(2,'Everyday decisions',[(t,[v]) for t,v in zip(['Seasonal trade-offs','Legal route','Local networks','Social life','Personal security','Daily journeys'],fit['guide'][1:])],fit['guide'][0])
  article(2,'Reading the ratings',[
   ('Costs and healthcare',['World Bank household price levels compare purchasing power. WHO essential service coverage and household spending describe health systems. Neither predicts insurance eligibility or premiums.']),
   ('Safety and mobility',['WHO estimates of intentional killings (2021) and road deaths (2023) describe national risks. Recent reported counts may differ. Local transport reflects options in '+fit['city']+', not pavement quality.']),
   ('Community and social life',['International migrant share and activity on one network suggest opportunities for introductions. Group variety cannot predict how welcome you will feel.']),
   ('Air, weather and connectivity',['NASA POWER monthly temperatures for '+fit['city']+' (2001–2025) sit alongside national fine particle exposure. Internet use, power access and fixed subscriptions cannot predict a specific connection.']),
   ('Comparison online',['Exceptional, Excellent, Very good, Good with considerations and Requires careful planning are fixed editorial bands. An unresolved route is left unrated. See refirely.com/methodology for the comparison approach.'])],'Evidence adapted from World Bank WDI, WHO, NASA POWER and the sources in the directory. Private review.')
 if clearing:article(2,'National indicators',pairs(healthSpending=review['healthShare']+' of current health expenditure was paid out of pocket by households in 2023. Your bill depends on treatment and cover. This figure does not measure hospital quality.',personalSafety='No recent homicide observation in this series. Check current district and route advice.' if cid=='vietnam' else review['homicideRate']+' intentional homicides per 100,000 residents in '+('2022' if cid=='indonesia' else '2023')+'. This national measure cannot predict safety for a particular neighbourhood or a solo traveller.',sources='WHO and UNODC via World Bank World Development Indicators. SH.XPD.OOPC.CH.ZS and VC.IHR.PSRC.P5. Rounded by ReFIREly. CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/'))
 section(3,'Entry and residence','Visas, eligibility and permitted activities',pairs(residence=c['visa'],entryOptions=data['visas'],ageRules=data['countryDossierDetails'].get('ageEligibilityGuide',[])))
 special('Retirement and FIRE','These examples use the country budget for one adult. They exclude tax, portfolio fees and changes in purchasing power.',4,'Monthly expenses, annual spending and savings targets')
 stats(204,[('Month',money(single),'Single adult'),('Year',money(single*12),'Twelve months'),('Stress test',money(single*13.2),'Annual cost plus 10%')])
 txt(46,353,'Savings to fund one year’s spending repeatedly',17,navy,'Display',width=520)
 bars(390,[(f'{v}% withdrawal',round(single*1200/v)) for v in (3,3.5,4)])
 steps(570,[('Subtract reliable income','Deduct annual pension income after tax from annual spending. Divide the gap by the withdrawal rate as a decimal.'),('Check the risk','These are illustrations, not guaranteed returns. A market decline early in retirement could reduce your options.'),('Plan for irregular expenses','Budget separately for medical treatment, travel, deposits and permits.')],78);end()
 article(4,'Monthly spending limits' if extra else 'Monthly price examples',blocks(cost,'Budget in US dollars'),'Compare individual prices with local quotes before signing a lease.')
 if extra:article(4,'Local checks before a lease',pairs(**{x['name']:x['text'] for x in extra['cities']},priceChecks=extra['costCheck']))
 if review:article(4,'Your spending limits in USD' if extra else 'Budget in '+currency,pairs(localCurrencyPlan=review['plan'],eligibility=review['note']))
 if clearing:
  rent,route,localRule,insurance=review['checks']
  article(4,'Check your assumptions',pairs(rentalEvidence=rent,residence=route,localRules=localRule,medicalCover=insurance))
 if extra:article(4,'How to test the budget',pairs(annualLease='Collect three current offers with the same lease length, floor area and furnishing. Compare the all-in monthly payment.',cityExamples='City amounts apply a zero, plus 150 or minus 100 US dollar test to one shared plan. Neighbourhood amounts vary the housing allowance in increments of USD 100. They do not rank areas by price.',food='Allow ten casual meals each month. The food chapter uses multiples of that per-meal limit for other choices. Replace these limits with actual menus.',health='Set aside a separate medical reserve. Premiums vary with age, benefits and underwriting. Request personal quotes before moving.'))
 special('Working remotely','Runway measures how long your savings can cover expenses if work pauses. Reserve money for deposits and emergencies separately.',5,'Remote work budget, connectivity and cash runway')
 stats(205,[('Monthly plan',money(burn),'One remote worker'),('Furnished rent',money(n['furnishedShortTermRentUSD']),'Monthly estimate'),('Coworking',money(n['coworkingMonthlyUSD']),'Monthly estimate')])
 txt(46,355,'How much cash buys time?',19,navy,'Display');bars(394,[(str(v)+' months',v*burn) for v in (1,3,6)])
 steps(575,[('Test the connection','Run a video call from your desk during working hours. Check upload speed, noise and mobile coverage.'),('Check permission to work','Confirm that your immigration status allows your actual work arrangement and ask your employer about local obligations.'),('Price a backup','Find a workspace near home with reliable power and a private room for client calls.')],78);end()
 article(5,'Your working week',blocks(n,'Remote work'))
 for i,k,title,desc in [(6,'HousingAndRentals','Finding a home','Neighbourhoods, leases and deposits'),(7,'FinancesAndTaxes','Banking and taxes','Accounts, transfers and tax residence'),(8,'Healthcare','Healthcare and emergencies','Medical care, insurance and emergency contacts'),(9,'FoodAndGastronomy','Food and daily routines','Local dishes, meal times and dietary needs'),(10,'TravelMobility','Travel and safety','Getting around and travelling independently'),(11,'ExpatReception','Lifestyle, dating and nightlife','Community, relationships and personal safety')]:
  if i>=7:
   special(title,desc,i,desc);illustration(194,i)
   tips={7:['Compare the amount received after fees on the same transfer.','Ask what proof of address the bank accepts.','Keep a calendar of days spent in each tax jurisdiction.'],8:['Locate the nearest emergency department before you need it.','Confirm whether your insurer pays the hospital directly.','Carry a list of medicines with generic names and doses.'],9:['Try a local market and record what a weekly basket costs.','Learn how to explain allergies in the local language.','Check opening hours before planning a late meal.'],10:['Map your route home after the final train or bus.','Save a copy of your address offline.','Check fares and payment methods before you travel.'],11:['Join a regular activity where you can meet the same people.','Meet new contacts in public and arrange your own transport.','Keep financial and identity documents private.']}[i]
   steps(442,list(zip(['Before you arrive','During your first week','For the longer term'],tips)),109);end()
   article(i,{7:'Managing your money',8:'Finding care',9:'Eating locally',10:'Local transport',11:'Neighbours and community'}[i],blocks(data['country'+k],title))
  else:section(i,title,desc,blocks(data['country'+k],title))
  if i==8 and extra:article(8,'Before an emergency',pairs(emergencyNumber=extra['emergency'],planning=extra['safety']))
  if i==8:article(i,'Getting urgent help',blocks(data['countryEmergencyHelp'],'Emergency help'))
  if i==10:article(i,'Solo travel',blocks(data['countrySoloFemaleTravel'],'Solo travel'))
  if i==11:
   life=data.get('life')
   if life:
    ignore.update(['datingRating','nightlifeScore','adultEntertainmentScore','femalesPer100Males','youngPopulationPercent'])
    start(11,'Social life')
    heading('Finding your circle','A first week in '+fit['city']+'. These are suggested outings. National demographics do not tell you who is single or interested in dating.')
    steps(198,[('Meeting people',life['meet']),('A relaxed pace for later life',life['mature']),('After dark  /  '+life['night'],life['evening']+'. '+fit['guide'][5])],step=80)
    txt(46,460,'Women per 100 men',18,navy,'Display')
    for j,(age,r) in enumerate(zip(['All ages','25–34','35–44','45–54','55–64','65+'],life['ratios'])):
     y=482+j*32
     txt(46,y+11,age,11,ink,'Bold')
     box(146,y,340,12,'#E9EFF2',5)
     box(146,y,2*r,12,palette[j%4][0],5)
     box(345,y-2,2,16,navy,0)
     txt(558,y+11,'%.1f'%r,12,navy,'Bold','right')
    txt(46,691,'Vertical line = equal numbers. National figures for 2024, rounded.',11,ink,'Body')
    txt(46,718,'World Bank WDI  /  SP.POP.TOTL.FE.ZS and five-year age shares by sex.',10,muted,'Body')
    txt(46,738,'Adapted by ReFIREly under CC BY 4.0. Evening labels are editorial estimates.',10,muted,'Body')
    txt(46,772,'Meet in public, arrange your own transport and decline requests for money.',11,navy,'Bold')
    end()
   article(i,'Dating and relationships',pairs(population=c['demographics'],dating=data['countryDatingAndLifestyle']))
   article(i,'Nightlife and adult entertainment',blocks(c['adultEntertainment'],'Evening plans') if data.get('adultOptIn') else pairs(evening=life['evening'] if life else c['adultEntertainment']['nightlifeVibrancy'],safety='Confirm opening hours and a safe ride home. Adults can opt into the separate 18+ local guidance.'))
 section(12,'Questions before you move','Practical questions from the country guide',blocks(data['countryFaqs'],'Questions'))
 for i in range(5):form(i)
 refs=data['countryDossierDetails']['references'] if extra or clearing else data['countryDossierDetails']['references']+[dict(domain='Further reading',title=r['label'],url=r['url']) for r in review.get('refs',[])]
 if fit:
  refs=list(refs)+[dict(domain='Destination fit',title=label,url=url) for label,url in fit['sources'] if not any(r['url']==url for r in refs)]
 for j in range(0,len(refs),7):
  start(14,'Source directory','Research links and planning assumptions' if not j else None)
  heading('Source directory','Select a source to open it. Confirm current requirements before acting on an estimate or rule.')
  for k,r in enumerate(refs[j:j+7]):
   y=211+84*k;box(46,y-20,520,74,palette[k%4][1],9);txt(59,y,r['domain'],10,teal,'Bold',width=490);txt(59,y+21,r['title'],12,navy,'Bold',width=490);txt(59,y+41,r['url'].split('/')[2],10,blue)
   b.linkURL(r['url'],(46,H-y-54,566,H-y+20),relative=0,thickness=0)
  end()
 b.save();return toc
entries=build([])
assert len(entries)==14 and build(entries)==entries
exec(local(src[src.index('def free_downloads()'):]))
