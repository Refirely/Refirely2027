import {supportsPaths} from '../utils/readingPaths';
import {useApp} from '../context/AppContext';
import {ThailandRates} from './ThailandRates';
import {primary,panel} from './CommerceUi';
import {ReadingList} from './ReadingList';
import React, { useState } from 'react';
import { BookOpen, Download, ReceiptText } from 'lucide-react';
import type { Country } from '../types';
import { DossierBookShowcase } from './DossierBookShowcase';

export type AccountSection = 'library' | 'purchases';
type Order = {
  id: string;
  bundleId?:string;
  countryId: string;
  edition: string;
  pages: number;
  date: string;
  total: string;
  status: 'Ready' | 'Processing' | 'Pending' | 'Refunded' | 'Under review' | 'Expired' | 'Failed';
};

// The delivery service must recheck ownership and current access on every request.
export interface DossierAccountData {
  ownerId: string;
  research?:boolean;
  plan?: 'monthly'|'annual'|null;
  credits?: number;
  plans?: boolean;
  cancelled?: boolean;
  end?: number;
  orders: readonly Order[];
  verifyPurchase?:(id:string,countryId:string)=>Promise<void>;
  download: (orderId: string) => Promise<void>;
}

const ExportStudio=React.lazy(()=>import('./CountryDossierPdfModal').then(m=>({default:m.CountryDossierPdfModal})));
function PersonalCopy({country,verify}:{country:Country;verify:()=>Promise<void>}){
 const [open,setOpen]=useState(false);
 const {userProfile,isAuthenticated}=useApp();
 return <div>
   <button className="text-teal-800 font-semibold underline underline-offset-4" onClick={()=>setOpen(true)}>Customise a copy</button>
   <p className="text-xs mt-1">Uses current research. Your original download stays available.</p>
   {open&&<React.Suspense fallback={<p>Opening export options…</p>}><ExportStudio country={country} verifyPurchase={verify}
     isOpen onClose={()=>setOpen(false)} userProfile={userProfile} isAuthenticated={isAuthenticated}
     threads={[]} meetups={[]} discreetLifestyleEnabled={false}/></React.Suspense>}
 </div>
}
const actions = {
  Ready: 'Your PDF is available in My Library.',
  Processing: 'Payment confirmed. We’re preparing your PDF.',
  Pending: 'Waiting for payment confirmation. Please avoid paying again.',
  Refunded: 'This order no longer provides access.',
  'Under review': 'This transaction is under review. Please do not pay again. Contact hola@refirely.com for help.',
  Expired: 'The payment window expired. No PDF was issued.',
  Failed: 'Payment was unsuccessful. No PDF was issued.',
};

