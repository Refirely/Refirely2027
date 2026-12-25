// One-time operator tool. Never include in a web build or the delivery container.
import {applicationDefault} from 'firebase-admin/app';
import {randomBytes,createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
const sender='hola@refirely.com';
const send='https://www.googleapis.com/auth/gmail.send';
const email='https://www.googleapis.com/auth/userinfo.email';
const random=()=>randomBytes(32).toString('base64url');
function check(ok){if(!ok)throw Error('Authorization refused');}
async function request(fetcher,url,options){
  const response=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});
  check(response.ok);
  return response.json();
}
export function consent(port,id,secret,save,fetcher=fetch){
  check(id?.endsWith('.apps.googleusercontent.com') && secret);
  const redirect_uri='http://127.0.0.1:'+port+'/callback';
  const verifier=random(), state=random(), deadline=Date.now()+300000;
  let consumed=false;
  const fields={client_id:id,redirect_uri};
  const params=new URLSearchParams({...fields,state,scope:'openid email '+send,
    response_type:'code',access_type:'offline',prompt:'consent',login_hint:sender,
    code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')});
  return {url:'https://accounts.google.com/o/oauth2/v2/auth?'+params,async finish(query){
    check(!consumed && Date.now()<deadline && query.get('state')===state && query.get('code') && !query.has('error'));
    consumed=true;
    const token=await request(fetcher,'https://oauth2.googleapis.com/token',{method:'POST',
      body:new URLSearchParams({...fields,client_secret:secret,code:query.get('code'),
        grant_type:'authorization_code',code_verifier:verifier})});
    const scopes=token.scope?.split(' ');
    check(token.access_token && token.refresh_token && scopes?.includes(send) &&
      scopes.every(s=>['openid','email',email,send].includes(s)));
    const identity=await request(fetcher,'https://openidconnect.googleapis.com/v1/userinfo',
      {headers:{Authorization:'Bearer '+token.access_token}});
    check(identity.email_verified===true && identity.email===sender);
    await save(token.refresh_token);
  }};
}

async function run(){
  const credential=applicationDefault();
  const base='https://secretmanager.googleapis.com/v1/projects/refirely2026/secrets/';
  async function cloud(path,options={}){
    const {access_token}=await credential.getAccessToken();
    return request(fetch,base+path,{...options,headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'}});
  }
  async function read(name){
    const result=await cloud(name+'/versions/latest:access');
    return Buffer.from(result.payload.data,'base64').toString().trim();
  }
  const id=await read('GMAIL_CLIENT_ID'),secret=await read('GMAIL_CLIENT_SECRET');
  check(id.endsWith('.apps.googleusercontent.com') && secret);
  const start='/'+random();
  let flow,port;
  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Type','text/plain');
    if(req.method!=='GET'||req.headers.host!=='127.0.0.1:'+port)return res.writeHead(404).end();
    if(req.url===start)return res.writeHead(302,{Location:flow.url}).end();
    if(!req.url.startsWith('/callback?'))return res.writeHead(404).end();
    try{
      await flow.finish(new URLSearchParams(req.url.slice(10)));
      res.end('ReFIREly sender authorized. No email was sent.');
    }catch{res.writeHead(400).end('Authorization could not be confirmed. Close this window.');}
    finally{server.close();}
  });
  server.listen(0,'127.0.0.1',()=>{
    port=server.address().port;
    flow=consent(port,id,secret,token=>cloud('GMAIL_REFRESH_TOKEN:addVersion',{method:'POST',
      body:JSON.stringify({payload:{data:Buffer.from(token).toString('base64')}})}));
    console.log('Open privately on this machine: http://127.0.0.1:'+port+start);
    setTimeout(()=>server.close(),300000).unref();
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  run().catch(()=>{console.error('Private Google setup unavailable. Verify operator access and secret configuration.');process.exitCode=1;});
