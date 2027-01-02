import swiss from '../data/switzerland.json'
import at from '../data/austria.json'
import {atBudget} from '../data/atBudget'
import {austriaRoutes} from '../data/atRoutes'
import {meRoutes} from '../data/meRoutes'
import me from '../data/meExplore.json';
import ie from '../data/irelandPlan.json';
import {six} from '../data/sixReviews'
import { jsPDF } from 'jspdf';
import jspdfAutoTable, { UserOptions } from 'jspdf-autotable';
import { Country } from '../types';
import { SHORT_TERM_VISA_DATABASE } from '../data/shortTermVisas';
import { getCountryHealthcareProfile } from '../data/countryHealthcare';
import { getCountryHousingProfile } from '../data/countryHousingAndRentals';
import { getCountryTravelMobility } from '../data/countryTravelMobility';
import { getSoloFemaleCountryProfile } from '../data/countrySoloFemaleTravel';
import { getCountryExpatReceptionProfile } from '../data/countryExpatReception';
import { getCountryGastronomyProfile } from '../data/countryFoodAndGastronomy';
import { getCountryEmergencyHelpProfile } from '../data/countryEmergencyHelp';
import { getCountryNomadProfile } from '../data/countryNomadProfiles';
import { DOSSIER_EDITION_VERSION } from './dossierFreshness';
import { preloadDossierBrandAssets, preloadPdfTypographyFonts } from './exportCountryDossierPdf';
import { renderCountryHeroBanner, RenderedVisualAsset } from './pdfVisualCharts';

// Brand & Slot RGB Colors (matched 1:1 with SLOT_THEMES in CountryRadarChart.tsx)
const NAVY: [number, number, number] = [15, 23, 42];
const INDIGO_900: [number, number, number] = [30, 27, 75];
const INDIGO_600: [number, number, number] = [79, 70, 229];
const INDIGO_LIGHT: [number, number, number] = [238, 242, 255];
const TEAL_600: [number, number, number] = [13, 148, 136];
const TEAL_LIGHT: [number, number, number] = [240, 253, 250];
const VIOLET_600: [number, number, number] = [124, 58, 237];
const VIOLET_LIGHT: [number, number, number] = [245, 243, 255];
const AMBER_500: [number, number, number] = [245, 158, 11];
const AMBER_600: [number, number, number] = [217, 119, 6];
const AMBER_LIGHT: [number, number, number] = [255, 251, 235];
const ROSE_600: [number, number, number] = [225, 29, 72];
const ROSE_LIGHT: [number, number, number] = [255, 241, 242];
const EMERALD_700: [number, number, number] = [4, 120, 87];
const EMERALD_LIGHT: [number, number, number] = [236, 253, 245];
const SLATE_900: [number, number, number] = [15, 23, 42];
const SLATE_700: [number, number, number] = [51, 65, 85];
const SLATE_600: [number, number, number] = [71, 85, 105];
const SLATE_400: [number, number, number] = [148, 163, 184];
const SLATE_200: [number, number, number] = [226, 232, 240];
const SLATE_100: [number, number, number] = [241, 245, 249];
const SLATE_50: [number, number, number] = [248, 250, 252];
const WHITE: [number, number, number] = [255, 255, 255];

export const COMPARE_SLOT_PALETTE: Array<{
  name: string;
  hex: string;
  fillRgba: string;
  rgb: [number, number, number];
  tint: [number, number, number];
}> = [
  { name: 'Teal', hex: '#0d9488', fillRgba: 'rgba(13, 148, 136, 0.22)', rgb: TEAL_600, tint: TEAL_LIGHT },
  { name: 'Indigo', hex: '#4f46e5', fillRgba: 'rgba(79, 70, 229, 0.19)', rgb: INDIGO_600, tint: INDIGO_LIGHT },
  { name: 'Amber', hex: '#d97706', fillRgba: 'rgba(217, 119, 6, 0.19)', rgb: AMBER_600, tint: AMBER_LIGHT },
  { name: 'Rose', hex: '#e11d48', fillRgba: 'rgba(225, 29, 72, 0.17)', rgb: ROSE_600, tint: ROSE_LIGHT },
];

export interface CountryComparisonMetrics {
  country: Country;
  // Financial & FIRE (reconciled Edition v2.4 math)
  coreSingleMo: number;
  coreCoupleMo: number;
  periodicSingleYr: number;
  periodicCoupleYr: number;
  loadedSingleMo: number;
  loadedCoupleMo: number;
  loadedFire4Single: number;
  loadedFire4Couple: number;
  loadedFire35Single: number;
  loadedFire35Couple: number;
  // Editorial scores (0-100 estimates)
  affordabilityScore: number;
  visaEaseScore: number;
  climateScore: number;
  englishScore: number;
  lifestyle3AxisScore: number;
  composite6AxisScore: number;
  // Enriched dossier profiles
  healthcare: ReturnType<typeof getCountryHealthcareProfile>;
  housing: ReturnType<typeof getCountryHousingProfile>;
  mobility: ReturnType<typeof getCountryTravelMobility>;
  soloFemale: ReturnType<typeof getSoloFemaleCountryProfile>;
  reception: ReturnType<typeof getCountryExpatReceptionProfile>;
  gastronomy: ReturnType<typeof getCountryGastronomyProfile>;
  emergency: ReturnType<typeof getCountryEmergencyHelpProfile>;
  nomad: ReturnType<typeof getCountryNomadProfile>;
  shortTermVisas: ReturnType<typeof getShortVisasForCountry>;
  workRightsSummary: string;
  taxSummaryNote: string;
  prPathwayDisplay: string;
  topHubsSummary: string;
  visaIncomeDisplay: string;
}

function getShortVisasForCountry(countryId: string) {
  return countryId==='austria'?austriaRoutes():countryId==='montenegro'?meRoutes():SHORT_TERM_VISA_DATABASE[countryId] || [];
}

/**
 * Shared single source of truth used by BOTH CompareStudio.tsx and exportComparisonPdf.ts
 * so web table metrics and PDF values never diverge.
 */
export function getCountryComparisonMetrics(country: Country): CountryComparisonMetrics {
  const local = country.id==='montenegro' ? me.planning : undefined
  const periodicSingleYr = country.id==='switzerland'?swiss.model.single.periodic.reduce((sum,n)=>sum+n,0):country.id==='austria'?(atBudget.single.target-atBudget.single.core)*12:local ? (local.single.target-local.single.core)*12 : country.id==='ireland'?ie.periodic.reduce((a,b)=>a+b,0):(country.region === 'Americas' ? 850 : 1400) + 450 + 1200 + 600;
  const periodicCoupleYr = country.id==='switzerland'?swiss.model.couple.periodic.reduce((sum,n)=>sum+n,0):country.id==='austria'?(atBudget.couple.target-atBudget.couple.core)*12:local ? (local.couple.target-local.couple.core)*12 : country.id==='ireland'?ie.periodic.reduce((a,b)=>a+b,0):(country.region === 'Americas' ? 1700 : 2800) + 800 + 1800 + 1100;
  const coreSingleMo = country.id==='switzerland'?swiss.model.single.items.reduce((sum,n)=>sum+n,0):country.id==='austria'?atBudget.single.core:local ? local.single.core : country.id==='ireland'?ie.model.single.reduce((a,b)=>a+b,0):country.costOfLiving.monthlyBudgetSingleUSD;
  const coreCoupleMo = country.id==='switzerland'?swiss.model.couple.items.reduce((sum,n)=>sum+n,0):country.id==='austria'?atBudget.couple.core:local ? local.couple.core : country.id==='ireland'?ie.model.couple.reduce((a,b)=>a+b,0):country.costOfLiving.monthlyBudgetCoupleUSD;
  const coreSingleYr = coreSingleMo * 12;
  const coreCoupleYr = coreCoupleMo * 12;
  const loadedSingleYr = coreSingleYr + periodicSingleYr;
  const loadedCoupleYr = coreCoupleYr + periodicCoupleYr;

  const affordabilityScore = Math.max(
    20,
    Math.min(99, Math.round(115 - (coreSingleMo / 4200) * 80))
  );
  const visaEaseScore = Math.max(25, Math.min(98, (6 - country.visa.difficultyRating) * 19));
  const climateScore = Math.max(40, Math.min(98, Math.round((country.climate.annualSunnyDays / 350) * 95)));
  const englishScore =
    country.lifestyle.englishProficiency === 'Very High'
      ? 95
      : country.lifestyle.englishProficiency === 'High'
      ? 82
      : country.lifestyle.englishProficiency === 'Moderate'
      ? 68
      : 52;
  const lifestyle3AxisScore = Math.round(
    (country.lifestyle.healthcareScore +
      country.lifestyle.safetyScore +
      country.lifestyle.walkabilityScore) /
      3
  );
  const composite6AxisScore = Math.round(
    (affordabilityScore +
      country.lifestyle.healthcareScore +
      country.lifestyle.safetyScore +
      visaEaseScore +
      climateScore +
      englishScore) /
      6
  );

  const isPortugal = country.id === 'portugal';
  const workRightsSummary = country.id==='ireland'?'No automatic work rights under Stamp 0':isPortugal
    ? 'Yes after residence permit (Art. 83, Law 23/2007); D7 eligibility itself uses passive income.'
    : country.visa.allowedToWork
    ? 'Generally permitted (verify specific permit terms with local counsel).'
    : 'No local employment under standard passive/retiree permit.';

  const taxSummaryNote = isPortugal
    ? 'IFICI (NHR 2.0) excludes foreign pensions. Verify 183-day / habitual-home tax residency (CIRS art. 16).'
    : country.visa.taxStatus;

  const prPathwayDisplay = isPortugal
    ? `${country.visa.pathwayToPR} (confirm Lei Orgânica n.º 1/2026 transitional rules with a PT lawyer)`
    : country.visa.pathwayToPR;

  const visaIncomeDisplay = country.id==="switzerland"?"Individual assessment":country.id==="austria"?"EUR "+at.means+" monthly, single":local ? me.floor : country.id==='ireland'?'Stamp 0: EUR 50,000 per person yearly + reserve':six[country.id]?.visa || (isPortugal
    ? `~$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo floor (EUR 920 baseline; consulates may require higher buffers)`
    : `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')} / mo`);

  const topHubsSummary =
    country.topCities && country.topCities.length > 0
      ? country.topCities
          .slice(0, 3)
          .map(city => city.name)
          .join(', ')
      : country.capital;

  return {
    country,
    coreSingleMo,
    coreCoupleMo,
    periodicSingleYr,
    periodicCoupleYr,
    loadedSingleMo: country.id==='switzerland'?loadedSingleYr/12:Math.round(loadedSingleYr / 12),
    loadedCoupleMo: country.id==='switzerland'?loadedCoupleYr/12:Math.round(loadedCoupleYr / 12),
    loadedFire4Single: Math.round(loadedSingleYr * 25),
    loadedFire4Couple: Math.round(loadedCoupleYr * 25),
    loadedFire35Single: Math.round(loadedSingleYr / 0.035),
    loadedFire35Couple: Math.round(loadedCoupleYr / 0.035),
    affordabilityScore,
    visaEaseScore,
    climateScore,
    englishScore,
    lifestyle3AxisScore,
    composite6AxisScore,
    healthcare: getCountryHealthcareProfile(country),
    housing: getCountryHousingProfile(country),
    mobility: getCountryTravelMobility(country),
    soloFemale: getSoloFemaleCountryProfile(country),
    reception: getCountryExpatReceptionProfile(country),
    gastronomy: getCountryGastronomyProfile(country),
    emergency: getCountryEmergencyHelpProfile(country),
    nomad: getCountryNomadProfile(country),
    shortTermVisas: getShortVisasForCountry(country.id),
    workRightsSummary:local?"Check separate local work authorisation":workRightsSummary,
    taxSummaryNote:local?"Check pension type, source and treaty":taxSummaryNote,
    prPathwayDisplay:local?"Five-year ordinary test. Confirm qualifying periods and absences.":prPathwayDisplay,
    topHubsSummary,
    visaIncomeDisplay,
  };
}

