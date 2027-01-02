// Basic Consent Mode. Queue the default locally and load vendors only on opt-in.
let queued=false
const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}
export function defaultConsent(){
 if(queued||typeof window==='undefined')return
 window.dataLayer ||= []
 function queue(..._args:unknown[]){window.dataLayer!.push(arguments)}
 queue('consent','default',denied)
 queued=true
}
export function updateConsent(choice:string){
 defaultConsent()
 const ad=choice==='all'?'granted':'denied'
 window.gtag?.('consent','update',{...denied,analytics_storage:['yes','all'].includes(choice)?'granted':'denied',ad_storage:ad,ad_user_data:ad})
}
export function measuredLocation(){
 const url=new URL(location.pathname,location.origin)
 const params=new URLSearchParams(location.search)
 const keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term']
 if(localStorage.getItem('refirely.measurement.v1')==='all')keys.push('gclid','gbraid','wbraid')
 for(const key of keys){
  const value=params.get(key)
  if(value&&/^[a-zA-Z0-9 ._~-]{1,180}$/.test(value))url.searchParams.set(key,value)
 }
 return url.href
}
