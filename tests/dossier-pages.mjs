// Run after npm run build to check the static files served by GitHub Pages.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => readFileSync('dist/'+file,'utf8');
const paths = [...read('dossiers/index.html').matchAll(/href="\/(dossier\/[a-z0-9-]+)"/g)].map(m=>m[1]);
const sitemap = read('sitemap.xml');
assert.equal(new Set(paths).size,209);
for (const path of paths) {
  const html = read(path+'/index.html');
  assert.equal(html,read(path+'.html'));
  const url = 'https://refirely.com/'+path;
  assert.ok(html.includes('rel="canonical" id="canonical-link" href="'+url+'"'),path);
  assert.equal(sitemap.split('<loc>'+url+'</loc>').length,2,path);
  for (const label of ['six pages','/pricing','/dossiers','Retirement &amp; Relocation Dossier']) {
    assert.ok(html.includes(label),path+' missing '+label);
  }
}
console.log('PASS all 209 dossier links, static product pages, canonical URLs and sitemap entries');
