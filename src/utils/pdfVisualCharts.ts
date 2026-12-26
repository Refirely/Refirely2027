import {reviewPlans,reviewSources} from '../data/reviewBudgets';
import { Country, ShortTermVisaOption } from '../types';
import { COUNTRY_LANDMARK_PHOTOS } from '../data/countryLandmarkPhotos';
import { CountryHealthcareIntelligence } from '../data/countryHealthcare';
import { CountryHousingProfile } from '../data/countryHousingAndRentals';
import { getCountryGastronomyProfile } from '../data/countryFoodAndGastronomy';
import { SoloFemaleCountryProfile } from '../data/countrySoloFemaleTravel';
import { CountryExpatReceptionProfile } from '../data/countryExpatReception';

type CountryHealthcareProfile = CountryHealthcareIntelligence;
type CountryGastronomyProfile = ReturnType<typeof getCountryGastronomyProfile>;

/**
 * High-DPI Canvas infographic, chart, gauge, and destination hero photo renderer
 * for the ReFIREly Country Master Dossier PDF.
 *
 * Every function returns a PNG data URL suitable for `doc.addImage(...)`, or `null`
 * gracefully when running outside a browser canvas environment (e.g. Node tests).
 */

export interface RenderedVisualAsset {
  dataUrl: string;
  /** Suggested aspect ratio (width / height) for crisp distortion-free PDF embedding */
  aspectRatio: number;
  /** Embedded image format ('PNG' for lossless crisp charts, 'JPEG' for photographs) */
  format?: 'PNG' | 'JPEG';
}

const FONT_STACK = '"Outfit", "Figtree", "Inter", system-ui, -apple-system, sans-serif';

const PALETTE = {
  navy: '#0f172a',
  indigo900: '#1e1b4b',
  indigo: '#4f46e5',
  indigoSoft: '#eef2ff',
  teal: '#0d9488',
  tealDark: '#0f766e',
  tealSoft: '#f0fdfa',
  emerald: '#059669',
  emeraldSoft: '#ecfdf5',
  violet: '#7c3aed',
  violetSoft: '#f5f3ff',
  amber: '#d97706',
  amberSoft: '#fffbeb',
  orange: '#ea580c',
  rose: '#e11d48',
  roseSoft: '#fff1f2',
  sky: '#0284c7',
  skySoft: '#f0f9ff',
  slate900: '#0f172a',
  slate700: '#334155',
  slate600: '#475569',
  slate500: '#64748b',
  slate400: '#94a3b8',
  slate200: '#e2e8f0',
  slate100: '#f1f5f9',
  slate50: '#f8fafc',
  white: '#ffffff',
};

function createCanvas(logicalW: number, logicalH: number, scale = 2.2) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.white;
  ctx.fillRect(0, 0, logicalW, logicalH);
  ctx.textBaseline = 'middle';
  return { canvas, ctx, w: logicalW, h: logicalH };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCardFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: { bg?: string; border?: string; radius?: number; accentTop?: string }
) {
  const radius = opts?.radius ?? 14;
  ctx.save();
  roundRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = opts?.bg ?? PALETTE.white;
  ctx.fill();
  ctx.strokeStyle = opts?.border ?? PALETTE.slate200;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (opts?.accentTop) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = opts.accentTop;
    ctx.fillRect(x, y, w, 4.5);
    ctx.restore();
  }
  ctx.restore();
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (ctx.measureText(clean).width <= maxW) return clean;
  let out = clean;
  while (out.length > 3 && ctx.measureText(`${out}...`).width > maxW) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

function parseFirstUSDNumber(str: string | undefined | null, fallback = 0): number {
  if (!str) return fallback;
  const cleaned = str.replace(/,/g, '');
  const matches = cleaned.match(/\$?\s*(\d+(?:\.\d+)?)/g);
  if (!matches || matches.length === 0) return fallback;
  const nums = matches
    .map(m => parseFloat(m.replace(/[^0-9.]/g, '')))
    .filter(n => !Number.isNaN(n) && n >= 0);
  if (nums.length === 0) return fallback;
  if (nums.length >= 2) return (nums[0] + nums[1]) / 2;
  return nums[0];
}

function parseDurationDays(str: string | undefined | null): number {
  if (!str) return 90;
  const lower = str.toLowerCase();
  const numMatch = lower.match(/(\d+(?:\.\d+)?)/);
  const num = numMatch ? parseFloat(numMatch[1]) : 90;
  if (lower.includes('year')) return Math.min(1825, Math.round(num * 365));
  if (lower.includes('month')) return Math.min(1095, Math.round(num * 30));
  if (lower.includes('week')) return Math.round(num * 7);
  return Math.round(num);
}

function drawArcGauge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  score: number,
  color: string,
  trackColor: string,
  label: string,
  sublabel?: string
) {
  const clamped = Math.max(0, Math.min(100, score));
  const start = Math.PI * 0.78;
  const totalSpan = Math.PI * 1.44;
  const end = start + totalSpan;
  const valEnd = start + (clamped / 100) * totalSpan;

  ctx.save();
  // Track arc
  ctx.beginPath();
  ctx.arc(cx, cy, r, start, end);
  ctx.strokeStyle = trackColor;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Value arc
  if (clamped > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, valEnd);
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Big score number
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 ${Math.round(r * 0.56)}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(clamped)}`, cx, cy - 2);

  ctx.fillStyle = PALETTE.slate500;
  ctx.font = `600 9.5px ${FONT_STACK}`;
  ctx.fillText('/ 100', cx, cy + r * 0.34);

  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillText(truncateText(ctx, label, r * 2.5), cx, cy + r + 14);

  if (sublabel) {
    ctx.fillStyle = PALETTE.slate500;
    ctx.font = `500 9px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, sublabel, r * 2.6), cx, cy + r + 27);
  }
  ctx.restore();
}

function loadImageWithTimeout(url: string, timeoutMs = 3800): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    let settled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        img.src = '';
        resolve(null);
      }
    }, timeoutMs);

    img.onload = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        if (img.naturalWidth > 40 && img.naturalHeight > 40) {
          resolve(img);
        } else {
          resolve(null);
        }
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    };
    img.src = url;
  });
}

async function fetchBestCountryPhoto(country: Country): Promise<{
  img: HTMLImageElement | null;
  landmarkLabel: string;
}> {
  const cfg = COUNTRY_LANDMARK_PHOTOS[country.id];
  const landmarkLabel = cfg?.landmarkLabel || `${country.capital}, ${country.name}`;
  const candidates: string[] = [];

  if (cfg?.photoUrl) candidates.push(cfg.photoUrl);
  if (cfg?.fallbackPhotoUrl) candidates.push(cfg.fallbackPhotoUrl);
  if (!reviewPlans[country.id] && country.imageUrl) candidates.push(country.imageUrl);

  for (const rawUrl of candidates) {
    const cleanUrl = rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl;
    const direct = await loadImageWithTimeout(cleanUrl, 3200);
    if (direct) return { img: direct, landmarkLabel };

    if (/^https?:\/\//i.test(cleanUrl)) {
      const proxied = `https://wsrv.nl/?url=${encodeURIComponent(cleanUrl)}&w=1200&q=85&output=jpg`;
      const viaProxy = await loadImageWithTimeout(proxied, 4000);
      if (viaProxy) return { img: viaProxy, landmarkLabel };
    }
  }
  return { img: null, landmarkLabel };
}

/**
 * 1. COVER PAGE HERO BANNER (Real Destination Photo with Rounded Corners + Fallback Postcard)
 */
