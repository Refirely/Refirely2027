import React from 'react';
import { DEFAULT_DOSSIER_PRICING_TIERS, DOSSIER_PRICING_TIER_IDS } from '../data/dossierCatalogDefaults';
import { BookOpen, Check, Compass, Globe2, Sparkles, ArrowRight } from 'lucide-react';

// Planning figures only. No checkout, entitlements or payment provider calls.
const monthly = 1499;
const annual = 9900;
const year = monthly * 12;
const money = (cents: number) => '$' + (cents / 100).toFixed(2);
export const plans = [
  { name: 'Free Explorer', Icon: Compass, price: '$0', period: 'today', benefits: [
    'Browse country guides and compare costs', 'Try the FIRE calculator and visa checker',
    'Sign in to download free member editions',
  ] },
  { name: 'Monthly', Icon: BookOpen, price: money(monthly), period: 'per month', benefits: [
    'Premium research across 209 destinations', 'Full comparison reports included · Country PDFs sold separately', 'Cancel before the next monthly renewal',
  ] },
  { name: 'Annual', Icon: Globe2, price: money(annual), period: 'per year', benefits: [
    'All the premium research in Monthly', '3 Standard dossier credits per year', 'One payment for 12 months',
  ] },
];

const faq = [
  ['Can I join a paid plan now?', 'Subscriptions are coming soon. Check the dossier store for individual offers. Free member editions are still available when you sign in.'],
  ['What would a PDF credit cover?', 'Annual would include three Standard dossier editions per paid year. Choose them any time during that year. Unused credits expire at year end. Repeat downloads are free. Monthly includes online research and comparison reports.'],
  ['What research would membership include?', 'Both paid plans would include detailed visa, healthcare and tax information for all 209 countries and territories. Both would include unlimited comparison PDF exports for up to four countries without using dossier credits.'],
  ['What happens if I cancel?', 'Under the proposed terms, cancellation would stop the next renewal. Online access would continue through the paid period, and you could keep your redeemed PDFs.'],
  ['Can I buy a single dossier instead?', 'We plan to offer one-time purchases with the PDF edition and 12 months of online access to that destination. No subscription would be required.'],
];

