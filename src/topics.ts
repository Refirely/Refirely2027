export const pilotCountries = ['thailand','portugal','spain','malaysia','vietnam','indonesia','philippines','greece','mexico','costa-rica']
export const topics = {
  'cost-of-living': {tab:'cost',label:'Cost of living'},
  retirement: {tab:'overview',label:'Retirement'},
  visas: {tab:'visa',label:'Visas and residency'},
  healthcare: {tab:'healthcare',label:'Healthcare'},
  'digital-nomad': {tab:'overview',label:'Digital nomad'}
} as const
export type Topic=keyof typeof topics
export const keys=Object.keys(topics) as Topic[]
export const topicPath=(id:string,k:Topic)=>'/country/'+id+'/'+k
export function matchTopic(path:string){
  const m=/^\/country\/([a-z-]+)\/([a-z-]+)\/?$/.exec(path)
  if(!m||!pilotCountries.includes(m[1])||!keys.includes(m[2] as Topic))return null
  const key=m[2] as Topic
  return {key,id:m[1],...topics[key]}
}
export function topicMeta(id:string,name:string,key:Topic){
  const [heading,description]={
    'cost-of-living':['Cost of living in '+name,'Compare monthly budgets for one or two people in '+name+', see how rent changes by location and plan for utilities and healthcare.'],
    retirement:['Retiring in '+name,'Explore retirement in '+name+' through local living costs, climate, city choices and the practical trade-offs of settling abroad.'],
    visas:['Visas and residency in '+name,'Compare retirement and remote work routes in '+name+'. Review application evidence, stay limits and where to confirm current requirements.'],
    healthcare:['Healthcare in '+name,'Plan care in '+name+' with information on public services, private appointments, insurance and emergency contacts.'],
    'digital-nomad':['Working remotely in '+name,'Explore '+name+' as a digital nomad. Compare furnished rent, coworking, internet access, visa options and six months of living expenses.']
  }[key]
  const url='https://refirely.com'+topicPath(id,key)
  const crumbs=[['Explore','https://refirely.com/explore'],[name,'https://refirely.com/country/'+id],[topics[key].label,url]]
  return {heading,title:heading+' | ReFIREly',description,canonicalUrl:url,jsonLd:{
    '@context':'https://schema.org','@graph':[
      {'@type':'WebPage',name:heading,url,description},
      {'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
    ]}}
}
