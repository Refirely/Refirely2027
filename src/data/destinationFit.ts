import inputs from './pilotWdi.json'
import {six} from './sixReviews'

export const weights = [
 ['Affordability',25,20],['Healthcare',20,10],['Personal safety',15,15],['Residence or work route',15,15],
 ['Connectivity',5,20],['Climate',5,5],['Community',10,10],['Getting around',5,5]
] as const
export const methods=[
 ['Affordability','100 × (1 − household purchasing power conversion factor ÷ official exchange rate), bounded to 0–100. This approximates how far a US dollar stretches against the US household basket. It excludes personal rent and exchange fees.'],
 ['Healthcare','Equal parts physician density and financial protection. Two doctors per 1,000 people earns 100 for density, scaled linearly from zero. Protection is 100 minus the household share of health spending in percent. Specialist quality and expatriate eligibility are outside this measure.'],
 ['Residence or work route','Evidence scale for a one-year move. 0 means no verified dedicated route, 25 a legal framework without confirmed intake, 50 an official category with incomplete conditions, 75 published eligibility and application steps, 100 also requires independently confirmed operational access. This measures documentation, never the likelihood of approval.'],
 ['Connectivity','40% population using the internet, 30% electricity access and 30% fixed broadband penetration. Thirty fixed lines per 100 people earns 100 for penetration, scaled linearly. Electricity access cannot measure outages or a specific connection speed.'],
 ['Personal safety','Compare official warnings on theft, violent crime, transport, hazards and region. A homicide is an intentional killing in this statistical series. The rate per 100,000 residents is background evidence only. Different reporting standards and dates make a single safety ranking misleading.'],
 ['Getting around','Look for pedestrian routes, everyday destinations, alternatives to driving, terrain, heat and crossing hazards. A documented promenade supports a leisure walk. Everyday independence also requires accessible crossings and services along the route.'],
 ['Community','Identify an active network, where it meets and a realistic way to join. A foreign-born population share is context only. It includes returning families and other migrants and cannot count social connections.'],
 ['Climate','Consider seasonal heat, heavy rain, flood exposure and travel disruption. We describe the trade-off since comfort varies with health and personal preference.']
]
export const rule='Multiply each available score by its persona weight, add the results and divide by the covered weight. Round only the final result. Below 60% coverage or without route evidence, withhold the score. A missing indicator never earns zero. Compare only identical sets of factors. A strong total cannot override a missing legal route.'
export const asOf='27 December 2026'
const notes={
 indonesia:{
  routes:[50,50],area:'Sanur',network:'Bali',
  walk:'Sanur’s coastal promenade connects beach hotels and restaurants. Choose the beach side for a level morning walk. In Yogyakarta, the partly pedestrianised Malioboro shopping strip suits errands. Neither corridor guarantees a step-free walk to a clinic.',
  community:'Bali has organised international gatherings and a service club in Nusa Dua. For regular contact, choose one side of the island and join a recurring group there. A Sanur base can make evening trips across southern Bali slow.',
  safety:'Use app bookings and keep valuables away from traffic. In Bali, choose a well-lit return route and an authorised driver after dark. Island transfers can delay urgent treatment. Ambulance 118.',
  climate:'For a coastal home in Sanur, favour raised entrances and a second route out during heavy rain. Compare the shaded inland walk with the exposed beachfront at midday.',
  care:'For frequent specialist visits, start near a referral hospital in southern Bali. A cheaper home on another island can add flights and overnight stays.',
  work:'For overseas employment, start with Immigration’s Remote Worker category. Budget for a second mobile operator and a workspace with backup power.',
  retire:'Start with Silver Hair and Retirement. The official selector lists the category. Age, deposits, sponsor and renewal conditions still need confirmation for the exact route.',
  links:[['Sanur beachfront','https://bali.com/bali/destinations/sanur/'],['Malioboro','https://en.wikivoyage.org/wiki/Yogyakarta'],['Bali network','https://www.internations.org/bali-expats'],['Nusa Dua club','https://www.rotarybali.org/']]
 },
 vietnam:{
  routes:[0,0],area:'Da Nang',network:'Ho Chi Minh City',
  walk:'Da Nang’s Bach Dang promenade is a good river walk. A rental on the west bank avoids crossing a bridge to reach it. Hoi An’s compact centre is better for short shopping trips on foot. Plan around motorbike access and crowded evenings.',
  community:'Ho Chi Minh City has an organised international events network. Choose it for regular professional introductions. For a quieter base in Da Nang, plan around recurring local activities rather than assuming the same network extends to the coast.',
  safety:'Keep a phone away from the kerb and carry bags on the side away from passing bikes. Use booked transport after dark. On the central coast allow for roads closing in floods. Ambulance 115.',
  climate:'In Da Nang, value a dry route to higher ground over a sea view during the rainy season. For Hoi An, compare upper-floor access with the risk of the ground-floor entrance flooding.',
  care:'A city base reduces dependence on transfers for consultations. Ask for a written breakdown of diagnostics, specialist fees and the deposit for admission.',
  retire:'No dedicated pension route verified. An e-visa lasts at most 90 days as issued. A retiree needing a year of certainty should establish another lawful basis before signing a lease.',
  work:'No dedicated remote-work route verified here. The e-visa is an entry document. It cannot establish permission to do paid work for a foreign client.',
  links:[['Da Nang riverfront','https://en.wikivoyage.org/wiki/Da_Nang'],['Hoi An streets','https://en.wikivoyage.org/wiki/Hoi_An'],['Ho Chi Minh City network','https://www.internations.org/ho-chi-minh-city-expats']]
 },
 philippines:{
  routes:[75,25],area:'Dumaguete',network:'Manila',
  walk:'In Dumaguete, Rizal Boulevard offers a waterfront walking route near the centre. Choose a home on the same side of busy roads as your most frequent stops. In Cebu, group errands in a single district to avoid long trips in traffic.',
  community:'Manila offers organised international events and interest groups. Dumaguete’s boulevard is better suited to informal daily contact. Start with Manila if an established professional network matters more than a compact routine.',
  safety:'Street robbery and regional security warnings call for different precautions. Use door-to-door transport at night and keep cash separate. Review the travel advisory for each island before arranging ferries. Emergency number 911.',
  climate:'Typhoons can interrupt ferries, electricity and deliveries. For an island move, prefer a building with water storage and backup power for lifts and essential equipment.',
  care:'If you need regular procedures, compare travel time to a Cebu hospital with the extra cost and uncertainty of a ferry transfer. Include the cost of an accompanying person.',
  retire:'SRRV Classic publishes age bands, deposits and pension evidence. A solo pensioner aged 50 or above should distinguish the USD 15,000 deposit from the USD 800 monthly pension test.',
  work:'Executive Order 86 authorises a remote-work route. Reciprocity and consular coverage matter. Obtain confirmation of intake for your passport before planning around it.',
  links:[['Dumaguete waterfront','https://dumaguete.com/rizal-boulevard/'],['Cebu city context','https://en.wikivoyage.org/wiki/Cebu_City'],['Manila network','https://www.internations.org/manila-expats']]
 }
}
export type Lens='retiree'|'nomad'
const cap=(x:number)=>Math.max(0,Math.min(100,x))
export function calculate(scores:(number|null)[],lens:Lens){
 if(scores.length!==weights.length || scores.some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>100)))throw Error('Invalid factor')
 const w=weights.map(row=>row[lens==='retiree'?1:2])
 const covered=w.reduce<number>((s,v,i)=>s+(scores[i]===null?0:v),0)
 const points=w.reduce<number>((s,v,i)=>s+(scores[i]??0)*v,0)
 return {covered,score:covered>=60&&scores[3]!==null?Math.round(points/covered):null}
}
export function fit(id:string){
 if(!Object.hasOwn(notes,id))return
 const key=id as keyof typeof notes,d=inputs[key],n=notes[key],r=six[key]!
 const price=100*d['PA.NUS.PRVT.PP']/d['PA.NUS.FCRF'],doctors=d['SH.MED.PHYS.ZS'],oop=d['SH.XPD.OOPC.CH.ZS']
 const web=d['IT.NET.USER.ZS'],power=d['EG.ELC.ACCS.ZS'],lines=d['IT.NET.BBND.P2']
 const affordability=cap(100-price),care=(cap(doctors*50)+100-oop)/2,network=.4*web+.3*power+.3*cap(lines*100/30)
 const assess=(lens:Lens)=>calculate([affordability,care,null,n.routes[lens==='retiree'?0:1],network,null,null,null],lens)
 const metrics=[
  ['Affordability',Math.round(affordability),`In 2024 a household basket costing USD 100 in the US cost roughly USD ${price.toFixed(0)} at national average prices. A furnished coastal flat can cost more than this comparison suggests.`],
  ['Healthcare',Math.round(care),`${doctors.toFixed(2)} doctors per 1,000 people in 2021. Households paid ${oop.toFixed(1)}% of health spending directly in 2023. ${n.care}`],
  ['Connectivity',Math.round(network),`In 2024, ${web.toFixed(1)}% used the internet, ${power.toFixed(1)}% had electricity and there were ${lines.toFixed(1)} fixed broadband lines per 100 people. For video calls, favour a wired connection with mobile backup.`],
  ['Personal safety',null,n.safety],
  ['Getting around',null,n.walk],
  ['Community',null,n.community+` International migrants represented ${d['SM.POP.TOTL.ZS']}% of the national population in 2024.`],
  ['Climate',null,n.climate]
 ] as const
 const sources=[...n.links,...Object.keys(d).map(code=>[code,'https://data.worldbank.org/indicator/'+code]),...r.refs.filter(x=>!x.label.includes('WDI')).map(x=>[x.label,x.url])]
 return {...n,metrics,retiree:assess('retiree'),nomad:assess('nomad'),web:Math.round(web),sources,rule,methods,weights,asOf}
}
