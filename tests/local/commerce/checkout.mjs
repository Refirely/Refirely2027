import { requireThat } from './ledger.mjs';

export function offer(order) {
  if (order?.state === 'refunded') return '<article>Full test refund processed. Portugal access and downloads have ended.</article>';
  if (order?.state === 'partial') return '<article>Partial refund under review. Please do not pay again.</article>';
  if (order?.delivered) return '<article>Test payment verified. Your Portugal edition is in My Library.</article>';
  const button = (action,text) => `<form method="post"><input type="hidden" name="order" value="${order?.id || ''}"><button name="action" value="${action}">${text}</button></form>`;
  const actions = !order ? button('start','Create Razorpay test order') :
    !order.provider ? 'Order creation needs review. Do not pay again.' :
    order.payment ? button('sync','Retry PDF delivery') :
    order.state === 'authorized' || Date.now()-order.created >= 900000 ?
    'Check the existing order before any further payment.'+button('sync','Check payment status') :
    '<a href="/checkout">Open Test Mode checkout</a>'+button('sync','Check payment status');
  return `<article><h2>Portugal · ₹499 test amount</h2>
    <p>One PDF and 12 months of simulated access. Only use fictional details and Razorpay test methods.</p>
    ${actions}</article>`;
}

export function checkout(order,key,nonce) {
  requireThat(order?.provider && order.state !== 'authorized' && !order.payment && Date.now()-order.created < 900000);
  const options = {key,order_id:order.provider,amount:order.amount,currency:order.currency,
    name:'ReFIREly Test Mode',description:'Portugal demonstration',retry:{enabled:false}};
  return `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>ReFIREly · Test Mode</title>
    <style>body{max-width:38rem;margin:10vh auto;padding:1rem;font:18px/1.6 system-ui;color:#103831}
    button{padding:1rem;background:#145a48;color:white;border:none;border-radius:10px;font:inherit}</style>
    <h1>Portugal · Razorpay Test Mode</h1>
    <p>Use fictional details and test payment methods only. No live payments.</p>
    <button disabled id="pay">Test checkout · ₹499</button>
    <p id="status" role="status">Loading test checkout…</p>
    <a href="/">Return to check payment status</a>
    <form method="post" action="/"><input type="hidden" name="action" value="verify">
    <input type="hidden" name="order" value="${order.id}"></form>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    <script nonce="${nonce}">
    const button=document.querySelector('#pay'), message=document.querySelector('#status');
    if (window.Razorpay) {
      const options=${JSON.stringify(options)};
      options.handler = data => {
        const form=document.forms[0];
        for (const name of ['razorpay_order_id','razorpay_payment_id','razorpay_signature']) {
          const field=document.createElement('input');
          field.type='hidden'; field.name=name; field.value=data[name]; form.append(field);
        }
        form.submit();
      };
      options.modal={ondismiss:()=>{if(!message.textContent.startsWith('Payment failed')) message.textContent='Checkout closed. Check the order before trying again.';}};
      button.disabled=false; message.textContent='Ready for test payment';
      button.onclick=()=>{
        button.disabled=true;
        const checkout=new Razorpay(options);
        checkout.on('payment.failed',()=>message.textContent='Payment failed. Return to check your order.');
        checkout.open();
      };
    } else message.textContent='Checkout unavailable. Return to your order.';
    </script></html>`;
}
