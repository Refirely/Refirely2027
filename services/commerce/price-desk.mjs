import assert from 'node:assert/strict'
export const currencies=['INR','USD','EUR']
export const initial={rates:{INR:[249900,99900,199900,299900,499900],USD:[3499,999,1999,2999,4999],EUR:[3499,999,1999,2999,4999]},overrides:{}}
const ref=db=>db.collection('commerceSettings').doc('dossierPricing')
const money=n=>Number.isSafeInteger(n)&&n>=100&&n<=10000000
export function checked({rates,overrides={}}){
 assert(Object.keys(rates).length===3)
 for(const c of currencies){
  const a=rates[c]
  assert(Array.isArray(a)&&a.length===5&&a.every(money))
  const [regular,one,three,five,ten]=a
  assert(regular>=one&&one<three&&three<five&&five<ten&&three<3*one&&five*3<three*5&&ten<2*five)
 }
 assert(overrides&&typeof overrides==='object'&&!Array.isArray(overrides)&&Object.keys(overrides).length<=250)
 for(const [id,values] of Object.entries(overrides)){
  assert(/^[a-z][a-z0-9-]{1,63}$/.test(id)&&!Object.hasOwn(Object.prototype,id))
  assert(values&&Object.keys(values).length>0)
  for(const [c,n] of Object.entries(values))assert(currencies.includes(c)&&money(n)&&n<rates[c][2]&&n<=rates[c][0]&&3*n>rates[c][2])
 }
 return {rates,overrides}
}
export function active(state,now=Date.now()){
 const s=state?.window
 if(s&&now>=s.start&&now<s.end)return {...s.book,revision:state.revision,phase:'offer'}
 return {...(state?.base??initial),revision:state?.revision??0,phase:'base'}
}
export const loadBook=async db=>active((await ref(db).get()).data())
export function applyBook(item,b){
 const prices={},regular={}
 for(const c of currencies){
  prices[c]=b.overrides[item.countryId]?.[c]??b.rates[c][1]
  regular[c]=b.rates[c][0]
 }
 return {...item,prices,regular}
}
export function pin(book,currency,ids){
 const count=ids.length
 assert([1,3,5,10].includes(count)&&currencies.includes(currency))
 const unit=id=>book.overrides[id]?.[currency]??book.rates[currency][1]
 const amount=count===1?unit(ids[0]):book.rates[currency][[0,1,3,5,10].indexOf(count)]
 assert(money(amount))
 return {currency,count,amount,revision:book.revision,phase:book.phase}
}
export function nextState(prev,input,now){
 const base=checked(input.book)
 if(input.start||input.end){
  const {start,end}=input
  assert(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start<end&&end>now)
  return {base:prev.base,window:{start,end,book:base}}
 }
 return {base,window:null}
}
export async function pricing(db,user,admin,req,reply){
 if(!admin||!user?.email_verified)return reply(403)
 const doc=ref(db),history=doc.collection('versions')
 const empty={base:initial,revision:0,window:null}
 if(req.method==='GET'){
  const current=(await doc.get()).data()??empty
  const entries=(await history.orderBy('revision','desc').limit(20).get()).docs.map(d=>{
    const {base,revision,at,window}=d.data()
    return {base,revision,at,window}
  })
  return reply(200,{current,entries})
 }
 if(req.method!=='POST')return reply(405)
 let raw=[],size=0
 for await(const b of req){size+=b.length;if(size>48000)return reply(413);raw.push(b)}
 try{
  const input=JSON.parse(Buffer.concat(raw).toString())
  assert(input.confirm===true&&Number.isSafeInteger(input.revision))
  const result=await db.runTransaction(async tx=>{
   const prev=(await tx.get(doc)).data()??empty
   if(input.revision!==prev.revision)return null
   const now=Date.now(),revision=prev.revision+1
   const next={...nextState(prev,input,now),revision,at:now}
   if(prev.revision===0)tx.create(history.doc('0'),{...empty,at:now})
   tx.create(history.doc(String(revision)),{...next,by:user.uid})
   tx.set(doc,next)
   return next
  })
  return result?reply(200,result):reply(409)
 }catch(e){
  if(e instanceof TypeError||e instanceof SyntaxError||e.code==='ERR_ASSERTION')return reply(400)
  throw e
 }
}
