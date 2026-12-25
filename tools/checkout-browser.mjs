// Run only from the optional emulator journey. No Firebase or merchant connections.
import {build} from 'esbuild';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

export async function browserJourney(port,uid,callback,digest){
  const root=fileURLToPath(new URL('../',import.meta.url));
  const dir=await mkdtemp(join(tmpdir(),'refirely-test-'));
  try{
    const outfile=join(dir,'client.js');
    await build({bundle:true,outfile,define:{
      'import.meta.env.VITE_TEST_COMMERCE_ORIGIN':'"https://refirely-test.asia-south1.run.app"'},
      plugins:[{name:'fixture',setup(b){
        b.onResolve({filter:/^\.\.\/(firebase|context\/AppContext)$/},()=>({path:'fixture',namespace:'mock'}));
        b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:`
          const firebaseUser={uid:${JSON.stringify(uid)},emailVerified:true,getIdToken:async()=>'tester'};
          export const auth={currentUser:firebaseUser};
          export const useApp=()=>({firebaseUser,countries:[],currentView:'dossiers',setCurrentView:()=>{}});
        `}));
      }}],
      stdin:{resolveDir:root,loader:'tsx',contents:`
        import React from 'react';
        import {createRoot} from 'react-dom/client';
        import {TestCheckout} from './src/components/TestCheckout';
        import {CommerceContext} from './src/components/CommerceContext';
        function Panel(){
          const ctx=React.useContext(CommerceContext);
          const order=ctx?.data.orders[0];
          return <>{ctx?.storefront}{order?.status==='Ready' &&
            <button onClick={()=>ctx.data.download(order.id)}>Download test file</button>}</>;
        }
        createRoot(document.getElementById('root')).render(<TestCheckout><Panel/></TestCheckout>);
      `}});
    await promisify(execFile)('python3',[join(root,'tools/checkout-browser.py'),outfile,
      String(port),JSON.stringify(callback),digest],{timeout:45000});
  }finally{await rm(dir,{recursive:true,force:true});}
}