export function PricingPage({tiers = DEFAULT_DOSSIER_PRICING_TIERS,waitlist = null as React.ReactNode}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-[#faf8f4] to-slate-50 text-slate-900 pb-16">
      <style>{`
        @keyframes planEnter{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @media(prefers-reduced-motion:no-preference){
          .plan-reveal{animation:planEnter .6s cubic-bezier(.2,.7,.25,1) backwards}
          .plan-reveal:nth-child(2){animation-delay:.09s}
          .plan-reveal:nth-child(3){animation-delay:.18s}
        }
      `}</style>
      <section className="bg-gradient-to-br from-slate-950 via-indigo-950 to-teal-900 text-white">
        <div className="mx-auto max-w-6xl px-5 pt-10 pb-24 grid lg:grid-cols-2 items-center gap-8">
          <div className="plan-reveal">
            <p className="flex gap-2 items-center text-xs font-bold uppercase tracking-widest text-teal-200">
              <Sparkles size={16} className="text-amber-300"/> Pricing &amp; membership
            </p>
            <h1 className="my-4 text-4xl sm:text-5xl font-black tracking-tight leading-tight">Plan your <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-orange-300 to-pink-300">move abroad</span></h1>
            <p className="text-slate-100 leading-relaxed max-w-lg">Start with a free country guide. Compare plans for exploring several destinations or taking a closer look at one.</p>
            <div className="flex flex-wrap items-center gap-5 my-5 text-sm font-bold">
              <a href="#plans" className="rounded-xl bg-white text-indigo-950 px-5 py-3 motion-safe:transition hover:bg-amber-100">Compare plans ↓</a>
              <a href="/dossiers" className="text-teal-100 hover:underline">Browse dossiers →</a>
            </div>
            <p className="text-xs text-amber-200">Proposed subscription prices in USD</p><p><a className="underline" href="/dossiers#portugal-offer">Portugal Master · 100 pages · India ₹999 · Euro area €17.49 · Elsewhere US$17.49 →</a></p>
          </div>
          <div className="plan-reveal rounded-3xl bg-gradient-to-tr from-teal-300 via-sky-400 to-orange-300 p-1 shadow-xl">
            <img src="/assets/og/scout-hop.jpg" width="1200" height="630" fetchPriority="high" alt="Two travellers planning a trip by the coast" className="block rounded-[20px] w-full h-auto"/>
          </div>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <section id="plans" aria-label="Compare memberships" className="scroll-mt-28 relative -mt-14 grid gap-4 md:grid-cols-3">
          {plans.map(({name,Icon,price,period,benefits},i) => (
            <article key={name} className={`plan-reveal rounded-2xl p-5 lg:p-7 bg-white shadow-lg shadow-slate-900/5 border border-t-4 ${['border-t-teal-500','border-t-indigo-500','border-t-orange-400'][i]} duration-300 motion-safe:transition-transform motion-safe:hover:-translate-y-1 ${i===2?'border-orange-200':'border-slate-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Icon size={40} className={['bg-teal-50 text-teal-700 rounded-xl p-2','bg-indigo-50 text-indigo-700 rounded-xl p-2','bg-orange-50 text-orange-700 rounded-xl p-2'][i]} aria-hidden="true" />
                <span className={`text-xs font-bold rounded-full px-3 py-1 ${i?'bg-amber-50 text-amber-900':'bg-emerald-50 text-emerald-800'}`}>{i?'Coming soon':'Available now'}</span>
              </div>
              <h2 className="mt-5 text-xl font-extrabold">{name}</h2>
              <p className="mt-2 text-sm text-slate-600"><strong className="text-3xl font-black tracking-tight text-slate-950">{price}</strong> {period}</p>
              <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-700">
                {benefits.map(item=><li key={item} className="flex gap-2"><Check size={17} className="shrink-0 mt-0.5 text-teal-700" aria-hidden="true"/>{item}</li>)}
              </ul>
              {i===0 && <a className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-indigo-700 hover:underline" href="/explore">Explore destinations <ArrowRight size={16}/></a>}
            </article>
          ))}
        </section>
        {waitlist}
        <aside className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-teal-950 sm:flex items-center justify-between gap-5">
          <strong className="text-lg">Save {money(year-annual)} over a year</strong>
          <p className="text-sm mt-1 sm:mt-0">12 monthly payments total {money(year)}. Annual works out to {money(annual/12)} a month, billed yearly.</p>
        </aside>
        <section className="rounded-2xl border bg-white border-slate-200 p-4 sm:p-6">
          <h2 className="text-xl font-black text-slate-950">Compare plans at launch</h2>
          <p className="mt-2 text-sm text-slate-600">Today, guests can compare two countries. Free members can still compare four and download comparison PDFs.</p>
          <table className="mt-4 w-full table-fixed text-center text-xs sm:text-sm text-slate-700">
            <caption className="sr-only">Proposed membership benefits after launch</caption>
            <thead><tr className="bg-indigo-50 text-indigo-950"><th scope="col" className="w-[39%] p-2 text-left">Benefit</th>
              {['Free','Monthly','Annual'].map(name=><th scope="col" key={name}>{name}</th>)}</tr></thead>
            <tbody>{[
              ['Basic guides','Yes','Yes','Yes'],['Countries side by side','2','4','4'],['Comparison PDFs','—','Yes','Yes'],
              ['Premium visa, tax and healthcare research','—','Yes','Yes'],['Standard PDF credits per year','0','0','3'],
              ['Buy individual PDFs','Yes','Yes','Yes']
            ].map(([label,...values])=><tr key={label} className="border-b border-slate-100">
              <th scope="row" className="py-3 px-2 text-left font-semibold">{label}</th>
              {values.map((v,i)=><td className={i?'text-teal-800 font-bold':''} key={i}>{v==='—'?<span aria-label="Not included">—</span>:v}</td>)}
            </tr>)}</tbody>
          </table>
          <p className="mt-4 text-sm text-slate-600">Comparison reports would use no dossier credits. Prefer one country? Individual PDFs will be available without a subscription.</p>
          <a className="inline-block mt-3 text-sm font-bold text-indigo-700 hover:underline" href="/compare">Compare countries free →</a>
        </section>
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:flex gap-6 items-center justify-between">
          <div className="max-w-2xl">
            <h2 className="text-xl font-black">Focused on one country?</h2>
            <p className="text-slate-600 text-sm leading-relaxed mt-2">A one-time dossier purchase would include a PDF to keep and 12 months of online access for that country. Planned USD list prices before offers vary by edition.</p>
            <ul className="mt-3 flex flex-wrap gap-2">{DOSSIER_PRICING_TIER_IDS.map(id => (
              <li className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold" key={id}>{tiers[id].label} {money(Math.round(tiers[id].prices.USD * 100))}</li>
            ))}</ul>
            <p className="mt-2 text-sm font-semibold text-teal-800">Free six-page previews and contents indexes are available now.</p>
          </div>
          <a className="inline-flex gap-2 items-center mt-4 sm:mt-0 shrink-0 px-5 py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 font-bold text-white text-sm" href="/dossiers">Browse dossiers <ArrowRight size={16}/></a>
        </section>
        <section className="rounded-2xl bg-white border border-slate-200 p-6">
          <h2 className="text-xl font-black mb-3">Membership questions</h2>
          {faq.map(([question,answer])=><details key={question} className="border-t border-slate-200 py-3 text-sm">
            <summary className="cursor-pointer font-bold text-indigo-900">{question}</summary>
            <p className="mt-2 text-slate-600">{answer}</p>
          </details>)}
          <div className="flex gap-4 flex-wrap text-indigo-700 font-bold text-sm mt-4">
            <a href="/delivery-policy">Digital delivery</a><a href="/refund-policy">Refunds &amp; cancellations</a><a href="/contact">Contact us</a>
          </div>
        </section>
      </div>
    </div>
  );
}
