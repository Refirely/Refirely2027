import { readFileSync } from 'node:fs';
import { requireThat } from './ledger.mjs';

const records = JSON.parse(readFileSync('private-catalogue.json','utf8'));
const countries = new Map(records.map(r=>[r.basic.id,r]));
export const ids = [...countries.keys()];
requireThat(ids.length === 209 && ids.every(id=>/^[a-z0-9-]+$/.test(id)));

export function countryFor(id,account) {
  const record = countries.get(id);
  requireThat(record);
  const s = account?.status();
  const allowed = Boolean(s?.plan || (id === 'portugal' && s?.countryEnd > s?.now));
  return allowed ? record : {basic:record.basic};
}

export function countriesPage(id,account,offline=true) {
  if (!id) {
    return `<h1>Explore</h1><p>209 countries and territories · Local preview</p><div class="grid">${records
      .map(r=>r.basic).sort((a,b)=>a.name.localeCompare(b.name))
      .map(c=>`<a href="/countries/${c.id}">${escapeText(c.name)}</a>`).join('')}</div>`;
  }
  const {basic:c,detail} = countryFor(id,account);
  const sections = ['Visa and residency','Healthcare','Finance and tax'];
  return `<section><small>${escapeText(c.region)}</small><h1>${escapeText(c.name)}</h1>
    <p>${[c.capital,c.language,c.currency].map(escapeText).join(' · ')}</p></section>
    <p>Test content from the catalogue. Check current official guidance before making decisions.</p>
    ${sections.map(label=>`<article><h2>${label}</h2>${detail ?
      detail[label].map(line=>`<p>${escapeText(line)}</p>`).join('') :
      '<p>Premium section · Sign in with an eligible account to read the details.</p>'}</article>`).join('')}
    ${!detail && account && offline?'<a href="/member#plans">Compare subscriptions and PDF access</a>':''}
    ${!detail && offline?'<a href="/pricing">View prices and previews</a>':''}
    <p>${id==='portugal' ? '<a href="/">View Portugal offers</a>' : 'Only Portugal is available for individual purchase in this pilot.'}</p>`;
}

export function escapeText(value) {
  return String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
