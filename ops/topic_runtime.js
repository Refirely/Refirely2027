const rfTopics=__TOPICS__,rfTabs={'cost-of-living':'cost',visas:'visa',healthcare:'healthcare',retirement:'overview','digital-nomad':'overview'},rfLabels={'cost-of-living':'Cost of living',visas:'Visas and residency',healthcare:'Healthcare',retirement:'Retirement','digital-nomad':'Digital nomad'};
function rfUse(id,persona){
 const base='/country/'+id, pilot=Object.hasOwn(rfTopics,id+'/visas');
 const read=()=>location.pathname.startsWith(base+'/')?location.pathname.split('/')[3]:'';
 const current=()=>pilot&&Object.hasOwn(rfTabs,read())?read():'';
 const [key,save]=X.useState(current),[tab,select]=X.useState(()=>rfTabs[current()]||'overview');
 X.useEffect(()=>{
  const sync=()=>{const k=current();save(k);select(rfTabs[k]||'overview');if(k==='digital-nomad'||k==='retirement')persona(k==='retirement'?'retiree':'nomad')};
  sync();addEventListener('popstate',sync);return()=>removeEventListener('popstate',sync)
 },[id]);
 const row=rfTopics[id+'/'+key];
 X.useEffect(()=>{
  if(!row)return;
  const apply=()=>{
   if(current()!==key)return;
   document.title=row[0];
   document.querySelector('#canonical-link').href=location.origin+base+'/'+key;
   for(const el of document.querySelectorAll('meta')){
    const tag=el.name||el.getAttribute('property')||el.getAttribute('itemprop');
    if(['title','og:title','twitter:title','name'].includes(tag))el.content=row[0];
    if(['description','og:description','twitter:description'].includes(tag))el.content=row[1];
    if(tag==='og:url')el.content=location.origin+base+'/'+key;
   }
   const schema=document.getElementById('schema-jsonld');if(schema)schema.textContent=row[3]
  };
  const timer=setTimeout(apply,0);return()=>clearTimeout(timer)
 },[id,key,persona]);
 function change(t,k=''){
  select(t);
  if(!pilot)return;
  k=k||Object.keys(rfTabs).find(x=>t!=='overview'&&rfTabs[x]===t)||'';
  const path=base+(k?'/'+k:'');
  if(path!==location.pathname)history.pushState({...history.state,view:'country-detail',countryId:id},'',path+location.search);
  if(!k&&key)location.reload();
  save(k)
 }
 return [tab,change,row?rfLabels[key]:'',row&&Y.jsx('div',{dangerouslySetInnerHTML:{__html:row[2]}}),pilot&&Y.jsx('nav',{'aria-label':'Country topics',className:'flex flex-wrap gap-2 my-4',children:Object.keys(rfTabs).map(k=>Y.jsx('a',{href:base+'/'+k,className:'rounded-xl px-3 py-2.5 text-sm font-bold bg-indigo-50 text-indigo-800',children:rfLabels[k]},k))})]
}