export async function renderCountryHeroBanner(
  country: Country
): Promise<RenderedVisualAsset | null> {
  const c = createCanvas(760, 236, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;
  const { img, landmarkLabel } = await fetchBestCountryPhoto(country);

  ctx.save();
  roundRectPath(ctx, 2, 2, w - 4, h - 4, 22);
  ctx.clip();

  if (img) {
    // Cover-crop photo cleanly
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let dw = w;
    let dh = h;
    let dx = 0;
    let dy = 0;
    if (imgRatio > boxRatio) {
      dh = h;
      dw = h * imgRatio;
      dx = (w - dw) / 2;
    } else {
      dw = w;
      dh = w / imgRatio;
      dy = (h - dh) / 2;
    }
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    // Gorgeous illustrated travel-poster fallback gradient (never blank/broken!)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (country.climate.category === 'Tropical') {
      grad.addColorStop(0, '#0f766e');
      grad.addColorStop(0.55, '#0369a1');
      grad.addColorStop(1, '#1e1b4b');
    } else if (country.climate.category === 'Mediterranean') {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.5, '#4f46e5');
      grad.addColorStop(1, '#b45309');
    } else {
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.55, '#3730a3');
      grad.addColorStop(1, '#0d9488');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Warm sun orb
    const sun = ctx.createRadialGradient(w * 0.78, h * 0.34, 8, w * 0.78, h * 0.34, 120);
    sun.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
    sun.addColorStop(0.45, 'rgba(251, 146, 60, 0.28)');
    sun.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Subtle layered mountain/coast silhouettes
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.18, h * 0.42, w * 0.38, h * 0.68);
    ctx.quadraticCurveTo(w * 0.62, h * 0.36, w * 0.82, h * 0.64);
    ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.82);
    ctx.quadraticCurveTo(w * 0.28, h * 0.62, w * 0.55, h * 0.79);
    ctx.quadraticCurveTo(w * 0.78, h * 0.64, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  // Editorial bottom & top scrim so overlay pills stay super readable
  const scrim = ctx.createLinearGradient(0, 0, 0, h);
  scrim.addColorStop(0, 'rgba(15, 23, 42, 0.18)');
  scrim.addColorStop(0.45, 'rgba(15, 23, 42, 0.08)');
  scrim.addColorStop(1, 'rgba(15, 23, 42, 0.78)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, h);

  // Top-left Region pill
  const pillText = `${country.region.toUpperCase()}  ·  ${country.code.toUpperCase()}`;
  ctx.font = `700 11px ${FONT_STACK}`;
  const pw = ctx.measureText(pillText).width + 26;
  roundRectPath(ctx, 20, 18, pw, 28, 14);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(pillText, 33, 32);

  // Top-right climate pill
  const climatePill = `${country.climate.annualSunnyDays} Sunny Days / yr`;
  const cpw = ctx.measureText(climatePill).width + 24;
  roundRectPath(ctx, w - cpw - 20, 18, cpw, 28, 14);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.88)';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(climatePill, w - cpw / 2 - 20, 32);

  // Bottom location caption & tagline
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5eead4';
  ctx.font = `700 11px ${FONT_STACK}`;
  ctx.fillText(truncateText(ctx, `FEATURED: ${landmarkLabel.toUpperCase()}`, w - 180), 22, h - 42);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 22px ${FONT_STACK}`;
  ctx.fillText(
    truncateText(ctx, `${country.name} · Capital: ${country.capital}`, w - 180),
    22,
    h - 20
  );

  // Bottom-right quick badge
  const scoreBadgeW = 128;
  roundRectPath(ctx, w - scoreBadgeW - 20, h - 54, scoreBadgeW, 38, 12);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fill();
  ctx.fillStyle = PALETTE.indigo;
  ctx.font = `700 9px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText('3-AXIS LIFESTYLE', w - scoreBadgeW / 2 - 20, h - 43);
  const avgScore = Math.round(
    (country.lifestyle.healthcareScore +
      country.lifestyle.safetyScore +
      country.lifestyle.walkabilityScore) /
      3
  );
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 16px ${FONT_STACK}`;
  ctx.fillText(`${avgScore} / 100`, w - scoreBadgeW / 2 - 20, h - 26);

  ctx.restore();

  // Crisp subtle outer rounded border
  ctx.save();
  roundRectPath(ctx, 2, 2, w - 4, h - 4, 22);
  ctx.strokeStyle = 'rgba(79, 70, 229, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  return {
    dataUrl: c.canvas.toDataURL('image/jpeg', 0.9),
    aspectRatio: w / h,
    format: 'JPEG',
  };
}

/**
 * 2. 6-AXIS SUITABILITY RADAR CHART + HORIZONTAL BENCHMARK BARS
 */
export function renderSuitabilityRadarChart(
  countryName: string,
  axes: Array<{ label: string; score: number; benchmark: number; color: string }>
): RenderedVisualAsset | null {
  const c = createCanvas(760, 286, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.slate50,
    border: PALETTE.slate200,
    radius: 16,
    accentTop: PALETTE.teal,
  });

  // Title
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillText(`${countryName} — 6-Axis Suitability Radar vs. Global Expat Average`, 22, 26);

  // Legend
  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.arc(w - 235, 26, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.fillText(countryName, w - 226, 26);

  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(w - 115, 26, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.fillText('Global Avg', w - 106, 26);

  // Left side: Hexagonal Radar
  const cx = 186;
  const cy = 160;
  const maxR = 88;
  const count = axes.length;

  // Grid rings
  [0.25, 0.5, 0.75, 1].forEach(level => {
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
      const px = cx + Math.cos(ang) * maxR * level;
      const py = cy + Math.sin(ang) * maxR * level;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = level === 1 ? '#ffffff' : 'rgba(226, 232, 240, 0.14)';
    ctx.fill();
    ctx.strokeStyle = PALETTE.slate200;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Spokes & labels
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR);
    ctx.strokeStyle = PALETTE.slate200;
    ctx.lineWidth = 1;
    ctx.stroke();

    const lx = cx + Math.cos(ang) * (maxR + 22);
    const ly = cy + Math.sin(ang) * (maxR + 18);
    ctx.textAlign = Math.cos(ang) > 0.2 ? 'left' : Math.cos(ang) < -0.2 ? 'right' : 'center';
    ctx.fillStyle = PALETTE.slate700;
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillText(axes[i].label, lx, ly);
  }

  // Global Benchmark Polygon (dashed amber)
  ctx.save();
  ctx.beginPath();
  axes.forEach((a, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
    const r = (Math.max(0, Math.min(100, a.benchmark)) / 100) * maxR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(217, 119, 6, 0.10)';
  ctx.fill();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Country Polygon (solid teal/indigo gradient)
  const polyGrad = ctx.createLinearGradient(cx - maxR, cy - maxR, cx + maxR, cy + maxR);
  polyGrad.addColorStop(0, 'rgba(13, 148, 136, 0.42)');
  polyGrad.addColorStop(1, 'rgba(79, 70, 229, 0.34)');

  ctx.beginPath();
  axes.forEach((a, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
    const r = (Math.max(0, Math.min(100, a.score)) / 100) * maxR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.strokeStyle = PALETTE.tealDark;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Dots on Country vertices
  axes.forEach((a, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / count;
    const r = (Math.max(0, Math.min(100, a.score)) / 100) * maxR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.white;
    ctx.fill();
    ctx.strokeStyle = PALETTE.tealDark;
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Right side: 6 Horizontal Progress Bars with delta badges
  const panelX = 368;
  const panelW = w - panelX - 24;
  drawCardFrame(ctx, panelX, 50, panelW, h - 70, {
    bg: PALETTE.white,
    border: PALETTE.slate200,
    radius: 12,
  });

  axes.forEach((a, idx) => {
    const rowY = 72 + idx * 33;
    const barX = panelX + 16;
    const barW = panelW - 110;
    const delta = a.score - a.benchmark;

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillText(a.label, barX, rowY);

    // Score & delta pill right
    const badgeColor = delta >= 0 ? PALETTE.emerald : PALETTE.amber;
    const badgeBg = delta >= 0 ? PALETTE.emeraldSoft : PALETTE.amberSoft;
    roundRectPath(ctx, panelX + panelW - 84, rowY - 9, 68, 18, 9);
    ctx.fillStyle = badgeBg;
    ctx.fill();
    ctx.fillStyle = badgeColor;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${a.score} (${delta >= 0 ? '+' : ''}${delta})`, panelX + panelW - 50, rowY);

    // Bar track
    roundRectPath(ctx, barX, rowY + 10, barW, 8, 4);
    ctx.fillStyle = PALETTE.slate100;
    ctx.fill();

    // Bar fill
    roundRectPath(ctx, barX, rowY + 10, Math.max(8, (a.score / 100) * barW), 8, 4);
    ctx.fillStyle = a.color;
    ctx.fill();

    // Benchmark vertical tick marker
    const bmX = barX + (a.benchmark / 100) * barW;
    ctx.strokeStyle = PALETTE.slate900;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bmX, rowY + 7);
    ctx.lineTo(bmX, rowY + 21);
    ctx.stroke();
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 3. RESIDENCY-TO-PR/CITIZENSHIP VISUAL TIMELINE + VISA INCOME VS BUDGET CHART
 */
