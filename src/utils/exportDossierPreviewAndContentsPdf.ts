import type {ArchiveOutput} from './archiveEdition';
import { jsPDF } from 'jspdf';
import jspdfAutoTable, { UserOptions } from 'jspdf-autotable';
import { Country } from '../types';
import { DossierExportOptions, preloadDossierBrandAssets, preloadPdfTypographyFonts } from './exportCountryDossierPdf';
import { getCountryHealthcareProfile } from '../data/countryHealthcare';
import { getCountryTravelMobility } from '../data/countryTravelMobility';
import { getCountryHousingProfile } from '../data/countryHousingAndRentals';
import { getCountryGastronomyProfile } from '../data/countryFoodAndGastronomy';
import { getCountryExpatReceptionProfile } from '../data/countryExpatReception';
import { getSoloFemaleCountryProfile } from '../data/countrySoloFemaleTravel';
import { getFaqsForCountry } from '../data/countryFaqs';
import { getCountryDossierFreshness } from './dossierFreshness';
import {
  RenderedVisualAsset,
  renderCountryHeroBanner,
  renderSuitabilityRadarChart,
  renderVisaTimelineAndIncomeChart,
  renderHealthcareGaugeTrio,
  renderBudgetDonutAndTiersChart,
  renderRentComparisonChart,
  renderFireLongevityChart,
  renderFoodVisualInfographic,
  renderSafetyMetersInfographic,
  renderClimateComboChart,
  renderReceptionWarmthBanner,
  renderRoadmapGanttChart,
} from './pdfVisualCharts';

// Brand RGB Palette (matched to full Master Dossier)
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
const EMERALD_700: [number, number, number] = [4, 120, 87];
const EMERALD_LIGHT: [number, number, number] = [236, 253, 245];
const ROSE_600: [number, number, number] = [225, 29, 72];
const SLATE_900: [number, number, number] = [15, 23, 42];
const SLATE_700: [number, number, number] = [51, 65, 85];
const SLATE_600: [number, number, number] = [71, 85, 105];
const SLATE_300: [number, number, number] = [203, 213, 225];
const WHITE: [number, number, number] = [255, 255, 255];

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
  doc.rect(x, y, seg + 0.2, h, 'F');
  doc.setFillColor(...INDIGO_600);
  doc.rect(x + seg, y, seg + 0.2, h, 'F');
  doc.setFillColor(...VIOLET_600);
  doc.rect(x + seg * 2, y, seg + 0.2, h, 'F');
  doc.setFillColor(...AMBER_500);
  doc.rect(x + seg * 3, y, seg, h, 'F');
}

function computeLoadedFireMetrics(country: Country) {
  const periodicSingleYr = (country.region === 'Americas' ? 850 : 1400) + 450 + 1200 + 600;
  const periodicCoupleYr = (country.region === 'Americas' ? 1700 : 2800) + 800 + 1800 + 1100;
  const coreSingleYr = country.costOfLiving.monthlyBudgetSingleUSD * 12;
  const coreCoupleYr = country.costOfLiving.monthlyBudgetCoupleUSD * 12;
  return {
    periodicSingleYr,
    periodicCoupleYr,
    coreSingleFire: coreSingleYr * 25,
    coreCoupleFire: coreCoupleYr * 25,
    loadedSingleMo: Math.round((coreSingleYr + periodicSingleYr) / 12),
    loadedCoupleMo: Math.round((coreCoupleYr + periodicCoupleYr) / 12),
    loadedSingleFire: Math.round((coreSingleYr + periodicSingleYr) * 25),
    loadedCoupleFire: Math.round((coreCoupleYr + periodicCoupleYr) * 25),
  };
}

function computeEditorialScores(country: Country) {
  const affordability = Math.max(
    20,
    Math.min(99, Math.round(115 - (country.costOfLiving.monthlyBudgetSingleUSD / 4200) * 80))
  );
  const visaEase = Math.max(25, Math.min(98, (6 - country.visa.difficultyRating) * 19));
  const climate = Math.max(40, Math.min(98, Math.round((country.climate.annualSunnyDays / 350) * 95)));
  const english =
    country.lifestyle.englishProficiency === 'Very High'
      ? 95
      : country.lifestyle.englishProficiency === 'High'
      ? 82
      : country.lifestyle.englishProficiency === 'Moderate'
      ? 68
      : 52;
  const lifestyle3Axis = Math.round(
    (country.lifestyle.healthcareScore + country.lifestyle.safetyScore + country.lifestyle.walkabilityScore) / 3
  );
  const composite6Axis = Math.round(
    (affordability + country.lifestyle.healthcareScore + country.lifestyle.safetyScore + visaEase + climate + english) / 6
  );
  return { affordability, visaEase, climate, english, lifestyle3Axis, composite6Axis };
}

export interface MajorChapterRow {
  code: string;
  title: string;
  pages: string;
  summary: string;
  inPreview: boolean;
}

/**
 * Computes a clean, high-signal list of ONLY major chapters (omitting minor sub-sections)
 * so the 1-page index fits comfortably with generous breathing room.
 */
