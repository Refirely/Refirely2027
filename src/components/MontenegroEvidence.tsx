import React from 'react'
import me from '../data/meExplore.json'
export function Evidence({ids}:{ids:number[]}){
 return <div style={{minWidth:0,width:'100%',gridColumn:'1/-1',flexBasis:'100%'}}>{ids.map(n=>{
 const id=('ME-'+String(n).padStart(3,'0')) as keyof typeof me.cards
 const c=me.cards[id]
 const caution=[14,22,9,16,24,25].includes(n)?'Price example · confirm availability and current cost': [5,21,26,27].includes(n)?'Planning checklist · confirm current conditions': ''
 return <div key={id} data-fact={id} className="my-3 border-l-4 border-teal-500 pl-3 text-left text-sm font-normal leading-relaxed text-slate-700" style={{whiteSpace:'normal',overflowWrap:'anywhere',textTransform:'none',letterSpacing:'normal'}}>
 <strong className="block text-slate-900">{c.title}</strong>{c.text}
 {caution&&<small className="block text-amber-900">{caution}</small>}
 <details className="mt-1 text-xs text-teal-800"><summary className="cursor-pointer font-bold">Sources ({c.refs.length})</summary>{c.refs.map((u,i)=><a key={u} className="block py-1 underline" href={u} target="_blank" rel="noopener noreferrer">{new URL(u).hostname} [{i+1}]</a>)}</details></div>})}</div>
}
