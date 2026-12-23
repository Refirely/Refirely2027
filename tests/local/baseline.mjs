import { buildMajorChapterIndex } from './src/utils/exportDossierPreviewAndContentsPdf.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INITIAL_COUNTRIES } from './src/data/countries.ts';
import { DEFAULT_DOSSIER_STORE_SETTINGS as defaults } from './src/data/dossierCatalogDefaults.ts';
import { resolveDossierProduct } from './src/utils/dossierCatalogService.ts';
const read = file => readFileSync('dist/' + file, 'utf8');
const sitemap = read('sitemap.xml');
assert.equal(INITIAL_COUNTRIES.length, 209);
const ids = new Set(INITIAL_COUNTRIES.map(country => country.id));
assert.equal(ids.size, 209);
const paths = [...sitemap.matchAll(/<loc>https:\/\/refirely\.com\/country\/([^/<]+)\/?<\/loc>/g)].map(match => match[1]);
assert.deepEqual(new Set(paths), ids);
assert.equal(paths.length, 209);
assert.match(sitemap, /refirely\.com\/dossiers/);
for (const route of ['dossiers', 'compare', 'fire-calculator', 'explore', 'visa-check']) {
  assert.ok(read(route + '/index.html').includes('/' + route));
}
assert.equal(defaults.checkoutEnabled, false);
for (const country of INITIAL_COUNTRIES) {
  assert.ok(country.name && country.id);
  const html = read('country/' + country.id + '/index.html');
  assert.ok(html.includes('/country/' + country.id));
  const product = resolveDossierProduct(country, defaults);
  assert.equal(product.countryId, country.id);
  assert.ok(product.isVisibleOnStorefront);
  for (const currency of ["INR", "USD", "EUR"]) assert.ok(product.prices[currency].isFree);
  const index = buildMajorChapterIndex(country, {includeExecutiveSummary:true, includeVisaAndLegal:true, includeHealthcareAndInsurance:true, includeCostAndBudget:true});
  assert.ok(index.rows.length >= 4 && index.totalPages > 4, country.id);
  assert.equal(product.accessMode, 'registered_free');
  assert.equal(product.isCheckoutReady, false);
}
console.log('PASS 209 unique country records, generated pages, sitemap and free member defaults');
