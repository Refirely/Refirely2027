import React from 'react'
import {ArrowRight,BookOpen} from 'lucide-react'
import {useReleases} from './CommercialCatalog'
import {useApp} from '../context/AppContext'
import {funnel} from '../utils/growth'
export function GuideLink({ids=[],saved,code}:{ids?:string[],saved?:boolean,code?:string}){
 const {savedCountryIds,countries,dossierStoreSettings}=useApp()
 const {items,paused,state}=useReleases()
 const source=saved?savedCountryIds:code?countries.filter(c=>c.code===code).map(c=>c.id):ids
 const picks=[...new Set(source)].filter(k=>items.has(k)&&!paused.includes(k)).slice(0,10)
 if(state!=='ready'||!dossierStoreSettings.storefrontEnabled||!picks.length)return null
 const single=picks.length===1
 const label=single?'Preview the '+items.get(picks[0])!.name+' Master guide':'Build a bundle with '+picks.length+' selected guides'
 return <a className="inline-flex max-w-full items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-50 to-indigo-50 border border-indigo-100 px-4 py-3 my-2 text-sm font-bold text-indigo-800 hover:underline" href={single?'/dossier/'+picks[0]+'#inside-guide':'/dossiers?bundle='+picks.join(',')} onClick={()=>funnel('guide_click',single?picks[0]:'collection')}><BookOpen size={17} aria-hidden/>{label}<ArrowRight size={16} aria-hidden/></a>
}
