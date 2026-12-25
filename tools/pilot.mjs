import {build} from 'esbuild';
import {writeFileSync,readFileSync} from 'node:fs';
const origin='https://commerce-test-api-795180907285.asia-south1.run.app';
const dir='services/commerce/';
const config=JSON.parse(readFileSync('firebase-applet-config.json'));
writeFileSync(dir+'pilot-config.json',JSON.stringify({apiKey:config.apiKey}));
await build({bundle:true,minify:true,outfile:dir+'pilot.js',define:{'import.meta.env.VITE_TEST_COMMERCE_ORIGIN':JSON.stringify(origin)},
plugins:[{name:'pilot',setup(b){
 b.onResolve({filter:/^\.\.\/(firebase|context\/AppContext)$/},()=>({path:'pilot',namespace:'pilot'}));
 b.onLoad({filter:/.*/,namespace:'pilot'},()=>({resolveDir:process.cwd(),contents:`
 import {initializeApp} from 'firebase/app';
 import {getAuth} from 'firebase/auth';
 export const db=null,OperationType={},handleFirestoreError=()=>{throw Error()};
 export const auth=getAuth(initializeApp(${JSON.stringify(config)}));
 export const useApp=()=>({firebaseUser:auth.currentUser,countries:[],currentView:'dossiers',setCurrentView:()=>{}});
 `}));
}}],stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {GoogleAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from 'firebase/auth';
import {auth} from '../firebase';
import {TestCheckout} from './src/components/TestCheckout';
import {DossierAccount} from './src/components/DossierAccount';
import {OrderDesk} from './src/components/OrderDesk';
import {CommerceContext} from './src/components/CommerceContext';
import {INITIAL_COUNTRIES} from './src/data/countries';
sessionStorage.setItem('refirely-private-test','yes');
function Panel(){
 const ctx=React.useContext(CommerceContext);
 const [section,select]=React.useState('purchases');
 return ctx?<>{ctx.storefront}<DossierAccount section={section} data={ctx.data} countries={INITIAL_COUNTRIES} browse={()=>select('purchases')} select={select}/></>:<p>Checking library access…</p>
}
const root=createRoot(document.getElementById('root'));
const provider=new GoogleAuthProvider();
provider.setCustomParameters({prompt:'select_account'});
onAuthStateChanged(auth,async user=>{
 if(!user)return root.render(<button onClick={()=>signInWithPopup(auth,provider).catch(e=>alert(e.code))}>Sign in with Google</button>);
 const exit=<button onClick={()=>signOut(auth)}>Sign out</button>;
 root.render(exit);
 try{
 const response=await fetch('/api/operations',{headers:{Authorization:'Bearer '+await user.getIdToken()}});
 if(auth.currentUser!==user)return;
 if(response.ok){
 const status=await response.json();
 if(auth.currentUser===user)root.render(<>{exit}<h2>Test administration</h2><OrderDesk user={user} origin={location.origin}/></>);
 }else root.render(<>{exit}<TestCheckout><Panel/></TestCheckout></>);
 }catch{root.render(<>{exit} Account unavailable</>)}
});`}});
