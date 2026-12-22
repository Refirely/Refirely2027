import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { COUNTRY_LANDMARK_PHOTOS } from '../src/data/countryLandmarkPhotos.ts';
import { INITIAL_COUNTRIES } from '../src/data/countries.ts';

const execFileAsync = promisify(execFile);

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'og', 'countries');
const ICON_PATH = path.join(ROOT_DIR, 'public', 'assets', 'aistudio', 'refirely-icon.png');
const LOGO_FONT_BOLD = 'Liberation-Sans-Bold';
const LOGO_FONT_REGULAR = 'Liberation-Sans';
const USER_AGENT = 'ReFIREly-OG-Generator/1.0 (https://refirely.com; support@refirely.com)';

const WIDTH = 1200;
const HEIGHT = 630;
const CONCURRENCY = 8;

function parseArgs() {
  const args = process.argv.slice(2);
  let force = false;
  let idsFilter = null;
  let limit = null;

  for (const arg of args) {
    if (arg === '--force') force = true;
    else if (arg.startsWith('--ids=')) {
      idsFilter = new Set(
        arg
          .slice('--ids='.length)
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      );
    } else if (arg.startsWith('--limit=')) {
      const n = Number(arg.slice('--limit='.length));
      if (Number.isFinite(n) && n > 0) limit = Math.floor(n);
    }
  }
  return { force, idsFilter, limit };
}

function escapeDrawText(str) {
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/'/g, "\\'")
    .replace(/%/g, '%%');
}

function truncateText(str, maxLen) {
  const s = String(str || '').trim();
  if (s.length <= maxLen) return s;
  return `${s.slice(0, maxLen - 1).trimEnd()}…`;
}

/**
 * Generates a crisp, reusable white rounded-square ReFIREly logo badge PNG
 * matching the top-left badge style used on home-hero.jpg & explore-havens.jpg.
 */
async function buildLogoBadge(tmpDir) {
  const badgePath = path.join(tmpDir, 'refirely-badge.png');
  const iconResized = path.join(tmpDir, 'icon-circle.png');
  const ringPath = path.join(tmpDir, 'icon-ring.png');
  const rainbowBarPath = path.join(tmpDir, 'rainbow-bar.png');
  const wordmarkPath = path.join(tmpDir, 'wordmark.png');
  const cardPath = path.join(tmpDir, 'badge-card.png');

  // 1. Resize official ReFIREly emblem cleanly to fit inside the circular ring with zero square overflow
  await execFileAsync('convert', [
    ICON_PATH,
    '-resize', '66x66',
    '-background', 'none',
    '-gravity', 'center',
    '-extent', '76x76',
    iconResized,
  ]);

  // 2. Build clean crisp circular ring (94x94) with pure white inner disc + emblem
  await execFileAsync('convert', [
    '-size', '94x94', 'xc:none',
    '-fill', '#0d9488',
    '-draw', 'circle 47,47 47,2',
    '-fill', '#ffffff',
    '-draw', 'circle 47,47 47,5.5',
    iconResized,
    '-gravity', 'center', '-compose', 'Over', '-composite',
    ringPath,
  ]);

  // 3. Build horizontal rainbow spectrum bar (132x4, rounded)
  await execFileAsync('convert', [
    '-size', '4x132', 'gradient:#0d9488-#6366f1',
    '-rotate', '90',
    '-resize', '132x4!',
    '(',
      '-size', '132x4', 'xc:black',
      '-fill', 'white',
      '-draw', 'roundrectangle 0,0 131,3 2,2',
    ')',
    '-alpha', 'off', '-compose', 'CopyOpacity', '-composite',
    rainbowBarPath,
  ]);

  // 4. Build centered multicolored ReFIREly wordmark strip (168x32)
  await execFileAsync('convert', [
    '-size', '168x32', 'xc:none',
    '-gravity', 'northwest',
    '-font', LOGO_FONT_BOLD,
    '-pointsize', '27',
    '-fill', '#0f172a', '-annotate', '+18+4', 'Re',
    '-fill', '#ea580c', '-annotate', '+53+4', 'FIRE',
    '-fill', '#0d9488', '-annotate', '+116+4', 'ly',
    '-trim', '+repage',
    wordmarkPath,
  ]);

  // 5. Assemble crisp rounded white card (168x164)
  await execFileAsync('convert', [
    '-size', '168x164', 'xc:none',
    '-fill', 'rgba(255,255,255,0.97)',
    '-draw', 'roundrectangle 0,0 167,163 22,22',
    '-fill', 'none',
    '-stroke', 'rgba(226,232,240,0.95)',
    '-strokewidth', '1.5',
    '-draw', 'roundrectangle 1,1 166,162 21,21',
    '-stroke', 'none',
    // Circular emblem at top
    ringPath, '-gravity', 'north', '-geometry', '+0+12', '-compose', 'Over', '-composite',
    // Wordmark cleanly below emblem (y=114..140)
    wordmarkPath, '-gravity', 'north', '-geometry', '+0+114', '-compose', 'Over', '-composite',
    // Rainbow bar cleanly underneath wordmark (y=147..151)
    rainbowBarPath, '-gravity', 'north', '-geometry', '+0+147', '-compose', 'Over', '-composite',
    cardPath,
  ]);

  // 6. Add gentle soft drop shadow
  await execFileAsync('convert', [
    cardPath,
    '(', '+clone', '-background', '#0f172a', '-shadow', '35x8+0+5', ')',
    '+swap',
    '-background', 'none',
    '-layers', 'merge',
    '+repage',
    badgePath,
  ]);

  return badgePath;
}

