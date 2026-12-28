from pathlib import Path
import re
css="""
.hero h1{font-size:clamp(33px,4.2vw,56px);line-height:1.06;letter-spacing:-.055em;margin:14px 0;color:#122443}
.hero h1 em{font-style:normal;background:linear-gradient(105deg,#4841c0,#007d76);background-clip:text;color:transparent}
.hero .row{gap:9px}.hero .btn{padding:13px 16px}.hero .big{letter-spacing:-.045em;color:#2548b3}
.hero figure{position:relative;margin:0}.hero figcaption{background:white;display:block;border-radius:14px;font-weight:700;color:#265065;padding:10px;text-align:center}
.assure63{font-size:14px;padding:12px 0 0;line-height:1.8;color:#32526b}
.assure63 a{margin-right:13px}
.proof63{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:22px}
.proof63 article{background:linear-gradient(120deg,#fff,#edeefe);padding:17px;border-color:#e0e7fa}
.proof63 article:first-child{background:linear-gradient(120deg,#fff,#daf8ef)}
.proof63 article:last-child{background:linear-gradient(120deg,#fff,#fff1df)}
.proof63 p{font-size:14px;margin:4px 0}
.proof63 b{color:#34379a}.proof63 small{color:#07685e;font-weight:800;font-size:11px;letter-spacing:.11em}
dialog[open]{display:flex;flex-direction:column;gap:8px;max-height:96dvh;overflow:auto}
dialog img{margin:auto;min-height:0;object-fit:contain;max-height:76dvh}
.steps63{display:flex;gap:5px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.steps63 button{font-size:14px;padding:9px 12px}.steps63 span{font-weight:700;color:#453da5}
#inside button:hover,#inside button:focus-visible{outline:3px solid #36a6a7}
@media(max-width:800px){.hero{padding:15px}.hero img{height:155px}.hero h1{font-size:31px}.hero figure figcaption{font-size:12px;padding:5px}.hero .btn{padding:12px;font-size:14px}.proof63{grid-template-columns:1fr;gap:9px}.dock .buy{font-size:14px}.dock{z-index:3}.hero p{margin:10px 0}.assure63{font-size:13px}.hero .k{letter-spacing:.08em}.steps63 button{font-size:13px;padding:8px}.steps63 span{font-size:13px}}
"""
gallery="""
 const pages=[...document.querySelectorAll('.samples button')],viewer=$('dialog')
 let page=0
 function displayPage(n){
 page=(n+pages.length)%pages.length
 const img=pages[page].querySelector('img')
 $('dialog img').src=img.src;$('dialog img').alt=img.alt
 $('#page63').textContent=(page+1)+' / '+pages.length
 if(!viewer.open)viewer.showModal()
 }
 pages.forEach((b,i)=>b.onclick=()=>displayPage(i))
 $('#prev63').onclick=()=>displayPage(page-1)
 $('#next63').onclick=()=>displayPage(page+1)
 viewer.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();displayPage(page+(e.key==='ArrowLeft'?-1:1))}}
"""
for id,head,body,city,extra in [
('thailand','Could you retire in <em>Thailand</em> on ₹80,000 a month?','Start with rent in Chiang Mai or Bangkok. Then add insurance, visa costs and flights home. Test your own figures before choosing a city.','Chiang Mai or Bangkok?','thailand-rent-tradeoffs'),
('portugal','What would retirement in <em>Portugal</em> cost you?','Compare a furnished start with a longer lease. Set aside money for a deposit, healthcare and the first trip home.','Lisbon or Porto?','portugal-rent-tradeoffs'),
('malaysia','How far would your budget go in <em>Malaysia</em>?','Compare everyday costs in Penang and Kuala Lumpur. Plan for rent, healthcare and the cash you may need to set aside before moving.','Penang or Kuala Lumpur?','malaysia-rent-tradeoffs')]:
 s=Path('../Perf62/dist/plan/'+id+'/index.html').read_text()
 s=s.replace('</style>',css+'</style>').replace('${n}',id.title())
 s=re.sub('<h1>.*?</h1><p>.*?</p>',f'<h1>{head}</h1><p>{body}</p>',s,count=1)
 s=s.replace('View '+id.title()+' Master &amp; buy →','Get '+id.title()+' Master →')
 s=s.replace('Free preview ↓','See 6 free pages ↓')
 s=s.replace('<p><a href="#budget">Try the monthly planner ↓</a></p>', '''<div class="assure63"><a href="#budget">Test your budget ↓</a><a href="/refund-policy">Refund policy</a><br>Pay via Razorpay · Confirmation by email · <a href="mailto:hola@refirely.com">Get help</a></div>''')
 s=s.replace('<section id="budget">','''<div class="proof63"><article><small>01 &nbsp; COSTS</small><br><b>'''+city+'''</b><p>Compare rent and transport together. A lower rent can mean a longer commute.</p><a href="/guides/'''+extra+'''">Compare two homes →</a></article><article><small>02 &nbsp; RESIDENCE</small><br><b>Can you stay and work?</b><p>Separate visitor entry from residence and work rights. Start with your passport.</p><a href="/visa-check">Check your route →</a></article><article><small>03 &nbsp; HEALTHCARE</small><br><b>What will insurance cover?</b><p>Check renewal limits, exclusions and the cost of a regular prescription.</p><a href="/guides/healthcare-after-moving-abroad">Read the checklist →</a></article></div><section id="budget">''')
 if id=='thailand':
  s=s.replace('<h2>Will it fit your budget?</h2>','''<h2>Will it fit your budget?</h2><p>₹80,000 is a planning question, not a promised monthly cost. At an illustrative ₹85 per US dollar that is about $941, below the $1,289 solo example. Enter your own rate to set the budget.</p><div class="row"><label>Rupees per US dollar <input id="rate63" type="number" min="1" step="0.01" value="85"></label><button type="button" id="convert63">Use ₹80,000 budget</button></div>''')
  s=s.replace("form.querySelectorAll('button')","form.querySelectorAll('button[value]')").replace(' form.oninput=calc',""" $('#convert63').onclick=()=>{const rate=$('#rate63');if(!rate.value||!rate.reportValidity()){rate.focus();return}$('#limit').value=Math.round(80000/Number(rate.value));calc()}
 form.oninput=calc""")
 s=s.replace('<dialog><button onclick="this.parentNode.close()">Close ×</button><img alt=""></dialog>', '''<dialog aria-label="Free PDF preview"><div class="steps63"><button id="prev63">← Back</button><span id="page63" aria-live="polite"></span><button id="next63">Next →</button><button onclick="this.closest('dialog').close()">Close ×</button></div><img alt=""></dialog>''')
 s=re.sub(r" document.querySelectorAll\('\.samples button'\).*",lambda m:gallery,s)
 s=s.replace(" const script=document.createElement('script')", """ const place=location.pathname.split('/').filter(Boolean).pop().replace(/\.html$/,'')
 tag('event','plan_view',{send_to:'G-BF5ZNE0F65',product_type:'single',country_id:place,page_location:clean.href})
 const script=document.createElement('script')""").replace("country_id:location.pathname.split('/').pop()","send_to:'G-BF5ZNE0F65',product_type:'single',country_id:place")
 s=s.replace('<a href="/methodology">','<a href="/methodology">')
 assert 'next63' in s and 'proof63' in s
 for suffix in ['/index.html','.html']:Path('dist/plan/'+id+suffix).write_text(s)
