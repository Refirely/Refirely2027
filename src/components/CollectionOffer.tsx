import React from 'react'
import {Layers,ArrowRight,CheckCircle2} from 'lucide-react'
import type {Release} from './CommercialCatalog'
const art=import.meta.glob('../assets/dossier-covers/*.webp',{eager:true,import:'default'}) as Record<string,string>
export function CollectionOffer({product}:{product:Release}){
 const {countryId:id,name}=product
 return <aside aria-label="Bundle option" className="collection28">
 <style>{`
 .collection28{display:flex;align-items:center;gap:20px;flex-wrap:wrap;padding:clamp(18px,3vw,28px);border-radius:24px;border:1px solid #bce8df;background:linear-gradient(115deg,#e5faf5,#fff 54%,#eff3ff);color:#101c33;text-align:left}
 .collection28 img{width:94px;height:108px;object-fit:cover;border-radius:18px;border:3px solid white;box-shadow:0 5px 14px #134e4a20}
 .collection28 header{flex:1 1 320px}
 .collection28 small,.collection28 a{display:inline-flex;align-items:center;gap:7px;font-weight:750}
 .collection28 small{font-size:11px;letter-spacing:1.25px;text-transform:uppercase;color:#0f766e}
 .collection28 h2{font-weight:800;font-size:clamp(21px,2.3vw,26px);line-height:1.22;letter-spacing:-.5px;margin:5px 0 8px}
 .collection28 p{font-size:14px;line-height:1.5;color:#475569}
 .collection28 a{padding:13px 18px;color:white;border-radius:15px;justify-content:center;background:linear-gradient(115deg,#4338ca,#0369a1);font-size:15px;box-shadow:0 4px 12px #4338ca18}
 .collection28 a:hover{filter:brightness(1.09)}
 .collection28 a:focus-visible{outline:3px solid #0f766e;outline-offset:3px}
 @media(max-width:750px){.collection28{gap:14px}.collection28 img{width:68px;height:86px}.collection28 header{flex:1 1 156px}.collection28 a{width:100%}}
 `}</style>
 <img src={art['../assets/dossier-covers/'+id+'.webp']} alt=""/>
 <header><small><Layers size={16} aria-hidden/>Bundle &amp; save</small>
 <h2>Build your own collection</h2>
 <p>Start with <b>{name}</b> and choose 2, 4 or 9 more destinations. Review your bundle price before you pay.</p></header>
 <a href={'/dossiers?bundle='+encodeURIComponent(id)}>Build a bundle <ArrowRight aria-hidden size={17}/></a>
 <p style={{width:'100%',display:'flex',gap:7,alignItems:'flex-start',fontSize:13,color:'#115e59'}}><CheckCircle2 size={17} style={{flexShrink:0}} aria-hidden/>The bundle includes {name}. You won’t need to buy it separately.</p>
 </aside>
}
