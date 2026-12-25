import {hash} from './orders.mjs';
import {requireThat} from './processor.mjs';

// Only sealed supplementary notes. Never expose a caller-selected object path.
export function research({orders,standard,read,index}){
  const records=new Map(index.map(r=>[r.id,r.sha256]));
  requireThat(records.size===index.length && records.size>0 && records.size<=209);
  return async (uid,id,topic)=>{
    const digest=records.get(id);
    requireThat(/^[a-z0-9-]+$/.test(id) && /^[a-f0-9]{64}$/.test(digest) &&
      ['visa','healthcare','finances'].includes(topic));
    async function allowed(){
      const end=Math.max(await orders.onlineUntil(uid,id),standard?await standard.activeUntil(uid):0);
      requireThat(Number.isSafeInteger(end) && end>Date.now());
      return end;
    }
    await allowed();
    const data=await read('private/research/'+id+'/'+digest+'.json');
    requireThat(hash(data)===digest);
    const notes=JSON.parse(data);
    requireThat(notes.id===id && typeof notes[topic]==='string' && notes[topic].trim().length>0);
    return {text:notes[topic],end:await allowed()};
  };
}
