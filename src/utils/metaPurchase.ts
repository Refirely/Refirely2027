type Order={id:string,amount:number,currency:string}
type Pixel=((...args:unknown[])=>void)&{queue:unknown[][],callMethod?:(...args:unknown[])=>void,loaded:boolean,version:string,push:Pixel}
const sent=new Set<string>()
let loaded:Promise<Pixel>|undefined
const consent=()=>window.location.origin==='https://refirely.com'&&localStorage.getItem('refirely.measurement.v1')==='all'&&localStorage.getItem('rf.meta.v1')==='yes'
function pixel(id:string){
 if(loaded)return loaded
 const w=window as Window & {fbq?:Pixel,_fbq?:Pixel}
 const f=w.fbq||Object.assign(function(this:unknown,...args:unknown[]){if(f.callMethod)f.callMethod(...args);else f.queue.push(args)},{queue:[],version:'2.0',loaded:true}) as Pixel
 loaded=new Promise<Pixel>((resolve,reject)=>{
  if(w.fbq){resolve(f);return}
  f.push=f;w.fbq=w._fbq=f
  const script=document.createElement('script')
  script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js'
  script.onload=()=>resolve(f)
  script.onerror=()=>{loaded=undefined;if(w.fbq===f){delete w.fbq;delete w._fbq};reject(Error('Pixel unavailable'))}
  document.head.appendChild(script)
 }).then(p=>{if(!consent())throw Error('Consent withdrawn');p('set','autoConfig',false,id);p('init',id);return p})
 return loaded
}
export async function metaPurchase(order:Order, pixelId:string){
 try{
  if(!/^\d{8,22}$/.test(pixelId)||!consent()||!/^order_[A-Za-z0-9]+$/.test(order.id)||!Number.isSafeInteger(order.amount)||order.amount<1||!['INR','EUR','USD'].includes(order.currency))return
  const path=location.pathname
  if(!/^\/dossiers?([/][a-z-]+)?\/?$/.test(path)||/[?&](token|email|code|access_token|state|payment_id)=/i.test(location.search))return
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('refirely.purchase.'+order.id))
  const key=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
  if(sent.has(key)||localStorage.getItem('rf.meta.'+key))return
  const fbq=await pixel(pixelId)
  if(sent.has(key)||!consent()||location.pathname!==path||localStorage.getItem('rf.meta.'+key))return
  fbq('trackSingle',pixelId,'Purchase',{value:order.amount/100,currency:order.currency},{eventID:key})
  sent.add(key);localStorage.setItem('rf.meta.'+key,'1')
 }catch{/* Never interrupt access to a paid guide. */}
}