/**
 * Generates a reusable bottom dark gradient scrim PNG (1200x630)
 */
async function buildBottomScrim(tmpDir) {
  const scrimPath = path.join(tmpDir, 'bottom-scrim.png');
  await execFileAsync('convert', [
    '-size', `${WIDTH}x${HEIGHT}`, 'xc:none',
    '(',
      '-size', `${WIDTH}x340`,
      'gradient:rgba(2,6,23,0)-rgba(2,6,23,0.90)',
    ')',
    '-gravity', 'south',
    '-compose', 'Over',
    '-composite',
    '(',
      '-size', `${WIDTH}x130`,
      'gradient:rgba(15,23,42,0.18)-rgba(15,23,42,0)',
    ')',
    '-gravity', 'north',
    '-compose', 'Over',
    '-composite',
    scrimPath,
  ]);
  return scrimPath;
}

/**
 * Generates a crisp centered refirely.com pill badge PNG
 */
async function buildDomainPill(tmpDir) {
  const pillPath = path.join(tmpDir, 'domain-pill.png');
  await execFileAsync('convert', [
    '-size', '186x46', 'xc:none',
    '-fill', 'rgba(15,23,42,0.78)',
    '-stroke', 'rgba(255,255,255,0.32)',
    '-strokewidth', '1.5',
    '-draw', 'roundrectangle 1,1 184,44 22,22',
    '-stroke', 'none',
    '-gravity', 'center',
    '-font', LOGO_FONT_BOLD,
    '-pointsize', '20',
    '-fill', '#f8fafc',
    '-annotate', '+0+0', 'refirely.com',
    pillPath,
  ]);
  return pillPath;
}

async function downloadImage(url, destPath) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'image/jpeg,image/png,image/webp,*/*',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    if (!ct.startsWith('image/')) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) return false;
    fs.writeFileSync(destPath, buf);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function makeFallbackBackground(destPath) {
  await execFileAsync('convert', [
    '-size', `${WIDTH}x${HEIGHT}`,
    'gradient:#0f172a-#0d9488',
    destPath,
  ]);
}