export function renderVisaTimelineAndIncomeChart(
  country: Country
): RenderedVisualAsset | null {
  const c = createCanvas(760, 265, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.slate50,
    border: PALETTE.slate200,
    radius: 16,
    accentTop: PALETTE.indigo,
  });

  // Top Half: Visual Milestone Timeline
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13.5px ${FONT_STACK}`;
  ctx.fillText(
    `${country.name} Residency Pathway — From Consular Filing to Permanent Status`,
    22,
    25
  );

  const prTextLower = (country.visa.pathwayToPR || '').toLowerCase();
  const hasNoDirectPr =
    country.id === 'thailand' ||
    country.id === 'united-arab-emirates' ||
    prTextLower.includes('does not') ||
    prTextLower.includes('no direct') ||
    prTextLower.includes('renewable only') ||
    prTextLower.includes('non-immigrant') ||
    prTextLower.includes('not lead');

  const steps = [
    {
      step: 'STEP 1',
      title: 'Consular Dossier',
      sub: `Apostille / legalize`,
      time: `Month 1`,
      color: PALETTE.teal,
    },
    {
      step: 'STEP 2',
      title: 'Visa Approval',
      sub: `${country.visa.processingMonths} mo avg review`,
      time: `~${country.visa.processingMonths} Mos`,
      color: PALETTE.indigo,
    },
    {
      step: 'STEP 3',
      title: 'Initial Permit',
      sub: 'Local registration',
      time: 'Post-Arrival',
      color: PALETTE.violet,
    },
    hasNoDirectPr
      ? {
          step: 'STEP 4',
          title: 'Ongoing Renewal',
          sub: 'Check annual rules',
          time: 'Per Visa',
          color: PALETTE.amber,
        }
      : {
          step: 'STEP 4',
          title: 'PR Eligibility',
          sub:
            country.id === 'costa-rica'
              ? '3 yrs temp status'
              : country.id === 'panama'
              ? 'Check PR route'
              : 'Verify stay rule',
          time:
            country.id === 'panama'
              ? 'Varies'
              : country.id === 'costa-rica'
              ? 'Year 3'
              : country.id === 'portugal'
              ? 'Year 5'
              : 'Verify',
          color: PALETTE.amber,
        },
    hasNoDirectPr
      ? {
          step: 'STEP 5',
          title: 'PR / Citizenship',
          sub: 'Separate route req.',
          time: 'Verify Law',
          color: PALETTE.emerald,
        }
      : {
          step: 'STEP 5',
          title: 'Long-Term Goal',
          sub: 'Citizenship review',
          time: country.id === 'portugal' ? '7-10 Yrs*' : 'Verify Law',
          color: PALETTE.emerald,
        },
  ];

  const startX = 76;
  const endX = w - 76;
  const lineY = 74;

  // Connector bar
  const lineGrad = ctx.createLinearGradient(startX, 0, endX, 0);
  lineGrad.addColorStop(0, PALETTE.teal);
  lineGrad.addColorStop(0.5, PALETTE.violet);
  lineGrad.addColorStop(1, PALETTE.emerald);
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, lineY);
  ctx.lineTo(endX, lineY);
  ctx.stroke();

  steps.forEach((s, idx) => {
    const x = startX + (idx * (endX - startX)) / (steps.length - 1);
    // Pill node
    ctx.beginPath();
    ctx.arc(x, lineY, 17, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.white;
    ctx.fill();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.fillStyle = s.color;
    ctx.font = `800 11px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${idx + 1}`, x, lineY);

    // Time badge above
    ctx.fillStyle = s.color;
    ctx.font = `800 9px ${FONT_STACK}`;
    ctx.fillText(s.time, x, lineY - 27);

    // Card label below
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillText(s.title, x, lineY + 28);
    ctx.fillStyle = PALETTE.slate500;
    ctx.font = `500 9px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, s.sub, 120), x, lineY + 41);
  });

  // Bottom Half: Visa Income vs Monthly Living Budget Comparison Bars
  const boxY = 132;
  const boxH = h - boxY - 14;
  drawCardFrame(ctx, 18, boxY, w - 36, boxH, {
    bg: PALETTE.white,
    border: PALETTE.slate200,
    radius: 12,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.indigo900;
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillText('MONTHLY FINANCIAL BENCHMARKS — VISA REQUIREMENT VS. ACTUAL BUDGET (USD)', 34, boxY + 18);

  const coupleIncome =
    country.id === 'portugal'
      ? Math.round(country.visa.minimumIncomeUSD * 1.5)
      : country.id === 'spain'
      ? Math.round(country.visa.minimumIncomeUSD * 1.25)
      : country.id === 'costa-rica' || country.id === 'panama'
      ? country.visa.minimumIncomeUSD
      : Math.round(country.visa.minimumIncomeUSD * 1.3);

  const bars = [
    { label: 'Single Visa Min Income', val: country.visa.minimumIncomeUSD, color: PALETTE.indigo },
    { label: 'Couple Visa Min Income', val: coupleIncome, color: PALETTE.violet },
    { label: 'Single Living Budget', val: country.costOfLiving.monthlyBudgetSingleUSD, color: PALETTE.teal },
    { label: 'Couple Living Budget', val: country.costOfLiving.monthlyBudgetCoupleUSD, color: PALETTE.emerald },
    { label: 'US / UK Metro Couple', val: 5400, color: PALETTE.amber },
  ];
  const maxVal = Math.max(5800, ...bars.map(b => b.val)) * 1.08;
  const bStartX = 188;
  const bMaxW = w - bStartX - 102;

  bars.forEach((b, i) => {
    const ry = boxY + 38 + i * 16.5;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate700;
    ctx.font = `600 9.5px ${FONT_STACK}`;
    ctx.fillText(b.label, bStartX - 10, ry);

    roundRectPath(ctx, bStartX, ry - 5, bMaxW, 10, 5);
    ctx.fillStyle = PALETTE.slate100;
    ctx.fill();

    const fillW = Math.max(10, (b.val / maxVal) * bMaxW);
    roundRectPath(ctx, bStartX, ry - 5, fillW, 10, 5);
    ctx.fillStyle = b.color;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText(`$${b.val.toLocaleString('en-US')}/mo`, bStartX + fillW + 8, ry);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 4. SHORT-TERM & TRIAL VISAS DURATION COMPARISON CHART
 */
export function renderShortTermVisasChart(
  countryName: string,
  visas: ShortTermVisaOption[]
): RenderedVisualAsset | null {
  if (!visas || visas.length === 0) return null;
  const items = visas.slice(0, 6);
  const rowH = 26;
  const logicalH = Math.max(138, 60 + items.length * rowH);
  const c = createCanvas(760, logicalH, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.amberSoft,
    border: '#fde68a',
    radius: 16,
    accentTop: PALETTE.amber,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${countryName} — Short-Stay & Scouting Visa Stay Duration Comparison`, 22, 26);

  const colors = [PALETTE.teal, PALETTE.indigo, PALETTE.amber, PALETTE.violet, PALETTE.rose, PALETTE.emerald];
  const parsed = items.map(v => ({ ...v, days: parseDurationDays(v.duration) }));
  const maxDays = Math.max(180, ...parsed.map(p => p.days));
  const barX = 246;
  const barW = w - barX - 132;

  parsed.forEach((v, i) => {
    const ry = 56 + i * rowH;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, v.name, 215), barX - 12, ry);

    roundRectPath(ctx, barX, ry - 7, barW, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();

    const fw = Math.max(18, (v.days / maxDays) * barW);
    roundRectPath(ctx, barX, ry - 7, fw, 14, 7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, `${v.duration}  (${v.estimatedCost})`, 118), barX + fw + 8, ry);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 5. HEALTHCARE SCORE GAUGE TRIO (Overall, Routine Ease, Emergency Reliability)
 */
export function renderHealthcareGaugeTrio(
  countryName: string,
  hc: CountryHealthcareProfile
): RenderedVisualAsset | null {
  const c = createCanvas(760, 178, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.tealSoft,
    border: '#99f6e4',
    radius: 16,
    accentTop: PALETTE.teal,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${countryName} — Healthcare Readiness & Clinical Confidence Gauges`, 22, 24);

  const gauges = [
    {
      score: hc.overallScore,
      color: PALETTE.teal,
      track: '#ccfbf1',
      label: 'Overall Health Score',
      sub: truncateText(ctx, hc.headlineVerdict, 26),
    },
    {
      score: hc.routineCare.easeScore,
      color: PALETTE.indigo,
      track: '#e0e7ff',
      label: 'Routine Care Ease',
      sub: `GP Wait: ${hc.routineCare.gpWaitTimePrivate}`,
    },
    {
      score: hc.emergencyServices.responseReliabilityScore,
      color: PALETTE.rose,
      track: '#ffe4e6',
      label: `Emergency (${hc.emergencyServices.emergencyNumberPrimary})`,
      sub: 'Response Reliability',
    },
  ];

  gauges.forEach((g, idx) => {
    const cx = 135 + idx * 245;
    drawArcGauge(ctx, cx, 94, 42, g.score, g.color, g.track, g.label, g.sub);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 6. PRIVATE CASH MEDICAL TARIFFS VS US BENCHMARK CHART
 */
export function renderCashProcedureComparisonChart(
  countryName: string,
  hc: CountryHealthcareProfile
): RenderedVisualAsset | null {
  const benchmarks = hc.insurance.outOfPocketBenchmarks.slice(0, 6);
  if (benchmarks.length === 0) return null;

  const usRefs: Record<string, number> = {
    gp: 220,
    doctor: 220,
    specialist: 380,
    mri: 1850,
    ct: 1400,
    blood: 320,
    lab: 320,
    dental: 210,
    hospital: 3200,
    er: 2400,
  };

  const rows = benchmarks.map(b => {
    const local = parseFirstUSDNumber(b.privateCashPriceUSD, 120);
    const low = b.procedure.toLowerCase();
    let us = 450;
    for (const [k, v] of Object.entries(usRefs)) {
      if (low.includes(k)) {
        us = v;
        break;
      }
    }
    if (us < local * 1.4) us = Math.round(local * 3.5);
    return { name: b.procedure, local: Math.round(local), us };
  });

  const c = createCanvas(760, 224, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.white,
    border: PALETTE.slate200,
    radius: 16,
    accentTop: PALETTE.violet,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`Self-Pay Private Medical Tariffs — ${countryName} vs. Typical US Cash Cost (USD)`, 22, 25);

  // Legend
  ctx.fillStyle = PALETTE.teal;
  roundRectPath(ctx, w - 245, 20, 12, 10, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 9.5px ${FONT_STACK}`;
  ctx.fillText(countryName, w - 228, 25);

  ctx.fillStyle = '#cbd5e1';
  roundRectPath(ctx, w - 125, 20, 12, 10, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.fillText('US Cash Avg', w - 108, 25);

  const maxVal = Math.max(500, ...rows.flatMap(r => [r.local, r.us])) * 1.12;
  const barX = 212;
  const maxW = w - barX - 96;

  rows.forEach((r, i) => {
    const ry = 56 + i * 27;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, r.name, 190), barX - 10, ry);

    // US reference bar (top subtle slate)
    const usW = Math.max(10, (r.us / maxVal) * maxW);
    roundRectPath(ctx, barX, ry - 9, usW, 7.5, 3.7);
    ctx.fillStyle = '#cbd5e1';
    ctx.fill();

    // Local bar (bottom bold teal)
    const lW = Math.max(8, (r.local / maxVal) * maxW);
    roundRectPath(ctx, barX, ry + 1, lW, 7.5, 3.7);
    ctx.fillStyle = PALETTE.teal;
    ctx.fill();

    const pctSave = Math.max(0, Math.round(((r.us - r.local) / r.us) * 100));
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate500;
    ctx.font = `600 8.5px ${FONT_STACK}`;
    ctx.fillText(`$${r.us.toLocaleString('en-US')}`, barX + usW + 6, ry - 5);

    ctx.fillStyle = PALETTE.emerald;
    ctx.font = `800 8.8px ${FONT_STACK}`;
    ctx.fillText(`$${r.local.toLocaleString('en-US')} (-${pctSave}%)`, barX + lW + 6, ry + 5);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 7. COST OF LIVING DONUT CHART + LIFESTYLE TIERS BAR CHART
 */
export function renderBudgetDonutAndTiersChart(country: Country): RenderedVisualAsset | null {
  const c = createCanvas(760, 248, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.slate50,
    border: PALETTE.slate200,
    radius: 16,
    accentTop: PALETTE.amber,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13.5px ${FONT_STACK}`;
  ctx.fillText(`${country.name} — Monthly Budget Anatomy & Lifestyle Tiers (USD)`, 22, 24);

  const col = country.costOfLiving;
  const single = Math.max(600, col.monthlyBudgetSingleUSD);
  const couple = Math.max(single * 1.1, col.monthlyBudgetCoupleUSD);

  const rentEst = country.id==="portugal"?col.rent1BedCenterUSD:Math.min(col.rent1BedCenterUSD, Math.round(single * 0.56));
  const healthEst = country.id==='thailand' ? col.healthcareMonthlyUSD : Math.min(col.healthcareMonthlyUSD, Math.round(single * 0.22));
  const utilEst = Math.min(col.utilitiesMonthlyUSD, Math.round(single * 0.14));
  const grocEst = reviewPlans[country.id]?.groceries ?? Math.max(120, Math.round(col.groceriesIndex * 7.5));
  const remaining = Math.max(100, single - rentEst - healthEst - utilEst - grocEst);
  const diningEst = reviewPlans[country.id] || country.id==='thailand' ? Math.round(col.mealInexpensiveUSD * 10) : country.id==="portugal"?Math.round(80*1.0695):Math.round(remaining * 0.62);
  const transitEst = Math.max(40, remaining - diningEst);

  const slices = [
    { label: 'Rent (1-Bed)', val: rentEst, color: PALETTE.indigo },
    { label: 'Groceries', val: grocEst, color: PALETTE.teal },
    { label: 'Dining & Fun', val: diningEst, color: PALETTE.amber },
    { label: 'Healthcare', val: healthEst, color: PALETTE.rose },
    { label: 'Utilities/Fiber', val: utilEst, color: PALETTE.violet },
    { label: 'Transit & Misc', val: transitEst, color: PALETTE.sky },
  ];
  const total = slices.reduce((s, x) => s + x.val, 0);

  // Left card: Donut Chart
  drawCardFrame(ctx, 18, 44, 372, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillText('Single Retiree Monthly Breakdown', 32, 62);

  const dcx = 112;
  const dcy = 148;
  const outerR = 62;
  const lineW = 24;
  let angle = -Math.PI / 2;

  slices.forEach(s => {
    const span = (s.val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(dcx, dcy, outerR, angle + 0.025, angle + Math.max(0.05, span - 0.025));
    ctx.strokeStyle = s.color;
    ctx.lineWidth = lineW;
    ctx.lineCap = 'butt';
    ctx.stroke();
    angle += span;
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.slate500;
  ctx.font = `700 8.5px ${FONT_STACK}`;
  ctx.fillText('MONTHLY AVG', dcx, dcy - 9);
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 17px ${FONT_STACK}`;
  ctx.fillText(`$${single.toLocaleString('en-US')}`, dcx, dcy + 10);

  // Legend right of donut
  slices.forEach((s, idx) => {
    const ly = 88 + idx * 23.5;
    const pct = Math.round((s.val / total) * 100);
    roundRectPath(ctx, 200, ly - 5, 10, 10, 3);
    ctx.fillStyle = s.color;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate700;
    ctx.font = `600 9.5px ${FONT_STACK}`;
    ctx.fillText(s.label, 216, ly);

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText(`$${s.val} (${pct}%)`, 374, ly);
  });

  // Right card: 3 Lifestyle Tiers Grouped Vertical Bars
  const rx = 404;
  const rw = w - rx - 18;
  drawCardFrame(ctx, rx, 44, rw, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 10.5px ${FONT_STACK}`;
  ctx.fillText('Monthly Budget by Lifestyle Tier', rx + 16, 62);

  // Mini legend
  ctx.fillStyle = PALETTE.teal;
  roundRectPath(ctx, rx + rw - 122, 57, 9, 9, 2.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `700 8.5px ${FONT_STACK}`;
  ctx.fillText('Single', rx + rw - 109, 62);
  ctx.fillStyle = PALETTE.indigo;
  roundRectPath(ctx, rx + rw - 68, 57, 9, 9, 2.5);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate600;
  ctx.fillText('Couple', rx + rw - 55, 62);

  const tiers = [
    { name: 'Lean (0.8x)', s: Math.round(single * 0.8), c: Math.round(couple * 0.8) },
    { name: 'Comfort (1.0x)', s: single, c: couple },
    { name: 'Luxury (1.5x)', s: Math.round(single * 1.5), c: Math.round(couple * 1.5) },
  ];
  const maxTier = Math.max(...tiers.map(t => t.c)) * 1.18;
  const chartBaseY = 200;
  const chartMaxH = 108;

  // Baseline
  ctx.strokeStyle = PALETTE.slate200;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rx + 22, chartBaseY);
  ctx.lineTo(rx + rw - 22, chartBaseY);
  ctx.stroke();

  tiers.forEach((t, idx) => {
    const gx = rx + 68 + idx * 102;
    const bw = 28;
    const sh = Math.max(10, (t.s / maxTier) * chartMaxH);
    const ch = Math.max(12, (t.c / maxTier) * chartMaxH);

    // Single bar
    roundRectPath(ctx, gx - bw - 3, chartBaseY - sh, bw, sh, 6);
    ctx.fillStyle = PALETTE.teal;
    ctx.fill();

    // Couple bar
    roundRectPath(ctx, gx + 3, chartBaseY - ch, bw, ch, 6);
    ctx.fillStyle = PALETTE.indigo;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 8.5px ${FONT_STACK}`;
    ctx.fillText(`$${(t.s / 1000).toFixed(1)}k`, gx - bw / 2 - 3, chartBaseY - sh - 9);
    ctx.fillText(`$${(t.c / 1000).toFixed(1)}k`, gx + bw / 2 + 3, chartBaseY - ch - 9);

    ctx.fillStyle = PALETTE.slate600;
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillText(t.name, gx, chartBaseY + 15);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 8. HOUSING RENT COMPARISON + TOP SAFE ENCLAVES MATRIX
 */
export function renderRentComparisonChart(
  country: Country,
  housing: CountryHousingProfile
): RenderedVisualAsset | null {
  const c = createCanvas(760, 200, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.violetSoft,
    border: '#ddd6fe',
    radius: 16,
    accentTop: PALETTE.violet,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${country.name} — Monthly Rent Scenarios by Property Type (USD)`, 22, 24);

  const items = [
    { label: '1-Bed Outside Center', val: housing.avgNationalRent1BedOutsideUSD, color: PALETTE.teal },
    { label: '1-Bed City Center', val: housing.avgNationalRent1BedCenterUSD, color: PALETTE.indigo },
    {
      label: '2-Bed Prime Expat Enclave',
      val: housing.safeExpatNeighborhoods[0]?.avgRent2BedUSD || Math.round(housing.avgNationalRent1BedCenterUSD * 1.38),
      color: PALETTE.violet,
    },
    {
      label: '2-3 Bed Villa / Penthouse',
      val: Math.round(country.costOfLiving.rent1BedCenterUSD * 1.55),
      color: PALETTE.amber,
    },
    { label: 'US Metro 1-Bed Benchmark', val: 2150, color: '#94a3b8' },
  ];

  const maxV = Math.max(2400, ...items.map(i => i.val)) * 1.1;
  const bx = 215;
  const bw = w - bx - 98;

  items.forEach((it, idx) => {
    const ry = 56 + idx * 27;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillText(it.label, bx - 12, ry);

    roundRectPath(ctx, bx, ry - 7, bw, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fill();

    const fw = Math.max(12, (it.val / maxV) * bw);
    roundRectPath(ctx, bx, ry - 7, fw, 14, 7);
    ctx.fillStyle = it.color;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.8px ${FONT_STACK}`;
    ctx.fillText(`$${it.val.toLocaleString('en-US')}/mo`, bx + fw + 8, ry);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 9. FIRE 30-YEAR PORTFOLIO LONGEVITY & GEO-ARBITRAGE CURVE
 */
export function renderFireLongevityChart(country: Country): RenderedVisualAsset | null {
  const c = createCanvas(760, 242, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.emeraldSoft,
    border: '#a7f3d0',
    radius: 16,
    accentTop: PALETTE.emerald,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(
    `30-Year $1,000,000 Portfolio Trajectory (5% Real Return) — ${country.name} vs. US Metro`,
    22,
    24
  );

  // Inner chart white box
  drawCardFrame(ctx, 20, 44, w - 40, h - 62, { bg: PALETTE.white, radius: 12 });

  const years = 30;
  const startCap = 1_000_000;
  const rReal = 0.05;
  const sim = (annualSpend: number) => {
    const pts = [startCap];
    let bal = startCap;
    for (let y = 1; y <= years; y++) {
      bal = Math.max(0, bal * (1 + rReal) - annualSpend);
      pts.push(bal);
    }
    return pts;
  };

  const singlePts = sim(country.costOfLiving.monthlyBudgetSingleUSD * 12);
  const couplePts = sim(country.costOfLiving.monthlyBudgetCoupleUSD * 12);
  const usPts = sim(5400 * 12);

  const maxCap = Math.max(1_400_000, ...singlePts, ...couplePts) * 1.08;
  const px0 = 76;
  const py0 = 68;
  const pw = w - px0 - 44;
  const ph = 122;

  // Horizontal grid lines
  [0, 0.25, 0.5, 0.75, 1].forEach(frac => {
    const gy = py0 + ph * (1 - frac);
    ctx.strokeStyle = PALETTE.slate100;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px0, gy);
    ctx.lineTo(px0 + pw, gy);
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate500;
    ctx.font = `600 8.5px ${FONT_STACK}`;
    ctx.fillText(`$${((maxCap * frac) / 1_000_000).toFixed(1)}M`, px0 - 8, gy);
  });

  // Year X ticks
  [0, 5, 10, 15, 20, 25, 30].forEach(yr => {
    const gx = px0 + (yr / years) * pw;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.slate500;
    ctx.font = `600 8.5px ${FONT_STACK}`;
    ctx.fillText(`Yr ${yr}`, gx, py0 + ph + 14);
  });

  const drawCurve = (pts: number[], stroke: string, fill?: string) => {
    ctx.beginPath();
    pts.forEach((v, i) => {
      const gx = px0 + (i / years) * pw;
      const gy = py0 + ph * (1 - Math.min(1, v / maxCap));
      if (i === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    });
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    if (fill) {
      ctx.lineTo(px0 + pw, py0 + ph);
      ctx.lineTo(px0, py0 + ph);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
  };

  drawCurve(singlePts, PALETTE.teal, 'rgba(13, 148, 136, 0.14)');
  drawCurve(couplePts, PALETTE.indigo, 'rgba(79, 70, 229, 0.10)');
  drawCurve(usPts, PALETTE.rose, 'rgba(225, 29, 72, 0.08)');

  // Legend row
  const legends = [
    { label: `${country.name} Single ($${(singlePts[30] / 1_000_000).toFixed(2)}M at Yr 30)`, color: PALETTE.teal },
    { label: `${country.name} Couple ($${(couplePts[30] / 1_000_000).toFixed(2)}M at Yr 30)`, color: PALETTE.indigo },
    {
      label: `US Metro Couple (${usPts[30] <= 0 ? 'Depleted!' : `$${(usPts[30] / 1_000_000).toFixed(2)}M`})`,
      color: PALETTE.rose,
    },
  ];
  let lx = px0;
  legends.forEach(lg => {
    ctx.fillStyle = lg.color;
    roundRectPath(ctx, lx, py0 - 15, 10, 6, 3);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate700;
    ctx.font = `700 9px ${FONT_STACK}`;
    ctx.fillText(lg.label, lx + 14, py0 - 12);
    lx += ctx.measureText(lg.label).width + 38;
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 10. FOOD COST LADDER & DIETARY / HYGIENE METERS
 */
export function renderFoodVisualInfographic(
  countryName: string,
  food: CountryGastronomyProfile
): RenderedVisualAsset | null {
  const c = createCanvas(760, 206, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.roseSoft,
    border: '#fecdd3',
    radius: 16,
    accentTop: PALETTE.rose,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${countryName} — Dining Cost Ladder & Food Hygiene/Dietary Index`, 22, 24);

  const cnH = food.costsAndHygiene;
  // Left card: Ascending Meal Price Pillars
  drawCardFrame(ctx, 18, 44, 376, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillText('Typical Price Ladder (USD)', 34, 62);

  const meals = [
    { label: 'Coffee', price: cnH.specialtyCoffeeUSD, color: PALETTE.amber },
    { label: 'Beer/Wine', price: cnH.localBeerOrWineGlassUSD, color: PALETTE.orange },
    { label: 'Street Bite', price: cnH.streetFoodOrMarketMealUSD, color: PALETTE.teal },
    { label: 'Lunch', price: cnH.casualRestaurantMealUSD, color: PALETTE.indigo },
    { label: 'Dinner x2', price: cnH.midRangeDinnerForTwoUSD, color: PALETTE.rose },
  ];
  const maxP = Math.max(25, ...meals.map(m => m.price)) * 1.15;
  const baseY = 166;
  meals.forEach((m, i) => {
    const mx = 58 + i * 68;
    const mh = Math.max(12, (m.price / maxP) * 86);
    roundRectPath(ctx, mx - 18, baseY - mh, 36, mh, 7);
    ctx.fillStyle = m.color;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText(`$${m.price.toFixed(2)}`, mx, baseY - mh - 9);
    ctx.fillStyle = PALETTE.slate600;
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillText(m.label, mx, baseY + 13);
  });

  // Right card: Dietary & Hygiene Gauges
  const rx = 408;
  const rw = w - rx - 18;
  drawCardFrame(ctx, rx, 44, rw, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 10px ${FONT_STACK}`;
  ctx.fillText('Dietary Ease & Safety Scores', rx + 16, 62);

  const ratingToScore = (r: string | undefined) => {
    const s = (r || '').toLowerCase();
    if (s.includes('excellent') || s.includes('very high') || s.includes('super')) return 92;
    if (s.includes('good') || s.includes('high') || s.includes('friendly')) return 78;
    if (s.includes('moderate') || s.includes('growing')) return 60;
    return 44;
  };

  const meters = [
    { label: `Hygiene Inspection`, val: cnH.eatingOutHygieneScore, text: `${cnH.eatingOutHygieneScore}/100`, color: PALETTE.teal },
    { label: `Vegetarian Ease`, val: ratingToScore(food.dietaryRestrictions.vegetarianRating), text: food.dietaryRestrictions.vegetarianRating, color: PALETTE.emerald },
    { label: `Vegan Ease`, val: ratingToScore(food.dietaryRestrictions.veganRating), text: food.dietaryRestrictions.veganRating, color: PALETTE.indigo },
    { label: `Tap Water`, val: cnH.waterSafety.toLowerCase().includes('safe') && !cnH.waterSafety.toLowerCase().includes('not') ? 90 : 48, text: truncateText(ctx, cnH.waterSafety, 96), color: PALETTE.sky },
  ];

  meters.forEach((mt, idx) => {
    const my = 90 + idx * 24;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillText(mt.label, rx + 16, my - 5);

    ctx.textAlign = 'right';
    ctx.fillStyle = mt.color;
    ctx.font = `800 8.5px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, mt.text, 125), rx + rw - 16, my - 5);

    const bw = rw - 32;
    roundRectPath(ctx, rx + 16, my + 3, bw, 7, 3.5);
    ctx.fillStyle = PALETTE.slate100;
    ctx.fill();
    roundRectPath(ctx, rx + 16, my + 3, Math.max(10, (mt.val / 100) * bw), 7, 3.5);
    ctx.fillStyle = mt.color;
    ctx.fill();
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 11. SOLO FEMALE & NIGHT WALKABILITY GAUGE SUITE
 */
export function renderSafetyMetersInfographic(
  country: Country,
  couplesScore: number,
  soloScore: number,
  soloFemale: SoloFemaleCountryProfile
): RenderedVisualAsset | null {
  const c = createCanvas(760, 174, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.roseSoft,
    border: '#fecdd3',
    radius: 16,
    accentTop: PALETTE.rose,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${country.name} — Persona Safety & Evening Mobility Gauges`, 22, 24);

  const items = [
    { score: country.lifestyle.safetyScore, color: PALETTE.teal, track: '#ccfbf1', label: 'Overall Peace' },
    { score: couplesScore, color: PALETTE.indigo, track: '#e0e7ff', label: 'Couples Safety' },
    { score: soloScore, color: PALETTE.violet, track: '#ede9fe', label: 'Solo Retiree' },
    { score: soloFemale.soloFemaleSafetyScore, color: PALETTE.rose, track: '#ffe4e6', label: 'Solo Female' },
    { score: soloFemale.nightWalkabilityScore, color: PALETTE.amber, track: '#fef3c7', label: 'Night Walk' },
  ];

  items.forEach((it, idx) => {
    drawArcGauge(ctx, 88 + idx * 146, 94, 34, it.score, it.color, it.track, it.label);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 12. 12-MONTH CLIMATE DUAL COMBO CHART (Temperature Line + Rainfall Bars + Best-Months Highlight)
 */
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_PATTERNS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function parseMonthFlags(text: string): boolean[] {
  const lower = (text || '').toLowerCase();
  const flags = new Array(12).fill(false);

  // Check ranges like "nov to apr" or "may-oct"
  const rangeRegex = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(?:to|–|-|through)\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/g;
  let m: RegExpExecArray | null;
  let foundAny = false;
  while ((m = rangeRegex.exec(lower)) !== null) {
    foundAny = true;
    const startIdx = MONTH_PATTERNS.indexOf(m[1]);
    const endIdx = MONTH_PATTERNS.indexOf(m[2]);
    if (startIdx >= 0 && endIdx >= 0) {
      let idx = startIdx;
      for (let guard = 0; guard < 12; guard++) {
        flags[idx] = true;
        if (idx === endIdx) break;
        idx = (idx + 1) % 12;
      }
    }
  }

  if (!foundAny) {
    MONTH_PATTERNS.forEach((p, idx) => {
      if (new RegExp(`\\b${p}`).test(lower)) flags[idx] = true;
    });
  }
  return flags;
}

export function renderClimateComboChart(country: Country): RenderedVisualAsset | null {
  const c = createCanvas(760, 232, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.amberSoft,
    border: '#fde68a',
    radius: 16,
    accentTop: PALETTE.amber,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(
    `${country.name} — Estimated 12-Month Temperature (°C) & Rainfall Rhythm (${country.climate.category})`,
    22,
    24
  );

  drawCardFrame(ctx, 20, 44, w - 40, h - 62, { bg: PALETTE.white, radius: 12 });

  const bestFlags = parseMonthFlags(country.climate.bestMonths);
  const rainyFlags = parseMonthFlags(country.climate.rainyMonths);

  const avg = country.climate.averageTempC;
  const isTropical = country.climate.category === 'Tropical';
  const amp = isTropical ? 2.5 : 7.0;
  const isSouthHemisphere = ['South America', 'Oceania', 'Africa'].includes(country.region);

  const temps = MONTH_LABELS.map((_, i) => {
    const phase = ((i - (isSouthHemisphere ? 0.5 : 6.5)) / 12) * Math.PI * 2;
    return Math.round(avg + Math.cos(phase) * amp);
  });
  const rains = MONTH_LABELS.map((_, i) => {
    if (rainyFlags[i]) return isTropical ? 175 : 105;
    if (bestFlags[i]) return isTropical ? 36 : 28;
    return isTropical ? 88 : 55;
  });

  const px0 = 60;
  const py0 = 68;
  const pw = w - 122;
  const ph = 114;
  const stepX = pw / 12;

  const minT = Math.min(...temps) - 4;
  const maxT = Math.max(...temps) + 5;
  const maxR = Math.max(190, ...rains) * 1.15;

  // Shaded green bands for "Best Months"
  for (let i = 0; i < 12; i++) {
    if (bestFlags[i]) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
      ctx.fillRect(px0 + i * stepX, py0, stepX, ph);
    }
  }

  // Grid lines
  [0, 0.33, 0.66, 1].forEach(f => {
    const gy = py0 + ph * (1 - f);
    ctx.strokeStyle = PALETTE.slate100;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px0, gy);
    ctx.lineTo(px0 + pw, gy);
    ctx.stroke();

    const tVal = Math.round(minT + (maxT - minT) * f);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `700 8.5px ${FONT_STACK}`;
    ctx.fillText(`${tVal}°C`, px0 - 8, gy);

    const rVal = Math.round(maxR * f);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.sky;
    ctx.fillText(`${rVal}mm`, px0 + pw + 8, gy);
  });

  // Rainfall bars
  rains.forEach((rv, i) => {
    const bh = Math.max(6, (rv / maxR) * ph);
    const bx = px0 + i * stepX + stepX * 0.24;
    const bw = stepX * 0.52;
    roundRectPath(ctx, bx, py0 + ph - bh, bw, bh, 5);
    ctx.fillStyle = rainyFlags[i] ? 'rgba(2, 132, 199, 0.45)' : 'rgba(56, 189, 248, 0.28)';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = bestFlags[i] ? PALETTE.emerald : PALETTE.slate600;
    ctx.font = `${bestFlags[i] ? 800 : 600} 9px ${FONT_STACK}`;
    ctx.fillText(MONTH_LABELS[i], px0 + i * stepX + stepX / 2, py0 + ph + 14);
  });

  // Temperature smooth curve
  ctx.beginPath();
  temps.forEach((tv, i) => {
    const gx = px0 + i * stepX + stepX / 2;
    const gy = py0 + ph * (1 - (tv - minT) / (maxT - minT));
    if (i === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  });
  ctx.strokeStyle = PALETTE.orange;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  temps.forEach((tv, i) => {
    const gx = px0 + i * stepX + stepX / 2;
    const gy = py0 + ph * (1 - (tv - minT) / (maxT - minT));
    ctx.beginPath();
    ctx.arc(gx, gy, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.white;
    ctx.fill();
    ctx.strokeStyle = PALETTE.orange;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 8px ${FONT_STACK}`;
    ctx.fillText(`${tv}°`, gx, gy - 11);
  });

  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.orange;
  roundRectPath(ctx, px0, py0 - 15, 14, 4, 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 8.8px ${FONT_STACK}`;
  ctx.fillText('Avg Temp (°C)', px0 + 18, py0 - 13);

  ctx.fillStyle = 'rgba(2, 132, 199, 0.55)';
  roundRectPath(ctx, px0 + 106, py0 - 17, 10, 8, 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate700;
  ctx.fillText('Est. Rainfall (mm)', px0 + 120, py0 - 13);

  ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
  roundRectPath(ctx, px0 + 236, py0 - 17, 12, 8, 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.emerald;
  ctx.fillText(`Best Window: ${truncateText(ctx, country.climate.bestMonths, 180)}`, px0 + 252, py0 - 13);

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 13. TOP EXPAT HUBS MONTHLY COST COMPARISON CHART
 */
export function renderExpatHubsBarChart(country: Country): RenderedVisualAsset | null {
  const cities = country.topCities.slice(0, 6);
  if (cities.length === 0) return null;
  const c = createCanvas(760, Math.max(150, 62 + cities.length * 26), 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.indigoSoft,
    border: '#c7d2fe',
    radius: 16,
    accentTop: PALETTE.indigo,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${country.name} — Top Expat Retirement Hubs Monthly Budget Comparison`, 22, 25);

  const maxCost = Math.max(1200, ...cities.map(ct => ct.monthlyCostUSD)) * 1.16;
  const barX = 186;
  const barW = w - barX - 110;
  const colors = [PALETTE.indigo, PALETTE.teal, PALETTE.violet, PALETTE.amber, PALETTE.emerald, PALETTE.rose];

  cities.forEach((ct, idx) => {
    const ry = 56 + idx * 26;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 10px ${FONT_STACK}`;
    ctx.fillText(truncateText(ctx, ct.name, 160), barX - 12, ry);

    roundRectPath(ctx, barX, ry - 7, barW, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();

    const fw = Math.max(16, (ct.monthlyCostUSD / maxCost) * barW);
    roundRectPath(ctx, barX, ry - 7, fw, 14, 7);
    ctx.fillStyle = colors[idx % colors.length];
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText(`$${ct.monthlyCostUSD.toLocaleString('en-US')}/mo`, barX + fw + 8, ry);
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 14. DEMOGRAPHICS VISUAL INFOGRAPHIC (Gender Ratio Split, Youth Donut, Median Age Scale)
 */
export function renderDemographicsInfographic(country: Country): RenderedVisualAsset | null {
  const c = createCanvas(760, 178, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.violetSoft,
    border: '#ddd6fe',
    radius: 16,
    accentTop: PALETTE.violet,
  });

  const demo = country.demographics;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${country.name} — Population Snapshot: Age, Gender Balance & Social Openness`, 22, 24);

  // Card 1: Female vs Male Proportional Bar
  drawCardFrame(ctx, 18, 44, 242, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `700 9.5px ${FONT_STACK}`;
  ctx.fillText('GENDER BALANCE (F : 100 M)', 32, 62);

  const femPct = (demo.femalesPer100Males / (demo.femalesPer100Males + 100)) * 100;
  const malePct = 100 - femPct;
  roundRectPath(ctx, 32, 82, 214, 26, 13);
  ctx.fillStyle = PALETTE.indigo;
  ctx.fill();

  const fw = (femPct / 100) * 214;
  ctx.save();
  roundRectPath(ctx, 32, 82, 214, 26, 13);
  ctx.clip();
  ctx.fillStyle = PALETTE.rose;
  ctx.fillRect(32, 82, fw, 26);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 10px ${FONT_STACK}`;
  ctx.fillText(`F ${femPct.toFixed(1)}%`, 32 + fw / 2, 95);
  ctx.fillText(`M ${malePct.toFixed(1)}%`, 32 + fw + (214 - fw) / 2, 95);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${demo.femalesPer100Males.toFixed(1)} F : 100 M`, 139, 130);
  ctx.fillStyle = PALETTE.slate500;
  ctx.font = `500 9px ${FONT_STACK}`;
  ctx.fillText('Ratio per 100 males', 139, 146);

  // Card 2: Youth (<30) vs 30+ Mini Donut
  drawCardFrame(ctx, 272, 44, 224, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `700 9.5px ${FONT_STACK}`;
  ctx.fillText('YOUTH SHARE (<30 YRS)', 286, 62);

  const ycx = 328;
  const ycy = 114;
  const ySpan = (Math.max(5, Math.min(90, demo.youngPopulationPercent)) / 100) * Math.PI * 2;
  ctx.beginPath();
  ctx.arc(ycx, ycy, 30, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.slate100;
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ycx, ycy, 30, -Math.PI / 2, -Math.PI / 2 + ySpan);
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`${demo.youngPopulationPercent}%`, ycx, ycy);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillText(`${demo.youngPopulationPercent}% Under 30`, 374, 104);
  ctx.fillStyle = PALETTE.slate500;
  ctx.font = `600 10px ${FONT_STACK}`;
  ctx.fillText(`${100 - demo.youngPopulationPercent}% Age 30+`, 374, 123);

  // Card 3: Median Age Scale + Dating Dots
  drawCardFrame(ctx, 508, 44, w - 526, h - 60, { bg: PALETTE.white, radius: 12 });
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `700 9.5px ${FONT_STACK}`;
  ctx.fillText('MEDIAN AGE VS. WORLD (30.5)', 522, 62);

  const sx = 522;
  const sw = w - 554;
  roundRectPath(ctx, sx, 86, sw, 10, 5);
  ctx.fillStyle = PALETTE.slate100;
  ctx.fill();

  const ageToX = (age: number) => sx + Math.max(0, Math.min(1, (age - 18) / 36)) * sw;
  // Global marker
  ctx.fillStyle = PALETTE.slate400;
  ctx.beginPath();
  ctx.arc(ageToX(30.5), 91, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Country marker
  ctx.fillStyle = PALETTE.violet;
  ctx.beginPath();
  ctx.arc(ageToX(demo.medianAge), 91, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.white;
  ctx.beginPath();
  ctx.arc(ageToX(demo.medianAge), 91, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 11px ${FONT_STACK}`;
  ctx.fillText(`${demo.medianAge} yrs old`, 522, 113);

  // Dating Rating Dots
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `700 9px ${FONT_STACK}`;
  ctx.fillText(`DATING OPENNESS (${demo.datingRating}/5)`, 522, 134);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(530 + i * 20, 148, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < Math.round(demo.datingRating) ? PALETTE.rose : PALETTE.slate200;
    ctx.fill();
  }

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 15. LOCAL RECEPTION & WARMTH GAUGE BANNER
 */
export function renderReceptionWarmthBanner(
  countryName: string,
  reception: CountryExpatReceptionProfile
): RenderedVisualAsset | null {
  const c = createCanvas(760, 154, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.tealSoft,
    border: '#99f6e4',
    radius: 16,
    accentTop: PALETTE.teal,
  });

  drawArcGauge(
    ctx,
    102,
    84,
    38,
    reception.warmthScore,
    PALETTE.teal,
    '#ccfbf1',
    'Warmth Score',
    reception.sentiment
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.indigo900;
  ctx.font = `800 14px ${FONT_STACK}`;
  ctx.fillText(truncateText(ctx, `How Locals Welcome Expats in ${countryName}`, 530), 186, 46);

  ctx.fillStyle = PALETTE.slate700;
  ctx.font = `700 11.5px ${FONT_STACK}`;
  ctx.fillText(truncateText(ctx, reception.headline, 540), 186, 70);

  // Wrap general attitude into max 2 clean lines
  ctx.fillStyle = PALETTE.slate600;
  ctx.font = `500 10px ${FONT_STACK}`;
  const words = reception.generalAttitude.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if (ctx.measureText(`${line1} ${word}`).width < 540 && !line2) {
      line1 = line1 ? `${line1} ${word}` : word;
    } else if (ctx.measureText(`${line2} ${word}`).width < 525) {
      line2 = line2 ? `${line2} ${word}` : word;
    } else {
      line2 = `${line2}...`;
      break;
    }
  }
  ctx.fillText(line1, 186, 94);
  if (line2) ctx.fillText(line2, 186, 111);

  // Sentiment pill
  roundRectPath(ctx, 186, 124, 195, 22, 11);
  ctx.fillStyle = PALETTE.indigoSoft;
  ctx.fill();
  ctx.fillStyle = PALETTE.indigo;
  ctx.font = `800 9.5px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText(truncateText(ctx, `Sentiment: ${reception.sentiment}`, 180), 186 + 97.5, 135);

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}

/**
 * 16. 12-MONTH RELOCATION GANTT ROADMAP INFOGRAPHIC
 */
export function renderRoadmapGanttChart(countryName: string): RenderedVisualAsset | null {
  const c = createCanvas(760, 238, 2.2);
  if (!c) return null;
  const { ctx, w, h } = c;

  drawCardFrame(ctx, 2, 2, w - 4, h - 4, {
    bg: PALETTE.slate50,
    border: PALETTE.slate200,
    radius: 16,
    accentTop: PALETTE.teal,
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.slate900;
  ctx.font = `800 13px ${FONT_STACK}`;
  ctx.fillText(`12-Month Visual Relocation Gantt Roadmap — Moving to ${countryName}`, 22, 24);

  const phases = [
    { task: 'Scouting Trip & City Pick', start: 0, end: 2.5, color: PALETTE.teal },
    { task: 'Tax / CPA Cross-Border Audit', start: 0.5, end: 3.5, color: PALETTE.indigo },
    { task: 'Vital Records & Passports', start: 2.5, end: 5.5, color: PALETTE.violet },
    { task: 'Local Tax ID & Bank Account', start: 4.5, end: 7.0, color: PALETTE.sky },
    { task: 'Background Check & Apostilles', start: 5.5, end: 8.5, color: PALETTE.amber },
    { task: 'Consular Visa Filing & Review', start: 7.0, end: 10.2, color: PALETTE.orange },
    { task: 'Health Policy & Flight Booking', start: 8.5, end: 10.8, color: PALETTE.rose },
    { task: 'Move, Biometrics & Lease', start: 10.2, end: 12.0, color: PALETTE.emerald },
  ];

  const tx0 = 212;
  const tw = w - tx0 - 24;
  const headY = 52;

  // Month grid
  const labels = ['T-12', 'T-11', 'T-10', 'T-9', 'T-8', 'T-7', 'T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'Go!'];
  for (let i = 0; i <= 12; i++) {
    const gx = tx0 + (i / 12) * tw;
    ctx.strokeStyle = i % 3 === 0 ? PALETTE.slate200 : '#f1f5f9';
    ctx.lineWidth = i % 3 === 0 ? 1.2 : 0.8;
    ctx.beginPath();
    ctx.moveTo(gx, headY + 10);
    ctx.lineTo(gx, h - 18);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = i === 12 ? PALETTE.emerald : PALETTE.slate500;
    ctx.font = `700 8px ${FONT_STACK}`;
    ctx.fillText(labels[i], gx, headY);
  }

  phases.forEach((p, idx) => {
    const ry = 76 + idx * 20.5;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.slate900;
    ctx.font = `700 9.5px ${FONT_STACK}`;
    ctx.fillText(p.task, tx0 - 12, ry);

    const bx = tx0 + (p.start / 12) * tw;
    const bw = Math.max(20, ((p.end - p.start) / 12) * tw);
    roundRectPath(ctx, bx, ry - 6.5, bw, 13, 6.5);
    ctx.fillStyle = p.color;
    ctx.fill();
  });

  return { dataUrl: c.canvas.toDataURL('image/jpeg',0.96), format:'JPEG', aspectRatio: w / h };
}
