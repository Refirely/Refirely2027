import {requireThat} from './processor.mjs';
import {hash} from './orders.mjs';

// Explicit enrollment only. Never infer a recipient from a checkout body.
export function customers(env){
  const extra=JSON.parse(env.TEST_CUSTOMERS||'[]');
  requireThat(Array.isArray(extra)&&extra.length<=19);
  const map=new Map([[env.TEST_UID,env.TEST_RECIPIENT]]);
  for(const {uid,email} of extra){
    requireThat(typeof uid==='string' && /^[\w-]{1,128}$/.test(uid) && uid!==env.TEST_ADMIN_UID &&
      !map.has(uid) && typeof email==='string' && /^[\w.+-]+@[\w.-]+$/.test(email) &&
      email===email.toLowerCase() && ![...map.values()].includes(email));
    map.set(uid,email);
  }
  return map;
}

// A shared transactional limit across container replicas. One document per user/action.
export async function take(db,scope,uid,action,limit,now=Date.now()){
  const ref=db.collection('commerceTestLimits').doc(hash(JSON.stringify([scope,uid,action])));
  return db.runTransaction(async tx=>{
    const prev=(await tx.get(ref)).data();
    const minute=Math.floor(now/60000);
    const count=prev?.minute===minute?prev.count:0;
    if(count>=limit)return false;
    tx.set(ref,{minute,count:count+1});
    return true;
  });
}