export interface ComparisonWinner {
  label: string;
  countryName: string;
  value: string;
  slotIndex: number;
}

export function computeComparisonWinners(metrics: CountryComparisonMetrics[]): ComparisonWinner[] {
  if (metrics.length === 0) return [];
  const pickMin = (fn: (m: CountryComparisonMetrics) => number) => {
    let bestIdx = 0;
    for (let i = 1; i < metrics.length; i++) {
      if (fn(metrics[i]) < fn(metrics[bestIdx])) bestIdx = i;
    }
    return bestIdx;
  };
  const pickMax = (fn: (m: CountryComparisonMetrics) => number) => {
    let bestIdx = 0;
    for (let i = 1; i < metrics.length; i++) {
      if (fn(metrics[i]) > fn(metrics[bestIdx])) bestIdx = i;
    }
    return bestIdx;
  };

  const budgetIdx = pickMin(m => m.loadedSingleMo);
  const healthIdx = pickMax(m => m.country.lifestyle.healthcareScore);
  const safetyIdx = pickMax(m => m.country.lifestyle.safetyScore);
  const sunIdx = pickMax(m => m.country.climate.annualSunnyDays);
  const meIndex=metrics.findIndex(m=>m.country.id==='montenegro')
  const chIndex=metrics.findIndex(m=>m.country.id==="switzerland")
  const visaIdx = meIndex>=0 ? meIndex : chIndex>=0 ? chIndex : pickMin(m => m.country.visa.minimumIncomeUSD);

  return [
    {
      label: 'LOWEST LOADED BUDGET',
      countryName: metrics[budgetIdx].country.name,
      value: `$${metrics[budgetIdx].loadedSingleMo.toLocaleString('en-US')}/mo`,
      slotIndex: budgetIdx,
    },
    {
      label: 'TOP HEALTHCARE EST.',
      countryName: metrics[healthIdx].country.name,
      value: `${metrics[healthIdx].country.lifestyle.healthcareScore}/100`,
      slotIndex: healthIdx,
    },
    {
      label: 'HIGHEST SAFETY EST.',
      countryName: metrics[safetyIdx].country.name,
      value: `${metrics[safetyIdx].country.lifestyle.safetyScore}/100`,
      slotIndex: safetyIdx,
    },
    {
      label: 'SUNNIEST CLIMATE',
      countryName: metrics[sunIdx].country.name,
      value: `${metrics[sunIdx].country.climate.annualSunnyDays} days/yr`,
      slotIndex: sunIdx,
    },
    {
      label: meIndex>=0||chIndex>=0?'RESIDENCE CHECK':metrics.some(m=>six[m.country.id])?'RESIDENCE CHECK':'LOWEST VISA FLOOR',
      countryName: metrics[visaIdx].country.name,
      value: meIndex>=0?me.floor:chIndex>=0?"Individual assessment":metrics[visaIdx].country.id==='ireland'?'Individual annual test':six[metrics[visaIdx].country.id]?.visa ?? `$${metrics[visaIdx].country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo`,
      slotIndex: visaIdx,
    },
  ];
}

// ---------- PDF Typography & Geometry Helpers ----------

function cleanText(input: string | undefined | null): string {
  if (!input) return '';
  return String(input)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u20AC/g, 'EUR ')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function registerRoundedFont(
  doc: jsPDF,
  fonts: { regularB64: string | null; boldB64: string | null; italicB64: string | null }
): string {
  try {
    if (fonts.regularB64 && fonts.boldB64) {
      doc.addFileToVFS('ReFIREly-Regular.ttf', fonts.regularB64);
      doc.addFont('ReFIREly-Regular.ttf', 'ReFIRElySans', 'normal');
      doc.addFileToVFS('ReFIREly-Bold.ttf', fonts.boldB64);
      doc.addFont('ReFIREly-Bold.ttf', 'ReFIRElySans', 'bold');
      if (fonts.italicB64) {
        doc.addFileToVFS('ReFIREly-Italic.ttf', fonts.italicB64);
        doc.addFont('ReFIREly-Italic.ttf', 'ReFIRElySans', 'italic');
      }
      return 'ReFIRElySans';
    }
  } catch {
    // Fall back safely to Helvetica
  }
  return 'helvetica';
}

function drawFourColorBar(doc: jsPDF, x: number, y: number, w: number, h: number) {
  const seg = w / 4;
  doc.setFillColor(...TEAL_600);
  doc.rect(x, y, seg + 0.25, h, 'F');
  doc.setFillColor(...INDIGO_600);
  doc.rect(x + seg, y, seg + 0.25, h, 'F');
  doc.setFillColor(...VIOLET_600);
  doc.rect(x + seg * 2, y, seg + 0.25, h, 'F');
  doc.setFillColor(...AMBER_500);
  doc.rect(x + seg * 3, y, seg, h, 'F');
}

function autoTable(doc: jsPDF, opts: UserOptions) {
  const fn = (jspdfAutoTable as unknown as (d: jsPDF, o: UserOptions) => void) || (doc as any).autoTable;
  if (typeof jspdfAutoTable === 'function') {
    fn(doc, opts);
  } else if (typeof (doc as any).autoTable === 'function') {
    (doc as any).autoTable(opts);
  }
}

function getLastTableY(doc: jsPDF, fallbackY: number): number {
  const last = (doc as any).lastAutoTable;
  return last && typeof last.finalY === 'number' ? last.finalY : fallbackY;
}

function fmtUsd(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

function fmtCompactUsd(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return `$${Math.round(n)}`;
}

// ---------- High-DPI Canvas 2D Retina Multi-Country Charts ----------

function createHiDpiCanvas(w: number, h: number, scale = 2.2) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  return { canvas, ctx, w, h };
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawChartCardFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  title: string,
  subtitle: string,
  accentHex: string
) {
  roundRect(ctx, 2, 2, w - 4, h - 4, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // Top accent pill line
  roundRect(ctx, 2, 2, w - 4, 6, 3);
  ctx.fillStyle = accentHex;
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, 18, 28);

  ctx.fillStyle = '#64748b';
  ctx.font = '10.5px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, 18, 43);
}

function drawLegendRow(
  ctx: CanvasRenderingContext2D,
  metrics: CountryComparisonMetrics[],
  startX: number,
  y: number,
  maxWidth: number
) {
  let cursorX = startX;
  ctx.font = 'bold 10.5px system-ui, -apple-system, sans-serif';
  metrics.forEach((m, idx) => {
    const slot = COMPARE_SLOT_PALETTE[idx % COMPARE_SLOT_PALETTE.length];
    const label = m.country.name.length > 16 ? `${m.country.name.slice(0, 15)}..` : m.country.name;
    const itemW = ctx.measureText(label).width + 22;
    if (cursorX + itemW > startX + maxWidth) return;
    roundRect(ctx, cursorX, y - 8, 10, 10, 3);
    ctx.fillStyle = slot.hex;
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'left';
    ctx.fillText(label, cursorX + 14, y + 0.5);
    cursorX += itemW + 8;
  });
}

