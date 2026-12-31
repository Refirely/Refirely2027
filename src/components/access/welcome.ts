import { sendEmailVerification, type User } from 'firebase/auth'

// Preserve the live eligibility cutoff and per-user deduplication keys.
export function startWelcome(user:User|null) {
  if (!user?.email || location.origin !== 'https://refirely.com' ||
      !(Date.parse(user.metadata.creationTime || '') >= Date.parse('2026-12-28T04:15:00Z'))) return
  const member = user
  const key = 'rf.welcome.v1.' + member.uid
  const read = (name:string) => { try { return localStorage.getItem(name) } catch { return null } }
  const save = (name:string,value:string) => { try { localStorage.setItem(name,value) } catch {} }
  let stopped=false, running=false, timer=0, tries=0
  function stop(){
    stopped=true
    clearTimeout(timer)
    window.removeEventListener('focus',run)
  }
  async function run(){
    if(stopped || running || read(key)==='done')return
    running=true
    try{
      if(!member.emailVerified)await member.reload()
      if(stopped)return
      if(!member.emailVerified && member.providerData.some(p=>p.providerId==='password') && !read(key+'.verify')){
        try{
          await sendEmailVerification(member,{url:'https://refirely.com/dashboard'})
          save(key+'.verify','1')
        }catch{}
      }
      if(stopped || (!member.emailVerified && read(key+'.queued')))return
      const token=await member.getIdToken(member.emailVerified)
      if(stopped)return
      const reply=await fetch('https://commerce-live-api-795180907285.asia-south1.run.app/api/welcome',{
        method:'POST',headers:{Authorization:'Bearer '+token},keepalive:true,redirect:'error'
      })
      if(reply.ok){
        if((await reply.json()).done){save(key,'done');stop()}
        else save(key+'.queued','1')
      }
    }catch{
      // A temporary delivery failure must never block sign-in.
    }finally{
      running=false
      clearTimeout(timer)
      if(!stopped && ++tries<10)timer=window.setTimeout(run,Math.min(120000,10000*tries))
    }
  }
  window.addEventListener('focus',run)
  void run()
  return stop
}