export function buildMajorChapterIndex(
  country: Country,
  options: DossierExportOptions
): { rows: MajorChapterRow[]; totalPages: number } {
  const faqs = getFaqsForCountry(country);
  let cursor = 3; // Page 1 Cover + Page 2 Master TOC
  const rows: MajorChapterRow[] = [];

  const push = (code: string, title: string, span: number, summary: string, inPreview = false) => {
    const end = cursor + span - 1;
    rows.push({
      code,
      title,
      pages: span > 1 ? `${cursor}-${end}` : `${cursor}`,
      summary,
      inPreview,
    });
    cursor += span;
  };

  if (options.includeExecutiveSummary) {
    push(
      '01',
      'Executive Profile & 6-Axis Radar',
      2,
      'Core KPIs, editorial suitability radar, pros/cons & comparative benchmarks.',
      true
    );
  }
  if (options.includeVisaAndLegal) {
    push(
      '02',
      'Visas, Residency & Legal Matrix',
      2,
      `${country.visa.retirementVisaName} rules, PR/citizenship timeline & tax overview.`,
      true
    );
  }
  if (options.includeShortTermVisas) {
    push(
      '03',
      'Short-Stay & Digital Nomad Paths',
      1,
      'Tourist waivers, scouting trips, remote-work visas & tax-residency warnings.',
      false
    );
  }
  if (options.includeHealthcareAndInsurance) {
    push(
      '04-06',
      'Healthcare, Emergency & Insurance',
      4,
      'Public vs. private care, hospital networks, ER triage, policy tiers & cash tariffs.',
      true
    );
  }
  if (options.includeCostAndBudget) {
    push(
      '07',
      'Living Costs, Budget & Taxes',
      4,
      'Living costs, annual budget, banking, transfers and tax rules.',
      true
    );
  }
  if (options.includeHousingAndRentals) {
    push(
      '08',
      'Housing, Neighborhoods & Lease Law',
      2,
      'Dec 2026 rents, deposits, tenant rights, broker norms & caution areas.',
      true
    );
  }
  if (options.includeFIREModeling) {
    push(
      '09',
      'FIRE Modeling & SWR Sensitivity',
      1,
      '4.0% vs. 3.5% planning scenarios, 30-yr drawdown curve & geo-arbitrage math.',
      true
    );
  }
  if (options.includeFoodAndGastronomy) {
    push(
      '10',
      'Food Heritage & Daily Dining',
      3,
      'Signature local dishes, meal rhythms, dietary ease & food-safety guidance.',
      true
    );
  }
  if (options.includeTravelAndMobility) {
    push(
      '11-13',
      'Travel, Mobility & Solo Female Safety',
      6,
      'Transit, pursuits, couples/solo profiles, night walkability & curated districts.',
      true
    );
  }
  if (options.includeClimateAndTowns) {
    push(
      '14-15',
      'Climate Cycles & Top Expat Hubs',
      2,
      `Monthly weather curve and side-by-side comparison of ${country.topCities.length} key hubs.`,
      true
    );
  }
  if (options.includeDemographicsAndLifestyle) {
    push(
      '16',
      'Demographics, Social & Nightlife',
      2,
      'Age/gender metrics, dating culture, senior-friendly evening & social districts.',
      false
    );
  }
  if (options.includeRelocationFaqs) {
    push(
      '17',
      'Readiness Checklist & Key FAQs',
      faqs.length > 4 ? 3 : 2,
      '4-pillar preparation checklist plus deep answers on banking, tax & leases.',
      false
    );
  }
  if (options.includeCommunityAndMeetups) {
    push(
      '18',
      'Expat Community & Local Reception',
      2,
      'Clubs, meetup hubs, foreigner reception index & cultural sensitivities.',
      true
    );
  }
  if (options.includeEmergencyHelpAndEmbassy) {
    push(
      '18C',
      'Emergency Helplines & Dialing Guide',
      1,
      'Verified police, ambulance, fire & tourist-police numbers and quick scripts.',
      false
    );
  }

  // Closing fixed chapters in full dossier (Roadmap 2p + Sources/Formulas/Governance 2p)
  push(
    '19',
    '12-Month Relocation Roadmap',
    2,
    'Phased Gantt checklist from document apostilles to arrival setup.',
    true
  );
  push(
    '19C-20',
    'Sources, Formulas & Governance',
    2,
    'Clickable official citations, exact scoring formulas, version & legal terms.',
    false
  );

  // Account for optional Personal Readiness / Customised chapters in page total
  const extraPersonalized =
    (options.includePersonalReadinessAndJournal ? 1 : 0) + (options.includeCustomisedForYou ? 1 : 0);

  return { rows, totalPages: cursor - 1 + extraPersonalized };
}

function runAutoTable(doc: jsPDF, opts: UserOptions, fontFamily: string) {
  const fn = typeof jspdfAutoTable === 'function' ? jspdfAutoTable : (jspdfAutoTable as any).default;
  fn(doc, {
    ...opts,
    styles: { font: fontFamily, ...(opts.styles || {}) },
    headStyles: { font: fontFamily, ...(opts.headStyles || {}) },
    bodyStyles: { font: fontFamily, ...(opts.bodyStyles || {}) },
  });
}

function runEmbedVisual(
  doc: jsPDF,
  asset: RenderedVisualAsset | null,
  x: number,
  y: number,
  maxW: number,
  maxH: number
): number {
  if (!asset?.dataUrl) return y;
  let drawW = maxW;
  let drawH = drawW / Math.max(0.45, asset.aspectRatio);
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * asset.aspectRatio;
  }
  const centeredX = x + (maxW - drawW) / 2;
  doc.addImage(asset.dataUrl, asset.format || 'PNG', centeredX, y, drawW, drawH, undefined, 'FAST');
  return y + drawH;
}

/**
 * Generates and downloads a FREE, ungated, beautifully designed 1-page Master Index / Contents PDF.
 * Lists only the major chapters so it always fits cleanly on a single A4 page.
 */
