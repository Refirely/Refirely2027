import {funnel} from '../utils/growth'
import type { DossierAccountData } from './DossierAccount';

export async function loadDossiers(signal: AbortSignal, session: {uid: string; getIdToken(): Promise<string>}, origin=''): Promise<DossierAccountData> {
  const read = async (path: string, type: string) => {
    const response = await fetch(origin+'/api/dossiers' + path, {
      headers: {Authorization: 'Bearer ' + await session.getIdToken()}, credentials: 'omit', cache: 'no-store', redirect: 'error', signal,
    });
    if (!response.ok || response.headers.get('content-type')?.split(';')[0] !== type)
      throw new Error('Dossier unavailable');
    return response;
  };
  const {ownerId, research, orders,plan,credits,plans,cancelled,end} = await (await read('', 'application/json')).json();
  if (ownerId !== session.uid || !Array.isArray(orders)) throw new Error('Invalid account');
  return {
    ownerId, research, orders,plan,credits,plans,cancelled,end,
    async verifyPurchase(id,countryId){
      const fresh=await (await read('/'+encodeURIComponent(id)+'/custom-access', 'application/json')).json();
      signal.throwIfAborted();
      const order=fresh.order;
      if(fresh.ownerId!==session.uid || order?.id!==id || order.countryId!==countryId || order.status!=='Ready')
        throw Error('Access unavailable');
    },
    async download(id) {
      const pdf = await (await read('/' + encodeURIComponent(id) + '/pdf', 'application/pdf')).blob();
      signal.throwIfAborted();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(pdf);
      const country=String(orders.find(o=>o.id===id)?.countryId||'country').replace(/[^a-z0-9-]/gi,'');
      link.download=id.length===64?'ReFIREly-Standard.pdf':'ReFIREly-'+country.replace(/^[a-z]/,c=>c.toUpperCase())+'-Master.pdf';
      link.click();
      if(id.length!==64)funnel('library_download',country);
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    },
  };
}
