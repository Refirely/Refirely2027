export function optedIn(){
  try{return typeof window!=='undefined' && ['yes','all'].includes(window.localStorage.getItem('refirely.measurement.v1')||'')}
  catch{return false}
}
type Step='view_item'|'preview_request'|'begin_checkout'|'purchase'|'library_download'|'country_view'|'comparison_view'
export function funnel(step:Step,id:string,order?:{id:string,amount:number,currency:string}){
  try{
    if(!optedIn()||window.location.origin!=='https://refirely.com'||!window.gtag||!(/^[a-z-]{2,64}$/).test(id))return
    if((step==='purchase'||step==='begin_checkout')&&!order)return
    if(order&&(!/^order_[a-zA-Z0-9]+$/.test(order.id)||!['INR','USD','EUR'].includes(order.currency)||!Number.isSafeInteger(order.amount)||order.amount<1))return
    const key='rf.paid.'+order?.id
    if(step==='purchase'&&sessionStorage.getItem(key))return
    const value=order?order.amount/100:undefined
    window.gtag('event',step,{
      send_to:'G-BF5ZNE0F65',page_location:location.origin+location.pathname,
      country_id:id,transaction_id:step==='purchase'?order?.id:undefined,currency:order?.currency,value,
      items:['country_view','comparison_view'].includes(step)?undefined:[{item_id:id+'-master',item_name:id+' Master',quantity:1,price:value}]
    })
    if(step==='purchase')sessionStorage.setItem(key,'1')
  }catch{/* Optional measurement must not interrupt payment or download. */}
}
