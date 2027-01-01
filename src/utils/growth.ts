import {measuredLocation} from './measurement'
import {metaPurchase} from './metaPurchase'
export function optedIn(){
  try{return typeof window!=='undefined' && ['yes','all'].includes(window.localStorage.getItem('refirely.measurement.v1')||'')}
  catch{return false}
}
type Step='checkout_sign_in'|'checkout_return'|'guide_click'|'sample_open'|'sample_zoom'|'contents_request'|'bundle_open'|'bundle_select'|'checkout_closed'|'checkout_pending'|'checkout_failed'|'store_view'|'view_item'|'preview_request'|'begin_checkout'|'purchase'|'library_download'|'country_view'|'comparison_view'
export function funnel(step:Step,id:string,order?:{id:string,amount:number,currency:string}){
  if(step==='purchase'&&order)void metaPurchase(order,import.meta.env?.VITE_REFIRELY_META_PIXEL_ID||'')
  try{
    if(!optedIn()||window.location.origin!=='https://refirely.com'||!window.gtag||!(/^[a-z-]{2,64}$/).test(id))return
    if((step==='purchase'||step==='begin_checkout')&&!order)return
    if(order&&(!/^order_[a-zA-Z0-9]+$/.test(order.id)||!['INR','USD','EUR'].includes(order.currency)||!Number.isSafeInteger(order.amount)||order.amount<1))return
    const key='rf.paid.'+order?.id
    if(step==='purchase'){try{if(sessionStorage.getItem(key))return}catch{}}
    const value=order?order.amount/100:undefined
    window.gtag('event',step,{
      product_type:id.endsWith('-bundle')?'bundle':'single',send_to:'G-BF5ZNE0F65',page_location:measuredLocation(),
      country_id:id.endsWith('-bundle')?undefined:id,transaction_id:step==='purchase'?order?.id:undefined,currency:order?.currency,value,
      items:!['view_item','purchase','begin_checkout'].includes(step)?undefined:[{item_id:id+'-master',item_name:id+' Master',quantity:1,price:value}]
    })
    if(step==='purchase')sessionStorage.setItem(key,'1')
  }catch{/* Optional measurement must not interrupt payment or download. */}
}


// Only record a return for a verified account following an explicit checkout sign-in.
export function checkoutLogin(id:string,verified=false){
 try{
  if(!optedIn()||location.origin!=='https://refirely.com')return
  const key='rf.checkout.login.'+id
  if(!verified){sessionStorage.setItem(key,String(Date.now()));funnel('checkout_sign_in',id);return}
  const at=Number(sessionStorage.getItem(key))
  sessionStorage.removeItem(key)
  if(at>0&&Date.now()>=at&&Date.now()-at<1800000)funnel('checkout_return',id)
 }catch{}
}