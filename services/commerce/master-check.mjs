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

export async function reviewMaster(bytes,draft){
 const dir=await mkdtemp(join(tmpdir(),'rf-private-review-'));
 try{
   const file=join(dir,'master.pdf');
   await writeFile(file,bytes,{mode:0o600,flag:'wx'});
   const {stdout,stderr}=await promisify(execFile)('pdftotext',['-enc','UTF-8',file,'-'],{timeout:20000,maxBuffer:4000000,env:{PATH:'/usr/bin:/bin',LC_ALL:'C'}});
   if(stderr.trim()||stdout.split('\f').length-1!==draft.pages)throw Error();
   const findings=issues(stdout,draft.countryId);
   if(findings.length)return findings;
   return [];
 }catch{return ['unreadable-or-page-count']}
 finally{await rm(dir,{recursive:true,force:true})}
}
