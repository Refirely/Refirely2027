import React,{useState} from 'react'
import type {Release} from './CommercialCatalog'
import {guideCover,publishedCover} from './guideCover'

/** Use on all commercial cards including the bundle chooser and library. */
export function ReleaseArtwork({release,compact=true,className='',alt=''}:{
 release:Pick<Release,'countryId'|'media'|'name'>;compact?:boolean;className?:string;alt?:string
}){
 const {countryId:id,media,name}=release
 const [failed,setFailed]=useState<string[]>([])
 const choices=[publishedCover(id,compact,media?.key), guideCover(id,false)]
 const src=choices.find(url=>url&&!failed.includes(url))
 if(!src)return <span role="img" aria-label={name} className={className+' grid place-items-center bg-gradient-to-br from-indigo-100 to-teal-50 text-slate-900'}>{name}</span>
 return <img alt={alt} src={src} loading="lazy" decoding="async" width="1024" height="512" className={className}
   onError={()=>setFailed(prev=>[...prev,src])}/>
}
