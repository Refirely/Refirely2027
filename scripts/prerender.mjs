import fs from 'node:fs';
import path from 'node:path';
import {
  render,
  getPrerenderRoutes,
  generateSitemapXml,
  EMBEDDED_OG_ASSETS,
} from '../dist-ssr/entry-server.js';

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaContent(html, attr, key, content) {
  const escaped = escapeHtmlAttr(content);
  const regex = new RegExp(
    `(<meta\\s+[^>]*${attr}="${key}"[^>]*content=")([^"]*)("[^>]*>)`,
    'gi'
  );
  return html.replace(regex, (_match, prefix, _oldVal, suffix) => `${prefix}${escaped}${suffix}`);
}

function injectHeadMetadata(templateHtml, head) {
  let html = templateHtml;

  // Strip any meta keywords tag if present
  html = html.replace(/\s*<meta\s+name="keywords"[^>]*>\s*/gi, '\n    ');

  const safeTitle = escapeHtmlAttr(head.title);
  const safeUrl = escapeHtmlAttr(head.canonicalUrl);
  const safeImage = escapeHtmlAttr(head.ogImage);

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  html = replaceMetaContent(html, 'name', 'title', head.title);
  html = replaceMetaContent(html, 'name', 'description', head.description);

  if (head.robots) {
    html = replaceMetaContent(html, 'name', 'robots', head.robots);
    html = replaceMetaContent(html, 'name', 'googlebot', head.robots);
    html = replaceMetaContent(html, 'name', 'bingbot', head.robots);
  }

  html = html.replace(
    /(<link\s+rel="canonical"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1, _p2, p3) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="alternate"[^>]*hreflang="en"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1, _p2, p3) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="alternate"[^>]*hreflang="x-default"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1, _p2, p3) => `${p1}${safeUrl}${p3}`
  );
  html = html.replace(
    /(<link\s+rel="image_src"[^>]*href=")([^"]*)("[^>]*>)/i,
    (_m, p1, _p2, p3) => `${p1}${safeImage}${p3}`
  );

  html = html.replace(
    /<!-- Secondary OpenGraph Image:[\s\S]*?(?=<meta property="og:logo")/i,
    () => ''
  );

  html = replaceMetaContent(html, 'itemprop', 'name', head.title);
  html = replaceMetaContent(html, 'itemprop', 'description', head.description);
  html = html.replace(
    /(<meta\s+itemprop="image"\s+content=")([^"]*)("[^>]*>)/gi,
    (_m, p1, _p2, p3) => `${p1}${safeImage}${p3}`
  );

  html = replaceMetaContent(html, 'property', 'og:url', head.canonicalUrl);
  html = replaceMetaContent(html, 'property', 'og:title', head.title);
  html = replaceMetaContent(html, 'property', 'og:description', head.description);
  html = html.replace(
    /(<meta\s+property="og:image"[^>]*content=")([^"]*)("[^>]*>)/gi,
    (_m, p1, _p2, p3) => `${p1}${safeImage}${p3}`
  );
  html = replaceMetaContent(html, 'property', 'og:image:url', head.ogImage);
  html = replaceMetaContent(html, 'property', 'og:image:secure_url', head.ogImage);
  html = replaceMetaContent(html, 'property', 'og:image:type', head.ogImageType || 'image/jpeg');
  html = replaceMetaContent(html, 'property', 'og:image:width', head.ogImageWidth || '1200');
  html = replaceMetaContent(html, 'property', 'og:image:height', head.ogImageHeight || '630');
  html = replaceMetaContent(html, 'property', 'og:image:alt', head.ogImageAlt);

  html = replaceMetaContent(html, 'name', 'twitter:url', head.canonicalUrl);
  html = replaceMetaContent(html, 'name', 'twitter:title', head.title);
  html = replaceMetaContent(html, 'name', 'twitter:description', head.description);
  html = replaceMetaContent(html, 'name', 'twitter:image', head.ogImage);
  html = replaceMetaContent(html, 'name', 'twitter:image:alt', head.ogImageAlt);

  const jsonLdString = JSON.stringify(head.jsonLd, null, 2).replace(/<\/script>/gi, '<\\/script>');
  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+id="schema-jsonld">[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json" id="schema-jsonld">\n${jsonLdString}\n    </script>`
  );

  return html;
}

function injectRootHtml(html, renderedHtml) {
  const rootPattern = /<div id="root">[\s\S]*?<\/div>\s*(?=<script>)/i;
  if (!rootPattern.test(html)) {
    throw new Error('Could not find <div id="root">...</div> placeholder in dist/index.html');
  }
  return html.replace(rootPattern, () => `<div id="root">${renderedHtml}</div>\n    `);
}

function ensureEmbeddedOgAssets(distDir) {
  for (const [relPath, base64Data] of Object.entries(EMBEDDED_OG_ASSETS)) {
    const destPath = path.join(distDir, relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, Buffer.from(base64Data, 'base64'));
  }
}