function renderMultiCountryRadarCanvas(metrics: CountryComparisonMetrics[]): RenderedVisualAsset | null {
  const c = createHiDpiCanvas(520, 276);
  if (!c) return null;
  const { canvas, ctx, w, h } = c;
  drawChartCardFrame(
    ctx,
    w,
    h,
    '6-Axis Suitability Radar Overlay',
    'Editorial estimates (0-100) • Higher outer ring = stronger relative performance',
    '#4f46e5'
  );
  drawLegendRow(ctx, metrics, 18, 62, w - 36);

  const cx = w * 0.5;
  const cy = 172;
  const radius = 84;
  const axes = [
    { label: 'Affordability', val: (m: CountryComparisonMetrics) => m.affordabilityScore },
    { label: 'Healthcare', val: (m: CountryComparisonMetrics) => m.country.lifestyle.healthcareScore },
    { label: 'Safety', val: (m: CountryComparisonMetrics) => m.country.lifestyle.safetyScore },
    { label: 'Visa Ease', val: (m: CountryComparisonMetrics) => m.visaEaseScore },
    { label: 'Sunshine', val: (m: CountryComparisonMetrics) => m.climateScore },
    { label: 'English', val: (m: CountryComparisonMetrics) => m.englishScore },
  ];

  // Concentric polygon grid
  [0.25, 0.5, 0.75, 1.0].forEach(level => {
    ctx.beginPath();
    axes.forEach((_, i) => {
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius * level;
      const y = cy + Math.sin(angle) * radius * level;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = level === 1 ? '#f8fafc' : 'rgba(241,245,249,0.25)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = level === 1 ? '#cbd5e1' : '#e2e8f0';
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.round(level * 100)), cx, cy - radius * level + 9);
  });

  // Spokes & Axis Labels
  axes.forEach((ax, i) => {
    const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    const xEnd = cx + Math.cos(angle) * radius;
    const yEnd = cy + Math.sin(angle) * radius;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(xEnd, yEnd);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (radius + 20);
    const ly = cy + Math.sin(angle) * (radius + 16);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10.5px system-ui, sans-serif';
    ctx.textAlign = Math.cos(angle) > 0.2 ? 'left' : Math.cos(angle) < -0.2 ? 'right' : 'center';
    ctx.fillText(ax.label, lx, ly + 3);
  });

  // Country Polygons
  metrics.forEach((m, idx) => {
    const slot = COMPARE_SLOT_PALETTE[idx % COMPARE_SLOT_PALETTE.length];
    ctx.beginPath();
    axes.forEach((ax, i) => {
      const score = Math.max(5, Math.min(100, ax.val(m))) / 100;
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius * score;
      const y = cy + Math.sin(angle) * radius * score;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = slot.fillRgba;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = slot.hex;
    ctx.stroke();

    // Dots
    axes.forEach((ax, i) => {
      const score = Math.max(5, Math.min(100, ax.val(m))) / 100;
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius * score;
      const y = cy + Math.sin(angle) * radius * score;
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = slot.hex;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  });

  return { dataUrl: canvas.toDataURL('image/png'), aspectRatio: w / h, format: 'PNG' };
}

function renderGroupedMetricChart(
  title: string,
  subtitle: string,
  accentHex: string,
  metrics: CountryComparisonMetrics[],
  groups: Array<{ label: string; valueFn: (m: CountryComparisonMetrics) => number }>,
  formatFn: (v: number) => string,
  fixedMax?: number
): RenderedVisualAsset | null {
  const c = createHiDpiCanvas(520, 276);
  if (!c) return null;
  const { canvas, ctx, w, h } = c;
  drawChartCardFrame(ctx, w, h, title, subtitle, accentHex);
  drawLegendRow(ctx, metrics, 18, 62, w - 36);

  const chartL = 52;
  const chartR = w - 20;
  const chartT = 82;
  const chartB = h - 38;
  const chartW = chartR - chartL;
  const chartH = chartB - chartT;

  let rawMax = 0;
  groups.forEach(g => metrics.forEach(m => { rawMax = Math.max(rawMax, g.valueFn(m)); }));
  const maxVal = fixedMax ?? (rawMax > 0 ? Math.ceil((rawMax * 1.16) / 10) * 10 : 100);

  // Horizontal Grid
  [0, 0.25, 0.5, 0.75, 1].forEach(t => {
    const y = chartB - chartH * t;
    ctx.beginPath();
    ctx.moveTo(chartL, y);
    ctx.lineTo(chartR, y);
    ctx.strokeStyle = t === 0 ? '#94a3b8' : '#e2e8f0';
    ctx.lineWidth = t === 0 ? 1.2 : 0.9;
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '9px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(formatFn(maxVal * t), chartL - 6, y + 3);
  });

  const groupW = chartW / groups.length;
  const innerGap = 5;
  const n = metrics.length;
  const barW = Math.min(34, (groupW - 26 - innerGap * (n - 1)) / Math.max(1, n));

  groups.forEach((g, gIdx) => {
    const totalBarsW = n * barW + (n - 1) * innerGap;
    const gx = chartL + gIdx * groupW + (groupW - totalBarsW) / 2;

    metrics.forEach((m, mIdx) => {
      const slot = COMPARE_SLOT_PALETTE[mIdx % COMPARE_SLOT_PALETTE.length];
      const val = Math.max(0, g.valueFn(m));
      const bh = Math.max(3, (val / maxVal) * chartH);
      const bx = gx + mIdx * (barW + innerGap);
      const by = chartB - bh;

      roundRect(ctx, bx, by, barW, bh, 4);
      ctx.fillStyle = slot.hex;
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(formatFn(val), bx + barW / 2, by - 4);
    });

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.label, chartL + gIdx * groupW + groupW / 2, chartB + 16);
  });

  return { dataUrl: canvas.toDataURL('image/png'), aspectRatio: w / h, format: 'PNG' };
}

function renderVisaAndHealthMiniStrip(metrics: CountryComparisonMetrics[]): RenderedVisualAsset | null {
  const c = createHiDpiCanvas(1060, 146);
  if (!c) return null;
  const { canvas, ctx, w, h } = c;

  roundRect(ctx, 2, 2, w - 4, h - 4, 12);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const panels = [
    {
      title: 'Visa Min. Income Floor (USD/mo)',
      sub: 'Baseline reference; check consulate buffers',
      accent: '#7c3aed',
      valFn: (m: CountryComparisonMetrics) => m.country.visa.minimumIncomeUSD,
      fmt: (v: number) => !v?'Check route':`$${Math.round(v).toLocaleString('en-US')}`,
    },
    {
      title: 'Est. Visa Processing (Months)',
      sub: 'Indicative approval horizon',
      accent: '#4f46e5',
      valFn: (m: CountryComparisonMetrics) => m.country.visa.processingMonths,
      fmt: (v: number) => `${v.toFixed(v % 1 === 0 ? 0 : 1)} mo`,
    },
    {
      title: 'Private Health Insurance Est. (USD/mo)',
      sub: 'Indicative tier for age ~55-65',
      accent: '#0d9488',
      valFn: (m: CountryComparisonMetrics) => m.country.costOfLiving.healthcareMonthlyUSD,
      fmt: (v: number) => `$${Math.round(v).toLocaleString('en-US')}`,
    },
  ];

  const pw = (w - 36) / panels.length;
  panels.forEach((p, pIdx) => {
    const px = 12 + pIdx * (pw + 6);
    roundRect(ctx, px, 10, pw, h - 20, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.fillRect(px, 10, 4, h - 20);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(p.title, px + 14, 28);

    ctx.fillStyle = '#64748b';
    ctx.font = '9.2px system-ui, sans-serif';
    ctx.fillText(p.sub, px + 14, 41);

    const skip=(m:CountryComparisonMetrics)=>m.country.id==='montenegro' && pIdx<2
    const maxV = Math.max(1, ...metrics.map(m => skip(m)?0:p.valFn(m)));
    const rowGap = (h - 68) / Math.max(1, metrics.length);

    metrics.forEach((m, mIdx) => {
      const slot = COMPARE_SLOT_PALETTE[mIdx % COMPARE_SLOT_PALETTE.length];
      const ry = 55 + mIdx * rowGap;
      const val = p.valFn(m);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      const cname = m.country.name.length > 13 ? `${m.country.name.slice(0, 12)}..` : m.country.name;
      ctx.fillText(cname, px + 14, ry + 8);

      if(skip(m)){ctx.fillText('Check permit',px+98,ry+8);return}
      const barX = px + 98;
      const barMaxW = pw - 164;
      roundRect(ctx, barX, ry, barMaxW, 10, 4);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();

      const bw = Math.max(6, (val / maxV) * barMaxW);
      roundRect(ctx, barX, ry, bw, 10, 4);
      ctx.fillStyle = slot.hex;
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(p.fmt(val), px + pw - 12, ry + 8);
    });
  });

  return { dataUrl: canvas.toDataURL('image/png'), aspectRatio: w / h, format: 'PNG' };
}

function renderClimateAndReceptionWideChart(metrics: CountryComparisonMetrics[]): RenderedVisualAsset | null {
  const c = createHiDpiCanvas(1060, 178);
  if (!c) return null;
  const { canvas, ctx, w, h } = c;
  drawChartCardFrame(
    ctx,
    w,
    h,
    'Climate Sunshine, Expat Reception & Daily Mobility Snapshot',
    'Normalized visual comparison: Annual Sunny Days (out of 365) vs. Expat Reception Warmth, Public Transit & Walkability (editorial est.)',
    '#d97706'
  );
  drawLegendRow(ctx, metrics, 18, 60, w - 36);

  const groups = [
    { label: 'Annual Sunshine (% of 365d)', valueFn: (m: CountryComparisonMetrics) => Math.min(100, Math.round((m.country.climate.annualSunnyDays / 365) * 100)) },
    { label: 'Expat Reception Warmth', valueFn: (m: CountryComparisonMetrics) => m.reception.warmthScore },
    { label: 'Public Transit Score', valueFn: (m: CountryComparisonMetrics) => m.mobility.domesticTransit.publicTransitScore },
    { label: 'Walkability Score', valueFn: (m: CountryComparisonMetrics) => m.country.lifestyle.walkabilityScore },
    { label: 'Eating-Out Hygiene Est.', valueFn: (m: CountryComparisonMetrics) => m.gastronomy.costsAndHygiene.eatingOutHygieneScore },
  ];

  const chartL = 42;
  const chartR = w - 24;
  const chartT = 76;
  const chartB = h - 30;
  const chartW = chartR - chartL;
  const chartH = chartB - chartT;

  [0, 50, 100].forEach(val => {
    const y = chartB - (val / 100) * chartH;
    ctx.beginPath();
    ctx.moveTo(chartL, y);
    ctx.lineTo(chartR, y);
    ctx.strokeStyle = val === 0 ? '#94a3b8' : '#e2e8f0';
    ctx.lineWidth = val === 0 ? 1.2 : 0.8;
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '8.5px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(val), chartL - 6, y + 3);
  });

  const groupW = chartW / groups.length;
  const n = metrics.length;
  const innerGap = 5;
  const barW = Math.min(34, (groupW - 36 - innerGap * (n - 1)) / Math.max(1, n));

  groups.forEach((g, gIdx) => {
    const totalBarsW = n * barW + (n - 1) * innerGap;
    const gx = chartL + gIdx * groupW + (groupW - totalBarsW) / 2;
    metrics.forEach((m, mIdx) => {
      const slot = COMPARE_SLOT_PALETTE[mIdx % COMPARE_SLOT_PALETTE.length];
      const val = Math.max(0, Math.min(100, g.valueFn(m)));
      const bh = Math.max(3, (val / 100) * chartH);
      const bx = gx + mIdx * (barW + innerGap);
      const by = chartB - bh;
      roundRect(ctx, bx, by, barW, bh, 3.5);
      ctx.fillStyle = slot.hex;
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 8.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${val}`, bx + barW / 2, by - 3.5);
    });
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.label, chartL + gIdx * groupW + groupW / 2, chartB + 15);
  });

  return { dataUrl: canvas.toDataURL('image/png'), aspectRatio: w / h, format: 'PNG' };
}

// ---------- Main PDF Header / Footer Chrome ----------

function drawInnerPageHeader(
  doc: jsPDF,
  font: string,
  pageW: number,
  marginX: number,
  badge: string,
  title: string,
  subtitle: string,
  accent: [number, number, number]
) {
  drawFourColorBar(doc, 0, 0, pageW, 2.2);

  // Subtle tinted header strip
  doc.setFillColor(...SLATE_50);
  doc.rect(0, 2.2, pageW, 21.5, 'F');
  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.3);
  doc.line(0, 23.7, pageW, 23.7);

  // Badge pill
  doc.setFillColor(...accent);
  doc.roundedRect(marginX, 6.2, 46, 5.2, 1.4, 1.4, 'F');
  doc.setFont(font, 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...WHITE);
  doc.text(cleanText(badge), marginX + 23, 9.75, { align: 'center' });

  // Title
  doc.setFont(font, 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(...SLATE_900);
  doc.text(cleanText(title), marginX + 50, 10.6);

  // Subtitle
  doc.setFont(font, 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...SLATE_600);
  doc.text(cleanText(subtitle), marginX, 18.6);

  // Right edition tag
  doc.setFont(font, 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...INDIGO_600);
  doc.text(`ReFIREly  |  Edition ${DOSSIER_EDITION_VERSION}`, pageW - marginX, 10.2, { align: 'right' });
  doc.setFont(font, 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(...SLATE_400);
  doc.text('Independent Research • Dec 2026', pageW - marginX, 18.4, { align: 'right' });
}

function addFooters(doc: jsPDF, font: string, pageW: number, pageH: number, marginX: number) {
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    if (p === 1) continue; // Cover carries its own clean footer strip
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageH - 9.2, pageW - marginX, pageH - 9.2);
    doc.setFont(font, 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...SLATE_600);
    doc.text(
      `ReFIREly Side-by-Side Comparison Report  •  Edition ${DOSSIER_EDITION_VERSION}  •  Editorial estimates & planning assumptions — not legal/tax/financial advice`,
      marginX,
      pageH - 5
    );
    doc.setTextColor(...INDIGO_600);
    doc.textWithLink('refirely.com/compare', pageW - marginX - 24, pageH - 5, {
      url: 'https://refirely.com/compare',
      align: 'right',
    });
    doc.setFont(font, 'bold');
    doc.setTextColor(...SLATE_700);
    doc.text(`Page ${p} of ${total}`, pageW - marginX, pageH - 5, { align: 'right' });
  }
}

function makeCompareColumnStyles(count: number, labelW: number, totalW: number) {
  const dataW = (totalW - labelW) / Math.max(1, count);
  const styles: Record<number, { cellWidth: number; halign?: 'left' | 'center' }> = {
    0: { cellWidth: labelW, halign: 'left' },
  };
  for (let i = 1; i <= count; i++) {
    styles[i] = { cellWidth: dataW, halign: 'left' };
  }
  return styles;
}

function sectionRow(label: string, colSpan: number, bg: [number, number, number], text: [number, number, number]) {
  return [
    {
      content: cleanText(label),
      colSpan,
      styles: {
        fillColor: bg,
        textColor: text,
        fontStyle: 'bold' as const,
        fontSize: 6.8,
        cellPadding: { top: 1.55, right: 2.5, bottom: 1.55, left: 2.8 },
      },
    },
  ];
}

// ---------- Main Exported Generator ----------

export async function generateComparisonPdf(countries: Country[]): Promise<void> {
  if (!countries || countries.length === 0) return;
  const selected = countries.slice(0, 4);
  const metrics = selected.map(getCountryComparisonMetrics);
  const winners = computeComparisonWinners(metrics);

  // Preload brand assets, rounded fonts, and real destination hero photos in parallel!
  const [brandAssets, fonts, heroAssets] = await Promise.all([
    preloadDossierBrandAssets(),
    preloadPdfTypographyFonts(),
    Promise.all(selected.map(c => renderCountryHeroBanner(c).catch(() => null))),
  ]);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const font = registerRoundedFont(doc, fonts);
  const pageW = doc.internal.pageSize.getWidth(); // 297
  const pageH = doc.internal.pageSize.getHeight(); // 210
  const marginX = 12;
  const contentW = pageW - marginX * 2; // 273

  const namesList = selected.map(c => c.name);
  const headlineNames =
    namesList.length === 1
      ? namesList[0]
      : namesList.length === 2
      ? `${namesList[0]} vs. ${namesList[1]}`
      : `${namesList.slice(0, -1).join(', ')} & ${namesList[namesList.length - 1]}`;

  // =========================================================================
  // PAGE 1 — PRESTIGE COVER, DESTINATION PHOTO CARDS & CATEGORY WINNERS STRIP
  // =========================================================================
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 66, 'F');
  // Subtle right geometric glow block
  doc.setFillColor(...INDIGO_900);
  doc.rect(pageW - 96, 0, 96, 66, 'F');
  drawFourColorBar(doc, 0, 0, pageW, 3.4);

  // Brand Logo / Mark
  let titleStartX = marginX;
  if (brandAssets?.logoDataUrl) {
    try {
      doc.addImage(brandAssets.logoDataUrl, 'PNG', marginX, 11, 32, 9.5);
      titleStartX = marginX;
    } catch {
      // ignore logo error
    }
  } else {
    doc.setFont(font, 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...WHITE);
    doc.text('ReFIREly', marginX, 17);
  }

  // Right Edition Badge Pill
  doc.setFillColor(30, 41, 59);
  doc.setDrawColor(99, 102, 241);
  doc.setLineWidth(0.35);
  doc.roundedRect(pageW - marginX - 78, 10, 78, 10.5, 2.2, 2.2, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(199, 210, 254);
  doc.text(`EDITION ${DOSSIER_EDITION_VERSION}  •  UPDATED DEC 2026`, pageW - marginX - 39, 16.4, {
    align: 'center',
  });

  // Main Cover Title
  doc.setFont(font, 'bold');
  doc.setFontSize(23);
  doc.setTextColor(...WHITE);
  doc.text('Side-by-Side Relocation & FIRE Comparison', titleStartX, 34);

  doc.setFont(font, 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(94, 234, 212);
  doc.text(cleanText(headlineNames), titleStartX, 44.5);

  doc.setFont(font, 'normal');
  doc.setFontSize(9.1);
  doc.setTextColor(203, 213, 225);
  doc.text(
    cleanText(
      `Independent multi-country matrix covering ${metrics.length} destination${metrics.length > 1 ? 's' : ''} across 45+ cost, FIRE, visa, tenancy, healthcare, climate, safety & lifestyle metrics.`
    ),
    titleStartX,
    53.5
  );

  // Quick Metadata Pills on Right of Navy Band
  const coverPillData = [
    { label: 'DESTINATIONS', val: `${metrics.length} of 4` },
    { label: 'METRICS', val: '45+ Rows' },
    { label: 'VISUAL CHARTS', val: '6 Infographics' },
  ];
  coverPillData.forEach((p, idx) => {
    const px = pageW - marginX - 78 + idx * 26.5;
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(px, 28, 25, 16, 2, 2, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...WHITE);
    doc.text(p.val, px + 12.5, 35.5, { align: 'center' });
    doc.setFont(font, 'normal');
    doc.setFontSize(5.3);
    doc.setTextColor(148, 163, 184);
    doc.text(p.label, px + 12.5, 40.8, { align: 'center' });
  });

  // Soft Canvas Background below cover band
  doc.setFillColor(...SLATE_50);
  doc.rect(0, 66, pageW, pageH - 66, 'F');

  // Destination Photo Cards Grid
  const gap = 4.5;
  const cardW = (contentW - gap * (metrics.length - 1)) / metrics.length;
  const cardY = 73;
  const cardH = 88;

  metrics.forEach((m, idx) => {
    const slot = COMPARE_SLOT_PALETTE[idx % COMPARE_SLOT_PALETTE.length];
    const cx = marginX + idx * (cardW + gap);

    // Card frame
    doc.setFillColor(...WHITE);
    doc.setDrawColor(...SLATE_200);
    doc.setLineWidth(0.35);
    doc.roundedRect(cx, cardY, cardW, cardH, 3, 3, 'FD');

    // Colored slot top strip
    doc.setFillColor(...slot.rgb);
    doc.roundedRect(cx, cardY, cardW, 4, 2, 2, 'F');
    doc.rect(cx, cardY + 2, cardW, 2, 'F');

    // Photo Hero Banner
    const imgAsset = heroAssets[idx];
    const photoY = cardY + 6;
    const photoH = metrics.length === 1 ? 38 : metrics.length === 2 ? 36 : 29;
    const photoW = cardW - 5;
    if (imgAsset?.dataUrl) {
      try {
        doc.addImage(
          imgAsset.dataUrl,
          imgAsset.format || 'PNG',
          cx + 2.5,
          photoY,
          photoW,
          photoH,
          undefined,
          'FAST'
        );
      } catch {
        doc.setFillColor(...slot.tint);
        doc.roundedRect(cx + 2.5, photoY, photoW, photoH, 2, 2, 'F');
      }
    } else {
      doc.setFillColor(...slot.tint);
      doc.roundedRect(cx + 2.5, photoY, photoW, photoH, 2, 2, 'F');
      doc.setFont(font, 'bold');
      doc.setFontSize(12);
      doc.setTextColor(...slot.rgb);
      doc.text(cleanText(m.country.name), cx + cardW / 2, photoY + photoH / 2 + 1.5, { align: 'center' });
    }

    // Slot Badge + Country Name
    const ty = photoY + photoH + 6.5;
    doc.setFillColor(...slot.rgb);
    doc.circle(cx + 5, ty - 1.2, 2, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(metrics.length >= 4 ? 11.2 : 12.6);
    doc.setTextColor(...SLATE_900);
    doc.text(cleanText(m.country.name), cx + 9, ty);

    doc.setFont(font, 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...SLATE_600);
    doc.text(cleanText(`${m.country.region}  •  Capital: ${m.country.capital}`), cx + 4, ty + 4.8);

    // Compact KPI Grid inside Card
    const stats = [
      { k: 'LOADED / MO', v: fmtUsd(m.loadedSingleMo) },
      { k: '4% FIRE EST.', v: fmtCompactUsd(m.loadedFire4Single) },
      { k: '6-AXIS EST.', v: `${m.composite6AxisScore}/100` },
      { k: 'HEALTHCARE', v: `${m.country.lifestyle.healthcareScore}/100` },
      { k: 'SAFETY EST.', v: `${m.country.lifestyle.safetyScore}/100` },
      { k: 'SUNNY DAYS', v: `${m.country.climate.annualSunnyDays} d/yr` },
    ];
    const statStartY = ty + 9;
    const cols = 2;
    const sw = (cardW - 8) / cols;
    const sh = 9.5;
    stats.forEach((st, sIdx) => {
      const col = sIdx % cols;
      const row = Math.floor(sIdx / cols);
      const sx = cx + 3 + col * (sw + 2);
      const sy = statStartY + row * (sh + 1.8);
      doc.setFillColor(...slot.tint);
      doc.roundedRect(sx, sy, sw, sh, 1.5, 1.5, 'F');
      doc.setFont(font, 'normal');
      doc.setFontSize(5.4);
      doc.setTextColor(...SLATE_600);
      doc.text(st.k, sx + 2, sy + 3.4);
      doc.setFont(font, 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(...SLATE_900);
      doc.text(st.v, sx + 2, sy + 7.7);
    });
  });

  // Category Winners Strip
  const winY = 167;
  doc.setFont(font, 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...SLATE_900);
  doc.text('CATEGORY LEADERS AMONG SELECTED DESTINATIONS', marginX, winY);

  const wGap = 3.5;
  const wCardW = (contentW - wGap * (winners.length - 1)) / Math.max(1, winners.length);
  winners.forEach((win, i) => {
    const slot = COMPARE_SLOT_PALETTE[win.slotIndex % COMPARE_SLOT_PALETTE.length];
    const wx = marginX + i * (wCardW + wGap);
    doc.setFillColor(...WHITE);
    doc.setDrawColor(...slot.rgb);
    doc.setLineWidth(0.35);
    doc.roundedRect(wx, winY + 2.5, wCardW, 20, 2.2, 2.2, 'FD');

    doc.setFillColor(...slot.rgb);
    doc.rect(wx, winY + 2.5, 2.2, 20, 'F');

    doc.setFont(font, 'bold');
    doc.setFontSize(5.4);
    doc.setTextColor(...slot.rgb);
    doc.text(cleanText(win.label), wx + 4.8, winY + 7.6);

    doc.setFont(font, 'bold');
    doc.setFontSize(9.1);
    doc.setTextColor(...SLATE_900);
    doc.text(cleanText(win.countryName), wx + 4.8, winY + 13.4);

    doc.setFont(font, 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(...SLATE_700);
    doc.text(cleanText(win.value), wx + 4.8, winY + 18.8);
  });

  // Cover Footer Strip
  drawFourColorBar(doc, 0, pageH - 2.2, pageW, 2.2);
  doc.setFont(font, 'normal');
  doc.setFontSize(6.4);
  doc.setTextColor(...SLATE_600);
  doc.text(
    'Independent publication  •  0-100 scores are ReFIREly editorial estimates  •  4.0% / 3.5% FIRE targets are planning assumptions, not guaranteed outcomes.',
    marginX,
    pageH - 6.2
  );
  doc.setFont(font, 'bold');
  doc.setTextColor(...INDIGO_600);
  doc.textWithLink('refirely.com/compare', pageW - marginX, pageH - 6.2, {
    url: 'https://refirely.com/compare',
    align: 'right',
  });

  // =========================================================================
  // PAGE 2 — VISUAL CHARTS & INFOGRAPHICS DASHBOARD (2x2 RETINA GRID)
  // =========================================================================
  doc.addPage();
  drawInnerPageHeader(
    doc,
    font,
    pageW,
    marginX,
    'VISUAL DASHBOARD',
    'Charts, Radar Overlay & FIRE Comparison Infographics',
    'Color-coded side-by-side visual analytics matching the interactive ReFIREly Compare Studio radar.',
    INDIGO_600
  );

  const radarChart = renderMultiCountryRadarCanvas(metrics);
  const budgetChart = renderGroupedMetricChart(
    'Monthly Budgets & 1-Bed Center Rent (USD/mo)',
    'Core baseline vs. Fully Loaded (incl. periodic reserve) & national center rent',
    '#0d9488',
    metrics,
    [
      { label: 'Core Single', valueFn: m => m.coreSingleMo },
      { label: 'Loaded Single', valueFn: m => m.loadedSingleMo },
      { label: 'Loaded Couple', valueFn: m => m.loadedCoupleMo },
      { label: '1BR Center', valueFn: m => m.country.costOfLiving.rent1BedCenterUSD },
    ],
    v => `$${Math.round(v).toLocaleString('en-US')}`
  );
  const scoreChart = renderGroupedMetricChart(
    'Healthcare, Safety, Solo-Female & Walkability (0-100)',
    'ReFIREly editorial estimates (indicative benchmarks — verify local conditions)',
    '#7c3aed',
    metrics,
    [
      { label: 'Healthcare', valueFn: m => m.country.lifestyle.healthcareScore },
      { label: 'Overall Safety', valueFn: m => m.country.lifestyle.safetyScore },
      { label: 'Solo Female', valueFn: m => m.soloFemale.soloFemaleSafetyScore },
      { label: 'Walkability', valueFn: m => m.country.lifestyle.walkabilityScore },
    ],
    v => String(Math.round(v)),
    100
  );
  const fireChart = renderGroupedMetricChart(
    'Loaded FIRE Nest Egg Targets — Planning Assumptions (USD)',
    '4.0% SWR (25x) vs. 3.5% Conservative (28.6x) on Loaded Budget incl. reserves',
    '#d97706',
    metrics,
    [
      { label: 'Single (4.0%)', valueFn: m => m.loadedFire4Single },
      { label: 'Single (3.5%)', valueFn: m => m.loadedFire35Single },
      { label: 'Couple (4.0%)', valueFn: m => m.loadedFire4Couple },
      { label: 'Couple (3.5%)', valueFn: m => m.loadedFire35Couple },
    ],
    v => fmtCompactUsd(v)
  );

  const chartW = (contentW - 5) / 2; // 134mm
  const chartH = 71;
  const row1Y = 28.5;
  const row2Y = row1Y + chartH + 4.5;

  if (radarChart) doc.addImage(radarChart.dataUrl, 'PNG', marginX, row1Y, chartW, chartH);
  if (budgetChart) doc.addImage(budgetChart.dataUrl, 'PNG', marginX + chartW + 5, row1Y, chartW, chartH);
  if (scoreChart) doc.addImage(scoreChart.dataUrl, 'PNG', marginX, row2Y, chartW, chartH);
  if (fireChart) doc.addImage(fireChart.dataUrl, 'PNG', marginX + chartW + 5, row2Y, chartW, chartH);

  // Analytical Spread Takeaway Bar below 2x2 Grid
  const spreadY = row2Y + chartH + 4.2;
  doc.setFillColor(...INDIGO_LIGHT);
  doc.setDrawColor(199, 210, 254);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, spreadY, contentW, 18.5, 2.2, 2.2, 'FD');

  const minBudget = Math.min(...metrics.map(m => m.loadedSingleMo));
  const maxBudget = Math.max(...metrics.map(m => m.loadedSingleMo));
  const minFire = Math.min(...metrics.map(m => m.loadedFire4Single));
  const maxFire = Math.max(...metrics.map(m => m.loadedFire4Single));
  const minSun = Math.min(...metrics.map(m => m.country.climate.annualSunnyDays));
  const maxSun = Math.max(...metrics.map(m => m.country.climate.annualSunnyDays));
  const minVisa = Math.min(...metrics.map(m => m.country.visa.minimumIncomeUSD));
  const maxVisa = Math.max(...metrics.map(m => m.country.visa.minimumIncomeUSD));

  const takeaways = [
    { t: 'LOADED MONTHLY SPREAD', v: `${fmtUsd(minBudget)} - ${fmtUsd(maxBudget)} / mo`, d: metrics.length > 1 ? `Gap of ${fmtUsd(maxBudget - minBudget)}/mo (${fmtUsd((maxBudget - minBudget) * 12)}/yr)` : 'Single loaded baseline' },
    { t: '4.0% FIRE NEST EGG RANGE', v: `${fmtCompactUsd(minFire)} - ${fmtCompactUsd(maxFire)}`, d: 'Planning assumption (not guaranteed)' },
    { t: 'SUNSHINE SPREAD', v: `${minSun} - ${maxSun} days / yr`, d: metrics.length > 1 ? `${maxSun - minSun} sunny-day swing annually` : 'Annual clear-sky estimate' },
    metrics.some(m=>m.country.id==='montenegro') ? {t:'VISA INCOME',v:'Route specific',d:'Check each permit separately'} : { t: 'VISA INCOME FLOOR RANGE', v: `${fmtUsd(minVisa)} - ${fmtUsd(maxVisa)} / mo`, d: 'Verify consulate buffers & dependants' },
  ];
  const tkW = (contentW - 10) / 4;
  takeaways.forEach((tk, i) => {
    const tx = marginX + 3 + i * (tkW + 1.3);
    doc.setFont(font, 'bold');
    doc.setFontSize(5.7);
    doc.setTextColor(...INDIGO_600);
    doc.text(cleanText(tk.t), tx, spreadY + 5.5);
    doc.setFont(font, 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(...SLATE_900);
    doc.text(cleanText(tk.v), tx, spreadY + 10.9);
    doc.setFont(font, 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(...SLATE_600);
    doc.text(cleanText(tk.d), tx, spreadY + 15.6);
  });

  // Shared table head builder with slot-colored header cells!
  const buildCountryHead = (labelHeader: string) => [
    [
      {
        content: cleanText(labelHeader),
        styles: {
          fillColor: NAVY,
          textColor: WHITE,
          fontStyle: 'bold' as const,
          fontSize: 7.4,
        },
      },
      ...metrics.map((m, idx) => {
        const slot = COMPARE_SLOT_PALETTE[idx % COMPARE_SLOT_PALETTE.length];
        return {
          content: cleanText(`${m.country.name}\n${m.country.region}`),
          styles: {
            fillColor: slot.rgb,
            textColor: WHITE,
            fontStyle: 'bold' as const,
            fontSize: 7.8,
          },
        };
      }),
    ],
  ];

  // =========================================================================
  // PAGE 3 — ECONOMIC, FIRE & HOUSING SIDE-BY-SIDE MATRIX
  // =========================================================================
  doc.addPage();
  drawInnerPageHeader(
    doc,
    font,
    pageW,
    marginX,
    'MATRIX 1 OF 4',
    'Economic, FIRE Targets & Tenancy Comparison',
    'Reconciled core vs. fully loaded budgets (incl. periodic annual reserves), 4% & 3.5% planning targets, and Dec 2026 rental snapshot.',
    TEAL_600
  );

  const labelColW = 63;
  const colStyles = makeCompareColumnStyles(metrics.length, labelColW, contentW);
  const colSpanAll = metrics.length + 1;

  autoTable(doc, {
    startY: 27.5,
    margin: { left: marginX, right: marginX, bottom: 13 },
    theme: 'grid',
    head: buildCountryHead('Financial / Housing Metric'),
    body: [
      sectionRow('EDITORIAL COMPOSITE SCORES (ESTIMATES — NOT INDEPENDENT RANKINGS) & TOP HUBS', colSpanAll, INDIGO_LIGHT, INDIGO_900),
      ['3-Axis Lifestyle Index (Est.)', ...metrics.map(m => `${m.lifestyle3AxisScore} / 100 (Health, Safety, Walk)`)],
      ['6-Axis Composite Score (Est.)', ...metrics.map(m => `${m.composite6AxisScore} / 100 (Balanced 6-axis mean)`)],
      ['Top Expat Cities / Hubs', ...metrics.map(m => cleanText(m.topHubsSummary))],

      sectionRow('MONTHLY BUDGETS & FIRE NEST EGG TARGETS (PLANNING ASSUMPTIONS, NOT GUARANTEED)', colSpanAll, TEAL_LIGHT, [17, 94, 89]),
      ['Core Single Budget / mo', ...metrics.map(m => `${fmtUsd(m.coreSingleMo)} / mo`)],
      ['Fully Loaded Single / mo*', ...metrics.map(m => `${fmtUsd(m.loadedSingleMo)} / mo ${m.country.id==='ireland'?'(reserve included)':`(+$${m.periodicSingleYr.toLocaleString('en-US')}/yr reserve)`}`)],
      ['Core Couple Budget / mo', ...metrics.map(m => `${fmtUsd(m.coreCoupleMo)} / mo`)],
      ['Fully Loaded Couple / mo*', ...metrics.map(m => `${fmtUsd(m.loadedCoupleMo)} / mo ${m.country.id==='ireland'?'(reserve included)':`(+$${m.periodicCoupleYr.toLocaleString('en-US')}/yr reserve)`}`)],
      ['4.0% SWR FIRE (Single, Loaded)', ...metrics.map(m => `${fmtUsd(m.loadedFire4Single)} (25x annual loaded)`)],
      ['3.5% SWR FIRE (Single, Loaded)', ...metrics.map(m => `${fmtUsd(m.loadedFire35Single)} (28.6x conservative)`)],
      ['4.0% SWR FIRE (Couple, Loaded)', ...metrics.map(m => `${fmtUsd(m.loadedFire4Couple)} (25x annual loaded)`)],
      ['3.5% SWR FIRE (Couple, Loaded)', ...metrics.map(m => `${fmtUsd(m.loadedFire35Couple)} (28.6x conservative)`)],

      sectionRow('RENT, LIVING COSTS & DIGITAL CONNECTIVITY (DEC 2026 SNAPSHOT)', colSpanAll, AMBER_LIGHT, [120, 53, 15]),
      ['Rent — 1-Bed City Center (avg)', ...metrics.map(m => m.country.id==='ireland' ? 'Check district listings' : `${fmtUsd(m.country.costOfLiving.rent1BedCenterUSD)} / mo`)],
      ['Rent — 1-Bed Outside Center', ...metrics.map(m => m.country.id==='ireland' ? 'US$2,150 solo model only' : `${fmtUsd(m.country.costOfLiving.rent1BedOutsideUSD)} / mo`)],
      ['Rent — 2-Bed Center (avg)', ...metrics.map(m => m.country.id==='ireland' ? 'Check current tenancy listings' : `${fmtUsd(m.housing.avgNationalRent2BedCenterUSD)} / mo`)],
      ['Monthly Utilities (avg)', ...metrics.map(m => m.country.id==='ireland' ? 'US$200 solo model only' : `${fmtUsd(m.country.costOfLiving.utilitiesMonthlyUSD)} / mo`)],
      ['Groceries Index (NYC = 100)', ...metrics.map(m => m.country.id==='ireland' ? 'No verified index' : m.country.costOfLiving.groceriesIndex ? `${m.country.costOfLiving.groceriesIndex} / 100` : '—')],
      ['Meal (Inexpensive Diner)', ...metrics.map(m => m.country.id==='ireland' ? 'Check current menu' : `$${m.country.costOfLiving.mealInexpensiveUSD.toFixed(2)}`)],
      ['High-Speed Fiber & Monthly Cost', ...metrics.map(m => ['austria','ireland'].includes(m.country.id) ? 'Check address with provider' : `${m.nomad.verifiedInternetMbps} Mbps median (~${fmtUsd(m.housing.highSpeedInternetUSD)}/mo)`)],

      sectionRow('TENANCY RULES, DEPOSITS & RENTAL MARKET MOMENTUM', colSpanAll, VIOLET_LIGHT, [76, 29, 149]),
      ['Broker Fee Norm', ...metrics.map(m => m.country.id==='ireland' ? 'Confirm commission in writing' : cleanText(m.housing.brokerAndFees.whoPaysBrokerFee))],
      ['Security Deposit & Advance Rent', ...metrics.map(m => m.country.id==='ireland' ? 'Check lease before transfer' : cleanText(m.housing.brokerAndFees.securityDepositRequirement))],
      ['Rental Market Trend (YoY)', ...metrics.map(m => m.country.id==='ireland' ? 'Compare district listings' : cleanText(`${m.housing.marketTrends.yearOverYearRentChange}  •  ${m.housing.marketTrends.marketVelocity}`))],
    ],
    columnStyles: colStyles,
    styles: {
      font,
      fontSize: 6.75,
      cellPadding: { top: 1.8, right: 2.3, bottom: 1.8, left: 2.3 },
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: 'middle',
    },
    didParseCell: data => {
      if (data.section === 'body' && data.column.index === 0 && data.cell.colSpan === 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = SLATE_900;
        data.cell.styles.fillColor = SLATE_50;
      }
    },
  });

  const p3EndY = getLastTableY(doc, 180);
  if (p3EndY < pageH - 17) {
    doc.setFont(font, 'italic');
    doc.setFontSize(6.2);
    doc.setTextColor(...SLATE_600);
    doc.text(
      '*Fully Loaded budgets add indicative annualized periodic reserves (annual flights home, visa renewals, electronics/wardrobe & home setup buffers) on top of core monthly spending. Rental prices represent blended national medians (Dec 2026 snapshot); major expat neighborhoods typically trade higher. 4.0% and 3.5% SWR figures are illustrative planning assumptions, not guaranteed safe withdrawal rates.',
      marginX,
      Math.min(p3EndY + 5.5, pageH - 12.5),
      { maxWidth: contentW }
    );
  }

  // =========================================================================
  // PAGE 4 — VISAS, WORK RIGHTS, TAX, HEALTHCARE & EMERGENCY MATRIX
  // =========================================================================
  doc.addPage();
  drawInnerPageHeader(
    doc,
    font,
    pageW,
    marginX,
    'MATRIX 2 OF 4',
    'Visas, Legal Pathways, Tax, Healthcare & Emergency Services',
    'Includes post-permit work rights distinctions, tax-residency caveats, public health systems, GP waits (indicative) & emergency numbers.',
    VIOLET_600
  );

  const visaHealthStrip = renderVisaAndHealthMiniStrip(metrics);
  if (visaHealthStrip) {
    doc.addImage(visaHealthStrip.dataUrl, 'PNG', marginX, 26.8, contentW, 33);
  }

  autoTable(doc, {
    startY: visaHealthStrip ? 62.5 : 27.5,
    margin: { left: marginX, right: marginX, bottom: 13 },
    theme: 'grid',
    head: buildCountryHead('Visa / Healthcare / Emergency'),
    body: [
      sectionRow('VISA, WORK RIGHTS, PR PATHWAYS & TAX TREATMENT', colSpanAll, VIOLET_LIGHT, [76, 29, 149]),
      ['Primary Retirement / Passive Visa', ...metrics.map(m => m.country.id==='montenegro'?me.route:cleanText(m.country.visa.retirementVisaName))],
      ['Min. Monthly Income Baseline', ...metrics.map(m => cleanText(m.visaIncomeDisplay))],
      ['Processing Timeline & Difficulty', ...metrics.map(m => m.country.id==='switzerland'?'Ask the canton':m.country.id==='montenegro'?me.timing:m.country.id==='ireland' ? 'Stamp 0 application average 4 months. Timing varies.' : `~${m.country.visa.processingMonths} mo  •  Difficulty ${m.country.visa.difficultyRating}/5`)],
      ['Work Rights Nuance', ...metrics.map(m => cleanText(m.workRightsSummary))],
      ['Pathway to PR / Citizenship', ...metrics.map(m => cleanText(m.prPathwayDisplay))],
      ['Tax Treatment on Foreign Pension', ...metrics.map(m => cleanText(m.taxSummaryNote))],
      [
        'Short-Stay & Trial Visas',
        ...metrics.map(m => {
          if (m.shortTermVisas.length === 0) return 'Check consular portal for tourist entry rules.';
          return cleanText(
            m.shortTermVisas
              .slice(0, 3)
              .map(s => `${s.name} (${s.duration})`)
              .join(' | ')
          );
        }),
      ],

      sectionRow('HEALTHCARE QUALITY, INSURANCE & EMERGENCY READINESS', colSpanAll, TEAL_LIGHT, [17, 94, 89]),
      ['Healthcare Quality Index (Est.)', ...metrics.map(m => m.country.id==='ireland' ? 'Check provider access' : `${m.country.lifestyle.healthcareScore} / 100`)],
      ['Public Health System', ...metrics.map(m => m.country.id==='ireland' ? 'Verify HSE eligibility and private cover' : cleanText(m.healthcare.routineCare.publicSystemName))],
      ['Public Healthcare Access', ...metrics.map(m => m.country.id==='ireland' ? 'Verify HSE eligibility and private cover' : cleanText(m.country.lifestyle.publicHealthcareAccess))],
      ['Private Health Insurance Est.', ...metrics.map(m => m.country.id==='ireland' ? 'US$180 solo reserve, not a premium' : `~${fmtUsd(m.country.costOfLiving.healthcareMonthlyUSD)} / mo (age ~55-65 est.)`)],
      ['Routine Care Ease & Private GP Wait', ...metrics.map(m => m.country.id==='ireland' ? 'Check current intake with the practice' : cleanText(`${m.healthcare.routineCare.easeScore}/100  •  ${m.healthcare.routineCare.gpWaitTimePrivate}`))],
      ['Primary Emergency Dial Numbers', ...metrics.map(m => m.country.id==='montenegro'?me.emergency:m.country.id==='ireland' ? '112 or 999' : cleanText(`${m.healthcare.emergencyServices.emergencyNumberPrimary} — ${m.emergency.englishStatus}`))],
      ['Emergency Response Reliability (Est.)', ...metrics.map(m => m.country.id==='ireland' ? 'No verified response score' : `${m.healthcare.emergencyServices.responseReliabilityScore}/100 (${cleanText(m.healthcare.emergencyServices.responseVerdict)})`)],
    ],
    columnStyles: colStyles,
    styles: {
      font,
      fontSize: 6.55,
      cellPadding: { top: 1.65, right: 2.2, bottom: 1.65, left: 2.2 },
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: 'middle',
    },
    didParseCell: data => {
      if (data.section === 'body' && data.column.index === 0 && data.cell.colSpan === 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = SLATE_900;
        data.cell.styles.fillColor = SLATE_50;
      }
    },
  });

  // =========================================================================
  // PAGE 5 — CLIMATE, SAFETY, RECEPTION & GASTRONOMY MATRIX + CHART
  // =========================================================================
  doc.addPage();
  drawInnerPageHeader(
    doc,
    font,
    pageW,
    marginX,
    'MATRIX 3 OF 4',
    'Climate, Safety Profiles, Expat Reception & Gastronomy',
    'Multi-angle livability view combining weather seasonality, solo-female & couples safety estimates, local warmth, transit & dietary ease.',
    AMBER_600
  );

  const climateChart = renderClimateAndReceptionWideChart(metrics);
  if (climateChart) {
    doc.addImage(climateChart.dataUrl, 'PNG', marginX, 26.8, contentW, 40.5);
  }

  autoTable(doc, {
    startY: climateChart ? 70.5 : 27.5,
    margin: { left: marginX, right: marginX, bottom: 13 },
    theme: 'grid',
    head: buildCountryHead('Climate / Safety / Lifestyle'),
    body: [
      sectionRow('CLIMATE, WEATHER & SEASONALITY', colSpanAll, AMBER_LIGHT, [120, 53, 15]),
      ['Climate Category', ...metrics.map(m => cleanText(m.country.climate.category))],
      ['Annual Sunny Days', ...metrics.map(m => `${m.country.climate.annualSunnyDays} days / yr`)],
      ['Average Temperature', ...metrics.map(m => `${m.country.climate.averageTempC}°C (${Math.round((m.country.climate.averageTempC * 9) / 5 + 32)}°F)`)],
      ['Humidity & Rainy Months', ...metrics.map(m => cleanText(`${m.country.climate.humidityPercent}% humidity  •  Rain: ${m.country.climate.rainyMonths}`))],
      ['Best Months to Visit / Scout', ...metrics.map(m => cleanText(m.country.climate.bestMonths))],

      sectionRow('SAFETY, MOBILITY & COMMUNITY INTEGRATION (0-100 EDITORIAL ESTIMATES)', colSpanAll, TEAL_LIGHT, [17, 94, 89]),
      ['Overall Safety Index (Est.)', ...metrics.map(m => `${m.country.lifestyle.safetyScore} / 100`)],
      ['Solo Female Safety (Est.)', ...metrics.map(m => `${m.soloFemale.soloFemaleSafetyScore} / 100  •  ${cleanText(m.soloFemale.nightWalkabilityVerdict)}`)],
      ['Couples / Solo Traveler Safety', ...metrics.map(m => `Couples: ${m.mobility.couples.safetyRating}/100  •  Solo: ${m.mobility.solo.safetyRating}/100`)],
      ['Public Transit & Walkability (Est.)', ...metrics.map(m => `Transit: ${m.mobility.domesticTransit.publicTransitScore}/100  •  Walk: ${m.country.lifestyle.walkabilityScore}/100`)],
      ['English Proficiency', ...metrics.map(m => cleanText(m.country.lifestyle.englishProficiency))],
      ['Expat Reception & Warmth', ...metrics.map(m => `${m.reception.warmthScore}/100  •  ${cleanText(m.reception.sentiment)}`)],
      ['Expat / Foreign Resident Size', ...metrics.map(m => cleanText(m.country.lifestyle.expatCommunitySize))],

      sectionRow('FOOD, WATER SAFETY & DIETARY EASE', colSpanAll, INDIGO_LIGHT, INDIGO_900),
      ['Tap Water Safety', ...metrics.map(m => cleanText(m.gastronomy.costsAndHygiene.waterSafety))],
      ['Vegetarian / Vegan Ease', ...metrics.map(m => cleanText(`Veg: ${m.gastronomy.dietaryRestrictions.vegetarianRating} | Vegan: ${m.gastronomy.dietaryRestrictions.veganRating}`))],
      ['Eating-Out Hygiene Score (Est.)', ...metrics.map(m => `${m.gastronomy.costsAndHygiene.eatingOutHygieneScore} / 100`)],
    ],
    columnStyles: colStyles,
    styles: {
      font,
      fontSize: 6.55,
      cellPadding: { top: 1.75, right: 2.2, bottom: 1.75, left: 2.2 },
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.2,
      valign: 'middle',
    },
    didParseCell: data => {
      if (data.section === 'body' && data.column.index === 0 && data.cell.colSpan === 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = SLATE_900;
        data.cell.styles.fillColor = SLATE_50;
      }
    },
  });

  // =========================================================================
  // PAGE 6 — DEMOGRAPHICS, SOCIAL SCENE, LINKS & METHODOLOGY DISCLAIMER
  // =========================================================================
  doc.addPage();
  drawInnerPageHeader(
    doc,
    font,
    pageW,
    marginX,
    'MATRIX 4 OF 4',
    'Demographics, Social Life, Full Dossier Links & Methodology',
    'Cultural vibrancy comparison plus direct links to full illustrated country dossiers and ReFIREly Edition v2.4 methodology notes.',
    ROSE_600
  );

  autoTable(doc, {
    startY: 28,
    margin: { left: marginX, right: marginX, bottom: 13 },
    theme: 'grid',
    head: buildCountryHead('Demographics / Social / Nightlife'),
    body: [
      sectionRow('DEMOGRAPHICS & DATING CULTURE', colSpanAll, ROSE_LIGHT, [136, 19, 55]),
      ['Median Age', ...metrics.map(m => `${m.country.demographics.medianAge} years`)],
      ['Females per 100 Males (F:M Ratio)', ...metrics.map(m => `${m.country.demographics.femalesPer100Males.toFixed(1)} / 100 (${(m.country.demographics.femalesPer100Males / 100).toFixed(2)}:1)`)],
      ['Youth Under 30 Population', ...metrics.map(m => `${m.country.demographics.youngPopulationPercent}%`)],
      ['Dating Openness Rating', ...metrics.map(m => `${m.country.demographics.datingRating} / 5`)],
      ['Primary Language & Currency', ...metrics.map(m => cleanText(`${m.country.language}  •  ${m.country.currency} (${m.country.currencySymbol})`))],

      sectionRow('EVENING DINING, CULTURAL VENUES & REGULATION', colSpanAll, AMBER_LIGHT, [120, 53, 15]),
      ['Evening & Cultural Vibrancy', ...metrics.map(m => cleanText(`${m.country.adultEntertainment.nightlifeVibrancy} (${m.country.adultEntertainment.nightlifeScore}/5)`))],
      ['Regulatory Framework', ...metrics.map(m => cleanText(m.country.adultEntertainment.legalStatus))],
    ],
    columnStyles: colStyles,
    styles: {
      font,
      fontSize: 7,
      cellPadding: { top: 2.3, right: 2.5, bottom: 2.3, left: 2.5 },
      textColor: SLATE_700,
      lineColor: SLATE_200,
      lineWidth: 0.22,
      valign: 'middle',
    },
    didParseCell: data => {
      if (data.section === 'body' && data.column.index === 0 && data.cell.colSpan === 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.textColor = SLATE_900;
        data.cell.styles.fillColor = SLATE_50;
      }
    },
  });

  // Next Steps: Direct Clickable Full Dossier Cards
  const linksY = getLastTableY(doc, 108) + 8;
  doc.setFont(font, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_900);
  doc.text('GO DEEPER: OPEN FULL ILLUSTRATED COUNTRY DOSSIERS', marginX, linksY);

  const lGap = 4;
  const lCardW = (contentW - lGap * (metrics.length - 1)) / metrics.length;
  metrics.forEach((m, idx) => {
    const slot = COMPARE_SLOT_PALETTE[idx % COMPARE_SLOT_PALETTE.length];
    const lx = marginX + idx * (lCardW + lGap);
    const ly = linksY + 3.5;
    doc.setFillColor(...slot.tint);
    doc.setDrawColor(...slot.rgb);
    doc.setLineWidth(0.3);
    doc.roundedRect(lx, ly, lCardW, 20, 2.2, 2.2, 'FD');
    doc.setFont(font, 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...SLATE_900);
    doc.text(cleanText(m.country.id==="ireland"?"Ireland Master Dossier":`${m.country.name} Master Dossier`), lx + 4, ly + 7.2);
    doc.setFont(font, 'normal');
    doc.setFontSize(6.6);
    doc.setTextColor(...SLATE_600);
    doc.text('Visas, neighborhoods, cash clinics, tax notes & FAQ', lx + 4, ly + 12);
    doc.setFont(font, 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...slot.rgb);
    const dossierUrl = m.country.id==="ireland"?"https://refirely.com/dossier/ireland":`https://refirely.com/countries/${m.country.id}`;
    doc.textWithLink(`Open refirely.com/countries/${m.country.id}  ->`, lx + 4, ly + 16.8, {
      url: dossierUrl,
    });
  });

  // Methodology & Legal Disclaimer Box
  const methY = linksY + 30;
  doc.setFillColor(...SLATE_50);
  doc.setDrawColor(...SLATE_200);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, methY, contentW, Math.min(48, pageH - methY - 13), 2.5, 2.5, 'FD');

  doc.setFillColor(...NAVY);
  doc.rect(marginX, methY, 2.6, Math.min(48, pageH - methY - 13), 'F');

  doc.setFont(font, 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...SLATE_900);
  doc.text(`METHODOLOGY, UPDATE POLICY & INDEPENDENT DISCLAIMER  (EDITION ${DOSSIER_EDITION_VERSION})`, marginX + 6, methY + 7);

  doc.setFont(font, 'normal');
  doc.setFontSize(6.7);
  doc.setTextColor(...SLATE_700);
  const bullets = [
    'Editorial Scores (0-100): Affordability = clamp(20, 99, round(115 - (coreSingleUSD / 4200) * 80)). Visa Ease = clamp(25, 98, (6 - difficultyRating) * 19). Climate = clamp(40, 98, round((sunnyDays / 350) * 95)). 3-Axis Lifestyle = mean(Healthcare, Safety, Walkability). 6-Axis Composite = mean(Affordability, Healthcare, Safety, Visa Ease, Sunshine, English). All 0-100 scores are ReFIREly editorial estimates.',
    'FIRE Targets: 4.0% SWR (25x annual loaded spending) and 3.5% Conservative SWR (28.6x) are historical planning assumptions, not guaranteed safe withdrawal rates. Fully Loaded totals add indicative annualized periodic reserves (annual flights, renewals, electronics/wardrobe & buffer).',
    'Immigration, Tax & Legal Verification: Visa income floors, citizenship/PR timelines (including Portugal Lei Orgânica n.º 1/2026 transitional rules and Art. 83 post-permit work rights), rental deposit caps, and tax-residency rules (such as 183-day and habitual-home triggers) vary by consulate and personal situation. Always confirm with licensed immigration and cross-border tax counsel before relocating.',
    'Rental & Healthcare Benchmarks: National averages reflect a Dec 2026 research snapshot and blended center vs. outside-center medians; major expat neighborhoods typically cost more. Insurance premiums and private GP wait times are indicative estimates and vary by age, health history, and plan tier.',
    'Independent Publication: ReFIREly is an independent research platform and is not affiliated with any government, immigration agency, embassy, or consulate.',
  ];
  let by = methY + 12.2;
  bullets.forEach(line => {
    const wrapped = doc.splitTextToSize(cleanText(`•  ${line}`), contentW - 12);
    doc.text(wrapped, marginX + 6, by);
    by += wrapped.length * 3.1 + 1.2;
  });

  // Add consistent footers to pages 2..N
  addFooters(doc, font, pageW, pageH, marginX);

  const safeSlug = selected.map(c => c.id).join('-vs-');
  doc.save(`ReFIREly-Compare-${safeSlug}-${DOSSIER_EDITION_VERSION}.pdf`);
}
