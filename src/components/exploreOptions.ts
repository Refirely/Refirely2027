// Keep each legacy order ID so switching layouts cannot change the comparison model.
export const plans = [
 ['rank0','Retiree'],['rank1','Digital nomad'],['life0','Single retiree'],
 ['life1','Solo expat'],['life3','Custom match']
] as const
export const simpleOrders = [
 ['recommended','Recommended'],['budget-asc','Lowest monthly cost'],['healthcare-desc','Healthcare'],
 ['safety-desc','Safety'],['visa-difficulty-asc','Easiest visa'],['internet-speed-desc','Fastest internet'],['alpha-asc','Country A–Z']
] as const
export const topics = [
 ['Budget & visas',[
  ['nomad-burn-asc','Remote work budget'],['visa-income-asc','Lowest income requirement'],['dnv-friendly','Nomad visa options'],
  ['rank2','Purchasing power'],['rank5','Pension route'],['rank6','Remote work route']]],
 ['Health & safety',[
  ['rank3','Health access & spending'],['rank4','National safety indicators'],['life11','Walking at night']]],
 ['Work & travel',[
  ['coworking-friendly','Coworking'],['sunny-desc','Sunshine'],['travel-leisure-desc','Travel & leisure'],
  ['rank7','Digital access'],['rank9','Climate & air quality'],['rank10','Local transport'],['life12','Leisure options']]],
 ['Community',[
  ['rank8','Community ranking'],['rank11','Social life ranking'],['life4','Meeting people'],
  ['life5','Social groups'],['life6','Community activities'],['life9','Later life'],['life10','Making friends']]],
 ['Dating & nightlife',[
  ['dating-nightlife-desc','Dating & nightlife'],['life2','Nightlife only'],['life13','Adult entertainment']]],
 ['Population',[
  ['female-ratio-desc','Overall female ratio'],['life7','Women per 100 men'],['life8','Men per 100 women']]],
 ['Country name',[['alpha-desc','Country Z–A']]]
] as const
export const isReviewedOrder=(key:string)=>key.startsWith('life')||key.startsWith('rank')
export const orderLabels:Record<string,string>=Object.fromEntries([...plans,...simpleOrders,...topics.flatMap(([,options])=>[...options])])
