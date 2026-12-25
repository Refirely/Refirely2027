import React, {useState} from 'react';
import {plans} from './PricingPage';

const sections = {
  'Orders': ['Order management','Order numbers, payment confirmations and refunds require a connected order service.'],
  'Purchase history': ['Customer purchase history','Verified purchases will appear here once account records are connected. Library bookmarks are excluded.'],
  'Subscriptions': ['Plan preview','Recurring billing and member access changes are off.'],
  'Email delivery': ['Transactional emails','hola@refirely.com · Private delivery tested. Public order emails are off.'],
  'Sales': ['Revenue and sales','Sales totals and refunds are unavailable until verified payments are connected.'],
  'Comparison access': ['Comparison access preview','Choose a visitor type to review the rules. This preview leaves public access unchanged.'],
};
type Section = keyof typeof sections;

export function CommerceManagement({manage}: {manage:()=>void}) {
  const [section, select] = useState<Section>('Orders');
  const [visitor, choose] = useState('Signed in');
  const [heading, description] = sections[section];
  const current = visitor !== 'Guest';
  const proposed = visitor === 'Monthly' || visitor === 'Annual';
  return <section className="space-y-5 text-slate-900 min-w-0">
    <header className="bg-slate-950 rounded-2xl p-5 text-white flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs font-bold text-amber-300">Preview · Checkout off</p>
        <h2 className="text-xl font-black mt-1">Commerce Management</h2>
        <p className="text-sm text-slate-300 mt-2">Free access continues. Orders and email delivery are offline.</p>
      </div>
      <button onClick={manage} className="bg-white hover:bg-indigo-50 transition-colors text-indigo-900 rounded-xl px-4 py-3 text-sm font-bold">Pricing &amp; promotions →</button>
    </header>
    <section aria-label="Launch review" className="grid gap-4 md:grid-cols-3">
      {[
        ['Catalogue','Review Portugal','Check the public preview, budget planner and save button.','/dossiers#portugal-planner'],
        ['Pricing','Compare offers','Check the displayed currencies and membership benefits.','/pricing'],
        ['Delivery','Review buyer guidance','Check download instructions and support details.','/delivery-policy']
      ].map(([label,title,copy,path])=><a key={label} href={path} target="_blank" rel="noopener noreferrer" className="p-5 border rounded-2xl border-slate-200 hover:border-teal-500 bg-white">
        <span className="block uppercase text-xs text-teal-700 tracking-widest font-bold">{label}</span>
        <span className="block my-2 font-extrabold">{title} ↗</span><span className="text-sm text-slate-600">{copy}</span>
      </a>)}
    </section>
    <div className="flex flex-wrap gap-2">
      {(Object.keys(sections) as Section[]).map(name=>
        <button key={name} aria-pressed={name===section} onClick={()=>select(name)}
          className="text-xs font-bold rounded-xl px-3 py-2.5 bg-white border border-slate-200 hover:border-indigo-400 aria-pressed:bg-indigo-700 aria-pressed:text-white transition-colors">{name}</button>)}
    </div>
    <article aria-live="polite" className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h3 className="font-black text-lg">{heading}</h3>
      <p className="text-sm text-slate-600 break-words">{description}</p>
      {section==='Subscriptions' && <div className="grid lg:grid-cols-3 gap-3">{plans.map(plan=>
        <div key={plan.name} className="rounded-xl p-4 bg-indigo-50">
          <h4 className="font-bold">{plan.name}</h4><p className="text-indigo-800 font-bold">{plan.price} {plan.period}</p>
          <ul className="text-xs mt-3 space-y-2">{plan.benefits.map(line=><li key={line}>{line}</li>)}</ul>
        </div>)}</div>}
      {section==='Comparison access' && <>
        <label className="block text-sm font-bold">Visitor
          <select value={visitor} onChange={e=>choose(e.target.value)} className="ml-3 border rounded-lg p-2">
            {['Guest','Signed in','Monthly','Annual'].map(v=><option key={v}>{v}</option>)}
          </select>
        </label>
        {[current,proposed].map((full,i)=><p key={i} className="rounded-xl bg-indigo-50 p-3 text-sm">
          <strong>{i?'Proposed membership rules':'Today'}</strong> · {full?'4 countries with PDF export':'2 countries without PDF export'}
        </p>)}
        <a href="/compare/" target="_blank" rel="noopener" className="inline-block text-indigo-700 underline">View comparison page</a>
      </>}
    </article>
  </section>;
}
