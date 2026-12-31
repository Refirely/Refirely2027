import logo from "./brand.webp"
import React,{useState,useEffect,useRef} from 'react'
import {ArrowRight,ArrowLeft,ShieldCheck,Smartphone,CheckCircle2,KeyRound,X,MapPin} from 'lucide-react'
import './access.css'
type Confirm=(code:string)=>Promise<void>
export interface AccessProps {
  google:()=>Promise<void>
  send:(number:string,container:HTMLElement)=>Promise<Confirm>
  legacy?:(id:string,password:string)=>Promise<void>
  linked?:{google:boolean,phone:boolean,emailVerified:boolean}
  close?:()=>void
  prompt?:string
  onDone?:()=>void
}
function Google(){return <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden>
<path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
<path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
<path fill="#fbbc05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11.1 11.1 0 0 0 0 9.86z"/>
<path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84A6.6 6.6 0 0 1 12 5.38z"/></svg>}
export function Access({google,send,legacy,linked,close,prompt,onDone}:AccessProps){
 const [step,set]=useState<'start'|'code'|'legacy'|'add'>('start')
 const [phone,P]=useState(''),[code,C]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[wait,W]=useState(0)
 const captcha=useRef<HTMLDivElement>(null),confirm=useRef<Confirm|null>(null),gate=useRef(false)
 const field=useRef<HTMLInputElement>(null)
 useEffect(()=>{if(wait){const t=setTimeout(()=>W(wait-1),1000);return()=>clearTimeout(t)}},[wait])
 useEffect(()=>{if(step==='code')field.current?.focus()},[step])
 async function act(fn:()=>Promise<void>,finish=true){
  if(gate.current)return
  gate.current=true;B(true);E('')
  let timer:ReturnType<typeof setTimeout>|undefined
  try{
   if(fn===google){
    await Promise.race([fn(),new Promise<never>((_,reject)=>{
     timer=setTimeout(()=>reject({code:'google-timeout'}),45000)
    })])
   }else await fn()
   if(finish)onDone?.()}
  catch(e:any){E(({ 'google-timeout':'Google has not returned yet. Check the sign-in window or try again.',
   'auth/credential-already-in-use':'That method belongs to another account. Sign in the original way to keep your purchases.',
   'auth/account-exists-with-different-credential':'That login belongs to another account. Use your original sign-in method. No purchases have moved.',
   'auth/email-already-in-use':'Use the original account. Your purchases have not moved.',
   'auth/invalid-verification-code':'That code is incorrect. Try again.',
   'auth/code-expired':'Code expired. Request another one.',
   'auth/too-many-requests':'Too many attempts. Please wait before retrying.',
   'auth/requires-recent-login':'Sign in again before adding a login method.'
  } as Record<string,string>)[e?.code]||'Could not complete verification. Please retry or use your original sign-in method.')}
  finally{clearTimeout(timer);B(false);gate.current=false}
 }
 function sendCode(){
  if(wait||!captcha.current)return
  if(!/^[6-9]\d{9}$/.test(phone))return E('Enter a 10-digit Indian mobile number starting with 6–9.')
  act(async()=>{confirm.current=await send('+91'+phone,captcha.current!);C('');W(60);set('code')},false)
 }
 function back(){confirm.current=null;C('');E('');set('start')}
 const manage=linked&&step==='start',enter=step==='code',old=step==='legacy'
 return <section className="rf-access" aria-label="ReFIREly account">
 <aside><img className="rf-access-logo" src={logo} width="240" height="80" alt="ReFIREly"/><div><h2>Where will you<br/>retire?</h2><p>Keep your shortlist, retirement plan and country guides together.</p></div><small><MapPin size={14}/> Portugal</small></aside>
 <main>{close&&<button className="exit" aria-label="Close" onClick={close} disabled={busy}><X size={20}/></button>}
 {step!=='start'&&<button className="link back" onClick={back} disabled={busy}><ArrowLeft size={16}/> Back</button>}
 <div className="kicker"><ShieldCheck size={16}/>{linked?'Account & security':'Member access'}</div>
 <h1>{manage?'Sign-in methods':enter?'Check your phone':old?'Recover access':linked?'Link your mobile':<>Welcome to Re<span className="fire">FIRE</span><span className="ly">ly</span></>}</h1>
 <p>{manage?'Add a second way to sign in to the same account. Your orders and library stay together.':enter?'Enter the six-digit SMS code sent to +91 ••••••'+phone.slice(-4)+'.':old?'Use Google with your original email. For an older User ID, use the browser where you registered.':linked?'Verify an Indian mobile number to add it to this account.':prompt||'Sign in or create a free account.'}</p>
 {manage?<>{[['Google',linked.google],['Mobile · India',linked.phone]].map(([name,yes],i)=><div className="method" key={String(name)}>{i?<Smartphone size={20}/>:<Google/>}{name}{yes?<span><CheckCircle2 size={16}/> Linked</span>:<button className="link" disabled={busy} onClick={()=>i?set('add'):act(google)}>Link {i?'mobile':'Google'}</button>}</div>)}
 <div className="hint">{linked.emailVerified?'Your verified email is ready for order confirmations.':'Verify your delivery email before checkout. You can link Google to use its verified email.'}</div></>:old?<><button className="primary" disabled={busy} onClick={()=>act(google)}>Continue with Google</button>{legacy&&<details><summary>Restore a profile saved on this device</summary><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(()=>legacy!(String(f.get('id')),String(f.get('password'))))}}>
 <label>User ID or email<input required autoComplete="username" name="id"/></label><label>Password<input required type="password" name="password" autoComplete="current-password"/></label><button className="primary" disabled={busy}>Restore local profile</button></form></details>}<p>Missing an order? <a href="mailto:hola@refirely.com?subject=Account%20recovery">Contact support</a> from your purchase email. Never share passwords or OTPs.</p></>:enter?<form onSubmit={e=>{e.preventDefault();if(confirm.current&&code.length===6)act(()=>confirm.current!(code))}}>
 <label>Verification code<input ref={field} className="digits" maxLength={6} inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" placeholder="000000" value={code} onChange={e=>C(e.target.value.replace(/\D/g,''))}/></label>
 <button className="primary" disabled={busy||code.length!==6}>{linked?'Verify & link':'Verify & continue'}<ArrowRight size={18}/></button>
 <button type="button" disabled={busy||!!wait} className="link center" onClick={sendCode}>{wait?'Resend code in '+wait+'s':'Resend code'}</button></form>:<>
 {!linked&&<><button className="google" disabled={busy} onClick={()=>act(google)}><Google/>Continue with Google</button><div className="divider">or</div></>}
 <form onSubmit={e=>{e.preventDefault();sendCode()}}><label>Indian mobile number<div className="phone"><b>+91</b><input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit mobile number" value={phone} disabled={busy} onChange={e=>P(e.target.value.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''))}/></div></label>
 <button className="primary" disabled={busy||!!wait}>{wait?'Retry in '+wait+'s':'Send OTP'}<ArrowRight size={18}/></button>
 <small>{!linked&&'A new number creates a separate account. '}Google uses your number for verification and abuse prevention. SMS rates may apply.</small></form>
 {!linked&&<><div className="hint">Already bought a guide? Sign in as before, then link your mobile in your profile.</div>
 <button className="link center" disabled={busy} onClick={()=>{E('');set('legacy')}}><KeyRound size={15}/>Recover an existing account</button></>}</>}
 <div ref={captcha}/><div role="status">{busy?'Waiting for verification…':''}</div>{error&&<div role="alert">{error}</div>}
 {!linked&&<footer><a href="/terms">Terms</a> · <a href="/privacy">Privacy policy</a></footer>}
 </main></section>
}
