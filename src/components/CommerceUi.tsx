import React from 'react';
import type {LucideIcon} from 'lucide-react';

export const panel='relative min-w-0 rounded-2xl border border-indigo-200/80 bg-gradient-to-br via-white p-4 sm:p-6 text-left text-slate-900 shadow-sm';
export const primary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-100 via-violet-100 to-teal-100 border border-indigo-200 px-4 py-2.5 text-sm font-bold text-indigo-950 shadow-sm shadow-indigo-300/20 motion-safe:transition-all enabled:hover:shadow-md motion-safe:enabled:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer';
export const secondary='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-bold text-indigo-800 shadow-xs hover:bg-indigo-50 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-700 disabled:opacity-50 cursor-pointer';
export const control='block w-full min-w-0 min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 mt-1 text-sm text-slate-900 font-medium shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none disabled:bg-slate-100';
export function PanelHeading({icon:Icon,caption,children}:{icon:LucideIcon;caption:string;children:React.ReactNode}){
 return <div className="flex items-center gap-3">
  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-100 via-violet-100 to-teal-100 text-indigo-900 shadow-sm">
   <Icon size={21} aria-hidden="true"/>
  </span>
  <div className="min-w-0">
   <div className="text-[10px] font-extrabold tracking-widest uppercase text-indigo-700">{caption}</div>
   <h2 className="text-lg sm:text-xl font-extrabold leading-tight text-slate-950 break-words">{children}</h2>
  </div>
 </div>
}
