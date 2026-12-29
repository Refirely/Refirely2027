import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
// Editorial preflight only. Never log document text or substitute this for source review.
export function issues(text,id){
 const s=text.normalize('NFKC').replace(/\s+/g,' ').trim();
 const flags=[];
 if(!s)flags.push('missing-text');
 if(/\bnumbeo\b/i.test(s))flags.push('restricted-source');
 if(id!=='india' && /\b(?:from India to|India travel log|India row in|visa schedule marks India|for Indian passport holders|if you (?:live|reside) (?:in|outside) India)\b/i.test(s))flags.push('origin-specific');
 if(id==='paraguay'){
   for(const [key,pattern] of [
     ['destination',/\bParaguay\b/i],
     ['visitor',/\b(visitor|touris[tm]|short stay)\b/i],
     ['temporary',/\b(temporary residen\w*|residencia temporal)\b/i],
     ['permanent',/\b(permanent residen\w*|residencia permanente)\b/i],
     ['regional',/\bmercosur\b/i],
     ['work',/\b(remote work|working remotely)\b/i],
     ['migration-source',/\bmigraciones\.gov\.py\b/i],
   ])if(!pattern.test(s))flags.push(key);
 }
 return flags;
}

function normal(s){
 return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
export function checkSet(master,contents,preview,draft){
 const parts=[master,contents,preview].map(s=>s.split('\f').slice(0,-1));
 const flags=[];
 const version=new RegExp('(?:^|[^a-z0-9])'+draft.version.replace('.','\\.')+'(?![0-9.])','i');
 for(const [i,pages] of parts.entries()){
  const role=['master','contents','preview'][i];
  if(pages.length!==[draft.pages,1,6][i]||pages.some(s=>!normal(s)))flags.push(role+'-empty-or-count');
  if(!(' '+normal(pages[0]||'')+' ').includes(' '+normal(draft.name)+' '))flags.push(role+'-destination');
  if(!version.test(pages.join(' ')))flags.push(role+'-edition');
  if(i && issues(pages.join(' '),draft.countryId).some(x=>['origin-specific','restricted-source'].includes(x)))flags.push(role+'-editorial');
 }
 return flags;
}
export async function reviewMaster(bytes,draft,contents,preview){
 const dir=await mkdtemp(join(tmpdir(),'rf-private-review-'));
 try{
   const extract=async(data,role)=>{
     const file=join(dir,role+'.pdf');
     await writeFile(file,data,{mode:0o600,flag:'wx'});
     const {stdout,stderr}=await promisify(execFile)('pdftotext',['-enc','UTF-8',file,'-'],{timeout:20000,maxBuffer:4000000,env:{PATH:'/usr/bin:/bin',LC_ALL:'C'}});
     if(stderr.trim())throw Error();
     return stdout;
   };
   const master=await extract(bytes,'master');
   const toc=await extract(contents,'contents');
   const sample=await extract(preview,'preview');
   return [...issues(master,draft.countryId),...checkSet(master,toc,sample,draft)];
 }catch{return ['unreadable-or-page-count']}
 finally{await rm(dir,{recursive:true,force:true})}
}
