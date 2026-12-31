import {useEffect, useState} from 'react'
import topics from '../data/countryTopics.json'

const tabs = {'cost-of-living':'cost', visas:'visa', healthcare:'healthcare', retirement:'overview', 'digital-nomad':'overview'} as const
const labels = {'cost-of-living':'Cost of living', visas:'Visas and residency', healthcare:'Healthcare', retirement:'Retirement', 'digital-nomad':'Digital nomad'}
type Key = keyof typeof tabs
const keys = Object.keys(tabs) as Key[]

export function useCountryTopics(id:string, persona:(value:'nomad'|'retiree')=>void) {
  const base='/country/'+id
  const enabled=Object.hasOwn(topics,id+'/visas')
  function current(){
    if (!enabled || typeof window==='undefined') return
    return keys.find(k=>location.pathname===base+'/'+k)
  }
  const [key,setKey]=useState(current)
  const row=key && (topics as Record<string,string[]>)[id+'/'+key]
  useEffect(()=>{
    const sync=()=>{
      const k=current()
      setKey(k)
      if(k==='digital-nomad'||k==='retirement') persona(k==='retirement'?'retiree':'nomad')
    }
    sync()
    addEventListener('popstate',sync)
    return ()=>removeEventListener('popstate',sync)
  },[id])
  useEffect(()=>{
    if(!row)return
    const timer=setTimeout(()=>{
      if(current()!==key)return
      document.title=row[0]
      const url=location.origin+base+'/'+key
      document.querySelector('#canonical-link')?.setAttribute('href',url)
      for(const el of document.querySelectorAll('meta')){
        const tag=el.name||el.getAttribute('property')||el.getAttribute('itemprop')||''
        if(['title','og:title','twitter:title','name'].includes(tag))el.content=row[0]
        if(['description','og:description','twitter:description'].includes(tag))el.content=row[1]
        if(tag==='og:url')el.content=url
      }
      const schema=document.getElementById('schema-jsonld')
      if(schema)schema.textContent=row[3]
    },0)
    return ()=>clearTimeout(timer)
  },[row,key,id])
  function change(tab:string, target?:Key){
    if(!enabled)return
    const k=target||keys.find(x=>tab!=='overview'&&tabs[x]===tab)
    const path=base+(k?'/'+k:'')
    if(path!==location.pathname)history.pushState({...history.state,view:'country-detail',countryId:id},'',path+location.search)
    if(!k&&key)location.reload()
    setKey(k)
  }
  return {change,tab:key&&tabs[key],label:key&&labels[key],
    section:row&&<div dangerouslySetInnerHTML={{__html:row[2]}}/>,
    nav:enabled&&<nav aria-label="Country topics" className="flex flex-wrap gap-2 my-4">{keys.map(k=><a key={k} href={base+'/'+k} className="inline-flex min-h-11 items-center rounded-xl px-3 py-2.5 text-sm font-bold bg-indigo-50 text-indigo-800">{labels[k]}</a>)}</nav>}
}
