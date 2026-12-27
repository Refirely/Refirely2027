import React from 'react'
const original=typeof document==='undefined'?null:document.querySelector('[data-guide-route]')
export const articlePath=original?.getAttribute('data-guide-route')||''
const markup={__html:original?.innerHTML||''}
export function GuideArticle(){
 return <main className="rf-study" dangerouslySetInnerHTML={markup} onInput={event=>{
  const el=event.target
  if(!(el instanceof HTMLInputElement)||el.type!=='number')return
  const values=Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input[type=number]'),item=>item.valueAsNumber)
  const out=event.currentTarget.querySelector('output')
  if(out)out.textContent=values.every(v=>Number.isFinite(v)&&v>=0)?'Monthly balance '+(values[0]-values[1]-values[2]-values[3]).toFixed(2):'Enter four non-negative amounts.'
 }}/>
}
