"""UI regression with mocked private storage, no signed-in account changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess
source=Path('src/components/ResidenceFields.tsx').read_text()
source=source[:source.index('import {doc')] + source[source.index('let guest='):]
source+="""
import {createRoot} from 'react-dom/client';
const emptyResidence={current:'',tax:[]};
const countries=['Colombia','Portugal','India','Brazil'].map(name=>({name}));
let store,listener;
const db={},doc=()=>0;
const onSnapshot=(_,opts,fn)=>{listener=()=>fn({data:()=>store,metadata:{}});listener();return ()=>{}};
const setDoc=async(_,next)=>{store=next;listener()};
let account=true;
const useApp=()=>({currentUserId:'user',firebaseUser:account?{uid:'A'}:null,isAuthenticated:account,userProfile:{residingCountry:'Colombia'},countries});
function Country(){
 const [value,change,status]=useResidence('user','portugal');
 return <ResidenceFields {...{countries,value,change,status}} destination="Portugal"/>;
}
const root=createRoot(document.body);
window.load=(tab)=>{account=tab!=='guest';root.render(tab==='dashboard'?<DashboardResidence/>:<Country key={tab}/>)};
window.load('country');
"""
js=subprocess.check_output(['node_modules/.bin/esbuild','--bundle','--platform=browser','--loader=tsx'],input=source,text=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page()
 page.add_script_tag(content=js)
 page.get_by_text('Destination · Portugal').wait_for(timeout=4000)
 page.get_by_text('Edit optional residence details').click()
 page.locator('select').nth(1).select_option(label='India')
 page.locator('select').nth(2).select_option(label='Brazil')
 page.evaluate("load('dashboard')")
 page.get_by_text('Tax residence · India, Brazil').wait_for(timeout=3000)
 assert page.locator('select').nth(1).input_value()=='India'
 page.locator('select').nth(1).select_option('')
 page.evaluate("load('country')")
 page.get_by_text('Tax residence · Brazil',exact=True).wait_for(timeout=3000)
 page.evaluate("load('guest')")
 page.get_by_text('Tax residence · Unspecified').wait_for(timeout=3000)
 print('Residence controls, dashboard, removal and guest separation passed')
 b.close()
