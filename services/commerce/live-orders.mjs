import {edition} from "./live-catalog.mjs";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import assert from "node:assert/strict";

export const amount = 99900;
import {readFileSync} from 'node:fs';
const regions=JSON.parse(readFileSync(new URL('./regions.json',import.meta.url)));
export function price(country,product){
 assert(typeof country==='string' && Object.hasOwn(regions,country));
 const currency=regions[country];
 const amount=product?product.prices[currency]:currency==='INR'?99900:1749;
 assert(Number.isSafeInteger(amount)&&amount>=100);
 return {currency,amount};
}
export function storedPrice(row){
 const q=price(row.billingCountry??'IN',row.product);
 if(row.discount){
  const d=row.discount;
  assert(d.original===q.amount && d.currency===q.currency && Number.isInteger(d.percent) && d.percent>=1 && d.percent<=90);
  q.amount=Math.round(q.amount*(100-d.percent)/100);
  assert(q.amount===d.amount && q.amount>=100);
 }
 assert(q.amount===row.amount && q.currency===(row.currency??'INR'));
 return q;
}
export function total(row){
 const q=storedPrice(row);
 return {INR:'₹',USD:'US$',EUR:'€'}[q.currency]+(q.amount/100).toFixed(2).replace(/\.00$/,'');
}
export const sku = "portugal-master";
export function signed(raw, signature, key) {
  return (
    !!key &&
    /^[a-f0-9]{64}$/.test(signature || "") &&
    timingSafeEqual(
      createHmac("sha256", key).update(raw).digest(),
      Buffer.from(signature, "hex"),
    )
  );
}
// No public route invokes this until checkout is separately enabled.
export async function reserve(user, orders, api, editionId, catalog, billingCountry='IN', discount=null) {
  const item=edition(editionId,true,catalog);
  const product=item.countryId?item:undefined;
  const {amount,currency}=discount??price(billingCountry,product);
  const code=product?product.countryId+'-master':sku;
  assert(
    user.email_verified && user.uid && /^[\w.+-]+@[\w.-]+$/.test(user.email),
  );
  const receipt = randomUUID();
  const order = await api("orders", {
    amount,
    currency,
    receipt,
    notes: { sku:code },
  });
  assert(
    /^order_[a-zA-Z0-9]+$/.test(order.id) &&
      order.receipt === receipt &&
      order.amount === amount &&
      order.currency === currency &&
      order.status === "created",
  );
  await orders
    .doc(order.id)
    .create({
      uid: user.uid,
      email: user.email,
      receipt,
      amount, currency, billingCountry,...(discount?{discount}:{}),
      sku:code,...(product?{product}:{}),
      editionId,
      created: Date.now(),
      state: "Pending",
      downloads: 0,
      mail: "waiting",
    });
  return { id: order.id, amount, currency };
}
export async function reconcile(id, row, paymentId, api) {
  const {amount,currency}=storedPrice(row);
  assert(
    row.sku === (row.product?row.product.countryId+"-master":sku) &&
      row.amount === amount &&
      /^pay_[a-zA-Z0-9]+$/.test(paymentId),
  );
  const [p, o] = await Promise.all([
    api("payments/" + paymentId),
    api("orders/" + id),
  ]);
  assert(
    o.id === id &&
      o.receipt === row.receipt &&
      o.amount === amount &&
      o.currency === currency &&
      p.id === paymentId &&
      p.order_id === id &&
      p.amount === amount &&
      p.currency === currency,
  );
  if (p.status === "failed") return "Failed";
  if (p.status === "refunded" || p.amount_refunded === amount)
    return "Refunded";
  if (p.amount_refunded !== 0 || p.refund_status) return "Under review";
  assert(
    p.status === "captured" &&
      p.captured === true &&
      o.status === "paid" &&
      o.amount_paid === amount,
  );
  const refunds = await api("payments/" + paymentId + "/refunds");
  assert(Array.isArray(refunds.items));
  return refunds.items.some((x) => x.status !== "failed")
    ? "Under review"
    : "Ready";
}
export function transition(row, state, payment, event) {
  if (row.state === "Refunded" || (row.payment && row.payment !== payment))
    return null;
  if (state === "Failed") return row.payment ? null : { state };
  if (event === "refund.created" && state === "Ready") state = "Under review";
  if (
    row.state === "Under review" &&
    state === "Ready" &&
    event !== "refund.failed"
  )
    return null;
  return { state, payment };
}