function writeRouteHtml(distDir, route, html) {
  const cleanRelative = route.outputRelativeDir.replace(/^\/+|\/+$/g, '');
  if (!cleanRelative) {
    fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
    return;
  }

  const targetDir = path.join(distDir, cleanRelative);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');

  // Also emit dist/<route>.html so GitHub Pages serves extensionless paths with HTTP 200 OK
  // instead of a 301 trailing-slash redirect (required by WhatsApp/Instagram OG crawlers).
  if (route.writeFlatHtml) {
    const flatHtmlPath = path.join(distDir, `${cleanRelative}.html`);
    fs.mkdirSync(path.dirname(flatHtmlPath), { recursive: true });
    fs.writeFileSync(flatHtmlPath, html, 'utf8');
  }
}

async function main() {
  const cwd = process.cwd();
  const distDir = path.resolve(cwd, 'dist');
  const distSsrDir = path.resolve(cwd, 'dist-ssr');
  const templatePath = path.join(distDir, 'index.html');

  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build before scripts/prerender.mjs.');
  }

  // 1. Write embedded OpenGraph image assets into dist/assets/og/...
  ensureEmbeddedOgAssets(distDir);

  // 2. Read original client template BEFORE overwriting dist/index.html
  const originalTemplateHtml = fs.readFileSync(templatePath, 'utf8');

  // 3. Prerender homepage + all feature pages + visa corridors + all 209 country dossiers + public profiles
  const routes = getPrerenderRoutes();
  let countryCount = 0;
  let visaCorridorCount = 0;
  let profileCount = 0;

  const assets = fs.readdirSync(path.join(distDir, 'assets'));
  const routeChunks = { '/explore': 'DirectoryExplorer', '/dossiers': 'DossiersStorefrontPage' };
  for (const route of routes) {
    const { html: renderedHtml, head } = render(route.urlPath);
    let pageHtml = injectHeadMetadata(originalTemplateHtml, head);
    const match = /^\/(country|dossier)\/([a-z0-9-]+)(?:\/[a-z-]+)?$/.exec(route.urlPath);
    const chunk = match ? (match[1] === 'country' ? 'CountryDossier' : 'CountryDossierPdfPage') : routeChunks[route.urlPath];
    const routeJs = chunk && assets.find(file => file.startsWith(chunk + '-') && file.endsWith('.js'));
    const cover = match && fs.existsSync(path.join(cwd,'src/assets/dossier-covers',match[2]+'.webp'))
      && assets.find(file => file.startsWith(match[2]+'-') && file.endsWith('.webp'));
    const hints = [
      cover && `<link rel="preload" as="image" href="/assets/${cover}" fetchpriority="high">`,
      routeJs && `<link rel="modulepreload" crossorigin href="/assets/${routeJs}">`
    ].filter(Boolean).join('\n');
    if (hints) pageHtml = pageHtml.replace('</head>', hints + '\n</head>');
    pageHtml = injectRootHtml(pageHtml, renderedHtml);
    writeRouteHtml(distDir, route, pageHtml);

    if (/^\/country\/[^/]+$/.test(route.urlPath)) countryCount++;
    else if (route.urlPath.startsWith('/visa-check/')) visaCorridorCount++;
    else if (route.urlPath.startsWith('/expat/')) profileCount++;
  }

  // 4. Write dist/404.html SPA fallback for GitHub Pages (preserves clean routing for dynamic/unlisted paths)
  fs.writeFileSync(path.join(distDir, '404.html'), originalTemplateHtml, 'utf8');

  // 5. Generate dist/sitemap.xml (and keep public/sitemap.xml in sync) from the exact same data source
  const today = process.env.SITEMAP_DATE || new Date().toISOString().split('T')[0];
  process.env.RF_ARTICLES='1';
  const {articles}=await import('./growth/build.mjs');
  const extra=articles();
  for(const {url,head,content} of extra){
    if(fs.existsSync(path.join(distDir,url+'.html')))throw Error('Duplicate '+url);
    writeRouteHtml(distDir,{outputRelativeDir:url,writeFlatHtml:true},injectRootHtml(injectHeadMetadata(originalTemplateHtml,head),content));
  }
  const sitemapXml = generateSitemapXml(today).replace('</urlset>',extra.map(({url})=>'<url><loc>https://refirely.com/'+url+'</loc></url>').join('\n')+'\n</urlset>');
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.resolve(cwd, 'public', 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.resolve(cwd, 'sitemap.xml'), sitemapXml, 'utf8');
  const totalSitemapUrls = (sitemapXml.match(/<url>/g) || []).length;

  // 6. Clean up dist-ssr so only dist/ holds deployable output
  if (fs.existsSync(distSsrDir)) {
    fs.rmSync(distSsrDir, { recursive: true, force: true });
  }

  console.log(
    `SSG prerender complete: ${routes.length} routes (${countryCount} countries, ${visaCorridorCount} visa corridors, ${profileCount} profile paths), ${totalSitemapUrls} sitemap URLs, 404.html written, dist-ssr cleaned.`
  );
}

await main();
