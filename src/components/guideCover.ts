const covers=import.meta.glob('../assets/dossier-covers/*.webp',{eager:true,import:'default'}) as Record<string,string>
const compact=import.meta.glob('../assets/card-small/*.webp',{eager:true,import:'default'}) as Record<string,string>
const original=import.meta.glob('../assets/dossier-originals/*.jpg',{eager:true,import:'default'}) as Record<string,string>

export function mediaURL(id:string,key:string){
 if(!/^[a-z][a-z0-9-]{1,63}$/.test(id)||! /^(current|[a-f0-9]{20})$/.test(key))throw Error('Invalid media reference')
 return 'https://commerce-live-api-795180907285.asia-south1.run.app/api/samples/'+id+'/media/'+key+'/'
}
export function guideCover(id:string,small=true,key?:string){
 if(key)return mediaURL(id,key)+(small?'card':'cover')+'.webp'
 return (small&&compact['../assets/card-small/'+id+'.webp'])||covers['../assets/dossier-covers/'+id+'.webp']||original['../assets/dossier-originals/'+id+'.jpg']||undefined
}

export function publishedCover(id:string,small=true,key?:string){
 return guideCover(id,small,key)||mediaURL(id,'current')+(small?'card':'cover')+'.webp'
}
