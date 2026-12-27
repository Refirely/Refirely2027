// Only first-party guide suggestions. No counts or text from event platforms.
import {places} from '../src/data/shortlist'
import life from '../src/data/life.json'
import {writeFileSync} from 'node:fs'
import ctx from './ranking-input/contexts.json'
const opportunities={
  active:/walk|cycl|sport|badminton|hik|yoga|waterfront|promenade/i,
  culture:/art\b|craft|photo|music|museum|heritage|theatre|concert|reading|book club|dance|salsa/i,
  food:/coffee|café|restaurant|dining|market|lunch|food|cooking|pasta|aperitivo/i,
  learning:/class|lesson|workshop|exchange|language|conversation/i,
  community:/club|associations?|volunteer|conservation|service|professional|cowork|network|international|neighbourhood/i
}
for(const p of places){
 const a=life[p.id]
 const copy=[a.meet,a.evening,a.mature,...p.guide.slice(3,5)].join(' ')
 const row=Object.values(ctx).find(x=>x.city===p.city)!
 const themes=Object.entries(opportunities).filter(([,re])=>re.test(copy)).map(([s])=>s)
 const recurring=[/club|group|circle|association/i,/lesson|class|exchange|language|conversation/i,/workshop|tour|gathering|outing|event|walk/i,/cowork|service|network|volunteer|conservation|professional/i,/regular|week|recurring|repeat/i].filter(re=>re.test(copy))
 Object.assign(row,{events:recurring.length,groups:themes.length,themes})
 row.sources=row.sources.filter(([,url])=>!url.includes('internations.org'))
 if(!themes.length||!recurring.length) throw Error(p.name)
 console.log(p.id,recurring.length,themes.length)
}
writeFileSync('tools/ranking-input/contexts.json',JSON.stringify(ctx,null,2)+'\n')
