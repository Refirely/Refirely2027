import {pilotCountries,keys,topicPath} from '../src/topics'
import fs from 'fs';
import path from 'path';
import { INITIAL_COUNTRIES } from '../src/data/countries';
import { PUBLIC_SITE_ORIGIN, FEATURED_VISA_CORRIDORS } from '../src/data/seoRoutes';
import { DEFAULT_ACCOUNTS, isPublicMemberAccount } from '../src/data/userAccounts';

const SITE_ORIGIN = PUBLIC_SITE_ORIGIN;

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority: string;
}

const FLAGSHIP_HAVEN_IDS = new Set([
  'portugal',
  'spain',
  'costa-rica',
  'panama',
  'malaysia',
  'mexico',
  'greece',
  'italy',
  'france',
  'indonesia',
  'vietnam',
  'japan',
  'united-arab-emirates',
  'ecuador',
  'uruguay',
  'colombia',
  'croatia',
]);

export function generateSitemapXml(todayDate: string): string {
  const primaryEntries: SitemapEntry[] = [
    { loc: `${SITE_ORIGIN}/`, lastmod: todayDate, changefreq: 'weekly', priority: '1.0' },
    { loc: `${SITE_ORIGIN}/visa-check`, lastmod: todayDate, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/fire-calculator`, lastmod: todayDate, changefreq: 'weekly', priority: '0.95' },
    { loc: `${SITE_ORIGIN}/explore`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/dossiers`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/pricing`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/compare`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/scout`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/expats`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/become-a-mentor`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/digital-passport`, lastmod: todayDate, changefreq: 'weekly', priority: '0.85' },
    { loc: `${SITE_ORIGIN}/iq-quiz`, lastmod: todayDate, changefreq: 'weekly', priority: '0.9' },
    { loc: `${SITE_ORIGIN}/meetups`, lastmod: todayDate, changefreq: 'weekly', priority: '0.85' },
    { loc: `${SITE_ORIGIN}/about`, lastmod: todayDate, changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_ORIGIN}/contact`, lastmod: todayDate, changefreq: 'monthly', priority: '0.75' },
    { loc: `${SITE_ORIGIN}/methodology`, lastmod: todayDate, changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_ORIGIN}/terms`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_ORIGIN}/privacy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_ORIGIN}/refund-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_ORIGIN}/delivery-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_ORIGIN}/disclaimer`, lastmod: todayDate, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_ORIGIN}/cookie-policy`, lastmod: todayDate, changefreq: 'monthly', priority: '0.5' },
  ];

  const entries: SitemapEntry[] = [...primaryEntries];

  // Clean pre-rendered Global Visa Check corridor URLs
  for (const corridor of FEATURED_VISA_CORRIDORS) {
    entries.push({
      loc: `${SITE_ORIGIN}/visa-check/${encodeURIComponent(corridor.slug)}`,
      lastmod: todayDate,
      changefreq: 'weekly',
      priority: corridor.priority,
    });
  }

  // All 209 pre-rendered country dossier URLs
  const seenIds = new Set<string>();
  for (const country of INITIAL_COUNTRIES) {
    const id = country.id.trim();
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const isThailand = id === 'thailand';
    const isFlagship = FLAGSHIP_HAVEN_IDS.has(id);

    const verifiedLastMod =
      country.lastVerified && /^\d{4}-\d{2}-\d{2}$/.test(country.lastVerified)
        ? country.lastVerified
        : todayDate;

    entries.push({
      loc: `${SITE_ORIGIN}/dossier/${encodeURIComponent(id)}`,
      lastmod: verifiedLastMod,
      changefreq: 'monthly',
      priority: '0.7',
    });
    if(pilotCountries.includes(id))for(const k of keys){
      entries.push({loc:SITE_ORIGIN+topicPath(id,k),lastmod:verifiedLastMod,changefreq:'monthly',priority:'0.7'})
    }
    entries.push({
      loc: `${SITE_ORIGIN}/country/${encodeURIComponent(id)}`,
      lastmod: verifiedLastMod,
      changefreq: isThailand || isFlagship ? 'weekly' : 'monthly',
      priority: isThailand ? '0.95' : isFlagship ? '0.9' : '0.8',
    });
  }

  // Public pre-rendered expat profiles
  const publicMembers = DEFAULT_ACCOUNTS.filter(isPublicMemberAccount);
  for (const member of publicMembers) {
    const slug = (member.username || member.id).trim().toLowerCase();
    if (!slug) continue;
    entries.push({
      loc: `${SITE_ORIGIN}/expat/${encodeURIComponent(slug)}`,
      lastmod: todayDate,
      changefreq: 'weekly',
      priority: '0.85',
    });
  }

  const urlBlocks = entries
    .map(
      entry => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlBlocks}
</urlset>
`;
}

const today = process.env.SITEMAP_DATE || new Date().toISOString().split('T')[0];
const xml = generateSitemapXml(today);

const publicSitemapPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
const rootSitemapPath = path.resolve(process.cwd(), 'sitemap.xml');

fs.writeFileSync(publicSitemapPath, xml, 'utf8');
fs.writeFileSync(rootSitemapPath, xml, 'utf8');

const totalUrls = (xml.match(/<url>/g) || []).length;
console.log(
  `Generated sitemap.xml with 11 primary views, ${FEATURED_VISA_CORRIDORS.length} Visa Check corridors, ${INITIAL_COUNTRIES.length} country dossiers, and public profiles (${totalUrls} total URLs, lastmod: ${today}).`
);
