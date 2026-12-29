import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const names=['cover','card',...Array.from({length:6},(_,i)=>[String(i+1),'thumb-'+(i+1)]).flat()];
let busy=false;
export async function renderPreview(bytes){
 if(busy||bytes.length>16*1024*1024)throw new TypeError('Preview busy or too large');
 busy=true;
 let cwd;
 try{
   cwd=await mkdtemp(join(tmpdir(),'guide-'));
   await writeFile(join(cwd,'preview.pdf'),bytes,{mode:0o600});
   await promisify(execFile)('/usr/bin/python3',['-I',fileURLToPath(new URL('./render-preview.py',import.meta.url))],
     {cwd,timeout:25000,env:{PATH:'/usr/bin:/bin',LC_ALL:'C'}});
   const images={};
   for(const name of names)images[name]=await readFile(join(cwd,name+'.webp'));
   return images;
 }catch{throw new TypeError('Review cover and preview before publishing')}
 finally{busy=false;if(cwd)await rm(cwd,{force:true,recursive:true})}
}
export function pack(images,previewHash,month){
 if(Object.keys(images).length!==names.length)throw new TypeError('Unexpected image count');
 if(!/^20\d{2}-(0[1-9]|1[012])$/.test(month))throw new TypeError('Missing edition month');
 let total=0;
 const hash=createHash('sha256').update(previewHash);
 const seen=new Set();
 for(const name of names){
   const b=images[name];
   if(!Buffer.isBuffer(b)||b.length<32||b.length>850000||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw new TypeError('Invalid media');
   if(/^[1-6]$/.test(name)){
     const digest=createHash('sha256').update(b).digest('hex');
     if(seen.has(digest))throw new TypeError('Duplicate preview page');
     seen.add(digest);
   }
   total+=b.length;hash.update(b);
 }
 if(total>4500000)throw new TypeError('Media too large');
 return {key:hash.digest('hex').slice(0,20),month,previewHash};
}
export function writeImages(tx,ref,key,images){
 for(const name of names)tx.set(ref.collection('sampleMedia').doc(key+'-'+name),{bytes:images[name]});
}
export async function serveMedia(ref,key,name,res,reply){
 const {published,media}=(await ref.get()).data()??{};
 if(!published||!media||media.previewHash!==published.previewSha256||!names.includes(name)||
    (key!=='current'&&key!==media.key))return reply(404);
 const bytes=(await ref.collection('sampleMedia').doc(media.key+'-'+name).get()).data()?.bytes;
 if(!Buffer.isBuffer(bytes))return reply(404);
 res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':key==='current'?'public,max-age=60':'public,max-age=86400'});
 return res.end(bytes);
}
