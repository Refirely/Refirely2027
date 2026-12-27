// Keep search snippets and social cards consistent across direct loads and client navigation.
const masters = new Set(["argentina", "brazil", "bulgaria", "cambodia", "colombia", "costa-rica", "croatia", "cyprus", "czech-republic", "dominican-republic", "ecuador", "el-salvador", "france", "georgia", "greece", "guatemala", "hungary", "india", "indonesia", "italy", "japan", "malaysia", "malta", "mauritius", "mexico", "panama", "peru", "philippines", "poland", "portugal", "romania", "south-africa", "south-korea", "spain", "sri-lanka", "taiwan", "thailand", "turkey", "uruguay", "vietnam"]);
export function guideSearch(id:string,name:string,origin:string) {
  const live=masters.has(id);
  const title=live ? `${name} Retirement & Remote Work Guide PDF | ReFIREly` : `${name} Relocation Dossier & Planning Tools | ReFIREly`;
  const description=live
    ? `Preview the illustrated ${name} Master PDF and download its contents free. Explore residency, housing, healthcare and taxes for retirees and remote workers.`
    : `Plan a move to ${name}. Explore country research, compare living costs and check available dossier options for retirement or remote work.`;
  const image=`${origin}/assets/og/countries/${encodeURIComponent(id)}.jpg`;
  const url=`${origin}/dossier/${encodeURIComponent(id)}`;
  const jsonLd={'@context':'https://schema.org','@graph':[
    {'@type':'WebPage','@id':url,name:title,description,url,image,inLanguage:'en',breadcrumb:{'@id':url+'#breadcrumb'}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
      {'@type':'ListItem',position:1,name:'Home',item:origin+'/'},
      {'@type':'ListItem',position:2,name:'Country dossiers',item:origin+'/dossiers'},
      {'@type':'ListItem',position:3,name,item:url}
    ]}
  ]};
  return {live,title,description,image,url,jsonLd};
}
