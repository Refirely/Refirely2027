// Offline production adapter test. No cloud credentials or external traffic.
import {build} from 'esbuild';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const dir=await mkdtemp(join(tmpdir(),'refirely-account-'));
try{
  const outfile=join(dir,'account.js');
  await build({bundle:true,outfile,define:{'import.meta.env.VITE_ACCOUNT_API':'"same-origin"'},
    plugins:[{name:'offline',setup(b){
      b.onResolve({filter:/^\.\.\/(firebase|context\/AppContext)$/},()=>({path:'account',namespace:'stub'}));
      b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:`
        export const auth={currentUser:null},db=null,OperationType={},handleFirestoreError=()=>{throw Error()};
        export const useApp=()=>({firebaseUser:null,countries:[],currentView:'dashboard',setCurrentView:()=>{}});
      `}));
    }}],
    stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
      import React from 'react';
      import {createRoot} from 'react-dom/client';
      import {AccountLibrary} from './src/components/AccountLibrary';
      import {OrderDesk} from './src/components/OrderDesk';
      const root=createRoot(document.getElementById('app'));
      function View({user}){
        const [section,select]=React.useState('purchases');
        return user.uid==='operator'?<OrderDesk user={user} origin=""/>:
          <AccountLibrary user={user} prelaunch section={section} select={select} browse={()=>{}} countries={[]}/>;
      }
      window.display=uid=>root.render(<View key={uid} user={{uid,emailVerified:true,getIdToken:async()=>uid}}/>);
      window.display('customer');
    `}});
  execFileSync('python3',['tools/account-browser.py',outfile],{stdio:'inherit',timeout:50000});
}finally{await rm(dir,{recursive:true,force:true});}
