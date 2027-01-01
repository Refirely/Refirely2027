import React from 'react';
import { Bookmark, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveAllDossierProducts } from '../utils/dossierCatalogService';

const changed='refirely-library-change';
function useSaved(){
  const {currentUserId,isAuthenticated}=useApp();
  const key='refirely:reading:v1:'+(isAuthenticated && currentUserId ? currentUserId : 'guest');
  const [snapshot,set]=React.useState({key:'',ids:[] as string[]});
  const [error,fail]=React.useState(false);
  React.useEffect(()=>{
    const read=()=>{
      try{
        const value=JSON.parse(localStorage.getItem(key) || '[]');
        if(!Array.isArray(value))throw Error();
        set({key,ids:value.filter(id=>typeof id==='string')});
        fail(false);
      }catch{fail(true)}
    };
    read();
    window.addEventListener(changed,read);
    window.addEventListener('storage',read);
    return ()=>{window.removeEventListener(changed,read);window.removeEventListener('storage',read);};
  },[key]);
  const ids=snapshot.key===key?snapshot.ids:[];
  function toggle(id:string){
    try{
      if(snapshot.key!==key)throw Error();
      const next=ids.includes(id)?ids.filter(item=>item!==id):[...ids,id];
      localStorage.setItem(key,JSON.stringify(next));
      window.dispatchEvent(new Event(changed));
    }catch{fail(true)}
  }
  return {ids,toggle,error};
}

export function SaveEdition({id,name,compact}:{id:string;name:string;compact?:boolean}){
  const {ids,toggle,error}=useSaved();
  const saved=ids.includes(id);
  const Icon=saved?Check:Bookmark;
  return <button type="button" aria-pressed={saved} aria-label={'Save '+name+' to My Library'} onClick={()=>toggle(id)}
    className="mx-auto flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-teal-800 hover:bg-teal-50 aria-pressed:bg-teal-50 transition-colors">
    <Icon size={16}/>{compact&&!error?null:error?'Browser storage unavailable':saved?'Saved to My Library':'Save to My Library'}
  </button>;
}

export function ReadingList({dashboard=false,compact=false}:{dashboard?:boolean;compact?:boolean}){
  const {countries,dossierStoreSettings,dossierCatalogOverrides,navigateToDossierPdf,isAuthenticated}=useApp();
  const {ids,toggle,error}=useSaved();
  const saved=React.useMemo(()=>resolveAllDossierProducts(countries,dossierStoreSettings,dossierCatalogOverrides,Date.now())
    .filter(p=>p.isVisibleOnStorefront && ids.includes(p.countryId)),[countries,dossierStoreSettings,dossierCatalogOverrides,ids]);
  return <section aria-label="My Library" className="rounded-2xl border border-teal-200 bg-gradient-to-br from-white via-white to-teal-50 p-4 sm:p-5 shadow-xs">
    <div className="flex flex-wrap items-center gap-2 text-slate-950">
      <Bookmark className="text-teal-700" size={19}/><h2 className="font-extrabold text-lg">{compact?'Saved for later':'My Library'}</h2>
      <span className="rounded-full bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1" aria-live="polite">{saved.length} saved</span>
      {dashboard && <a className="ml-auto text-sm font-bold text-indigo-700 hover:underline" href="/dossiers">Browse dossiers →</a>}
    </div>
    <p className="mt-2 text-sm text-slate-600">{error?'Your browser is blocking saved titles.':<>
      {!saved.length && 'Select “Save to My Library” under a book to find it here. '}
      {isAuthenticated?'Bookmarks stay in this browser for this account.':'Guest bookmarks stay in this browser and are separate from signed-in bookmarks.'} Saving a title is free.</>}</p>
    <div className="flex flex-wrap gap-2">
      {saved.map(({countryId:id,country})=><div key={id} className="mt-3 flex items-center rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-800 hover:border-indigo-300 transition-colors">
        <button className="p-3 text-sm font-bold hover:underline" onClick={()=>navigateToDossierPdf(id)}>{country.name}</button>
        <button className="p-3" aria-label={'Remove '+country.name+' from My Library'} onClick={()=>toggle(id)}><X size={16}/></button>
      </div>)}
    </div>
    {dashboard && <div className="mt-5 border-t border-slate-100 pt-4">
      <h3 className="font-bold text-slate-900">Purchase history</h3>
      <p className="text-sm text-slate-600 mt-1">Find confirmed orders in My Purchases and purchased PDFs in My Library. Free downloads and saved titles do not count as purchases.</p>
      <a className="inline-block mt-3 text-sm font-bold text-indigo-700 hover:underline" href="/dashboard#purchases">View my purchases →</a>
    </div>}
  </section>;
}
