import updates from '../data/dossierCorrections.json';

export function ResidenceNotes({id, tab}: {id:string, tab:string}) {
  const item=updates[id as keyof typeof updates];
  if(!item || !['overview','visa','healthcare','finances','cost'].includes(tab)) return null;
  const routes=tab==='overview'||tab==='visa';
  const byTopic={
    healthcare: ['Local care',item.care+' Direct household payments accounted for '+item.share+'% of national health spending in 2023. This is a funding share, not a reimbursement rate.'],
    finances: ['Tax residence',item.tax],
    cost: ['National context',item.cost]
  };
  const topic=byTopic[tab as keyof typeof byTopic];
  return <details className="group mb-6 rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 shadow-sm" open={tab!=='overview'}>
    <summary className="cursor-pointer font-bold text-indigo-950 focus-visible:outline-teal-600">
      <span className="ml-1">{routes?item.title:topic[0]}</span>
      <span className="ml-3 inline-block text-xs font-semibold text-teal-800">{id==='portugal' && routes ? 'Visa figures · 2 Jan 2027' : '27 Dec 2026'}</span>
    </summary>
    {routes?<div className="mt-4 grid gap-3 lg:grid-cols-2">{item.cards.map(c=><section key={c.title} className="rounded-2xl border border-white bg-white/80 p-4">
      <h4 className="font-bold text-teal-900">{c.title}</h4><p className="mt-1 text-sm leading-6 text-slate-700">{c.text}</p>
    </section>)}</div>:<p className="mt-3 leading-7 text-slate-700">{topic[1]}</p>}
    {routes && item.note && <p className="mt-3 text-sm text-slate-700">{item.note}</p>}
    <div className="mt-4 flex flex-wrap gap-4">{(routes?item.refs:item.sources).map(r=><a className="text-sm font-semibold text-indigo-700 underline underline-offset-4" key={r.url} href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a>)}</div>
  </details>
}
