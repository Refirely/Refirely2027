import {INITIAL_COUNTRIES} from '../src/data/countries';
import history from '../src/data/editionHistory.json';
import {writeFileSync} from 'node:fs';
const rows=INITIAL_COUNTRIES.map(country=>{
 const h=history[country.id as keyof typeof history];
 const baseVersion='v2.'+(4+h.revision);
 return {country,sourceHash:h.hash,baseVersion,version:baseVersion,date:h.updated,revision:0,token:0,values:{},draft:null};
});
if(new Set(rows.map(x=>x.country.id)).size!==209)throw Error('Country seed incomplete');
writeFileSync(process.argv[2],JSON.stringify(rows));
