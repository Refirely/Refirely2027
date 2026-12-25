import {hash} from './orders.mjs';
import {requireThat} from './processor.mjs';

// Only the specified pilot's records. No customer lists, contact details or payment identifiers.
export async function operations(db,env,scope,identity,action='status'){
  requireThat(env.TEST_ADMIN_UID && env.TEST_ADMIN_UID!==env.TEST_UID &&
    identity.uid===env.TEST_ADMIN_UID && identity.email_verified===true &&
    identity.commerceAdmin===true && ['status','recover'].includes(action));
  const orderId=hash(JSON.stringify([scope,env.TEST_UID,env.EDITION_SHA256]));
  const memberId=hash(JSON.stringify([scope,env.TEST_UID]));
  const doc=(name,id)=>db.collection('commerceTest'+name).doc(id);
  const order=doc('Orders',orderId),mail=doc('Mail',orderId);
  return db.runTransaction(async tx=>{
    const [sale,notice,term]=await tx.getAll(order,mail,doc('Memberships',memberId));
    const row=sale.data(),message=notice.data(),plan=term.data();
    requireThat(!row || (row.uid===env.TEST_UID && row.scope===scope && row.digest===env.EDITION_SHA256));
    requireThat(!message || (row && message.uid===row.uid && message.order===row.id));
    if(action==='recover'){
      requireThat(['pending','authorized','paid'].includes(row?.state) && row.due!==0);
      tx.update(order,{due:0});
    }
    return {
      order:row?.state||'none',
      delivery:message?.status==='preparing' && Date.now()-(message.started||0)>300000?'review':message?.status||'none',
      membership:plan?.verified && plan.end>Date.now() && plan.start<=Date.now() ?
        plan.plan+(plan.cancelled?' (renewal stopped)':'') : plan?.status==='Refunded'||plan?.status==='Under review'?plan.status:'inactive',
      recovery:action==='recover'||row?.due===0
    };
  });
}
