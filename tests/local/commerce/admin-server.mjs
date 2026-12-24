import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { dashboard, apply } from './dashboard.mjs';
import { requireThat } from './ledger.mjs';

export function adminServer(store,password){
  requireThat(password.length>=16);
  const expected=Buffer.from('Basic '+Buffer.from('admin:'+password).toString('base64'));
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    res.setHeader('Content-Type','text/html; charset=utf-8');
    const host='127.0.0.1:'+req.socket.localPort;
    if(req.headers.host!==host || !['/','/?saved'].includes(req.url)){
      res.writeHead(404); return res.end();
    }
    const supplied=Buffer.from(req.headers.authorization || '');
    if(supplied.length!==expected.length || !timingSafeEqual(expected,supplied)){
      res.writeHead(401,{'WWW-Authenticate':'Basic realm="Local demo"'});
      return res.end('Local operator sign-in required');
    }
    try {
      if(req.method==='GET') return res.end(dashboard(store,req.url==='/?saved'?'Demo updated.':''));
      requireThat(req.method==='POST' && req.headers.origin==='http://'+host);
      let body='';
      for await(const chunk of req){body+=chunk; requireThat(body.length<=2048);}
      apply(store.db,new URLSearchParams(body));
      res.writeHead(303,{Location:'/?saved'});
      res.end();
    } catch {
      res.writeHead(400);
      res.end('No update. Check your values or wait one minute before resending. <a href="/">Return to dashboard</a>');
    }
  });
}
