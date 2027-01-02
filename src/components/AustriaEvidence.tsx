import at from '../data/austria.json'
import React from 'react'
export function AustriaEvidence({ids}:{ids:number[]}) {
 return <div className="my-4 grid gap-3 text-left normal-case tracking-normal text-slate-800 md:grid-cols-2" style={{gridColumn:'1 / -1'}}>
 {at.cards.filter(c=>ids.includes(c.id)).map(c=><article key={c.title} data-at={c.id} className="rounded-2xl border border-teal-100 bg-teal-50 p-5">
 <h4 className="text-base font-bold text-teal-900">{c.title}</h4>
 <p className="mt-2 text-sm leading-relaxed font-normal">{c.text}</p>
 <details className="mt-3 text-xs font-medium"><summary className="cursor-pointer">Sources · {c.checked}</summary>
 {c.refs.map(k=>{const url=at.sources[k as keyof typeof at.sources];return <a className="block py-1 underline break-all" key={k} href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname} · {decodeURIComponent(url.split('/').filter(Boolean).pop() || '')}</a>})}</details></article>)}
 </div>
}
