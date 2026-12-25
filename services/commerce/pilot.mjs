import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {initializeApp} from 'firebase-admin/app';
import {getStorage} from 'firebase-admin/storage';

// Startup fails before listening if the runtime identity cannot read the pinned edition.
const app=initializeApp({projectId:'refirely2026'});
const object=getStorage(app).bucket('refirely2026-private-dossiers').file('private/dossiers/portugal/v1.pdf');
const [pdf]=await object.download({validation:'crc32c'});
if(createHash('sha256').update(pdf).digest('hex')!=='6dd1f49556b99c59bf33fc129aed754952c3b3af6cdc1c6ad666e4bb60ac2bc8')
  throw Error('Unexpected Portugal pilot edition');
createServer((req,res)=>{
  res.writeHead(req.method==='GET' && req.url==='/health' ? 204 : 404);
  res.end();
}).listen(Number(process.env.PORT||8080));
