import existing from './sixReviews.json'
import additions from './fiveEditions.json'
const master30 = new Set<string>(["hungary", "peru", "czech-republic", "romania", "japan", "south-korea", "taiwan", "india", "guatemala", "el-salvador", "argentina", "turkey", "dominican-republic", "bulgaria", "poland", "south-africa", "sri-lanka", "georgia", "malta", "cambodia"])
const records = {...existing, ...additions}
import type {Country} from '../types'
type Entry = Omit<typeof records.mexico,"checks"|"ratio"|"healthShare"|"homicideRate"|"overview"|"pros"|"tax"> & {ratio?: number | null} & Partial<Pick<typeof records.mexico,"checks"|"healthShare"|"homicideRate"|"overview"|"pros"|"tax">>
export const six:Partial<Record<string,Entry>>=records
export function scenario(id:string){
 const r=six[id]!
 const [rent,food,services,health,meals,other,furnished,desk]=r.limits
 const solo=[rent,food,services,health,meals,other]
 const pair=[rent+200,food*1.7,services+40,health*2,meals*2,other+120].map(Math.round)
 const total=(v:number[])=>v.reduce((a,b)=>a+b,0)
 const single=total(solo), couple=total(pair), work=single-rent+furnished+desk
 return {rent,food,services,health,meals,other,furnished,desk,single,couple,work,
 plan:`Illustrative monthly spending limits in US dollars. Rent, groceries, utilities, health reserve, meals out and other costs in that order. One adult: ${solo.join(' + ')} = ${single}. Two adults: ${pair.join(' + ')} = ${couple}. Remote work replaces rent with ${furnished} for furnished housing and adds ${desk} for a desk, giving ${work}. Get local quotes before relying on any allowance.`}
}
export function applyReview(c:Country):Country {
 const r=six[c.id]
 if(!r)return c
 const edition=master30.has(c.id) ? additions[c.id as keyof typeof additions] : undefined
 const b=scenario(c.id)
 const extra:Partial<Country>=c.id==='italy'?{tagline:'From the limestone streets of Lecce to the hill towns of Tuscany'}:c.id==='ecuador'?{tagline:'Andean cities, Pacific beaches and a dollar-based budget',cons:['Discuss altitude with your clinician before staying in Cuenca','Check current local security alerts and road conditions','Verify backup power before arranging remote work']}:c.id==='france'?{tagline:'Village markets, rail links and southern city life'}:{}
 return {...c, ...(c.id in additions ? {cons:[r.check],tagline:r.landmark,language:additions[c.id as keyof typeof additions].language} : {}), overview:r.overview??c.overview,pros:r.pros??c.pros,...(edition ? {
 capital: c.id==='south-africa'?'Pretoria, Cape Town and Bloemfontein':c.id==='sri-lanka'?'Sri Jayawardenepura Kotte (legislative)':c.capital,
 ...(c.id==='bulgaria'?{currency:'Euro (EUR)',currencySymbol:'€'}:{})
 } : {}),tagline:edition?.landmark ?? (c.id==="panama" ?"From the capital’s waterfront to the highlands of Chiriquí":c.tagline),sources:r.refs,...extra, demographics:{...c.demographics,femalesPer100Males:r.ratio??c.demographics.femalesPer100Males},
 lifestyle:{...c.lifestyle,expatCommunitySize:edition?.social ?? (r.tax?'Check local groups in the chosen city':c.lifestyle.expatCommunitySize),publicHealthcareAccess:c.id==='costa-rica'?r.check:'Verify enrolment, waiting periods and any contribution with the local health authority.',
 healthcareSummary:edition?.checks[5] ?? r.safety}, costOfLiving:{...c.costOfLiving,monthlyBudgetSingleUSD:b.single,monthlyBudgetCoupleUSD:b.couple,
 rent1BedCenterUSD:b.rent,rent1BedOutsideUSD:b.rent-150,utilitiesMonthlyUSD:b.services,healthcareMonthlyUSD:b.health,
 mealInexpensiveUSD:Math.round(b.meals/10),groceriesIndex:0},
 visa:{...c.visa,...(c.id in additions ? {retirementVisaName:r.visa} : {}),...(c.id==='indonesia'?{retirementVisaName:'Silver Hair and Retirement · confirm category'}:c.id==='vietnam'?{retirementVisaName:'No dedicated pension route verified'}:{}),taxStatus:r.tax??c.visa.taxStatus,minimumIncomeUSD:({panama:1000,'costa-rica':1000} as Record<string,number>)[c.id]??0,
 keyRequirements:[r.residence,r.remote],pathwayToPR:r.check},
 topCities:c.topCities.map((x,i)=>({...x,...(c.id==='indonesia' && i===0?{highlight:'Check drainage after rain and the walking route to a pharmacy.'}:{}),...(c.id==='italy'&&i===0?{vibe:'Baroque towns and olive groves',highlight:'Compare local services and year-round transport in each municipality'}:{}),...(edition?.cities[i]?{name:edition.cities[i].name,highlight:edition.cities[i].text,vibe:'Neighbourhood trial'}:{}),monthlyCostUSD:edition?b.single:b.single+[0,150,-100][i%3]}))}
}
export const sixPlans=Object.fromEntries(Object.keys(records).map(id=>{
 const r=six[id]!,b=scenario(id)
 return [id,{checks:r.checks,healthShare:r.healthShare,homicideRate:r.homicideRate,credit:r.landmark+' · ReFIREly',image:'/guide-art/'+id+'-cover.png',licenseName:'AI illustration',license:'',fx:1,sha256:'',visa:r.visa,plan:b.plan,
 note:r.residence+' '+r.check,groceries:b.food,refs:r.refs}]
}))
