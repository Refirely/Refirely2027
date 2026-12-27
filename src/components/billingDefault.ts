import zones from '../data/billingZones.json';
import regions from '../data/portugalRegions.json';

// Browser-local suggestion only. Never use this as proof of residence.
export function billingDefault(uid:string){
 try {
  const saved=sessionStorage.getItem('billing-country:'+uid);
  if(saved && Object.prototype.hasOwnProperty.call(regions,saved)) return saved;
 } catch {}
 try {
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const code=zones[zone as keyof typeof zones];
  if(code && Object.prototype.hasOwnProperty.call(regions,code)) return code;
 } catch {}
 return 'IN';
}
export function rememberBilling(uid:string,code:string){
 try {sessionStorage.setItem('billing-country:'+uid,code)} catch {}
}
