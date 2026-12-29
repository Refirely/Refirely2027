const covers=import.meta.glob('../assets/dossier-covers/*.webp',{eager:true,import:'default'}) as Record<string,string>
const compact=import.meta.glob('../assets/card-small/*.webp',{eager:true,import:'default'}) as Record<string,string>
const original=import.meta.glob('../assets/dossier-originals/*.jpg',{eager:true,import:'default'}) as Record<string,string>

export function guideCover(id:string,small=true){
 return (small&&compact['../assets/card-small/'+id+'.webp'])||covers['../assets/dossier-covers/'+id+'.webp']||original['../assets/dossier-originals/'+id+'.jpg']
}
