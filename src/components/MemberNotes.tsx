import React from 'react';
import {CommerceContext} from './CommerceContext';

export function MemberNotes({id,topic}:{id:string;topic:string}){
  const load=React.useContext(CommerceContext)?.research;
  const [text,set]=React.useState('');
  React.useEffect(()=>{
    if(!load)return;
    const controller=new AbortController();
    let timer:number|undefined;
    const refresh=async()=>{
      try{
        const note=await load(id,topic,controller.signal);
        if(controller.signal.aborted)return;
        if(note.end<=Date.now())throw Error();
        set(note.text);
        timer=window.setTimeout(()=>{set('');void refresh();},Math.min(60000,note.end-Date.now()));
      }catch{if(!controller.signal.aborted)set('');}
    };
    void refresh();
    return ()=>{controller.abort();window.clearTimeout(timer);};
  },[load,id,topic]);
  if(!load||!text)return null;
  return <aside className="mb-5 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-teal-950">
    <h3 className="font-extrabold">Member research · Private preview</h3>
    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{text}</p>
  </aside>;
}