export async function generateDossierContentsPdf(
  country: Country,
  options: DossierExportOptions,
  estimatedPageCount: number, staging?:ArchiveOutput
): Promise<void> {
  const [brandAssets, fonts] = await Promise.all([
    preloadDossierBrandAssets(),
    preloadPdfTypographyFonts(),
  ]);
  const freshness = getCountryDossierFreshness(country.id, country.name, country.lastVerified, staging);
  const fire = computeLoadedFireMetrics(country);
  const scores = computeEditorialScores(country);
  const { rows } = buildMajorChapterIndex(country, options);
  const displayTotalPages = Math.max(estimatedPageCount, 12);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const font = registerRoundedFont(doc, fonts);
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentW = pageW - margin * 2;

  // Soft ivory-white backdrop & subtle outer border
  doc.setFillColor(250, 251, 255);
  doc.rect(0, 0, pageW, pageH, 'F');
  doc.setFillColor(...WHITE);
  doc.roundedRect(margin - 3, 7, contentW + 6, pageH - 14, 4, 4, 'F');
  doc.setDrawColor(...SLATE_300);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin - 3, 7, contentW + 6, pageH - 14, 4, 4, 'D');

  // Top 4-color brand ribbon
  drawFourColorBar(doc, margin - 3, 7, contentW + 6, 3.2);

  // Brand logo + FREE INDEX pill
  let y = 14.5;
  if (brandAssets.logoDataUrl) {
    doc.addImage(brandAssets.logoDataUrl, 'PNG', margin + 1, y, 34, 11.6, 'refirely-logo-idx', 'FAST');
  } else {
    doc.setFont(font, 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...INDIGO_900);
    doc.text('ReFIREly', margin + 1, y + 7.5);
  }

  // Right badge pill
  doc.setFillColor(...INDIGO_LIGHT);
  doc.setDrawColor(...INDIGO_600);
  doc.setLineWidth(0.25);
  doc.roundedRect(pageW - margin - 56, y + 1.2, 55, 8.2, 2.2, 2.2, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(7.1);
  doc.setTextColor(...INDIGO_900);
  doc.text(`FREE 1-PAGE INDEX  |  ${freshness.editionVersion}`, pageW - margin - 28.5, y + 6.5, {
    align: 'center',
  });

  // Hero Country Title Banner
  y = 30.5;
  doc.setFont(font, 'bold');
  doc.setFontSize(19.5);
  doc.setTextColor(...NAVY);
  doc.text(cleanText(`${country.name} (${country.code})`), margin + 1, y + 5);

  doc.setFont(font, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...TEAL_600);
  doc.text('MASTER RETIREMENT DOSSIER  -  CONTENTS & CHAPTER INDEX', margin + 1, y + 10.6);

  doc.setFont(font, 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...SLATE_600);
  doc.text(
    cleanText(
      `${country.region}  |  Capital: ${country.capital}  |  ${country.currency}  |  Full Edition: ${displayTotalPages} Pages  |  Updated: ${freshness.updated}`
    ),
    margin + 1,
    y + 15.6
  );

  // 4-Metric Snapshot Strip
  y = 51.5;
  const kpiGap = 3;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const kpiH = 15.5;
  const kpis: Array<{ label: string; value: string; sub: string; accent: [number, number, number]; bg: [number, number, number] }> = [
    {
      label: 'LOADED 4% EST.*',
      value: `$${fire.loadedSingleFire.toLocaleString('en-US')}`,
      sub: `Single ($${fire.loadedSingleMo.toLocaleString('en-US')}/mo)`,
      accent: TEAL_600,
      bg: TEAL_LIGHT,
    },
    {
      label: 'COUPLE 4% EST.*',
      value: `$${fire.loadedCoupleFire.toLocaleString('en-US')}`,
      sub: `Couple ($${fire.loadedCoupleMo.toLocaleString('en-US')}/mo)`,
      accent: INDIGO_600,
      bg: INDIGO_LIGHT,
    },
    {
      label: 'VISA BASELINE',
      value: `$${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo`,
      sub: cleanText(country.visa.retirementVisaName).slice(0, 24),
      accent: VIOLET_600,
      bg: VIOLET_LIGHT,
    },
    {
      label: 'EDITORIAL SCORES',
      value: `${scores.lifestyle3Axis}/100  |  ${scores.composite6Axis}/100`,
      sub: `3-Axis Cover | 6-Axis Radar`,
      accent: AMBER_600,
      bg: AMBER_LIGHT,
    },
  ];

  kpis.forEach((k, idx) => {
    const kx = margin + idx * (kpiW + kpiGap);
    doc.setFillColor(...k.bg);
    doc.roundedRect(kx, y, kpiW, kpiH, 2.2, 2.2, 'F');
    doc.setFillColor(...k.accent);
    doc.rect(kx, y, kpiW, 1.4, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(5.7);
    doc.setTextColor(...k.accent);
    doc.text(k.label, kx + kpiW / 2, y + 5.0, { align: 'center' });
    doc.setFont(font, 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(...NAVY);
    doc.text(k.value, kx + kpiW / 2, y + 9.8, { align: 'center' });
    doc.setFont(font, 'normal');
    doc.setFontSize(5.6);
    doc.setTextColor(...SLATE_600);
    doc.text(k.sub, kx + kpiW / 2, y + 13.4, { align: 'center' });
  });

  // Major Chapters Index Table (sized cleanly to guarantee 1 page)
  y = 72;
  doc.setFont(font, 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INDIGO_900);
  doc.text('MAJOR CHAPTERS IN THE FULL MASTER DOSSIER', margin + 1, y);
  doc.setFont(font, 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...SLATE_600);
  doc.text('(Sub-sections consolidated for 1-page readability)', pageW - margin - 1, y, { align: 'right' });

  const rowPad = rows.length > 14 ? 1.55 : rows.length > 12 ? 1.95 : 2.35;
  const bodySize = rows.length > 14 ? 6.9 : 7.3;

  runAutoTable(
    doc,
    {
      startY: y + 2.5,
      margin: { left: margin, right: margin },
      head: [['Ch.', 'Major Chapter Title', 'Pages', 'Key Intelligence Covered']],
      body: rows.map(r => [r.code, cleanText(r.title), r.pages, cleanText(r.summary)]),
      theme: 'striped',
      headStyles: {
        fillColor: INDIGO_900,
        textColor: WHITE,
        fontSize: 7.4,
        fontStyle: 'bold',
        cellPadding: 2.0,
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 16, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        1: { cellWidth: 56, fontStyle: 'bold', textColor: SLATE_900 },
        2: { cellWidth: 15, halign: 'center', fontStyle: 'bold', textColor: VIOLET_600 },
        3: { cellWidth: contentW - 87, textColor: SLATE_600 },
      },
      bodyStyles: {
        fontSize: bodySize,
        cellPadding: rowPad,
        lineColor: [226, 232, 240],
        lineWidth: 0.15,
      },
    },
    font
  );

  const tableEndY = ((doc as any).lastAutoTable?.finalY ?? 220) + 5;
  const ctaY = Math.min(Math.max(tableEndY, 238), pageH - 42);
  const ctaH = 27.5;

  // Call-to-action card at bottom of Page 1
  doc.setFillColor(...INDIGO_LIGHT);
  doc.setDrawColor(...INDIGO_600);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, ctaY, contentW, ctaH, 3, 3, 'FD');
  drawFourColorBar(doc, margin, ctaY, contentW, 1.5);

  doc.setFont(font, 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...INDIGO_900);
  doc.text(`Ready to unlock all ${displayTotalPages} pages of ${country.name} insights?`, margin + 5, ctaY + 8.5);

  doc.setFont(font, 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...SLATE_700);
  doc.text(
    cleanText(
      `Includes 15+ retina charts & infographics, clickable official legal sources, exact scoring formulas, Dec 2026 rental & cost snapshots, and a 12-month Gantt relocation roadmap.`
    ),
    margin + 5,
    ctaY + 13.8,
    { maxWidth: contentW - 58 }
  );

  // Clickable CTA button
  const btnW = 46;
  const btnH = 10.5;
  const btnX = pageW - margin - btnW - 5;
  const btnY = ctaY + 8.8;
  doc.setFillColor(...INDIGO_600);
  doc.roundedRect(btnX, btnY, btnW, btnH, 2.5, 2.5, 'F');
  doc.setFont(font, 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...WHITE);
  doc.text('View Full Dossier ->', btnX + btnW / 2, btnY + 6.6, { align: 'center' });
  const countryUrl = `https://refirely.com/countries/${country.id}`;
  doc.link(btnX, btnY, btnW, btnH, { url: countryUrl });

  doc.setFont(font, 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...TEAL_600);
  doc.text(`Explore online: ${countryUrl}`, margin + 5, ctaY + 23.0);
  doc.link(margin + 5, ctaY + 19.5, 92, 5, { url: countryUrl });

  // Bottom disclaimer
  doc.setFont(font, 'italic');
  doc.setFontSize(5.7);
  doc.setTextColor(...SLATE_600);
  doc.text(
    cleanText(
      `*4% Loaded Est. includes annualized periodic reserves; planning assumption, not a guarantee. Scores are ReFIREly editorial estimates. Independent publication; not affiliated with any government or consulate. Update policy: quarterly review + ad-hoc statutory updates.`
    ),
    pageW / 2,
    pageH - 10.5,
    { align: 'center', maxWidth: contentW }
  );

  if(staging)return staging.capture(doc.output('arraybuffer'),doc.getNumberOfPages());
  doc.save(`ReFIREly-${country.id}-1Page-Contents-Index-${freshness.editionVersion}.pdf`);
}

/**
 * Generates and downloads a FREE, ungated 6-page Illustrated Showcase Preview PDF packed with
 * real hero photos, charts, graphs, and infographics designed to encourage instant purchase.
 */
export async function generateDossierPreviewPdf(
  country: Country,
  options: DossierExportOptions,
  estimatedPageCount: number, staging?:ArchiveOutput
): Promise<void> {
  const [brandAssets, fonts, heroBanner] = await Promise.all([
    preloadDossierBrandAssets(),
    preloadPdfTypographyFonts(),
    renderCountryHeroBanner(country).catch(() => null),
  ]);

  const freshness = getCountryDossierFreshness(country.id, country.name, country.lastVerified, staging);
  const fire = computeLoadedFireMetrics(country);
  const scores = computeEditorialScores(country);
  const hc = getCountryHealthcareProfile(country);
  const mobility = getCountryTravelMobility(country);
  const soloFemale = getSoloFemaleCountryProfile(country);
  const housing = getCountryHousingProfile(country);
  const gastronomy = getCountryGastronomyProfile(country);
  const reception = getCountryExpatReceptionProfile(country);
  const { rows: chapterRows } = buildMajorChapterIndex(country, options);
  const displayTotalPages = Math.max(estimatedPageCount, 12);
  const countryUrl = `https://refirely.com/countries/${country.id}`;

  // Pre-render visual charts safely (never throw if any individual chart fails)
  const safe = <T,>(fn: () => T | null): T | null => {
    try {
      return fn();
    } catch {
      return null;
    }
  };

  const radarChart = safe(() =>
    renderSuitabilityRadarChart(country.name, [
      { label: 'Affordability', score: scores.affordability, benchmark: 68, color: '#0d9488' },
      { label: 'Healthcare', score: country.lifestyle.healthcareScore, benchmark: 74, color: '#4f46e5' },
      { label: 'Safety', score: country.lifestyle.safetyScore, benchmark: 76, color: '#7c3aed' },
      { label: 'Visa Ease', score: scores.visaEase, benchmark: 70, color: '#059669' },
      { label: 'Climate', score: scores.climate, benchmark: 72, color: '#d97706' },
      { label: 'English/Social', score: scores.english, benchmark: 71, color: '#e11d48' },
    ])
  );
  const visaChart = safe(() => renderVisaTimelineAndIncomeChart(country));
  const healthGauges = safe(() => renderHealthcareGaugeTrio(country.name, hc));
  const budgetChart = safe(() => renderBudgetDonutAndTiersChart(country));
  const fireChart = safe(() => renderFireLongevityChart(country));
  const rentChart = safe(() => renderRentComparisonChart(country, housing));
  const climateChart = safe(() => renderClimateComboChart(country));
  const safetyMeters = safe(() =>
    renderSafetyMetersInfographic(country, mobility.couples.safetyRating, mobility.solo.safetyRating, soloFemale)
  );
  const foodInfographic = safe(() => renderFoodVisualInfographic(country.name, gastronomy));
  const receptionBanner = safe(() => renderReceptionWarmthBanner(country.name, reception));
  const roadmapChart = safe(() => renderRoadmapGanttChart(country.name));

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const font = registerRoundedFont(doc, fonts);
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentW = pageW - margin * 2;
  const totalPreviewPages = 6;

  const paintPageChrome = (pageNum: number, sectionTag: string, title: string, subtitle: string, accent: [number, number, number]) => {
    doc.setFillColor(...WHITE);
    doc.rect(0, 0, pageW, pageH, 'F');
    drawFourColorBar(doc, 0, 0, pageW, 2.8);

    // Mini top brand header
    doc.setFont(font, 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(...INDIGO_900);
    doc.text(cleanText(`ReFIREly  |  ${country.name} Illustrated Preview (${freshness.editionVersion})`), margin, 9.2);
    doc.setTextColor(...accent);
    doc.text(sectionTag, pageW - margin, 9.2, { align: 'right' });

    doc.setDrawColor(...SLATE_300);
    doc.setLineWidth(0.25);
    doc.line(margin, 11.4, pageW - margin, 11.4);

    // Chapter heading block
    doc.setFillColor(...accent);
    doc.roundedRect(margin, 14.5, 2.4, 12.5, 1, 1, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(13.5);
    doc.setTextColor(...NAVY);
    doc.text(cleanText(title), margin + 5.2, 20.5);
    doc.setFont(font, 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...SLATE_600);
    doc.text(cleanText(subtitle), margin + 5.2, 25.5);

    // Footer bar
    doc.setDrawColor(...SLATE_300);
    doc.line(margin, pageH - 11.5, pageW - margin, pageH - 11.5);
    doc.setFont(font, 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(...SLATE_600);
    doc.text(
      `FREE ILLUSTRATED PREVIEW  -  Full ${displayTotalPages}-Page Master Edition at refirely.com`,
      margin,
      pageH - 7.3
    );
    doc.setFont(font, 'bold');
    doc.setTextColor(...INDIGO_900);
    doc.text(`Preview Page ${pageNum} of ${totalPreviewPages}`, pageW - margin, pageH - 7.3, { align: 'right' });
  };

  // =========================================================================
  // PREVIEW PAGE 1: PRESTIGE COVER & VISUAL HOOK
  // =========================================================================
  doc.setFillColor(248, 250, 255);
  doc.rect(0, 0, pageW, pageH, 'F');
  drawFourColorBar(doc, 0, 0, pageW, 4.2);

  // Logo centered
  if (brandAssets.logoDataUrl) {
    doc.addImage(brandAssets.logoDataUrl, 'PNG', pageW / 2 - 26, 12, 52, 17.8, 'refirely-logo-prev', 'FAST');
  } else {
    doc.setFont(font, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...INDIGO_900);
    doc.text('ReFIREly', pageW / 2, 24, { align: 'center' });
  }

  // Free Preview pill
  doc.setFillColor(...EMERALD_LIGHT);
  doc.setDrawColor(...EMERALD_700);
  doc.setLineWidth(0.35);
  doc.roundedRect(pageW / 2 - 42, 34, 84, 7.6, 3.8, 3.8, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(...EMERALD_700);
  doc.text(`FREE ILLUSTRATED PREVIEW  |  EDITION ${freshness.editionVersion}`, pageW / 2, 39.1, { align: 'center' });

  // Country Name & Subtitle
  doc.setFont(font, 'bold');
  doc.setFontSize(28);
  doc.setTextColor(...NAVY);
  doc.text(cleanText(country.name.toUpperCase()), pageW / 2, 53.5, { align: 'center' });

  doc.setFont(font, 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...INDIGO_600);
  doc.text(`Highlights from the ${displayTotalPages}-Page Master Retirement & Relocation Dossier`, pageW / 2, 60.5, {
    align: 'center',
  });

  doc.setFont(font, 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...SLATE_600);
  const tagLines = doc.splitTextToSize(cleanText(`"${country.tagline}"`), contentW - 22);
  doc.text(tagLines, pageW / 2, 67.5, { align: 'center' });

  // Hero destination photograph banner
  const bannerTop = 77;
  const bannerEndY = runEmbedVisual(doc, heroBanner, margin, bannerTop, contentW, 60);
  if(country.id==='portugal'&&heroBanner){
    doc.setFont('helvetica','normal');doc.setFontSize(6.5);doc.setTextColor(45,63,80);
    doc.textWithLink('Lisbon by Deensel (cropped) | Wikimedia Commons',26,bannerEndY+3.5,{url:'https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg'});
    doc.textWithLink('CC BY 2.0 | creativecommons.org/licenses/by/2.0/',109,bannerEndY+3.5,{url:'https://creativecommons.org/licenses/by/2.0/'});
  }
  let p1Y = bannerEndY > bannerTop ? bannerEndY + 7 : bannerTop + 8;

  // 4-Pillar Highlight Strip
  const pGap = 3.2;
  const pW = (contentW - pGap * 3) / 4;
  const pH = 25;
  const coverKpis: Array<{ title: string; big: string; sub: string; bg: [number, number, number]; accent: [number, number, number] }> = [
    {
      title: 'LOADED 4% EST.*',
      big: `$${fire.loadedSingleFire.toLocaleString('en-US')}`,
      sub: `Single ($${fire.loadedSingleMo.toLocaleString('en-US')}/mo)\nCore: $${fire.coreSingleFire.toLocaleString('en-US')}`,
      bg: TEAL_LIGHT,
      accent: TEAL_600,
    },
    {
      title: 'COUPLE 4% EST.*',
      big: `$${fire.loadedCoupleFire.toLocaleString('en-US')}`,
      sub: `Couple ($${fire.loadedCoupleMo.toLocaleString('en-US')}/mo)\nCore: $${fire.coreCoupleFire.toLocaleString('en-US')}`,
      bg: INDIGO_LIGHT,
      accent: INDIGO_600,
    },
    {
      title: 'HEALTH & SAFETY',
      big: `${country.lifestyle.healthcareScore} / ${country.lifestyle.safetyScore}`,
      sub: `Editorial Scores\nER Dial: ${hc.emergencyServices.emergencyNumberPrimary}`,
      bg: VIOLET_LIGHT,
      accent: VIOLET_600,
    },
    {
      title: 'ANNUAL CLIMATE',
      big: `${country.climate.annualSunnyDays} Days`,
      sub: `Avg. ${country.climate.averageTempC}C Year-Round\n${cleanText(country.climate.category)}`,
      bg: AMBER_LIGHT,
      accent: AMBER_600,
    },
  ];

  coverKpis.forEach((c, i) => {
    const cx = margin + i * (pW + pGap);
    doc.setFillColor(...c.bg);
    doc.roundedRect(cx, p1Y, pW, pH, 2.8, 2.8, 'F');
    doc.setFillColor(...c.accent);
    doc.rect(cx, p1Y, pW, 2.0, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(6.4);
    doc.setTextColor(...c.accent);
    doc.text(c.title, cx + pW / 2, p1Y + 7.2, { align: 'center' });
    doc.setFont(font, 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...NAVY);
    doc.text(c.big, cx + pW / 2, p1Y + 13.8, { align: 'center' });
    doc.setFont(font, 'normal');
    doc.setFontSize(6.2);
    doc.setTextColor(...SLATE_600);
    doc.text(c.sub, cx + pW / 2, p1Y + 18.6, { align: 'center' });
  });

  p1Y += pH + 9;

  // "What's Inside" Executive Overview Card
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...INDIGO_600);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, p1Y, contentW, 60, 3.2, 3.2, 'FD');
  drawFourColorBar(doc, margin, p1Y, contentW, 1.8);

  doc.setFont(font, 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...INDIGO_900);
  doc.text(`Inside This 6-Page Showcase  -  And the Complete ${displayTotalPages}-Page Edition`, margin + 6, p1Y + 9);

  const overviewLines = doc.splitTextToSize(cleanText(country.overview), contentW - 12);
  doc.setFont(font, 'normal');
  doc.setFontSize(8.0);
  doc.setTextColor(...SLATE_700);
  doc.text(overviewLines.slice(0, 4), margin + 6, p1Y + 15.5);

  const insideHighlights = [
    ['Page 2', '6-Axis Suitability Radar + Visa Timeline & Income Infographic'],
    ['Page 3', 'Healthcare Gauges + Cost Donut + 30-Year FIRE Longevity Curve'],
    ['Page 4', 'Neighborhood Rent Chart + Climate Combo + Safety Meters'],
    ['Page 5', 'Food Culture + Expat Warmth + 12-Month Relocation Gantt Roadmap'],
    ['Page 6', `Full Chapter Comparison + Unlock the Complete ${displayTotalPages}-Page Master Edition`],
  ];
  insideHighlights.forEach(([pg, desc], idx) => {
    const ry = p1Y + 34.5 + idx * 4.8;
    doc.setFont(font, 'bold');
    doc.setFontSize(7.1);
    doc.setTextColor(...TEAL_600);
    doc.text(pg, margin + 6, ry);
    doc.setFont(font, 'normal');
    doc.setFontSize(7.1);
    doc.setTextColor(...SLATE_700);
    doc.text(desc, margin + 21, ry);
  });

  // Footer note on cover
  doc.setFont(font, 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(...SLATE_600);
  doc.text(
    cleanText(
      `Data Updated: ${freshness.updated}  |  *4% Loaded Est. is a planning assumption, not guaranteed.  |  Independent publication — not affiliated with any government.`
    ),
    pageW / 2,
    pageH - 12,
    { align: 'center' }
  );

  // =========================================================================
  // PREVIEW PAGE 2: EXECUTIVE RADAR & VISA PATHWAYS
  // =========================================================================
  doc.addPage();
  paintPageChrome(
    2,
    'CH 01 & CH 02 PREVIEW',
    'Suitability Profile, 6-Axis Radar & Visa Pathways',
    `Visual snapshot of how ${country.name} compares against global expat benchmarks and residency tracks`,
    INDIGO_600
  );

  let y2 = 31;
  y2 = runEmbedVisual(doc, radarChart, margin, y2, contentW, 74);
  y2 += 6;
  y2 = runEmbedVisual(doc, visaChart, margin, y2, contentW, 70);
  y2 += 6;

  // Compact Pros vs Visa Teaser Grid
  const halfW = (contentW - 4) / 2;
  doc.setFillColor(...EMERALD_LIGHT);
  doc.setDrawColor(...EMERALD_700);
  doc.setLineWidth(0.25);
  doc.roundedRect(margin, y2, halfW, 44, 2.5, 2.5, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...EMERALD_700);
  doc.text('KEY STRENGTHS AT A GLANCE', margin + 4.5, y2 + 6.5);
  doc.setFont(font, 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...SLATE_700);
  const prosLines = doc.splitTextToSize(
    country.pros.slice(0, 4).map(p => `+ ${cleanText(p)}`).join('\n'),
    halfW - 9
  );
  doc.text(prosLines.slice(0, 8), margin + 4.5, y2 + 12.2);

  const rx = margin + halfW + 4;
  doc.setFillColor(...INDIGO_LIGHT);
  doc.setDrawColor(...INDIGO_600);
  doc.roundedRect(rx, y2, halfW, 44, 2.5, 2.5, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INDIGO_900);
  doc.text('PRIMARY VISA & LEGAL NOTE', rx + 4.5, y2 + 6.5);
  doc.setFont(font, 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(...SLATE_700);
  const visaSnippet =
    country.id === 'portugal'
      ? `Track: ${country.visa.retirementVisaName}\nIllustration: EUR 920/month for one adult. Verify current evidence with your consulate. Check residence and citizenship requirements separately.`
      : `Track: ${cleanText(country.visa.retirementVisaName)}\nMin. Income Baseline: $${country.visa.minimumIncomeUSD.toLocaleString('en-US')}/mo (confirm consular checklist).\nPathway: ${cleanText(country.visa.pathwayToPR)}`;
  doc.text(doc.splitTextToSize(visaSnippet, halfW - 9).slice(0, 8), rx + 4.5, y2 + 12.2);

  // Teaser strip
  y2 += 49;
  doc.setFillColor(...AMBER_LIGHT);
  doc.setDrawColor(...AMBER_600);
  doc.roundedRect(margin, y2, contentW, 13, 2, 2, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...AMBER_600);
  doc.text(
    `UNLOCKED IN FULL EDITION:  10-Point Consular Matrix, Apostille Checklist, Short-Stay Visas & Post-Arrival Deadlines (Ch. 02-03)`,
    pageW / 2,
    y2 + 8.0,
    { align: 'center' }
  );

  // =========================================================================
  // PREVIEW PAGE 3: HEALTHCARE, COST OF LIVING & 30-YEAR FIRE
  // =========================================================================
  doc.addPage();
  paintPageChrome(
    3,
    'CH 04-09 PREVIEW',
    'Healthcare Gauges, Cost Breakdown & FIRE Longevity',
    `Clinical access profile, spending tiers, and 30-year withdrawal modeling in ${country.name}`,
    TEAL_600
  );

  let y3 = 31;
  y3 = runEmbedVisual(doc, healthGauges, margin, y3, contentW, 56);
  y3 += 5;
  y3 = runEmbedVisual(doc, budgetChart, margin, y3, contentW, 70);
  y3 += 5;
  y3 = runEmbedVisual(doc, fireChart, margin, y3, contentW, 74);
  y3 += 5;

  // Reconciliation Callout
  doc.setFillColor(...TEAL_LIGHT);
  doc.setDrawColor(...TEAL_600);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y3, contentW, 20, 2.4, 2.4, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(8.0);
  doc.setTextColor(...TEAL_600);
  doc.text('HEADLINE BUDGET & PLANNING ASSUMPTION', margin + 4.5, y3 + 6.5);
  doc.setFont(font, 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(...SLATE_700);
  doc.text(
    cleanText(
      `Single Loaded Est.: $${fire.loadedSingleMo.toLocaleString('en-US')}/mo -> $${fire.loadedSingleFire.toLocaleString('en-US')} at 4% (core only: $${fire.coreSingleFire.toLocaleString('en-US')}). Couple Loaded Est.: $${fire.loadedCoupleMo.toLocaleString('en-US')}/mo -> $${fire.loadedCoupleFire.toLocaleString('en-US')} at 4% (core only: $${fire.coreCoupleFire.toLocaleString('en-US')}). Note: 4.0% and 3.5% withdrawal rates are planning assumptions, not guaranteed safe outcomes.`
    ),
    margin + 4.5,
    y3 + 11.5,
    { maxWidth: contentW - 9 }
  );

  // =========================================================================
  // PREVIEW PAGE 4: HOUSING ENCLAVES, CLIMATE & SAFETY METERS
  // =========================================================================
  doc.addPage();
  paintPageChrome(
    4,
    'CH 08, 13 & 14 PREVIEW',
    'Rental Benchmarks, Climate Curve & Safety Ratings',
    country.id==='portugal'?'Indicative rental ranges, seasonal weather and neighbourhood comparisons':`Dec 2026 rental snapshot (Numbeo/local blend), weather patterns & editorial safety profiles`,
    VIOLET_600
  );

  let y4 = 31;
  y4 = runEmbedVisual(doc, rentChart, margin, y4, contentW, 64);
  y4 += 5;
  y4 = runEmbedVisual(doc, climateChart, margin, y4, contentW, 66);
  y4 += 5;
  y4 = runEmbedVisual(doc, safetyMeters, margin, y4, contentW, 56);
  y4 += 6;

  // Top 3 Expat Hubs Teaser Cards
  const hubs = country.topCities.slice(0, 3);
  const hGap = 3.2;
  const hW = (contentW - hGap * (Math.max(hubs.length, 1) - 1)) / Math.max(hubs.length, 1);
  hubs.forEach((hub, i) => {
    const hx = margin + i * (hW + hGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(...SLATE_300);
    doc.roundedRect(hx, y4, hW, 30, 2.5, 2.5, 'FD');
    doc.setFillColor(...(i === 0 ? TEAL_600 : i === 1 ? INDIGO_600 : VIOLET_600));
    doc.rect(hx, y4, hW, 1.8, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...NAVY);
    doc.text(cleanText(hub.name).slice(0, 26), hx + 3.5, y4 + 7.2);
    doc.setFont(font, 'bold');
    doc.setFontSize(7.4);
    doc.setTextColor(...TEAL_600);
    doc.text(`~$${hub.monthlyCostUSD.toLocaleString('en-US')}/mo est.`, hx + 3.5, y4 + 12.2);
    doc.setFont(font, 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(...SLATE_600);
    doc.text(doc.splitTextToSize(cleanText(hub.vibe), hW - 7).slice(0, 3), hx + 3.5, y4 + 17.2);
  });

  doc.setFont(font, 'italic');
  doc.setFontSize(6.2);
  doc.setTextColor(...SLATE_600);
  doc.text(
    country.id==='portugal'?'Rent ranges are planning estimates. Check current listings. Safety and walkability scores are editorial.':'Rental estimates require local confirmation. Safety and walkability scores are editorial.',
    pageW / 2,
    y4 + 35.5,
    { align: 'center' }
  );

  // =========================================================================
  // PREVIEW PAGE 5: FOOD, COMMUNITY WARMTH & 12-MONTH ROADMAP
  // =========================================================================
  doc.addPage();
  paintPageChrome(
    5,
    'CH 10, 18 & 19 PREVIEW',
    'Food Culture, Local Reception & 12-Month Roadmap',
    `Everyday lifestyle, expat integration signals, and step-by-step relocation Gantt schedule`,
    AMBER_600
  );

  let y5 = 31;
  y5 = runEmbedVisual(doc, foodInfographic, margin, y5, contentW, 64);
  y5 += 5;
  y5 = runEmbedVisual(doc, receptionBanner, margin, y5, contentW, 50);
  y5 += 5;
  y5 = runEmbedVisual(doc, roadmapChart, margin, y5, contentW, 74);
  y5 += 6;

  doc.setFillColor(...INDIGO_LIGHT);
  doc.setDrawColor(...INDIGO_600);
  doc.roundedRect(margin, y5, contentW, 20, 2.5, 2.5, 'FD');
  doc.setFont(font, 'bold');
  doc.setFontSize(8.0);
  doc.setTextColor(...INDIGO_900);
  doc.text('ALSO INCLUDED IN THE FULL EDITION (NOT SHOWN IN PREVIEW)', margin + 4.5, y5 + 6.5);
  doc.setFont(font, 'normal');
  doc.setFontSize(7.1);
  doc.setTextColor(...SLATE_700);
  doc.text(
    cleanText(
      `Complete lease law & statutory deposit limits  |  Cash hospital tariff benchmarks  |  Solo Female neighborhood lighting notes  |  Emergency police/ambulance scripts  |  4-pillar readiness checklist & deep FAQs  |  Clickable official sources & exact scoring formulas.`
    ),
    margin + 4.5,
    y5 + 11.8,
    { maxWidth: contentW - 9 }
  );

  // =========================================================================
  // PREVIEW PAGE 6: COMPARISON, CHAPTER TABLE & INSTANT UNLOCK CTA
  // =========================================================================
  doc.addPage();
  paintPageChrome(
    6,
    'FULL EDITION OVERVIEW',
    `Free Preview vs. Complete ${displayTotalPages}-Page Master Dossier`,
    `See every chapter included in the full downloadable edition for ${country.name}`,
    EMERALD_700
  );

  runAutoTable(
    doc,
    {
      startY: 31,
      margin: { left: margin, right: margin },
      head: [['Ch.', 'Major Chapter', 'Full Pages', 'Preview Status', 'Highlights Unlocked in Full PDF']],
      body: chapterRows.slice(0, 16).map(r => [
        r.code,
        cleanText(r.title),
        r.pages,
        r.inPreview ? 'Sample Shown' : 'Full Only',
        cleanText(r.summary),
      ]),
      theme: 'striped',
      headStyles: { fillColor: INDIGO_900, textColor: WHITE, fontSize: 6.7, cellPadding: 1.6 },
      columnStyles: {
        0: { cellWidth: 13, halign: 'center', fontStyle: 'bold', textColor: TEAL_600 },
        1: { cellWidth: 46, fontStyle: 'bold', textColor: SLATE_900 },
        2: { cellWidth: 14, halign: 'center', textColor: VIOLET_600, fontStyle: 'bold' },
        3: { cellWidth: 21, halign: 'center', fontStyle: 'bold', textColor: EMERALD_700 },
        4: { cellWidth: contentW - 94, textColor: SLATE_600 },
      },
      bodyStyles: { fontSize: 6.2, cellPadding: 1.35 },
      didParseCell: data => {
        if (data.section === 'body' && data.column.index === 3) {
          const val = String(data.cell.raw || '');
          if (val === 'Full Only') {
            data.cell.styles.textColor = ROSE_600;
          }
        }
      },
    },
    font
  );

  const compY = ((doc as any).lastAutoTable?.finalY ?? 155) + 6;
  runAutoTable(
    doc,
    {
      startY: compY,
      margin: { left: margin, right: margin },
      head: [['What You Get', 'Free Preview (6p)', `Full Master Edition (${displayTotalPages}p)`]],
      body: [
        ['Hero Photo, Charts & Infographics', 'Curated highlights (11 visuals)', 'Complete visual suite (16+ visuals)'],
        ['Visa, PR & Legal Matrices', 'Headline teaser only', 'Full 10-point matrix, Apostilles & short-stay tracks'],
        ['Healthcare, ER & Insurance', '3-gauge overview', 'Hospital hubs, cash tariffs, policy tiers & triage'],
        ['Budget, Housing & Lease Law', 'Snapshot & rent chart', 'Reconciled bridge, lease clauses & caution zones'],
        ['Sources, Access Dates & Formulas', 'Summary notice', 'Clickable official URLs, diplomas & exact formulas'],
        ['12-Month Relocation Roadmap', 'Gantt visual only', 'Full phased action checklist + FAQs & helplines'],
      ],
      theme: 'grid',
      headStyles: { fillColor: TEAL_600, textColor: WHITE, fontSize: 7.4, cellPadding: 1.8 },
      columnStyles: {
        0: { cellWidth: 62, fontStyle: 'bold', textColor: SLATE_900 },
        1: { cellWidth: 46, textColor: SLATE_600 },
        2: { cellWidth: contentW - 108, fontStyle: 'bold', textColor: EMERALD_700 },
      },
      bodyStyles: { fontSize: 7.0, cellPadding: 1.65 },
    },
    font
  );

  const unlockY = ((doc as any).lastAutoTable?.finalY ?? 225) + 7;
  if (unlockY + 34 < pageH - 13) {
    doc.setFillColor(...INDIGO_900);
    doc.roundedRect(margin, unlockY, contentW, 33, 3.2, 3.2, 'F');
    drawFourColorBar(doc, margin, unlockY, contentW, 1.8);

    doc.setFont(font, 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(...WHITE);
    doc.text(`Get the Complete ${displayTotalPages}-Page ${country.name} Master Dossier`, pageW / 2, unlockY + 10.5, {
      align: 'center',
    });
    doc.setFont(font, 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(226, 232, 240);
    doc.text(
      `Edition ${freshness.editionVersion}  |  Updated ${freshness.updated}  |  Quarterly benchmark updates + ad-hoc law revisions`,
      pageW / 2,
      unlockY + 16.5,
      { align: 'center' }
    );

    const ctaBtnW = 72;
    const ctaBtnH = 10;
    const ctaBtnX = pageW / 2 - ctaBtnW / 2;
    const ctaBtnY = unlockY + 19.8;
    doc.setFillColor(...TEAL_600);
    doc.roundedRect(ctaBtnX, ctaBtnY, ctaBtnW, ctaBtnH, 2.6, 2.6, 'F');
    doc.setFont(font, 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...WHITE);
    doc.text('Open Full Dossier at ReFIREly.com ->', pageW / 2, ctaBtnY + 6.4, { align: 'center' });
    doc.link(ctaBtnX, ctaBtnY, ctaBtnW, ctaBtnH, { url: countryUrl });
  }

  if(staging)return staging.capture(doc.output('arraybuffer'),doc.getNumberOfPages());
  doc.save(`ReFIREly-${country.id}-Illustrated-Preview-${freshness.editionVersion}.pdf`);
}
