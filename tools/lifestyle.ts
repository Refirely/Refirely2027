import {INITIAL_COUNTRIES} from '../src/data/countries'
import {getSoloFemaleCountryProfile} from '../src/data/countrySoloFemaleTravel'
import {getCountryTravelLeisureScore} from '../src/data/countryTravelMobility'
const guidance:Record<string,string>={
 portugal:'US State Department guidance reports no restrictions on consensual same-sex relations.',
 italy:'US State Department guidance confirms legal recognition of same-sex civil unions.',
 france:'US State Department guidance reports no restrictions on same-sex relationships or related events.',
 spain:'FCDO describes a generally tolerant environment.',
 thailand:'FCDO describes generally safe conditions for LGBTQ+ visitors.',
 colombia:'Same-sex activity is legal. Attitudes vary locally.',
 malaysia:'Federal law criminalises same-sex sexual acts. Seek current legal guidance.',
 greece:'Same-sex activity is legal. Check destination-specific guidance.',
 mexico:'Acceptance varies across communities and regions.',
 'costa-rica':'FCDO describes a generally welcoming environment.',
 panama:'Same-sex relationships are legal. Civil recognition is limited.',
 ecuador:'Same-sex relations are legal. Social attitudes vary.',
 indonesia:'Aceh criminalises same-sex activity. Check provincial rules before travel.',
 vietnam:'FCDO describes a generally tolerant environment.',
 philippines:'FCDO describes a generally tolerant environment.'
}
const editorial=(n:number)=>['Requires careful planning','Good with considerations','Very good','Excellent','Exceptional'][[45,65,78,90].filter(t=>n>=t).length]
import {places} from '../src/data/shortlist'
import {getCountryDatingAndLifestyleProfile} from '../src/data/countryDatingAndLifestyle'
import pop from './ranking-input/age2024.json'
import ctx from './ranking-input/contexts.json'
import {writeFileSync} from 'node:fs'
const local:Record<string,string[]>={
 portugal:['Join a Douro walking group, then suggest coffee in Cedofeita.','Porto · live music around Casa da Música','Try a daytime book club before committing to a steep walking route.'],
 spain:['Pair a Turia cycling group with a Spanish conversation exchange.','Valencia · Ruzafa cafés and live sets','Choose a regular garden walk with shaded rest stops.'],
 thailand:['Take a group cooking class and invite classmates to a market lunch.','Chiang Mai · Nimman music cafés','Choose indoor activities during northern smoke season.'],
 colombia:['Try a beginner salsa class with rotating partners and a public café afterwards.','Medellín · Provenza restaurants','Prefer a daytime language exchange. Arrange your own ride home.'],
 malaysia:['Try a heritage walk with a local group before a hawker lunch.','George Town · cafés around Love Lane','A morning museum outing avoids the hottest hours.'],
 greece:['Join a photography walk around the ancient Agora.','Athens · Psiri music venues','Look for a seated evening performance near a metro stop.'],
 mexico:['Start with a group museum visit and a coffee near Plaza Grande.','Mérida · music around Santa Lucía','Plan an early outing and a shaded return route.'],
 'costa-rica':['Join a coffee workshop and arrange a return visit with classmates.','San José · Barrio Escalante dining','Try a daytime theatre tour with a small group.'],
 panama:['Join a waterfront walk and suggest a public lunch.','Panama City · Casco Viejo rooftops','Choose a level stretch of the Cinta Costera before sunset.'],
 italy:['Join a pasta workshop near the historic centre.','Bologna · Pratello aperitivo','A seated language circle makes a relaxed weekly routine.'],
 ecuador:['Start with a group craft workshop near the centre.','Cuenca · Calle Larga music venues','Allow time to adjust to altitude before longer walks.'],
 france:['Choose a market tour with a French conversation group.','Montpellier · Écusson terraces','Try a recurring museum programme near a tram stop.'],
 indonesia:['Try a small group cooking lesson and suggest a public beachfront coffee.','Sanur · beachfront dining','Plan a morning promenade walk with a shaded stop.'],
 vietnam:['Try a shared market tour and a Vietnamese coffee class.','Da Nang · An Thuong cafés','Choose a riverside group walk before evening traffic.'],
 philippines:['Join a campus-area reading circle and suggest a waterfront lunch.','Dumaguete · Rizal Boulevard restaurants','Look for a seated arts event with a prearranged ride.']
}
const grade=['Requires careful planning','Good with considerations','Very good','Excellent','Exceptional']
const out:any={}
for(const p of places){
 const c=INITIAL_COUNTRIES.find(x=>x.id===p.id)!
 const iso=Object.keys(ctx).find(k=>ctx[k as keyof typeof ctx].city===p.city) as keyof typeof ctx
 const x=ctx[iso],a=c.adultEntertainment,apps=getCountryDatingAndLifestyleProfile(c).popularAppsAndVenues
 const [meet,evening,mature]=local[p.id]
 const level=(i:number)=>grade.indexOf(p.factors[i])+1
 const categories=[/club|group|class|workshop|circle/i,/walk|cycl|sport|badminton/i,/coffee|café|market|lunch/i,/art|museum|music|theatre|photo|heritage/i,/language|conversation|exchange/i]
 const copy=[meet,mature,evening,apps,...p.guide].join(' ')
 const options=categories.filter(r=>r.test(copy)).length
 const language=/language exchange|conversation|language class/i.test(copy)?5:/language|class|workshop/i.test(copy)?3:1
 const channels=/bumble|tinder|hinge/i.test(apps)?5:2
 const meal=c.costOfLiving.mealInexpensiveUSD
 const signals=[options,x.events,language,level(6),channels,level(2),meal<=5?5:meal<=10?4:meal<=15?3:meal<=20?2:1]
 const dating=signals.reduce((s,v,i)=>s+v*[25,20,15,15,10,10,5][i],0)/100
 if(!meal||!pop[iso].every(v=>v>0)||signals.some(v=>!v))throw Error(p.id)
 out[p.id]={lgbt:guidance[p.id]||"No specific LGBTQ+ assessment in this source. Seek current local guidance.",late:editorial(getSoloFemaleCountryProfile(c).nightWalkabilityScore),leisure:editorial(getCountryTravelLeisureScore(c)),ratios:pop[iso],meet,evening,mature,climate:c.climate.category,budget:c.costOfLiving.monthlyBudgetSingleUSD,dating:grade[Math.round(dating)-1],night:['Quiet','Low-key','Moderate','Active','Very active'][a.nightlifeScore-1],adult:['Limited','Narrow','Moderate','Broad','Extensive'][a.adultEntertainmentScore-1]}
}
writeFileSync('src/data/life.json',JSON.stringify(out,null,2)+'\n')