export function DossierAccount({ section, data, countries, browse, select, prelaunch=false }: {
  prelaunch?:boolean;
  section: AccountSection;
  data?: DossierAccountData;
  countries: Country[];
  browse: () => void;
  select: (section: AccountSection) => void;
}) {
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const library = section === 'library';
  const orders = data?.orders.filter((o,i,all) => library ? o.status === 'Ready' : !o.bundleId || all.findIndex(a=>a.bundleId===o.bundleId)===i) ?? [];
  async function download(order: Order) {
    if (!data || busy || order.status !== 'Ready') return;
    setBusy(order.id);
    setError('');
    try {
      await data.download(order.id);
    } catch {
      setError(order.id);
    } finally {
      setBusy('');
    }
  }

  return <section aria-label="Dossier account" className={panel+' from-blue-50 to-purple-50 space-y-5'}>
    <div className="grid grid-cols-2 gap-1 bg-indigo-100/70 rounded-xl p-1">
      {(['library', 'purchases'] as const).map(key =>
        <button type="button" key={key} aria-pressed={section === key}
          onClick={() => { setSelected(''); select(key); }}
          className={`flex items-center justify-center gap-2 min-h-11 font-bold text-xs sm:text-sm rounded-lg ${section === key ? 'bg-white shadow-sm text-indigo-800 ring-1 ring-indigo-200' : 'text-slate-600'}`}>
          {key === 'library' ? <><BookOpen size={16}/>My Library</> : <><ReceiptText size={16}/>My Purchases</>}
        </button>)}
    </div>
    {library && <ReadingList/>}
    {(!library || !prelaunch) && <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">{library ? 'Purchased editions' : 'Order history'}</h2>
      <button type="button" onClick={browse} className="font-semibold text-sm text-indigo-700">Browse dossiers →</button>
    </div>}
    {prelaunch ? <div className="space-y-3 text-sm text-slate-600">
      {library ? <button type="button" className={primary} onClick={browse}>Browse country dossiers →</button> :
      <div className="rounded-2xl bg-indigo-50 p-5 space-y-2">
        <h3 className="font-bold text-indigo-950">Order history unavailable</h3>
        <p>Please try again later. Free downloads and bookmarks don’t create orders.</p>
        <a className="inline-block font-bold text-indigo-700 hover:underline" href="/delivery-policy">How digital delivery works →</a>
      </div>}
      <div className="flex flex-wrap gap-x-5 gap-y-2 font-semibold text-indigo-700">
        <a href="/pricing">Compare planned memberships</a>
        <a href="mailto:hola@refirely.com?subject=Dossier%20support">Contact dossier support</a>
      </div>
    </div> : !data ? <p>Purchase history and saved editions are currently unavailable.</p> :
      !orders.length ? <p className="rounded-xl bg-white/80 border border-dashed border-indigo-200 p-6 text-center text-sm text-slate-600">{library ? 'Your PDFs will appear here once they’re ready.' : 'You have no purchases yet.'}</p> :
      orders.filter(o => !library || !orders.some(item=>item.id===selected) || o.id === selected).map(o => {
        const country = countries.find(c => c.id === o.countryId);
        return <article key={o.id} className="rounded-xl bg-white border border-indigo-100 p-4 shadow-xs flex flex-col sm:flex-row gap-4 sm:items-center">
          {library && country && <DossierBookShowcase variant="shelf" country={country} coverSubtitle={o.edition} pageCount={o.pages}/>}
          <div className="flex-1 min-w-0 space-y-2 text-sm text-slate-600">
            <span className={`inline-block px-2 py-1 rounded-lg font-bold text-xs ${o.status === 'Ready' ? 'text-teal-800 bg-teal-50' : 'bg-slate-100'}`}>{library ? 'PDF ready' : o.status}</span>
            <h3 className="text-slate-900 text-lg font-bold">{o.bundleId&&!library?data?.orders.filter(x=>x.bundleId===o.bundleId).map(x=>x.edition.split(' Master')[0]).join(' · ')+' bundle':(country?.name??o.countryId)+' · '+o.edition}</h3>
            <p>{o.date} · {o.total}</p>
            {library&&o.status==='Ready'&&o.id.length!==64&&country&&<a className="inline-block text-sm font-bold text-indigo-800 underline py-2" href={'mailto:hola@refirely.com?subject='+encodeURIComponent('Private feedback · '+country.name+' · '+(o.bundleId||o.id))+'&body='+encodeURIComponent('What helped you decide?\n\nWhat was missing?\n\nPlease keep my feedback private unless I give separate permission.')}>Send private guide feedback</a>}
            <p className="break-all select-all text-xs font-mono">Order {o.bundleId||o.id}</p>
            {!library && <details className="rounded-xl bg-slate-50 p-3">
              <summary className="cursor-pointer font-semibold">Order details and support</summary>
              <p className="mt-2">{o.bundleId?'Individual Master PDFs':'Digital PDF · '+o.pages+' pages'} · {o.status}</p>
              <p>Use this reference when requesting help. Never send card details or sign-in codes.</p>
              <div className="flex flex-wrap gap-3 mt-2 text-indigo-700 underline">
                <a href={'mailto:hola@refirely.com?subject='+encodeURIComponent('Dossier order '+(o.bundleId||o.id))}>Contact support</a>
                <a href="/delivery-policy">Delivery</a><a href="/refund-policy">Refunds</a>
              </div>
            </details>}
            <ThailandRates countryId={o.countryId}/>
            <p>{library ? 'Download again at no extra cost.' : actions[o.status]}</p>
            {!library && !o.bundleId && country && ['Pending','Failed'].includes(o.status) && !orders.some(r=>r.countryId===o.countryId&&['Ready','Processing','Under review','Refunded'].includes(r.status)) && <p className="text-xs leading-relaxed bg-amber-50 border border-amber-100 text-amber-950 rounded-xl p-3">If you left checkout without paying, close any previous payment windows, then <a className="underline font-bold text-indigo-800" href={'/dossier/'+country.id+'#'+country.id+'-offer'}>review billing country and price</a>. If debited, contact support before retrying.</p>}
            {library ? <button type="button" className={primary} disabled={!!busy} onClick={() => download(o)}>
              <Download size={16}/>{busy === o.id ? 'Preparing…' : 'Download PDF'}
            </button> : o.status === 'Ready' && <button type="button" className={primary} onClick={() => { setSelected(o.bundleId?'':o.id); select('library'); }}>View in My Library</button>}
            {library && country && supportsPaths(country.id) && data?.verifyPurchase && o.status==='Ready' && o.id.length!==64 &&
              <PersonalCopy country={country} verify={()=>data.verifyPurchase!(o.id,country.id)}/>}
            {library && error === o.id && <p role="alert">Download unavailable. Please try again or contact hola@refirely.com.</p>}
          </div>
        </article>;
      })}
    {library && selected && <button type="button" className="text-indigo-700 text-sm font-semibold" onClick={() => setSelected('')}>Show all saved dossiers</button>}
  </section>;
}