async function renderCountryCard(country, photoCfg, badgePath, scrimPath, pillPath, tmpDir) {
  const rawPath = path.join(tmpDir, `${country.id}-raw.img`);
  const outPath = path.join(OUT_DIR, `${country.id}.jpg`);

  let sourceType = 'gradient';
  const candidates = [photoCfg?.photoUrl, photoCfg?.fallbackPhotoUrl, country.imageUrl].filter(
    u => typeof u === 'string' && (u.startsWith('https://') || u.startsWith('/'))
  );

  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    let ok = false;
    if (candidate.startsWith('/')) {
      const localPath = path.join(ROOT_DIR, 'public', candidate.replace(/^\/+/, ''));
      if (fs.existsSync(localPath)) {
        fs.copyFileSync(localPath, rawPath);
        ok = true;
      }
    } else {
      ok = await downloadImage(candidate, rawPath);
    }
    if (ok) {
      try {
        await execFileAsync('identify', [rawPath]);
        sourceType = i === 0 ? 'primary' : 'fallback';
        break;
      } catch {
        // corrupt or unsupported format, try next candidate
      }
    }
  }

  if (sourceType === 'gradient') {
    await makeFallbackBackground(rawPath);
  }

  const countryName = truncateText(country.name, 26);
  const regionUpper = String(country.region || 'GLOBAL HAVEN').toUpperCase();
  const landmarkLabel = truncateText(photoCfg?.landmarkLabel || `${country.capital || country.name} & Scenic Highlights`, 56);
  const singleBudget = country.costOfLiving?.monthlyBudgetSingleUSD
    ? `$${Math.round(country.costOfLiving.monthlyBudgetSingleUSD).toLocaleString('en-US')}/mo`
    : null;
  const kicker = singleBudget
    ? `RETIREMENT & NOMAD GUIDE  ·  ${regionUpper}  ·  FROM ${singleBudget}`
    : `RETIREMENT & NOMAD GUIDE  ·  ${regionUpper}`;

  const safeName = escapeDrawText(countryName);
  const safeKicker = escapeDrawText(kicker);
  const safeLandmark = escapeDrawText(landmarkLabel);

  const namePointSize = countryName.length > 20 ? 44 : countryName.length > 14 ? 52 : 58;
  const nameY = countryName.length > 20 ? 496 : countryName.length > 14 ? 490 : 486;

  await execFileAsync('convert', [
    rawPath,
    '-auto-orient',
    '-resize', `${WIDTH}x${HEIGHT}^`,
    '-gravity', 'center',
    '-extent', `${WIDTH}x${HEIGHT}`,
    '-modulate', '100,108,100',
    scrimPath, '-gravity', 'northwest', '-compose', 'Over', '-composite',
    badgePath, '-gravity', 'northwest', '-geometry', '+26+24', '-compose', 'Over', '-composite',
    pillPath, '-gravity', 'southeast', '-geometry', '+44+38', '-compose', 'Over', '-composite',
    // Kicker line with subtle dark shadow for crisp contrast on bright scenes
    '-gravity', 'northwest',
    '-font', LOGO_FONT_BOLD,
    '-pointsize', '17',
    '-fill', 'rgba(2,6,23,0.78)',
    '-annotate', '+47+457', safeKicker,
    '-fill', '#fcd34d',
    '-annotate', '+46+456', safeKicker,
    // Country name with soft dark drop shadow (top ~486, ends ~548)
    '-font', LOGO_FONT_BOLD,
    '-pointsize', String(namePointSize),
    '-fill', 'rgba(2,6,23,0.72)',
    '-annotate', `+48+${nameY + 2}`, safeName,
    '-fill', '#ffffff',
    '-annotate', `+46+${nameY}`, safeName,
    // Landmark subtitle cleanly below (top ~564, ends ~590)
    '-font', LOGO_FONT_REGULAR,
    '-pointsize', '22',
    '-fill', 'rgba(2,6,23,0.72)',
    '-annotate', '+47+565', safeLandmark,
    '-fill', 'rgba(241,245,249,0.96)',
    '-annotate', '+46+564', safeLandmark,
    '-strip',
    '-colorspace', 'sRGB',
    '-sampling-factor', '4:2:0',
    '-interlace', 'Plane',
    '-quality', '76',
    outPath,
  ]);

  try {
    fs.unlinkSync(rawPath);
  } catch {
    // ignore cleanup error
  }

  return sourceType;
}

async function main() {
  const { force, idsFilter, limit } = parseArgs();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // Deduplicate ALL_COUNTRIES by id
  const seen = new Set();
  let targets = [];
  for (const c of INITIAL_COUNTRIES) {
    if (!c || !c.id || seen.has(c.id)) continue;
    seen.add(c.id);
    if (idsFilter && !idsFilter.has(c.id)) continue;
    targets.push(c);
  }
  if (limit) targets = targets.slice(0, limit);

  if (!force) {
    targets = targets.filter(c => {
      const p = path.join(OUT_DIR, `${c.id}.jpg`);
      return !fs.existsSync(p) || fs.statSync(p).size < 8000;
    });
  }

  if (targets.length === 0) {
    console.log('All target country OG images already exist.');
    return;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'refirely-og-'));
  console.log(`Generating ${targets.length} branded country OG images (concurrency=${CONCURRENCY})...`);

  const stats = { primary: 0, fallback: 0, gradient: 0, errors: 0 };
  const startedAt = Date.now();

  try {
    const [badgePath, scrimPath, pillPath] = await Promise.all([
      buildLogoBadge(tmpDir),
      buildBottomScrim(tmpDir),
      buildDomainPill(tmpDir),
    ]);

    let idx = 0;
    const workers = Array.from({ length: Math.min(CONCURRENCY, targets.length) }, async () => {
      while (idx < targets.length) {
        const current = targets[idx++];
        const photoCfg = COUNTRY_LANDMARK_PHOTOS[current.id];
        try {
          const result = await renderCountryCard(current, photoCfg, badgePath, scrimPath, pillPath, tmpDir);
          stats[result]++;
        } catch (err) {
          stats.errors++;
          console.error(`Failed ${current.id}:`, err?.message || err);
        }
        const done = stats.primary + stats.fallback + stats.gradient + stats.errors;
        if (done % 25 === 0 || done === targets.length) {
          const sec = ((Date.now() - startedAt) / 1000).toFixed(1);
          console.log(`  [${done}/${targets.length}] primary=${stats.primary} fallback=${stats.fallback} gradient=${stats.gradient} errors=${stats.errors} (${sec}s)`);
        }
      }
    });

    await Promise.all(workers);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log('Done!', stats);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
