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
  const [panel,setPanel]=useState('overview')
  function apply(k:Key|undefined,tab:string){
    setKey(k)
    setPanel(tab)
    if(k==='digital-nomad'||k==='retirement') persona(k==='retirement'?'retiree':'nomad')
  }
  const row=key && (topics as Record<string,string[]>)[id+'/'+key]
  useEffect(()=>{
    if(!enabled)return
    const sync=(event?:PopStateEvent)=>{
      if(event && (location.pathname===base || current())) window.dispatchEvent(new Event('rf-measurement'))
      const state=event?.state
      apply(current(),state?.countryId===id ? state.countryPanel || 'overview' : 'overview')
    }
    sync()
    addEventListener('popstate',sync)
    return ()=>removeEventListener('popstate',sync)
  },[id])
  function tabKey(tab:string){
    return keys.find(x=>tab!=='overview'&&tabs[x]===tab)
  }
  function link(target?:Key){
    if(!enabled || !target) return {}
    return {href:base+'/'+target,'aria-current':key===target?'page' as const:undefined}
  }
  function change(tab:string, target?:Key){
    if(!enabled)return
    const k=target||tabKey(tab)
    const path=base+(k?'/'+k:'')
    const state={...history.state,view:'country-detail',countryId:id,countryPanel:tab}
    if(path!==location.pathname) history.pushState(state,'',path+location.search)
    else history.replaceState(state,'')
    apply(k,tab)
    window.dispatchEvent(new Event('rf-measurement'))
  }
  return {enabled,key,change,tab:key ? tabs[key] : panel,label:key&&labels[key],
    section:row&&<div dangerouslySetInnerHTML={{__html:row[2]}}/>,
    link, tabKey}
}
