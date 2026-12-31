import { jsPDF } from 'jspdf';
import {
  DigitalPassportData,
  PassportCoverColorTheme,
  PassportStampItem,
  PassportTypeClassification,
  PassportVisaItem,
  StampInkColor,
  StampShapeStyle,
  UserProfile,
  CountryJournalEntry,
} from '../types';
import { WORLD_COUNTRIES, getWorldCountryFlag } from '../data/userAccounts';
import { loadCanvasSafeImage } from './promoVideoEngine';

export interface NationalityPassportSpec {
  countryName: string;
  iso3: string;
  sovereignHeader: string;
  subHeader?: string;
  defaultTheme: PassportCoverColorTheme;
  diplomaticTheme: PassportCoverColorTheme;
  officialTheme: PassportCoverColorTheme;
  crestStyle:
    | 'eagle'
    | 'lion-crown'
    | 'ashoka'
    | 'sunburst'
    | 'shield-cross'
    | 'crescent-star'
    | 'maple-globe'
    | 'southern-cross';
  issuingAuthority: string;
  defaultPort: string;
}

export const PASSPORT_TYPE_META: Record<
  PassportTypeClassification,
  {
    label: string;
    coverLabel: string;
    mrzPrefix: string;
    badgeColor: string;
    description: string;
  }
> = {
  regular: {
    label: 'Regular / Ordinary Passport',
    coverLabel: 'PASSPORT • PASSEPORT • PASAPORTE',
    mrzPrefix: 'P<',
    badgeColor: 'from-amber-400 to-yellow-600',
    description:
      'Standard international travel booklet issued to citizens for global travel and residency visas.',
  },
  diplomatic: {
    label: 'Diplomatic Passport',
    coverLabel: 'DIPLOMATIC PASSPORT • PASSEPORT DIPLOMATIQUE',
    mrzPrefix: 'PD',
    badgeColor: 'from-rose-400 to-red-600',
    description:
      'Issued to diplomats and accredited envoys with bilateral visa-waiver privileges.',
  },
  official: {
    label: 'Official / Service Passport',
    coverLabel: 'OFFICIAL PASSPORT • PASSEPORT DE SERVICE',
    mrzPrefix: 'PO',
    badgeColor: 'from-sky-400 to-indigo-600',
    description:
      'Issued to government officials and technical missions traveling on state business.',
  },
  'special-green': {
    label: 'Special / Green Passport',
    coverLabel: 'SPECIAL PASSPORT • HUSUSİ PASAPORT',
    mrzPrefix: 'PS',
    badgeColor: 'from-emerald-400 to-teal-600',
    description:
      'Special status passport granting extended visa-free entry across Schengen & bilateral corridors.',
  },
  'world-citizen': {
    label: 'Global Nomad / FIRE Citizen',
    coverLabel: 'GLOBAL NOMAD & SOVEREIGN FIRE PASSPORT',
    mrzPrefix: 'PW',
    badgeColor: 'from-teal-400 via-indigo-500 to-amber-500',
    description:
      'Commemorative borderless freedom booklet for multi-haven expats, digital nomads, and FIRE pioneers.',
  },
};

export const COVER_THEME_PALETTES: Record<
  PassportCoverColorTheme,
  {
    name: string;
    bgGradient: string;
    innerBorder: string;
    foilTextClass: string;
    foilAccentHex: string;
    pdfRgb: [number, number, number];
    pdfDarkRgb: [number, number, number];
    pdfFoilRgb: [number, number, number];
    spineClass: string;
  }
> = {
  navy: {
    name: 'Royal Sapphire Blue',
    bgGradient: 'from-[#162d66] via-[#1e3d85] to-[#10224f]',
    innerBorder: 'border-amber-300/60',
    foilTextClass: 'text-amber-200',
    foilAccentHex: '#f5d061',
    pdfRgb: [28, 56, 122],
    pdfDarkRgb: [18, 36, 82],
    pdfFoilRgb: [242, 204, 96],
    spineClass: 'from-[#0e1d42] via-[#25499c] to-[#132759]',
  },
  burgundy: {
    name: 'Sovereign Burgundy',
    bgGradient: 'from-[#6b1430] via-[#871b3e] to-[#4f0d22]',
    innerBorder: 'border-amber-300/60',
    foilTextClass: 'text-amber-200',
    foilAccentHex: '#f7d46b',
    pdfRgb: [118, 24, 54],
    pdfDarkRgb: [79, 13, 34],
    pdfFoilRgb: [245, 208, 105],
    spineClass: 'from-[#42091c] via-[#9c2148] to-[#590f27]',
  },
  emerald: {
    name: 'Diplomatic Emerald Green',
    bgGradient: 'from-[#0b523b] via-[#116b4e] to-[#073b2a]',
    innerBorder: 'border-amber-300/60',
    foilTextClass: 'text-amber-200',
    foilAccentHex: '#f5d061',
    pdfRgb: [15, 98, 71],
    pdfDarkRgb: [9, 61, 44],
    pdfFoilRgb: [240, 202, 92],
    spineClass: 'from-[#052e20] via-[#16825f] to-[#094531]',
  },
  crimson: {
    name: 'Imperial Coral Crimson',
    bgGradient: 'from-[#8c121e] via-[#ad1827] to-[#690b15]',
    innerBorder: 'border-amber-200/65',
    foilTextClass: 'text-amber-100',
    foilAccentHex: '#fde08d',
    pdfRgb: [158, 22, 36],
    pdfDarkRgb: [105, 11, 21],
    pdfFoilRgb: [249, 216, 120],
    spineClass: 'from-[#540810] via-[#c41d2e] to-[#730d17]',
  },
  obsidian: {
    name: ' Pearl Slate & Gold',
    bgGradient: 'from-[#28334a] via-[#364461] to-[#1d2638]',
    innerBorder: 'border-amber-300/60',
    foilTextClass: 'text-amber-200',
    foilAccentHex: '#f5d061',
    pdfRgb: [48, 61, 88],
    pdfDarkRgb: [30, 39, 58],
    pdfFoilRgb: [240, 202, 94],
    spineClass: 'from-[#171e2e] via-[#45567a] to-[#232d42]',
  },
  cerulean: {
    name: 'Laissez-Passer Sky Cerulean',
    bgGradient: 'from-[#0e5687] via-[#1572b0] to-[#0a4166]',
    innerBorder: 'border-amber-200/65',
    foilTextClass: 'text-amber-100',
    foilAccentHex: '#fde08d',
    pdfRgb: [20, 106, 164],
    pdfDarkRgb: [12, 68, 107],
    pdfFoilRgb: [247, 213, 114],
    spineClass: 'from-[#083352] via-[#1c84c9] to-[#0d4b75]',
  },
  white: {
    name: 'Official Ivory White & Gold',
    bgGradient: 'from-[#ffffff] via-[#f8fafc] to-[#eaeff5]',
    innerBorder: 'border-amber-700/60',
    foilTextClass: 'text-amber-800',
    foilAccentHex: '#b45309',
    pdfRgb: [246, 248, 251],
    pdfDarkRgb: [219, 225, 234],
    pdfFoilRgb: [180, 83, 9],
    spineClass: 'from-[#cbd5e1] via-[#f1f5f9] to-[#94a3b8]',
  },
};

export const STAMP_INK_PALETTES: Record<
  StampInkColor,
  {
    label: string;
    borderClass: string;
    textClass: string;
    bgTintClass: string;
    badgeBgClass: string;
    hex: string;
    lightFillHex: string;
    pdfRgb: [number, number, number];
  }
> = {
  crimson: {
    label: 'Border Crimson',
    borderClass: 'border-rose-600',
    textClass: 'text-rose-700',
    bgTintClass: 'bg-rose-50/90',
    badgeBgClass: 'bg-rose-600 text-white',
    hex: '#e11d48',
    lightFillHex: '#fff1f2',
    pdfRgb: [215, 28, 68],
  },
  indigo: {
    label: 'Consular Indigo',
    borderClass: 'border-indigo-700',
    textClass: 'text-indigo-800',
    bgTintClass: 'bg-indigo-50/90',
    badgeBgClass: 'bg-indigo-700 text-white',
    hex: '#4338ca',
    lightFillHex: '#eef2ff',
    pdfRgb: [58, 48, 182],
  },
  emerald: {
    label: 'Customs Emerald',
    borderClass: 'border-emerald-700',
    textClass: 'text-emerald-800',
    bgTintClass: 'bg-emerald-50/90',
    badgeBgClass: 'bg-emerald-700 text-white',
    hex: '#047857',
    lightFillHex: '#ecfdf5',
    pdfRgb: [6, 118, 86],
  },
  violet: {
    label: 'Imperial Violet',
    borderClass: 'border-purple-700',
    textClass: 'text-purple-800',
    bgTintClass: 'bg-purple-50/90',
    badgeBgClass: 'bg-purple-700 text-white',
    hex: '#7e22ce',
    lightFillHex: '#faf5ff',
    pdfRgb: [118, 34, 196],
  },
  amber: {
    label: 'Sovereign Amber',
    borderClass: 'border-amber-700',
    textClass: 'text-amber-800',
    bgTintClass: 'bg-amber-50/95',
    badgeBgClass: 'bg-amber-700 text-white',
    hex: '#b45309',
    lightFillHex: '#fffbeb',
    pdfRgb: [176, 82, 12],
  },
  teal: {
    label: 'Maritime Teal',
    borderClass: 'border-teal-700',
    textClass: 'text-teal-800',
    bgTintClass: 'bg-teal-50/90',
    badgeBgClass: 'bg-teal-700 text-white',
    hex: '#0f766e',
    lightFillHex: '#f0fdfa',
    pdfRgb: [15, 116, 108],
  },
};

// ============================================================================
// PLATFORM RESOLUTION PRESETS FOR SOCIAL EXPORT & VIDEO REELS
// ============================================================================

export type SocialPlatformPresetId =
  | 'ig-portrait'
  | 'ig-square'
  | 'story-reel'
  | 'youtube-hd'
  | 'passport-spread';

export interface SocialPlatformPreset {
  id: SocialPlatformPresetId;
  label: string;
  shortLabel: string;
  platformTag: string;
  width: number;
  height: number;
  aspectRatioLabel: string;
  isVertical: boolean;
}

export const SOCIAL_PLATFORM_PRESETS: Record<SocialPlatformPresetId, SocialPlatformPreset> = {
  'ig-portrait': {
    id: 'ig-portrait',
    label: 'Instagram Post / Carousel Portrait (1080 × 1350 px • 4:5)',
    shortLabel: 'IG Post 4:5 (1080×1350)',
    platformTag: 'Instagram Feed & Carousel',
    width: 1080,
    height: 1350,
    aspectRatioLabel: '4:5',
    isVertical: true,
  },
  'ig-square': {
    id: 'ig-square',
    label: 'Instagram Square Post / Carousel (1080 × 1080 px • 1:1)',
    shortLabel: 'IG Square 1:1 (1080×1080)',
    platformTag: 'Instagram Square Feed & Carousel',
    width: 1080,
    height: 1080,
    aspectRatioLabel: '1:1',
    isVertical: false,
  },
  'story-reel': {
    id: 'story-reel',
    label: 'Instagram Story & Reel / TikTok / Shorts (1080 × 1920 px • 9:16)',
    shortLabel: 'Story / Reel 9:16 (1080×1920)',
    platformTag: 'IG Story, Reel, TikTok & Shorts',
    width: 1080,
    height: 1920,
    aspectRatioLabel: '9:16',
    isVertical: true,
  },
  'youtube-hd': {
    id: 'youtube-hd',
    label: 'YouTube Full HD / Desktop Wallpaper (1920 × 1080 px • 16:9)',
    shortLabel: 'Full HD 1080p (1920×1080)',
    platformTag: 'YouTube & Widescreen Display',
    width: 1920,
    height: 1080,
    aspectRatioLabel: '16:9',
    isVertical: false,
  },
  'passport-spread': {
    id: 'passport-spread',
    label: 'Authentic Open Passport Booklet Spread (1760 × 1250 px • ID-3)',
    shortLabel: 'Passport Booklet (1760×1250)',
    platformTag: 'Exact ICAO ID-3 Booklet Proportion',
    width: 1760,
    height: 1250,
    aspectRatioLabel: '176:125',
    isVertical: false,
  },
};

export interface PassportCarouselSlideSpec {
  id: string;
  slideNumber: number;
  totalSlides: number;
  type: 'cover-overview' | 'biographic-id' | 'visas-page' | 'stamps-page';
  title: string;
  subtitle: string;
  visaSliceStart?: number;
  visaSliceEnd?: number;
  stampSliceStart?: number;
  stampSliceEnd?: number;
}

export function buildPassportCarouselSlides(
  passport: DigitalPassportData
): PassportCarouselSlideSpec[] {
  const visasPerSlide = 3;
  const visaSlideCount = Math.max(1, Math.ceil(passport.visas.length / visasPerSlide));
  const stampsPerSlide = 6;
  const stampSlideCount = Math.max(1, Math.ceil(passport.stamps.length / stampsPerSlide));
  const totalSlides = 2 + visaSlideCount + stampSlideCount;

  const slides: PassportCarouselSlideSpec[] = [
    {
      id: 'slide-cover',
      slideNumber: 1,
      totalSlides,
      type: 'cover-overview',
      title: '1. Passport Cover & Mobility Stats',
      subtitle: `ReFIREly.com • ${passport.nationality}`,
    },
    {
      id: 'slide-bio',
      slideNumber: 2,
      totalSlides,
      type: 'biographic-id',
      title: '2. Biographic ID Page',
      subtitle: 'Privacy-Blurred Personal Info',
    },
  ];

  for (let i = 0; i < visaSlideCount; i++) {
    const vStart = i * visasPerSlide;
    const vEnd = (i + 1) * visasPerSlide;
    const slideNo = 3 + i;
    slides.push({
      id: visaSlideCount === 1 ? 'slide-visas' : `slide-visas-${i + 1}`,
      slideNumber: slideNo,
      totalSlides,
      type: 'visas-page',
      title:
        visaSlideCount === 1
          ? `${slideNo}. Visa Stickers (${passport.visas.length})`
          : `${slideNo}. Visa Stickers #${i + 1} (${vStart + 1}–${Math.min(passport.visas.length, vEnd)})`,
      subtitle: 'Holographic Consular Foils Only',
      visaSliceStart: vStart,
      visaSliceEnd: vEnd,
    });
  }

  for (let i = 0; i < stampSlideCount; i++) {
    const sStart = i * stampsPerSlide;
    const sEnd = (i + 1) * stampsPerSlide;
    const slideNo = 3 + visaSlideCount + i;
    slides.push({
      id: `slide-stamps-${i + 1}`,
      slideNumber: slideNo,
      totalSlides,
      type: 'stamps-page',
      title:
        stampSlideCount === 1
          ? `${slideNo}. Immigration Stamps (${passport.stamps.length})`
          : `${slideNo}. Immigration Stamps #${i + 1}`,
      subtitle: `Entry & Exit Stamps ${sStart + 1}–${Math.min(
        passport.stamps.length,
        sEnd
      )}`,
      stampSliceStart: sStart,
      stampSliceEnd: sEnd,
    });
  }

  return slides;
}

// ============================================================================
// COUNTRY ISO-2 RESOLUTION & FLAGCDN IMAGE PRELOADER FOR CANVAS
// ============================================================================

const COUNTRY_NAME_TO_ISO2_ALIASES: Record<string, string> = {
  usa: 'US',
  'united states of america': 'US',
  'united states': 'US',
  uk: 'GB',
  'united kingdom': 'GB',
  uae: 'AE',
  'united arab emirates': 'AE',
  'south korea': 'KR',
  vietnam: 'VN',
  czechia: 'CZ',
  'czech republic': 'CZ',
  turkey: 'TR',
  'turkey (turkiye)': 'TR',
  'indonesia': 'ID',
  'indonesia (bali)': 'ID',
  bonaire: 'BQ',
};

export function getCountryIso2Code(countryName: string): string {
  const clean = (countryName || '').trim().toLowerCase();
  if (!clean) return 'US';
  if (COUNTRY_NAME_TO_ISO2_ALIASES[clean]) {
    return COUNTRY_NAME_TO_ISO2_ALIASES[clean];
  }
  const found = WORLD_COUNTRIES.find(c => c.name.toLowerCase() === clean);
  if (found && found.code) {
    return found.code.toUpperCase();
  }
  const partial = WORLD_COUNTRIES.find(
    c => clean.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(clean)
  );
  if (partial && partial.code) {
    return partial.code.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export function getFlagCdnUrl(countryName: string): string {
  const iso2 = getCountryIso2Code(countryName).toLowerCase();
  return `https://flagcdn.com/w160/${iso2}.png`;
}

let cachedRefirelyIconImg: HTMLImageElement | null = null;
let cachedRefirelyLogoImg: HTMLImageElement | null = null;
let cachedIndianEmblemGoldImg: HTMLImageElement | null = null;

if (typeof window !== 'undefined') {
  loadCanvasSafeImage('/assets/aistudio/refirely-icon.png').then(img => {
    if (img) cachedRefirelyIconImg = img;
  });
  loadCanvasSafeImage('/assets/aistudio/refirely-logo.png').then(img => {
    if (img) cachedRefirelyLogoImg = img;
  });
  loadCanvasSafeImage('/emblem-of-india-gold.png').then(img => {
    if (img) cachedIndianEmblemGoldImg = img;
  });
}

export async function preloadPassportFlagImages(
  passport: DigitalPassportData,
  avatarUrl?: string
): Promise<Record<string, HTMLImageElement | null>> {
  const names = new Set<string>();
  if (passport.nationality) names.add(passport.nationality);
  passport.visas.forEach(v => {
    if (v.countryName) names.add(v.countryName);
  });
  passport.stamps.forEach(s => {
    if (s.countryName) names.add(s.countryName);
  });

  const result: Record<string, HTMLImageElement | null> = {};
  const tasks: Promise<void>[] = [];

  names.forEach(name => {
    const url = getFlagCdnUrl(name);
    tasks.push(
      loadCanvasSafeImage(url).then(img => {
        result[name] = img;
      })
    );
  });

  if (avatarUrl) {
    tasks.push(
      loadCanvasSafeImage(avatarUrl).then(img => {
        result['__avatar__'] = img;
      })
    );
  }

  tasks.push(
    (cachedRefirelyIconImg
      ? Promise.resolve(cachedRefirelyIconImg)
      : loadCanvasSafeImage('/assets/aistudio/refirely-icon.png')
    ).then(img => {
      if (img) cachedRefirelyIconImg = img;
      result['__refirely_icon__'] = img;
    })
  );

  tasks.push(
    (cachedRefirelyLogoImg
      ? Promise.resolve(cachedRefirelyLogoImg)
      : loadCanvasSafeImage('/assets/aistudio/refirely-logo.png')
    ).then(img => {
      if (img) cachedRefirelyLogoImg = img;
      result['__refirely_logo__'] = img;
    })
  );

  tasks.push(
    (cachedIndianEmblemGoldImg
      ? Promise.resolve(cachedIndianEmblemGoldImg)
      : loadCanvasSafeImage('/emblem-of-india-gold.png')
    ).then(img => {
      if (img) cachedIndianEmblemGoldImg = img;
      result['__indian_emblem_gold__'] = img;
    })
  );

  await Promise.all(tasks);
  return result;
}

const NATIONALITY_SPECS: Record<string, NationalityPassportSpec> = {
  'United States': {
    countryName: 'United States',
    iso3: 'USA',
    sovereignHeader: 'UNITED STATES OF AMERICA',
    subHeader: 'E PLURIBUS UNUM',
    defaultTheme: 'navy',
    diplomaticTheme: 'obsidian',
    officialTheme: 'burgundy',
    crestStyle: 'eagle',
    issuingAuthority: 'United States Department of State',
    defaultPort: 'JFK • New York Int’l',
  },
  India: {
    countryName: 'India',
    iso3: 'IND',
    sovereignHeader: 'REPUBLIC OF INDIA',
    subHeader: 'भारत गणराज्य',
    defaultTheme: 'navy',
    diplomaticTheme: 'burgundy',
    officialTheme: 'white',
    crestStyle: 'ashoka',
    issuingAuthority: 'Ministry of External Affairs • Govt of India',
    defaultPort: 'DEL • Indira Gandhi Int’l',
  },
  'United Kingdom': {
    countryName: 'United Kingdom',
    iso3: 'GBR',
    sovereignHeader: 'BRITISH PASSPORT',
    subHeader: 'UNITED KINGDOM OF GREAT BRITAIN AND NORTHERN IRELAND',
    defaultTheme: 'navy',
    diplomaticTheme: 'crimson',
    officialTheme: 'obsidian',
    crestStyle: 'lion-crown',
    issuingAuthority: 'HM Passport Office',
    defaultPort: 'LHR • London Heathrow',
  },
  Canada: {
    countryName: 'Canada',
    iso3: 'CAN',
    sovereignHeader: 'CANADA',
    subHeader: 'PASSPORT • PASSEPORT',
    defaultTheme: 'navy',
    diplomaticTheme: 'crimson',
    officialTheme: 'emerald',
    crestStyle: 'maple-globe',
    issuingAuthority: 'Immigration, Refugees and Citizenship Canada',
    defaultPort: 'YYZ • Toronto Pearson',
  },
  Australia: {
    countryName: 'Australia',
    iso3: 'AUS',
    sovereignHeader: 'AUSTRALIA',
    subHeader: 'COMMONWEALTH OF AUSTRALIA',
    defaultTheme: 'navy',
    diplomaticTheme: 'crimson',
    officialTheme: 'cerulean',
    crestStyle: 'southern-cross',
    issuingAuthority: 'Australian Passport Office • DFAT',
    defaultPort: 'SYD • Sydney Kingsford Smith',
  },
  Portugal: {
    countryName: 'Portugal',
    iso3: 'PRT',
    sovereignHeader: 'UNIÃO EUROPEIA',
    subHeader: 'REPÚBLICA PORTUGUESA',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'crimson',
    officialTheme: 'emerald',
    crestStyle: 'shield-cross',
    issuingAuthority: 'República Portuguesa • SEF / AIMA',
    defaultPort: 'LIS • Lisboa Humberto Delgado',
  },
  Spain: {
    countryName: 'Spain',
    iso3: 'ESP',
    sovereignHeader: 'UNIÓN EUROPEA',
    subHeader: 'ESPAÑA • REINO DE ESPAÑA',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'crimson',
    officialTheme: 'cerulean',
    crestStyle: 'lion-crown',
    issuingAuthority: 'Dirección General de la Policía • España',
    defaultPort: 'MAD • Madrid-Barajas',
  },
  Germany: {
    countryName: 'Germany',
    iso3: 'DEU',
    sovereignHeader: 'EUROPÄISCHE UNION',
    subHeader: 'BUNDESREPUBLIK DEUTSCHLAND',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'crimson',
    officialTheme: 'navy',
    crestStyle: 'eagle',
    issuingAuthority: 'Bundesdruckerei • Berlin',
    defaultPort: 'FRA • Frankfurt am Main',
  },
  France: {
    countryName: 'France',
    iso3: 'FRA',
    sovereignHeader: 'UNION EUROPÉENNE',
    subHeader: 'RÉPUBLIQUE FRANÇAISE',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'cerulean',
    officialTheme: 'navy',
    crestStyle: 'sunburst',
    issuingAuthority: 'Ministère de l’Intérieur • France',
    defaultPort: 'CDG • Paris Charles de Gaulle',
  },
  Italy: {
    countryName: 'Italy',
    iso3: 'ITA',
    sovereignHeader: 'UNIONE EUROPEA',
    subHeader: 'REPUBBLICA ITALIANA',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'crimson',
    officialTheme: 'navy',
    crestStyle: 'sunburst',
    issuingAuthority: 'Ministero degli Affari Esteri • Roma',
    defaultPort: 'FCO • Roma Fiumicino',
  },
  Turkey: {
    countryName: 'Turkey',
    iso3: 'TUR',
    sovereignHeader: 'TÜRKİYE CUMHURİYETİ',
    subHeader: 'REPUBLIC OF TÜRKİYE',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'obsidian',
    officialTheme: 'emerald',
    crestStyle: 'crescent-star',
    issuingAuthority: 'Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü',
    defaultPort: 'IST • Istanbul Airport',
  },
  Japan: {
    countryName: 'Japan',
    iso3: 'JPN',
    sovereignHeader: 'JAPAN PASSPORT',
    subHeader: 'NIHON-KOKU RYOKEN',
    defaultTheme: 'crimson',
    diplomaticTheme: 'burgundy',
    officialTheme: 'emerald',
    crestStyle: 'sunburst',
    issuingAuthority: 'Ministry of Foreign Affairs of Japan',
    defaultPort: 'HND • Tokyo Haneda',
  },
  Singapore: {
    countryName: 'Singapore',
    iso3: 'SGP',
    sovereignHeader: 'REPUBLIC OF SINGAPORE',
    subHeader: 'MAJULAH SINGAPURA',
    defaultTheme: 'crimson',
    diplomaticTheme: 'burgundy',
    officialTheme: 'navy',
    crestStyle: 'crescent-star',
    issuingAuthority: 'Immigration & Checkpoints Authority (ICA)',
    defaultPort: 'SIN • Singapore Changi',
  },
  'United Arab Emirates': {
    countryName: 'United Arab Emirates',
    iso3: 'ARE',
    sovereignHeader: 'UNITED ARAB EMIRATES',
    subHeader: 'FEDERAL E-PASSPORT',
    defaultTheme: 'navy',
    diplomaticTheme: 'emerald',
    officialTheme: 'crimson',
    crestStyle: 'eagle',
    issuingAuthority: 'Federal Authority for Identity & Citizenship',
    defaultPort: 'DXB • Dubai Int’l',
  },
  Thailand: {
    countryName: 'Thailand',
    iso3: 'THA',
    sovereignHeader: 'KINGDOM OF THAILAND',
    subHeader: 'THAILAND E-PASSPORT',
    defaultTheme: 'burgundy',
    diplomaticTheme: 'crimson',
    officialTheme: 'navy',
    crestStyle: 'sunburst',
    issuingAuthority: 'Ministry of Foreign Affairs • Bangkok',
    defaultPort: 'BKK • Suvarnabhumi Int’l',
  },
  Malaysia: {
    countryName: 'Malaysia',
    iso3: 'MYS',
    sovereignHeader: 'MALAYSIA',
    subHeader: 'PASPORT MALAYSIA • BERSEKUTU BERTAMBAH MUTU',
    defaultTheme: 'crimson',
    diplomaticTheme: 'obsidian',
    officialTheme: 'navy',
    crestStyle: 'crescent-star',
    issuingAuthority: 'Jabatan Imigresen Malaysia',
    defaultPort: 'KUL • Kuala Lumpur Int’l',
  },
  Mexico: {
    countryName: 'Mexico',
    iso3: 'MEX',
    sovereignHeader: 'ESTADOS UNIDOS MEXICANOS',
    subHeader: 'MÉXICO • PASAPORTE',
    defaultTheme: 'emerald',
    diplomaticTheme: 'obsidian',
    officialTheme: 'navy',
    crestStyle: 'eagle',
    issuingAuthority: 'Secretaría de Relaciones Exteriores (SRE)',
    defaultPort: 'MEX • Ciudad de México',
  },
  Brazil: {
    countryName: 'Brazil',
    iso3: 'BRA',
    sovereignHeader: 'REPÚBLICA FEDERATIVA DO BRASIL',
    subHeader: 'MERCOSUL • PASSAPORTE',
    defaultTheme: 'navy',
    diplomaticTheme: 'crimson',
    officialTheme: 'emerald',
    crestStyle: 'southern-cross',
    issuingAuthority: 'Polícia Federal • Ministério da Justiça',
    defaultPort: 'GRU • São Paulo Guarulhos',
  },
  'New Zealand': {
    countryName: 'New Zealand',
    iso3: 'NZL',
    sovereignHeader: 'NEW ZEALAND • AOTEAROA',
    subHeader: 'PASSPORT • URUWHENUA',
    defaultTheme: 'obsidian',
    diplomaticTheme: 'crimson',
    officialTheme: 'cerulean',
    crestStyle: 'southern-cross',
    issuingAuthority: 'Department of Internal Affairs • Wellington',
    defaultPort: 'AKL • Auckland Int’l',
  },
  Switzerland: {
    countryName: 'Switzerland',
    iso3: 'CHE',
    sovereignHeader: 'SCHWEIZER PASS • PASSEPORT SUISSE',
    subHeader: 'PASSAPORTO SVIZZERO • CONFŒDERATIO HELVETICA',
    defaultTheme: 'crimson',
    diplomaticTheme: 'obsidian',
    officialTheme: 'navy',
    crestStyle: 'shield-cross',
    issuingAuthority: 'Fedpol • Bern',
    defaultPort: 'ZRH • Zürich Airport',
  },
};

export const PORT_OF_ENTRY_BY_COUNTRY: Record<string, string> = {
  Portugal: 'LIS • Lisboa Aeroporto',
  Spain: 'MAD • Madrid-Barajas',
  Thailand: 'BKK • Suvarnabhumi',
  'Costa Rica': 'SJO • Juan Santamaría',
  Panama: 'PTY • Tocumen Int’l',
  Malaysia: 'KUL • Kuala Lumpur',
  Mexico: 'MEX • Ciudad de México',
  Greece: 'ATH • Eleftherios Venizelos',
  Italy: 'FCO • Roma Fiumicino',
  France: 'CDG • Paris Charles de Gaulle',
  Ecuador: 'UIO • Quito Mariscal Sucre',
  Uruguay: 'MVD • Montevideo Carrasco',
  Colombia: 'BOG • Bogotá El Dorado',
  Croatia: 'ZAG • Zagreb Franjo Tuđman',
  Indonesia: 'DPS • Bali Ngurah Rai',
  Vietnam: 'SGN • Tan Son Nhat',
  Japan: 'HND • Tokyo Haneda',
  'United Arab Emirates': 'DXB • Dubai Int’l',
  Cyprus: 'LCA • Larnaca Int’l',
  Malta: 'MLA • Malta Luqa',
  Bulgaria: 'SOF • Sofia Airport',
  Romania: 'OTP • Bucharest Henri Coandă',
  Philippines: 'MNL • Manila Ninoy Aquino',
  Brazil: 'GIG • Rio de Janeiro Galeão',
  Argentina: 'EZE • Buenos Aires Ezeiza',
  Chile: 'SCL • Santiago Arturo Merino',
  'United States': 'JFK • New York Int’l',
  'United Kingdom': 'LHR • London Heathrow',
  India: 'DEL • New Delhi IGI',
  Canada: 'YVR • Vancouver Int’l',
  Australia: 'SYD • Sydney Int’l',
};

export function getPassportSpecForNationality(countryName: string): NationalityPassportSpec {
  const trimmed = (countryName || 'United States').trim();
  if (NATIONALITY_SPECS[trimmed]) {
    return NATIONALITY_SPECS[trimmed];
  }
  const iso3 = trimmed
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'X');

  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) % 997;
  }
  const themes: PassportCoverColorTheme[] = ['burgundy', 'navy', 'emerald', 'crimson'];
  const crests: NationalityPassportSpec['crestStyle'][] = [
    'eagle',
    'lion-crown',
    'sunburst',
    'shield-cross',
    'crescent-star',
    'southern-cross',
  ];

  return {
    countryName: trimmed,
    iso3,
    sovereignHeader: `REPUBLIC OF ${trimmed.toUpperCase()}`,
    subHeader: 'INTERNATIONAL E-PASSPORT',
    defaultTheme: themes[hash % themes.length],
    diplomaticTheme: 'crimson',
    officialTheme: 'cerulean',
    crestStyle: crests[hash % crests.length],
    issuingAuthority: `Ministry of Foreign Affairs • ${trimmed}`,
    defaultPort: PORT_OF_ENTRY_BY_COUNTRY[trimmed] || `${iso3} • International Port`,
  };
}

export function resolveCoverTheme(
  nationality: string,
  passportType: PassportTypeClassification,
  overrideTheme?: PassportCoverColorTheme
): PassportCoverColorTheme {
  if (overrideTheme) return overrideTheme;
  const spec = getPassportSpecForNationality(nationality);
  if (passportType === 'diplomatic') return spec.diplomaticTheme;
  if (passportType === 'official') return spec.officialTheme;
  if (passportType === 'special-green') return 'emerald';
  if (passportType === 'world-citizen') return 'cerulean';
  return spec.defaultTheme;
}

export function getDefaultPortForCountry(countryName: string): string {
  if (PORT_OF_ENTRY_BY_COUNTRY[countryName]) {
    return PORT_OF_ENTRY_BY_COUNTRY[countryName];
  }
  const code = (countryName || 'INT')
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'X');
  return `${code} • International Port`;
}

export function generateMrzLines(passport: DigitalPassportData): [string, string] {
  const spec = getPassportSpecForNationality(passport.nationality);
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;
  const cleanSurname = (passport.holderSurname || 'TRAVELER')
    .toUpperCase()
    .replace(/[^A-Z]/g, '<');
  const cleanGiven = (passport.holderGivenNames || 'ALEX')
    .toUpperCase()
    .replace(/[^A-Z]+/g, '<');

  const line1Raw = `${typeMeta.mrzPrefix}${spec.iso3}${cleanSurname}<<${cleanGiven}`;
  const line1 = line1Raw.slice(0, 44).padEnd(44, '<');

  const cleanDocNo = (passport.passportNumber || 'RF2026889')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 9)
    .padEnd(9, '0');
  const dobCompact = (passport.dateOfBirth || '1984-06-15').replace(/-/g, '').slice(2, 8);
  const expCompact = (passport.expiryDate || '2035-06-14').replace(/-/g, '').slice(2, 8);
  const line2Raw = `${cleanDocNo}7${spec.iso3}${dobCompact}4M${expCompact}8<<<<<<<<<<<<<<06`;
  const line2 = line2Raw.slice(0, 44).padEnd(44, '<');

  return [line1, line2];
}

export function buildInitialDigitalPassportFromProfile(
  userProfile: UserProfile,
  journalEntries: Record<string, CountryJournalEntry>,
  allCountries: { id: string; name: string; flag: string; visa?: { retirementVisaName?: string } }[]
): DigitalPassportData {
  if (userProfile.digitalPassport && userProfile.digitalPassport.stamps?.length > 0) {
    return userProfile.digitalPassport;
  }

  const nameParts = (userProfile.name || 'Alex Morgan').trim().split(/\s+/);
  const givenNames = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : nameParts[0];
  const surname = nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'EXPLORER';
  const origin = userProfile.originCountry || 'United States';
  const spec = getPassportSpecForNationality(origin);

  const shapes: StampShapeStyle[] = ['circular', 'hexagonal', 'oval', 'rectangular', 'shield'];
  const inks: StampInkColor[] = ['crimson', 'indigo', 'emerald', 'violet', 'amber', 'teal'];
  const rotations = [-6, 4, -3, 6, -5, 3, -6, 5];

  const preloadedStamps: PassportStampItem[] = [];
  const seenCountries = new Set<string>();

  const addPreloadedCountry = (cName: string, yearVisited?: number, purpose?: string) => {
    const clean = (cName || '').trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seenCountries.has(key)) return;
    seenCountries.add(key);

    const idx = preloadedStamps.length;
    const year =
      yearVisited && yearVisited >= 1990 && yearVisited <= 2030
        ? yearVisited
        : 2025 - (idx % 3);
    const month = ((idx * 2 + 3) % 11) + 1;
    const day = ((idx * 5 + 7) % 20) + 1;
    const entryDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const exitDateObj = new Date(`${entryDate}T12:00:00Z`);
    exitDateObj.setUTCDate(exitDateObj.getUTCDate() + 18);
    const exitDate = exitDateObj.toISOString().slice(0, 10);

    const code3 = clean
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');

    preloadedStamps.push({
      id: `stamp-preload-${key.replace(/[^a-z0-9]/g, '-')}-${idx}`,
      countryName: clean,
      countryFlag: getWorldCountryFlag(clean),
      countryCode3: code3,
      entryDate,
      exitDate,
      portOfEntry: getDefaultPortForCountry(clean),
      transportMode: idx % 5 === 3 ? 'land' : idx % 6 === 4 ? 'sea' : 'air',
      shape: shapes[idx % shapes.length],
      inkColor: inks[idx % inks.length],
      rotationDeg: rotations[idx % rotations.length],
      purpose: purpose || 'Scouting & Leisure',
      isPreloadedFromHistory: true,
    });
  };

  (userProfile.travelHistory || []).forEach(visit => {
    addPreloadedCountry(visit.countryName, visit.yearVisited, visit.purpose);
  });

  Object.values(journalEntries || {}).forEach(entry => {
    if (entry.visitedBefore) {
      const matched = allCountries.find(c => c.id === entry.countryId);
      if (matched) {
        addPreloadedCountry(matched.name, 2025, 'Scouting Trip');
      }
    }
  });

  if (
    userProfile.residingCountry &&
    userProfile.residingCountry.toLowerCase() !== origin.toLowerCase()
  ) {
    addPreloadedCountry(userProfile.residingCountry, 2025, 'Expat Residency');
  }

  if (preloadedStamps.length === 0) {
    addPreloadedCountry('Portugal', 2025, 'Scouting Trip');
    addPreloadedCountry('Spain', 2025, 'Scouting Trip');
    addPreloadedCountry('Thailand', 2026, 'Slow Travel');
    addPreloadedCountry('Costa Rica', 2026, 'Haven Discovery');
  }

  const initialVisas: PassportVisaItem[] = [];
  (userProfile.appliedVisas || []).forEach((v, idx) => {
    const matched = allCountries.find(
      c => c.id === v.countryId || c.name.toLowerCase() === v.countryId.toLowerCase()
    );
    const cName = matched
      ? matched.name
      : v.countryId.charAt(0).toUpperCase() + v.countryId.slice(1);
    initialVisas.push({
      id: `visa-preload-${idx}`,
      countryName: cName,
      countryFlag: getWorldCountryFlag(cName),
      visaType: v.visaName || 'Residence & Retirement Visa',
      visaCategory: 'Retirement / Passive Income',
      validFrom: '2026-01-15',
      validUntil: '2028-01-14',
      entries: 'MULT',
      controlNumber: `VN-${2026480 + idx * 73}`,
      issuingPost: `Consulate General • ${cName}`,
      remarks: `Status: ${v.status} • ReFirely Verified Pathway`,
    });
  });

  if (initialVisas.length === 0) {
    const targetName = userProfile.targetCountry || 'Portugal';
    const matchedTarget = allCountries.find(
      c => c.name.toLowerCase() === targetName.toLowerCase()
    );
    initialVisas.push({
      id: 'visa-sample-1',
      countryName: targetName,
      countryFlag: getWorldCountryFlag(targetName),
      visaType:
        matchedTarget?.visa?.retirementVisaName || 'D7 Passive Income & Retirement Visa',
      visaCategory: 'Retirement / Passive Income',
      validFrom: '2026-02-01',
      validUntil: '2028-02-01',
      entries: 'MULT',
      controlNumber: 'PT-D7-904821',
      issuingPost: `Consulate General of ${targetName}`,
      remarks: 'HOLDER AUTHORIZED FOR LONG-STAY RESIDENCY & MULTIPLE SCHENGEN ENTRIES',
    });
    initialVisas.push({
      id: 'visa-sample-2',
      countryName: 'Thailand',
      countryFlag: getWorldCountryFlag('Thailand'),
      visaType: 'Destination Thailand Visa (DTV 5-Year Multi-Entry)',
      visaCategory: 'Digital Nomad / Remote Work',
      validFrom: '2026-03-10',
      validUntil: '2031-03-09',
      entries: 'MULT',
      controlNumber: 'TH-DTV-558210',
      issuingPost: 'Royal Thai e-Visa Portal',
      remarks: '180 DAYS PER ENTRY • REMOTE WORK & WORKCATION PERMITTED',
    });
  }

  return {
    nationality: origin,
    passportType: 'regular',
    passportNumber: `RF${String((userProfile.signupNumber || 42) * 173 + 202600).slice(0, 7)}`,
    holderSurname: surname.toUpperCase(),
    holderGivenNames: givenNames.toUpperCase(),
    dateOfBirth: '1982-08-24',
    placeOfBirth: userProfile.originCity ? `${userProfile.originCity}, ${origin}` : origin,
    issueDate: '2025-01-10',
    expiryDate: '2035-01-09',
    issuingAuthority: spec.issuingAuthority,
    visas: initialVisas,
    stamps: preloadedStamps,
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================================
// CANVAS HELPERS FOR REAL FLAG DRAWING, BLURRED PII & LIGHT BACKDROP
// ============================================================================

export interface WebsitePassportFontFamilies {
  display: string;
  sans: string;
  mono: string;
  serif: string;
}

/**
 * Reads the active website typography variables (`--active-font-display`, `--active-font-sans`, `--active-font-mono`)
 * from `document.documentElement` (matching `src/index.css` and `FontThemeStudio.tsx`) so all Canvas 2D images
 * and Story/Reel videos use the exact same font styles as the live website.
 */
export function getWebsitePassportFonts(): WebsitePassportFontFamilies {
  const fallback: WebsitePassportFontFamilies = {
    display: '"Outfit", "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    sans: '"Figtree", "DM Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  };
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return fallback;
  }
  try {
    const styles = window.getComputedStyle(document.documentElement);
    const display = styles.getPropertyValue('--active-font-display').trim();
    const sans = styles.getPropertyValue('--active-font-sans').trim();
    const mono = styles.getPropertyValue('--active-font-mono').trim();
    return {
      display: display || fallback.display,
      sans: sans || fallback.sans,
      mono: mono || fallback.mono,
      serif: fallback.serif,
    };
  } catch {
    return fallback;
  }
}

function drawFlagBadgeOnCanvas(
  ctx: CanvasRenderingContext2D,
  countryName: string,
  flagImages: Record<string, HTMLImageElement | null>,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const img = flagImages[countryName];
  const fonts = getWebsitePassportFonts();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(3, h * 0.18));
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
  } else {
    // High-contrast fallback vector flag pill with ISO2 code
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(h * 0.55)}px ${fonts.sans}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getCountryIso2Code(countryName), x + w / 2, y + h / 2 + 1);
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.max(3, h * 0.18));
  ctx.stroke();
  ctx.restore();
}

/**
 * Shrinks font size down to `minFontPx` if needed so `text` fits inside `maxWidth`,
 * and cleanly truncates with an ellipsis (`…`) if still slightly wider at `minFontPx`.
 * Normalizes weight '900' to '800' (or '700' for JetBrains Mono) so the browser Canvas 2D engine
 * matches the exact loaded Google Font @font-face weights from index.html.
 */
function fitSingleLineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  initialFontPx: number,
  minFontPx: number,
  fontWeight: string,
  fontFamily: string
): { fittedText: string; fontPx: number; fontString: string } {
  const isMono = fontFamily.toLowerCase().includes('mono');
  const normalizedWeight =
    fontWeight === '900' || fontWeight === 'bold'
      ? isMono
        ? '700'
        : '800'
      : isMono && fontWeight === '800'
        ? '700'
        : fontWeight;

  const safeMaxW = Math.max(24, maxWidth);
  let px = Math.max(minFontPx, Math.round(initialFontPx));
  let fontStr = `${normalizedWeight} ${px}px ${fontFamily}`;
  ctx.font = fontStr;

  while (px > minFontPx && ctx.measureText(text).width > safeMaxW) {
    px -= 1;
    fontStr = `${normalizedWeight} ${px}px ${fontFamily}`;
    ctx.font = fontStr;
  }

  let fitted = text;
  if (ctx.measureText(fitted).width > safeMaxW) {
    while (fitted.length > 3 && ctx.measureText(`${fitted}…`).width > safeMaxW) {
      fitted = fitted.slice(0, -1);
    }
    fitted = `${fitted.trimEnd()}…`;
  }

  return { fittedText: fitted, fontPx: px, fontString: fontStr };
}

/**
 * Word-wraps `text` into lines that each fit strictly inside `maxWidth` using the active `ctx.font`.
 */
function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const safeMaxW = Math.max(40, maxWidth);
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= safeMaxW) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // Handle a single very long token if needed
      if (ctx.measureText(word).width > safeMaxW) {
        let chunk = word;
        while (chunk.length > 3 && ctx.measureText(`${chunk}…`).width > safeMaxW) {
          chunk = chunk.slice(0, -1);
        }
        currentLine = `${chunk}…`;
      } else {
        currentLine = word;
      }
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

/**
 * Renders the authentic ReFIREly Squircle Emblem (`/assets/aistudio/refirely-icon.png`) inside a
 * multi-colored gradient squircle border (Teal -> Indigo -> Amber), matching BrandLogo.tsx.
 */
function drawRefirelySquircleEmblemOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  flagImages: Record<string, HTMLImageElement | null>,
  alpha = 1
) {
  const iconImg = flagImages['__refirely_icon__'] || cachedRefirelyIconImg;
  const r = Math.max(4, Math.round(size * 0.28));
  const fonts = getWebsitePassportFonts();

  ctx.save();
  ctx.globalAlpha = alpha;

  const borderGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  borderGrad.addColorStop(0, '#2dd4bf');
  borderGrad.addColorStop(0.55, '#6366f1');
  borderGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = borderGrad;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, r);
  ctx.fill();

  const inset = Math.max(1.5, Math.round(size * 0.06));
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(
    x + inset,
    y + inset,
    size - inset * 2,
    size - inset * 2,
    Math.max(3, r - inset)
  );
  ctx.fill();

  if (iconImg && iconImg.complete && iconImg.naturalWidth > 0) {
    const pad = Math.max(2.5, Math.round(size * 0.13));
    ctx.drawImage(iconImg, x + pad, y + pad, size - pad * 2, size - pad * 2);
  } else {
    ctx.fillStyle = '#f97316';
    ctx.font = `800 ${Math.max(8, Math.round(size * 0.45))}px ${fonts.display}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('R', x + size / 2, y + size / 2 + 1);
  }

  ctx.restore();
}

/**
 * Renders a seamless, passport-foil integrated ReFIREly security seal pill inside passport cards,
 * visa stickers, and page corners using the official Refirely image (`/assets/aistudio/refirely-icon.png`)
 * and multi-colored `ReFIREly` wordmark in the website's active display & sans fonts.
 */
function drawRefirelySeamlessCardSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  rightEdgeX: number,
  topY: number,
  pillH: number,
  flagImages: Record<string, HTMLImageElement | null>,
  options?: {
    subLabel?: string;
    alpha?: number;
    bgColor?: string;
    borderColor?: string;
  }
): number {
  const fonts = getWebsitePassportFonts();
  const alpha = options?.alpha ?? 0.94;
  const subLabel = options?.subLabel ?? 'VERIFIED';
  const fontPx = Math.max(8, Math.round(pillH * 0.44));
  const subPx = Math.max(7, Math.round(pillH * 0.34));
  const iconSize = Math.max(14, Math.round(pillH - 6));

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${fontPx}px ${fonts.display}`;
  const wRe = ctx.measureText('Re').width;
  const wFire = ctx.measureText('FIRE').width;
  const wLy = ctx.measureText('ly').width;

  ctx.font = `700 ${subPx}px ${fonts.sans}`;
  const wSub = subLabel ? ctx.measureText(` • ${subLabel}`).width : 0;

  const textTotalW = wRe + wFire + wLy + wSub;
  const pillW = Math.round(iconSize + textTotalW + 16);
  const pillX = rightEdgeX - pillW;

  ctx.fillStyle = options?.bgColor ?? 'rgba(255, 253, 248, 0.92)';
  ctx.strokeStyle = options?.borderColor ?? 'rgba(20, 184, 166, 0.38)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(pillX, topY, pillW, pillH, Math.round(pillH * 0.36));
  ctx.fill();
  ctx.stroke();

  drawRefirelySquircleEmblemOnCanvas(
    ctx,
    pillX + 4,
    topY + Math.round((pillH - iconSize) / 2),
    iconSize,
    flagImages,
    1
  );

  let tx = pillX + 4 + iconSize + 5;
  const cy = topY + Math.round(pillH * 0.67);
  ctx.textAlign = 'left';
  ctx.font = `800 ${fontPx}px ${fonts.display}`;

  ctx.fillStyle = '#1e1b4b';
  ctx.fillText('Re', tx, cy);
  tx += wRe;

  ctx.fillStyle = '#ea580c';
  ctx.fillText('FIRE', tx, cy);
  tx += wFire;

  ctx.fillStyle = '#0d9488';
  ctx.fillText('ly', tx, cy);
  tx += wLy;

  if (subLabel) {
    ctx.font = `700 ${subPx}px ${fonts.sans}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText(` • ${subLabel}`, tx, cy);
  }

  ctx.restore();
  return pillW;
}

function drawBlurredOrClearValue(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  blurPersonalInfo: boolean,
  align: CanvasTextAlign = 'left',
  maxWidth?: number
) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;

  let displayText = text;
  if (maxWidth && maxWidth > 20) {
    while (
      displayText.length > 4 &&
      ctx.measureText(displayText).width > (blurPersonalInfo ? maxWidth - 10 : maxWidth)
    ) {
      displayText = displayText.slice(0, -1);
    }
  }

  if (blurPersonalInfo) {
    const metrics = ctx.measureText(displayText);
    const rawW = Math.max(46, metrics.width + 10);
    const w = maxWidth ? Math.min(maxWidth, rawW) : rawW;
    const rx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x - 3;
    // Frosted pill background bounded strictly within maxWidth
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.beginPath();
    ctx.roundRect(rx, y - 14, w, 19, 6);
    ctx.fill();

    // Draw blurred text inside so it looks authentically blurred
    ctx.filter = 'blur(5.2px)';
    ctx.fillStyle = color;
    ctx.fillText(displayText, x, y, maxWidth);
    ctx.filter = 'none';
  } else {
    ctx.fillText(displayText, x, y, maxWidth);
  }
  ctx.restore();
}

function drawLightPassportBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  // Luminous warm ivory-to-pastel-sky-and-amber gradient (100% light colored)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#fffdf7');
  bg.addColorStop(0.48, '#f4fbf9');
  bg.addColorStop(1, '#fef7e6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft decorative pastel glows
  const glow1 = ctx.createRadialGradient(w * 0.85, h * 0.15, 10, w * 0.85, h * 0.15, w * 0.45);
  glow1.addColorStop(0, 'rgba(20, 184, 166, 0.12)');
  glow1.addColorStop(1, 'rgba(20, 184, 166, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.15, h * 0.85, 10, w * 0.15, h * 0.85, w * 0.45);
  glow2.addColorStop(0, 'rgba(245, 158, 11, 0.13)');
  glow2.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // Subtle passport guilloché security rings
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 145, 75, 0.11)';
  ctx.lineWidth = 1.2;
  for (let r = 120; r < Math.max(w, h) * 0.7; r += 75) {
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Top & bottom rainbow accent bar
  const barGrad = ctx.createLinearGradient(0, 0, w, 0);
  barGrad.addColorStop(0, '#0d9488');
  barGrad.addColorStop(0.5, '#4f46e5');
  barGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, w, Math.max(6, Math.round(h * 0.008)));
}

function drawNationalCrestOnCanvas(
  ctx: CanvasRenderingContext2D,
  iso3: string,
  foilHex: string,
  cx: number,
  cy: number,
  radius: number,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = foilHex;
  ctx.fillStyle = foilHex;

  if (iso3 === 'IND') {
    const emblemImg = cachedIndianEmblemGoldImg;
    if (emblemImg && emblemImg.complete && emblemImg.naturalWidth > 0) {
      // Draw the official original State Emblem of India image preserving its exact 960:1530 aspect ratio
      const aspect = emblemImg.naturalWidth / emblemImg.naturalHeight;
      const drawH = radius * 2.18;
      const drawW = drawH * aspect;
      const drawX = cx - drawW / 2;
      const drawY = cy - drawH / 2;

      const isLightPaperCrest = foilHex === '#b45309' || foilHex === '#d97706';
      if (isLightPaperCrest) {
        ctx.shadowColor = 'rgba(120, 53, 15, 0.42)';
        ctx.shadowBlur = Math.max(2, radius * 0.08);
        ctx.shadowOffsetY = 1;
        if ('filter' in ctx) {
          ctx.filter = 'brightness(0.82) contrast(1.22) saturate(1.35)';
        }
      } else {
        ctx.shadowColor = 'rgba(245, 158, 11, 0.35)';
        ctx.shadowBlur = Math.max(3, radius * 0.14);
        ctx.shadowOffsetY = 1.5;
      }

      ctx.drawImage(emblemImg, drawX, drawY, drawW, drawH);
      if ('filter' in ctx) {
        ctx.filter = 'none';
      }
      ctx.restore();
      return;
    }
  }

  // Outer dashed ring
  ctx.lineWidth = Math.max(1.5, radius * 0.045);
  ctx.setLineDash([Math.max(4, radius * 0.1), Math.max(2, radius * 0.05)]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Middle ring
  ctx.lineWidth = Math.max(1.2, radius * 0.032);
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2);
  ctx.stroke();

  // Sunburst rays
  ctx.lineWidth = Math.max(1, radius * 0.025);
  for (let a = 0; a < 360; a += 22.5) {
    const rad = (a * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * (radius * 0.44), cy + Math.sin(rad) * (radius * 0.44));
    ctx.lineTo(cx + Math.cos(rad) * (radius * 0.78), cy + Math.sin(rad) * (radius * 0.78));
    ctx.stroke();
  }

  // Center medallion
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = foilHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fonts = getWebsitePassportFonts();
  ctx.font = `700 ${Math.max(11, Math.round(radius * 0.36))}px ${fonts.mono}`;
  ctx.fillText(iso3, cx, cy + 1);
  ctx.restore();
}

/**
 * Draws the realistic Open 2-Page Passport Booklet Frame on canvas:
 * - Outer leatherette cover jacket rim with gold-stitched perimeter seam
 * - Stacked cream paper page-edge ridges on left and right sides
 * - Left page and Right page surfaces (or Front Cover on Left + Inside Page on Right when leftIsFrontCover = true)
 * - Natural 3D Center Hinge (curved paper-gutter shadow, specular highlight, woven headbands & 14 saddle-stitch threads)
 */
function drawOpenBookletSpreadFrameOnCanvas(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  leftIsFrontCover = false
): {
  leftPage: { x: number; y: number; w: number; h: number };
  rightPage: { x: number; y: number; w: number; h: number };
  centerX: number;
} {
  const coverThemeKey = resolveCoverTheme(
    passport.nationality,
    passport.passportType,
    passport.coverThemeOverride
  );
  const coverPalette = COVER_THEME_PALETTES[coverThemeKey];
  const [r, g, b] = coverPalette.pdfRgb;

  const rimPad = Math.max(8, Math.round(Math.min(bw, bh) * 0.018));
  const stackPad = Math.max(4, Math.round(bw * 0.006));

  // 1. Outer Leatherette Passport Cover Jacket Rim with soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(38, 24, 10, 0.24)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;

  const jacketGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  jacketGrad.addColorStop(
    0,
    `rgb(${Math.min(255, r + 18)}, ${Math.min(255, g + 18)}, ${Math.min(255, b + 18)})`
  );
  jacketGrad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
  jacketGrad.addColorStop(
    1,
    `rgb(${Math.max(0, r - 24)}, ${Math.max(0, g - 24)}, ${Math.max(0, b - 24)})`
  );

  ctx.fillStyle = jacketGrad;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 22);
  ctx.fill();
  ctx.restore();

  // Gold-stitched dashed perimeter seam on the leatherette jacket rim
  ctx.save();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.roundRect(bx + 5, by + 5, bw - 10, bh - 10, 18);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 2. Stacked Cream Paper Page-Edge Ridges inside the jacket
  const innerX = bx + rimPad;
  const innerY = by + rimPad;
  const innerW = bw - rimPad * 2;
  const innerH = bh - rimPad * 2;

  const stackGrad = ctx.createLinearGradient(innerX, innerY, innerX + innerW, innerY);
  stackGrad.addColorStop(0, '#d6c399');
  stackGrad.addColorStop(0.03, '#f5ecd7');
  stackGrad.addColorStop(0.97, '#f5ecd7');
  stackGrad.addColorStop(1, '#d6c399');
  ctx.fillStyle = stackGrad;
  ctx.beginPath();
  ctx.roundRect(innerX, innerY, innerW, innerH, 15);
  ctx.fill();

  const pagesX = innerX + stackPad;
  const pagesY = innerY + 2;
  const pagesW = innerW - stackPad * 2;
  const pagesH = innerH - 4;
  const halfW = Math.floor(pagesW / 2);
  const centerX = pagesX + halfW;

  const leftRect = { x: pagesX, y: pagesY, w: halfW, h: pagesH };
  const rightRect = { x: centerX, y: pagesY, w: pagesW - halfW, h: pagesH };

  // 3A. Left Page Surface (either Front Cover or Cream Security Paper)
  if (leftIsFrontCover) {
    const coverGrad = ctx.createLinearGradient(
      leftRect.x,
      leftRect.y,
      leftRect.x + leftRect.w,
      leftRect.y + leftRect.h
    );
    coverGrad.addColorStop(
      0,
      `rgb(${Math.min(255, r + 20)}, ${Math.min(255, g + 20)}, ${Math.min(255, b + 20)})`
    );
    coverGrad.addColorStop(0.55, `rgb(${r}, ${g}, ${b})`);
    coverGrad.addColorStop(
      1,
      `rgb(${Math.max(0, r - 20)}, ${Math.max(0, g - 20)}, ${Math.max(0, b - 20)})`
    );
    ctx.fillStyle = coverGrad;
    ctx.beginPath();
    ctx.roundRect(leftRect.x, leftRect.y, leftRect.w, leftRect.h, [13, 0, 0, 13]);
    ctx.fill();

    // Left cover spine band
    ctx.fillStyle =
      coverThemeKey === 'white' ? 'rgba(148, 163, 184, 0.32)' : 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.roundRect(leftRect.x, leftRect.y, Math.max(12, leftRect.w * 0.045), leftRect.h, [
      13,
      0,
      0,
      13,
    ]);
    ctx.fill();
  } else {
    const leftPaper = ctx.createLinearGradient(
      leftRect.x,
      leftRect.y,
      leftRect.x + leftRect.w,
      leftRect.y + leftRect.h
    );
    leftPaper.addColorStop(0, '#fffdf9');
    leftPaper.addColorStop(0.65, '#faf4e6');
    leftPaper.addColorStop(1, '#f2e8cf');
    ctx.fillStyle = leftPaper;
    ctx.beginPath();
    ctx.roundRect(leftRect.x, leftRect.y, leftRect.w, leftRect.h, [13, 0, 0, 13]);
    ctx.fill();
  }

  // 3B. Right Page Surface (Cream Security Paper)
  const rightPaper = ctx.createLinearGradient(
    rightRect.x,
    rightRect.y,
    rightRect.x + rightRect.w,
    rightRect.y + rightRect.h
  );
  rightPaper.addColorStop(0, '#fffdf9');
  rightPaper.addColorStop(0.65, '#faf5e8');
  rightPaper.addColorStop(1, '#f3ead3');
  ctx.fillStyle = rightPaper;
  ctx.beginPath();
  ctx.roundRect(rightRect.x, rightRect.y, rightRect.w, rightRect.h, [0, 13, 13, 0]);
  ctx.fill();

  // Outer amber paper border around the joined 2-page spread
  ctx.strokeStyle = 'rgba(217, 169, 78, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(pagesX, pagesY, pagesW, pagesH, 13);
  ctx.stroke();

  // 4. Natural 3D Center Hinge / Spine Gutter Curvature + Saddle-Stitch Threading
  const gutterHalfW = Math.max(24, Math.round(halfW * 0.12));

  // Left page curved gutter roll shadow
  const leftGutter = ctx.createLinearGradient(centerX - gutterHalfW, 0, centerX, 0);
  leftGutter.addColorStop(0, 'rgba(255, 253, 248, 0)');
  leftGutter.addColorStop(0.28, 'rgba(255, 255, 255, 0.25)');
  leftGutter.addColorStop(0.64, 'rgba(145, 102, 42, 0.07)');
  leftGutter.addColorStop(0.88, 'rgba(75, 42, 14, 0.19)');
  leftGutter.addColorStop(1, 'rgba(35, 18, 5, 0.36)');
  ctx.fillStyle = leftGutter;
  ctx.fillRect(centerX - gutterHalfW, pagesY, gutterHalfW, pagesH);

  // Right page curved gutter roll shadow + specular paper arch highlight
  const rightGutter = ctx.createLinearGradient(centerX + gutterHalfW, 0, centerX, 0);
  rightGutter.addColorStop(0, 'rgba(255, 253, 248, 0)');
  rightGutter.addColorStop(0.32, 'rgba(255, 255, 255, 0.44)');
  rightGutter.addColorStop(0.65, 'rgba(145, 102, 42, 0.08)');
  rightGutter.addColorStop(0.89, 'rgba(75, 42, 14, 0.21)');
  rightGutter.addColorStop(1, 'rgba(35, 18, 5, 0.38)');
  ctx.fillStyle = rightGutter;
  ctx.fillRect(centerX, pagesY, gutterHalfW, pagesH);

  // Central recessed fold crease channel
  ctx.fillStyle = 'rgba(28, 14, 4, 0.62)';
  ctx.fillRect(centerX - 1.5, pagesY, 3, pagesH);

  // Top & bottom woven headband / tailband cloth tabs tucked into spine
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(centerX - 5, pagesY - 4, 10, 8, 2);
  ctx.roundRect(centerX - 5, pagesY + pagesH - 4, 10, 8, 2);
  ctx.fill();

  // 14 Saddle-Stitch sewing thread segments & tiny needle pinholes along the center fold
  const stitchCount = 14;
  const usableSpineH = pagesH - 28;
  const stitchStep = usableSpineH / stitchCount;
  for (let i = 0; i < stitchCount; i++) {
    const sy = pagesY + 14 + i * stitchStep;
    // Needle pinhole dot
    ctx.fillStyle = 'rgba(24, 12, 4, 0.85)';
    ctx.beginPath();
    ctx.arc(centerX, sy, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Taut cream/gold sewing thread segment
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(centerX - 0.9, sy + 2.5, 1.8, Math.max(6, stitchStep * 0.55), 1);
    ctx.fill();
  }

  return { leftPage: leftRect, rightPage: rightRect, centerX };
}

/**
 * Draws a single open passport page inside the leatherette cover jacket rim with a left spine hinge
 * (used for lower showcase panels or single-page portrait views).
 */
function drawSingleBookletPageInJacketOnCanvas(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  bx: number,
  by: number,
  bw: number,
  bh: number
): { x: number; y: number; w: number; h: number } {
  const coverThemeKey = resolveCoverTheme(
    passport.nationality,
    passport.passportType,
    passport.coverThemeOverride
  );
  const coverPalette = COVER_THEME_PALETTES[coverThemeKey];
  const [r, g, b] = coverPalette.pdfRgb;
  const rimPad = Math.max(7, Math.round(Math.min(bw, bh) * 0.018));

  ctx.save();
  ctx.shadowColor = 'rgba(38, 24, 10, 0.2)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;

  const jacketGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  jacketGrad.addColorStop(
    0,
    `rgb(${Math.min(255, r + 18)}, ${Math.min(255, g + 18)}, ${Math.min(255, b + 18)})`
  );
  jacketGrad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
  jacketGrad.addColorStop(
    1,
    `rgb(${Math.max(0, r - 22)}, ${Math.max(0, g - 22)}, ${Math.max(0, b - 22)})`
  );
  ctx.fillStyle = jacketGrad;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 20);
  ctx.fill();
  ctx.restore();

  const px = bx + rimPad;
  const py = by + rimPad;
  const pw = bw - rimPad * 2;
  const ph = bh - rimPad * 2;

  const paperGrad = ctx.createLinearGradient(px, py, px + pw, py + ph);
  paperGrad.addColorStop(0, '#fffdf9');
  paperGrad.addColorStop(0.6, '#faf5e8');
  paperGrad.addColorStop(1, '#f2e8cf');
  ctx.fillStyle = paperGrad;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 14);
  ctx.fill();

  ctx.strokeStyle = 'rgba(217, 169, 78, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle left spine gutter shadow + saddle-stitch thread along left edge
  const leftGutter = ctx.createLinearGradient(px, 0, px + Math.min(34, pw * 0.07), 0);
  leftGutter.addColorStop(0, 'rgba(35, 18, 5, 0.26)');
  leftGutter.addColorStop(0.45, 'rgba(145, 102, 42, 0.07)');
  leftGutter.addColorStop(1, 'rgba(255, 253, 248, 0)');
  ctx.fillStyle = leftGutter;
  ctx.fillRect(px, py, Math.min(34, pw * 0.07), ph);

  return { x: px, y: py, w: pw, h: ph };
}

/**
 * Renders the Foil-Stamped Front Passport Cover content inside a page rectangle.
 */
function drawFrontCoverContentInPage(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  rect: { x: number; y: number; w: number; h: number }
) {
  const spec = getPassportSpecForNationality(passport.nationality);
  const coverThemeKey = resolveCoverTheme(
    passport.nationality,
    passport.passportType,
    passport.coverThemeOverride
  );
  const coverPalette = COVER_THEME_PALETTES[coverThemeKey];
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;

  const pad = Math.max(14, Math.round(rect.w * 0.06));
  const fx = rect.x + pad + Math.round(rect.w * 0.02);
  const fy = rect.y + pad;
  const fw = rect.w - pad * 2 - Math.round(rect.w * 0.02);
  const fh = rect.h - pad * 2;
  const cx = fx + fw / 2;

  // Inner Gold Foil Frame
  ctx.save();
  ctx.strokeStyle = coverPalette.foilAccentHex;
  ctx.lineWidth = Math.max(1.8, rect.w * 0.006);
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.stroke();

  // Official Country Flag at top
  const flagW = Math.max(28, Math.round(fw * 0.16));
  const flagH = Math.round(flagW * 0.68);
  drawFlagBadgeOnCanvas(
    ctx,
    passport.nationality,
    flagImages,
    cx - flagW / 2,
    fy + Math.round(fh * 0.055),
    flagW,
    flagH
  );

  const fonts = getWebsitePassportFonts();
  const isWhiteCover = coverThemeKey === 'white';

  // Class subtitle
  ctx.fillStyle = isWhiteCover ? 'rgba(146, 64, 14, 0.88)' : 'rgba(253, 230, 138, 0.88)';
  ctx.textAlign = 'center';
  const coverClsFit = fitSingleLineText(
    ctx,
    typeMeta.coverLabel.split('•')[0].trim().toUpperCase(),
    fw * 0.88,
    Math.max(9, Math.round(fw * 0.029)),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(coverClsFit.fittedText, cx, fy + Math.round(fh * 0.175));

  // Sovereign Country Title (matches website display font, never clipped)
  ctx.fillStyle = coverPalette.foilAccentHex;
  const sovFit = fitSingleLineText(
    ctx,
    spec.sovereignHeader,
    fw * 0.88,
    Math.max(12, Math.round(fw * 0.052)),
    9,
    '800',
    fonts.display
  );
  ctx.fillText(sovFit.fittedText, cx, fy + Math.round(fh * 0.235));

  if (spec.subHeader) {
    ctx.fillStyle = isWhiteCover ? 'rgba(146, 64, 14, 0.9)' : 'rgba(253, 230, 138, 0.85)';
    const subFit = fitSingleLineText(
      ctx,
      spec.subHeader,
      fw * 0.86,
      Math.max(9, Math.round(fw * 0.03)),
      7,
      '700',
      fonts.sans
    );
    ctx.fillText(subFit.fittedText, cx, fy + Math.round(fh * 0.28));
  }

  // Gold Foil National Crest Emblem in Center
  drawNationalCrestOnCanvas(
    ctx,
    spec.iso3,
    coverPalette.foilAccentHex,
    cx,
    fy + Math.round(fh * 0.51),
    Math.round(Math.min(fw, fh) * 0.21)
  );

  // Passport Class Label (clean gold hairline rule instead of heavy box)
  const pillW = Math.min(fw * 0.82, Math.max(120, fw * 0.68));
  const pillH = Math.max(20, Math.round(fh * 0.052));
  const pillY = fy + Math.round(fh * 0.725);
  ctx.fillStyle = isWhiteCover ? 'rgba(245, 158, 11, 0.1)' : 'rgba(0, 0, 0, 0.22)';
  ctx.strokeStyle = isWhiteCover ? 'rgba(180, 83, 9, 0.45)' : 'rgba(253, 224, 71, 0.42)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, pillY, pillW, pillH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isWhiteCover ? '#92400e' : '#fde68a';
  const clsLabelFit = fitSingleLineText(
    ctx,
    typeMeta.label.toUpperCase(),
    pillW - 14,
    Math.max(8, Math.round(fw * 0.027)),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(clsLabelFit.fittedText, cx, pillY + Math.round(pillH * 0.68));

  // PASSPORT Title (matches website display heading font)
  ctx.fillStyle = coverPalette.foilAccentHex;
  const passTitleFit = fitSingleLineText(
    ctx,
    'PASSPORT',
    fw * 0.84,
    Math.max(15, Math.round(fw * 0.076)),
    12,
    '800',
    fonts.display
  );
  ctx.fillText(passTitleFit.fittedText, cx, fy + Math.round(fh * 0.855));

  // Biometric e-Passport Chip Symbol
  const chipW = Math.max(22, Math.round(fw * 0.12));
  const chipH = Math.round(chipW * 0.62);
  const chipY = fy + Math.round(fh * 0.895);
  ctx.strokeStyle = coverPalette.foilAccentHex;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - chipW / 2, chipY, chipW, chipH, 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, chipY + chipH / 2, chipH * 0.28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

interface PassportMobilityStatsSummary {
  totalCountriesVisited: number;
  totalStampsCount: number;
  activeVisasCount: number;
  totalDaysLogged: number;
  avgStayDays: number;
  primaryHaven: string;
  primaryPathway: string;
  uniqueCountriesList: string[];
}

function computePassportMobilityStatistics(
  passport: DigitalPassportData
): PassportMobilityStatsSummary {
  const uniqueSet = new Set<string>();
  passport.stamps.forEach(s => {
    if (s.countryName?.trim()) uniqueSet.add(s.countryName.trim());
  });
  passport.visas.forEach(v => {
    if (v.countryName?.trim()) uniqueSet.add(v.countryName.trim());
  });

  let totalDaysLogged = 0;
  passport.stamps.forEach(s => {
    const startMs = Date.parse(s.entryDate);
    const endMs = s.exitDate ? Date.parse(s.exitDate) : Number.NaN;
    if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs) {
      const diffDays = Math.max(1, Math.round((endMs - startMs) / 86400000));
      totalDaysLogged += diffDays;
    } else {
      totalDaysLogged += 21;
    }
  });
  if (totalDaysLogged === 0 && passport.stamps.length > 0) {
    totalDaysLogged = passport.stamps.length * 21;
  }

  const uniqueCountriesList = Array.from(uniqueSet);
  const totalCountriesVisited = Math.max(
    uniqueCountriesList.length,
    passport.stamps.length
  );
  const avgStayDays =
    passport.stamps.length > 0
      ? Math.max(1, Math.round(totalDaysLogged / passport.stamps.length))
      : 0;

  return {
    totalCountriesVisited,
    totalStampsCount: passport.stamps.length,
    activeVisasCount: passport.visas.length,
    totalDaysLogged,
    avgStayDays,
    primaryHaven:
      passport.visas[0]?.countryName ||
      passport.stamps[0]?.countryName ||
      passport.nationality,
    primaryPathway:
      passport.visas[0]?.visaCategory || 'Global Mobility & Haven Corridor',
    uniqueCountriesList,
  };
}

/**
 * Renders an authentic closed single passport booklet cover in ICAO ID-3 proportions,
 * complete with subtle right-edge cream page thickness, left bookbinding spine crease,
 * gold-stitched perimeter detail, and foil-stamped national crest.
 */
function drawClosedPassportCoverOnCanvas(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  bx: number,
  by: number,
  bw: number,
  bh: number
) {
  const coverThemeKey = resolveCoverTheme(
    passport.nationality,
    passport.passportType,
    passport.coverThemeOverride
  );
  const coverPalette = COVER_THEME_PALETTES[coverThemeKey];
  const [r, g, b] = coverPalette.pdfRgb;
  const isWhiteCover = coverThemeKey === 'white';

  const pageRim = Math.max(5, Math.round(bw * 0.016));
  const coverW = bw - pageRim;

  ctx.save();

  // 1. Soft physical ambient shadow beneath closed passport
  ctx.shadowColor = 'rgba(28, 19, 8, 0.24)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 14;

  // Stacked cream page-block peeking out along the right and bottom edge
  const pageBlockGrad = ctx.createLinearGradient(bx + coverW - 4, by, bx + bw, by);
  pageBlockGrad.addColorStop(0, '#d6c399');
  pageBlockGrad.addColorStop(0.55, '#f6eedc');
  pageBlockGrad.addColorStop(1, '#e5d5b3');
  ctx.fillStyle = pageBlockGrad;
  ctx.beginPath();
  ctx.roundRect(bx + 6, by + 4, bw - 6, bh - 4, [6, 18, 18, 6]);
  ctx.fill();
  ctx.restore();

  // Subtle horizontal page-edge lines along right stack
  ctx.save();
  ctx.strokeStyle = 'rgba(160, 128, 72, 0.35)';
  ctx.lineWidth = 1;
  for (let offset = 1; offset < pageRim; offset += 2) {
    ctx.beginPath();
    ctx.moveTo(bx + coverW + offset, by + 16);
    ctx.lineTo(bx + coverW + offset, by + bh - 16);
    ctx.stroke();
  }

  // 2. Main leatherette front cover body
  const coverGrad = ctx.createLinearGradient(bx, by, bx + coverW, by + bh);
  coverGrad.addColorStop(
    0,
    `rgb(${Math.min(255, r + 20)}, ${Math.min(255, g + 20)}, ${Math.min(255, b + 20)})`
  );
  coverGrad.addColorStop(0.55, `rgb(${r}, ${g}, ${b})`);
  coverGrad.addColorStop(
    1,
    `rgb(${Math.max(0, r - 24)}, ${Math.max(0, g - 24)}, ${Math.max(0, b - 24)})`
  );
  ctx.fillStyle = coverGrad;
  ctx.beginPath();
  ctx.roundRect(bx, by, coverW, bh - 3, [8, 18, 18, 8]);
  ctx.fill();

  // Outer cover rim stroke (especially helpful for white official passports)
  ctx.strokeStyle = isWhiteCover ? 'rgba(148, 163, 184, 0.55)' : 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 3. Left bookbinding spine band + realistic vertical hinge groove
  const spineW = Math.max(14, Math.round(coverW * 0.055));
  ctx.fillStyle = isWhiteCover ? 'rgba(148, 163, 184, 0.24)' : 'rgba(0, 0, 0, 0.26)';
  ctx.beginPath();
  ctx.roundRect(bx, by, spineW, bh - 3, [8, 0, 0, 8]);
  ctx.fill();

  // Subtle vertical specular groove along the bookbinding hinge
  ctx.fillStyle = isWhiteCover ? 'rgba(255, 255, 255, 0.6)' : 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(bx + spineW, by + 4, 1.5, bh - 11);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fillRect(bx + spineW - 1.5, by + 4, 1.5, bh - 11);

  ctx.restore();

  // 4. Foil-stamped national cover artwork optically centered on the front face
  const faceX = bx + Math.round(spineW * 0.6);
  const faceW = coverW - Math.round(spineW * 0.6);
  drawFrontCoverContentInPage(ctx, passport, flagImages, {
    x: faceX,
    y: by,
    w: faceW,
    h: bh - 3,
  });
}

/**
 * Draws a crisp editorial warm-ivory stationery card surface with soft ambient shadow
 * and delicate gold-stone hairline border.
 */
function drawEditorialCardSurface(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 20
) {
  ctx.save();
  ctx.shadowColor = 'rgba(30, 41, 59, 0.07)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fffefb');
  grad.addColorStop(1, '#faf5ea');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(180, 145, 85, 0.34)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a clean 4-column unboxed editorial KPI strip separated by hairline vertical rules.
 * Used once per Slide 1 to present global mobility metrics with zero pill clutter.
 */
function drawMobilityKpiRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  stats: PassportMobilityStatsSummary,
  fonts: WebsitePassportFontFamilies
) {
  const items = [
    { value: String(stats.totalCountriesVisited), label: 'COUNTRIES', color: '#0f766e' },
    { value: String(stats.totalStampsCount), label: 'STAMPS', color: '#b45309' },
    { value: String(stats.activeVisasCount), label: 'ACTIVE VISAS', color: '#3730a3' },
    { value: String(stats.totalDaysLogged), label: 'DAYS ABROAD', color: '#0f172a' },
  ];

  const colW = w / items.length;
  const numPx = Math.max(20, Math.min(44, Math.round(Math.min(colW * 0.34, h * 0.50))));
  const lblPx = Math.max(9, Math.min(13, Math.round(Math.min(colW * 0.085, h * 0.16))));
  const numY = y + Math.round(h * 0.50);
  const lblY = y + Math.round(h * 0.82);

  ctx.save();
  items.forEach((item, idx) => {
    const cx = x + colW * idx + colW / 2;

    if (idx > 0) {
      const divX = Math.round(x + colW * idx);
      ctx.strokeStyle = 'rgba(180, 145, 85, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(divX, y + Math.round(h * 0.14));
      ctx.lineTo(divX, y + Math.round(h * 0.86));
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = item.color;
    const valFit = fitSingleLineText(
      ctx,
      item.value,
      colW - 14,
      numPx,
      14,
      '800',
      fonts.display
    );
    ctx.fillText(valFit.fittedText, cx, numY);

    ctx.fillStyle = '#64748b';
    const lblFit = fitSingleLineText(
      ctx,
      item.label,
      colW - 10,
      lblPx,
      7,
      '800',
      fonts.sans
    );
    ctx.fillText(lblFit.fittedText, cx, lblY);
  });
  ctx.restore();
}

/**
 * Draws a crisp, deduplicated Visited Destinations Flag Directory (appears ONCE on Slide 1).
 */
function drawDestinationsFlagDirectory(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  passport: DigitalPassportData,
  stats: PassportMobilityStatsSummary,
  flagImages: Record<string, HTMLImageElement | null>,
  fonts: WebsitePassportFontFamilies,
  opts: { cols: number; maxRows: number; showMetaTag?: boolean }
) {
  const { cols, maxRows, showMetaTag = false } = opts;
  const countries = stats.uniqueCountriesList;
  if (countries.length === 0 || h < 34) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `600 13px ${fonts.sans}`;
    ctx.fillText(
      'Log immigration stamps or active visas to showcase visited destinations here.',
      x,
      y + 22
    );
    ctx.restore();
    return;
  }

  // Build lookup of latest stamp year or visa badge per country
  const countryMetaMap = new Map<string, string>();
  passport.stamps.forEach(st => {
    const key = st.countryName.trim().toLowerCase();
    const yr = st.entryDate?.slice(0, 4);
    if (yr && !countryMetaMap.has(key)) {
      countryMetaMap.set(key, yr);
    }
  });
  passport.visas.forEach(v => {
    const key = v.countryName.trim().toLowerCase();
    if (!countryMetaMap.has(key)) {
      countryMetaMap.set(key, 'VISA');
    }
  });

  const colGap = Math.max(8, Math.round(w * 0.018));
  const rowGap = Math.max(8, Math.round(h * 0.065));
  const maxSlots = cols * maxRows;
  const actualRows = Math.max(1, Math.min(maxRows, Math.ceil(countries.length / cols)));
  const cellW = Math.floor((w - colGap * (cols - 1)) / cols);
  const rawCellH = Math.floor((h - rowGap * (actualRows - 1)) / actualRows);
  const cellH = Math.max(28, Math.min(58, rawCellH));

  const hasOverflow = countries.length > maxSlots;
  const visibleCountries = hasOverflow
    ? countries.slice(0, maxSlots - 1)
    : countries.slice(0, maxSlots);

  ctx.save();
  visibleCountries.forEach((countryName, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = x + col * (cellW + colGap);
    const cy = y + row * (cellH + rowGap);
    if (cy + cellH > y + h + 2) return;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(180, 145, 85, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cellW, cellH, Math.min(11, Math.round(cellH * 0.25)));
    ctx.fill();
    ctx.stroke();

    const padInner = Math.max(8, Math.round(cellH * 0.24));
    const flagH = Math.max(12, Math.min(24, Math.round(cellH * 0.46)));
    const flagW = Math.round(flagH * 1.46);
    drawFlagBadgeOnCanvas(
      ctx,
      countryName,
      flagImages,
      cx + padInner,
      cy + Math.round((cellH - flagH) / 2),
      flagW,
      flagH
    );

    const metaTag = showMetaTag ? countryMetaMap.get(countryName.trim().toLowerCase()) || '' : '';
    let metaW = 0;
    if (metaTag && cellW >= 180) {
      const metaPx = Math.max(9, Math.min(11, Math.round(cellH * 0.24)));
      ctx.font = `700 ${metaPx}px ${fonts.mono}`;
      metaW = ctx.measureText(metaTag).width + 10;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(metaTag, cx + cellW - padInner, cy + Math.round(cellH * 0.62));
    }

    const nameX = cx + padInner + flagW + Math.max(7, Math.round(cellH * 0.18));
    const nameAvailW = Math.max(40, cellW - (nameX - cx) - padInner - metaW);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    const cFit = fitSingleLineText(
      ctx,
      countryName,
      nameAvailW,
      Math.max(10, Math.min(15, Math.round(cellH * 0.31))),
      8,
      '700',
      fonts.sans
    );
    ctx.fillText(cFit.fittedText, nameX, cy + Math.round(cellH * 0.62));
  });

  if (hasOverflow) {
    const remainingCount = countries.length - visibleCountries.length;
    const idx = visibleCountries.length;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = x + col * (cellW + colGap);
    const cy = y + row * (cellH + rowGap);

    ctx.fillStyle = 'rgba(15, 118, 110, 0.08)';
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cellW, cellH, Math.min(11, Math.round(cellH * 0.25)));
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f766e';
    const moreFit = fitSingleLineText(
      ctx,
      `+${remainingCount} More Countries`,
      cellW - 14,
      Math.max(10, Math.min(14, Math.round(cellH * 0.3))),
      8,
      '800',
      fonts.sans
    );
    ctx.fillText(moreFit.fittedText, cx + cellW / 2, cy + Math.round(cellH * 0.62));
  }
  ctx.restore();
}

/**
 * Draws the Holder Identity & Document Credentials Dossier adjacent to the closed Passport Cover
 * on vertical/square/story Slide 1 layouts. Contains ONLY holder & document identity metadata —
 * zero mobility stats and zero destination lists (which live exclusively in the complementary lower panel).
 */
function drawHolderCredentialDossierCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  passport: DigitalPassportData,
  spec: NationalityPassportSpec,
  flagImages: Record<string, HTMLImageElement | null>,
  blurPersonalInfo: boolean,
  fonts: WebsitePassportFontFamilies
) {
  drawEditorialCardSurface(ctx, x, y, w, h, 20);

  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;
  const padX = Math.max(22, Math.round(w * 0.056));
  const padY = Math.max(22, Math.round(h * 0.052));
  const ix = x + padX;
  const iw = w - padX * 2;
  let iy = y + padY;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
  ctx.clip();

  // 1. Nationality Flag + Eyebrow
  const flagH = Math.max(18, Math.min(26, Math.round(h * 0.044)));
  const flagW = Math.round(flagH * 1.48);
  drawFlagBadgeOnCanvas(ctx, passport.nationality, flagImages, ix, iy, flagW, flagH);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#92400e';
  const eyeFit = fitSingleLineText(
    ctx,
    `${passport.nationality.toUpperCase()}  ·  ${typeMeta.label.toUpperCase()}`,
    iw - flagW - 12,
    Math.max(11, Math.min(13, Math.round(w * 0.024))),
    9,
    '800',
    fonts.sans
  );
  ctx.fillText(eyeFit.fittedText, ix + flagW + 10, iy + Math.round(flagH * 0.78));
  iy += flagH + Math.round(h * 0.042);

  // 2. Prominent Holder Full Name (1–2 lines, never clipped)
  const fullName = `${passport.holderGivenNames} ${passport.holderSurname}`.trim().toUpperCase();
  let namePx = Math.max(24, Math.min(40, Math.round(Math.min(w * 0.072, h * 0.076))));
  ctx.font = `800 ${namePx}px ${fonts.display}`;
  let nameLines = wrapTextLines(ctx, fullName, iw);
  while (nameLines.length > 2 && namePx > 18) {
    namePx -= 2;
    ctx.font = `800 ${namePx}px ${fonts.display}`;
    nameLines = wrapTextLines(ctx, fullName, iw);
  }
  const lineStep = Math.round(namePx * 1.14);
  ctx.fillStyle = '#0f172a';
  nameLines.slice(0, 2).forEach((ln, idx) => {
    ctx.fillText(ln, ix, iy + namePx + idx * lineStep);
  });
  iy += namePx + (Math.min(2, nameLines.length) - 1) * lineStep + Math.round(h * 0.022);

  // 3. Issuing Authority Subtitle
  ctx.fillStyle = '#64748b';
  const authFit = fitSingleLineText(
    ctx,
    `Issuing Authority: ${passport.issuingAuthority}`,
    iw,
    Math.max(11, Math.min(15, Math.round(w * 0.026))),
    9,
    '600',
    fonts.sans
  );
  ctx.fillText(authFit.fittedText, ix, iy + 13);
  iy += Math.round(h * 0.056);

  // Hairline Divider
  ctx.strokeStyle = 'rgba(180, 145, 85, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + iw, iy);
  ctx.stroke();
  iy += Math.round(h * 0.05);

  // 4. Clean 2x2 Unboxed Document Credentials Grid (zero heavy bordered boxes)
  const credColGap = 20;
  const credColW = Math.floor((iw - credColGap) / 2);
  const credRowH = Math.max(50, Math.round(h * 0.13));

  const credentials = [
    {
      label: 'PASSPORT NO.',
      val: passport.passportNumber,
      color: '#0f172a',
      blur: blurPersonalInfo,
      mono: true,
    },
    {
      label: 'DOCUMENT STANDARD',
      val: `ICAO ID-3 · ${spec.iso3}`,
      color: '#0f766e',
      blur: false,
      mono: true,
    },
    {
      label: 'DATE OF ISSUE',
      val: passport.issueDate,
      color: '#334155',
      blur: false,
      mono: true,
    },
    {
      label: 'VALID UNTIL',
      val: passport.expiryDate,
      color: '#065f46',
      blur: false,
      mono: true,
    },
  ];

  const credLblPx = Math.max(9, Math.min(11, Math.round(w * 0.02)));
  const credValPx = Math.max(13, Math.min(18, Math.round(w * 0.032)));

  credentials.forEach((cred, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = ix + col * (credColW + credColGap);
    const cy = iy + row * credRowH;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `800 ${credLblPx}px ${fonts.sans}`;
    ctx.fillText(cred.label, cx, cy + credLblPx);

    drawBlurredOrClearValue(
      ctx,
      cred.val,
      cx,
      cy + credLblPx + Math.round(credValPx * 1.42),
      cred.mono ? `700 ${credValPx}px ${fonts.mono}` : `800 ${credValPx}px ${fonts.display}`,
      cred.color,
      cred.blur,
      'left',
      credColW - 4
    );
  });

  iy += credRowH * 2 + Math.round(h * 0.022);

  // 5. Bottom Featured Visa / Residency Callout (anchored cleanly near bottom of card)
  const bottomLimit = y + h - padY;
  const calloutH = Math.min(104, Math.max(66, bottomLimit - iy));
  const calloutY = bottomLimit - calloutH;

  if (calloutH >= 58) {
    // Hairline Divider above callout
    ctx.strokeStyle = 'rgba(180, 145, 85, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ix, calloutY - Math.min(16, Math.round((calloutY - iy + calloutH) * 0.12)));
    ctx.lineTo(ix + iw, calloutY - Math.min(16, Math.round((calloutY - iy + calloutH) * 0.12)));
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 118, 110, 0.06)';
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(ix, calloutY, iw, calloutH, 13);
    ctx.fill();
    ctx.stroke();

    const featuredVisa = passport.visas[0];
    const cPad = 14;
    const cFlagH = Math.max(16, Math.min(22, Math.round(calloutH * 0.28)));
    const cFlagW = Math.round(cFlagH * 1.46);
    const targetCountry = featuredVisa ? featuredVisa.countryName : passport.nationality;

    drawFlagBadgeOnCanvas(
      ctx,
      targetCountry,
      flagImages,
      ix + cPad,
      calloutY + Math.round((calloutH - cFlagH) / 2),
      cFlagW,
      cFlagH
    );

    const textStartX = ix + cPad + cFlagW + 12;
    const textAvailW = iw - (textStartX - ix) - cPad;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f766e';
    const kickerFit = fitSingleLineText(
      ctx,
      featuredVisa ? 'PRIMARY VISA / RESIDENCY ENDORSEMENT' : 'SOVEREIGN CITIZENSHIP',
      textAvailW,
      Math.max(9, Math.min(11, Math.round(calloutH * 0.14))),
      8,
      '800',
      fonts.sans
    );
    ctx.fillText(kickerFit.fittedText, textStartX, calloutY + Math.round(calloutH * 0.30));

    ctx.fillStyle = '#0f172a';
    const mainTitle = featuredVisa
      ? `${featuredVisa.countryName} — ${featuredVisa.visaType}`
      : `${passport.nationality} Global Travel Record`;
    const mainFit = fitSingleLineText(
      ctx,
      mainTitle,
      textAvailW,
      Math.max(12, Math.min(16, Math.round(calloutH * 0.21))),
      9,
      '800',
      fonts.display
    );
    ctx.fillText(mainFit.fittedText, textStartX, calloutY + Math.round(calloutH * 0.60));

    ctx.fillStyle = '#475569';
    const subLine = featuredVisa
      ? `${featuredVisa.visaCategory}  ·  ${featuredVisa.entries} Entries  ·  Until ${featuredVisa.validUntil}`
      : `Digital Passport Booklet  ·  ${blurPersonalInfo ? 'Privacy Blur Enabled' : 'Full Record'}`;
    const subFit = fitSingleLineText(
      ctx,
      subLine,
      textAvailW,
      Math.max(9, Math.min(12, Math.round(calloutH * 0.15))),
      8,
      '600',
      fonts.sans
    );
    ctx.fillText(subFit.fittedText, textStartX, calloutY + Math.round(calloutH * 0.84));
  }

  ctx.restore();
}

/**
 * Renders the Inside Cover Folio on Slide 1 for Wide Landscape Open-Booklet spreads
 * (right page opposite the Front Cover). Clean, zero-repetition editorial layout:
 * Holder Identity -> Document Credentials -> 4-Column KPI Strip -> Visited Destinations.
 */
function drawInsideCoverFolioInPage(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  rect: { x: number; y: number; w: number; h: number },
  blurPersonalInfo: boolean
) {
  const pad = Math.max(14, Math.round(rect.w * 0.052));
  const fx = rect.x + pad;
  const fy = rect.y + pad;
  const fw = rect.w - pad * 2;
  const fh = rect.h - pad * 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.clip();

  // Inner subtle security frame
  ctx.strokeStyle = 'rgba(180, 130, 50, 0.36)';
  ctx.lineWidth = 1.3;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.stroke();
  ctx.setLineDash([]);

  const innerPad = Math.max(16, Math.round(fw * 0.055));
  const ix = fx + innerPad;
  let iy = fy + innerPad;
  const iw = fw - innerPad * 2;

  const fonts = getWebsitePassportFonts();
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;
  const stats = computePassportMobilityStatistics(passport);

  // 1. Eyebrow: Nationality Flag + Nationality & Class
  const flagH = Math.max(16, Math.round(fh * 0.036));
  const flagW = Math.round(flagH * 1.46);
  drawFlagBadgeOnCanvas(ctx, passport.nationality, flagImages, ix, iy, flagW, flagH);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#92400e';
  const natTitle = fitSingleLineText(
    ctx,
    `${passport.nationality.toUpperCase()}  ·  ${typeMeta.label.toUpperCase()}`,
    iw - flagW - 10,
    Math.max(10, Math.round(iw * 0.03)),
    8,
    '800',
    fonts.sans
  );
  ctx.fillText(natTitle.fittedText, ix + flagW + 9, iy + flagH * 0.78);
  iy += flagH + Math.round(fh * 0.032);

  // 2. Holder Full Name
  const fullName = `${passport.holderGivenNames} ${passport.holderSurname}`.trim().toUpperCase();
  ctx.fillStyle = '#0f172a';
  const nameFit = fitSingleLineText(
    ctx,
    fullName,
    iw,
    Math.max(18, Math.round(iw * 0.068)),
    13,
    '800',
    fonts.display
  );
  ctx.fillText(nameFit.fittedText, ix, iy + nameFit.fontPx);
  iy += nameFit.fontPx + Math.round(fh * 0.026);

  // 3. Compact 3-Column Inline Document Metadata (unboxed typography)
  const metaCols = [
    { label: 'PASSPORT NO.', val: passport.passportNumber, blur: blurPersonalInfo, color: '#0f172a' },
    { label: 'ISSUED', val: passport.issueDate, blur: false, color: '#334155' },
    { label: 'VALID UNTIL', val: passport.expiryDate, blur: false, color: '#065f46' },
  ];
  const metaColW = Math.floor(iw / 3);
  const mLblPx = Math.max(8, Math.round(iw * 0.021));
  const mValPx = Math.max(10, Math.round(iw * 0.029));

  metaCols.forEach((mc, idx) => {
    const mx = ix + idx * metaColW;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = `800 ${mLblPx}px ${fonts.sans}`;
    ctx.fillText(mc.label, mx, iy + mLblPx);

    drawBlurredOrClearValue(
      ctx,
      mc.val,
      mx,
      iy + mLblPx + Math.round(mValPx * 1.38),
      `700 ${mValPx}px ${fonts.mono}`,
      mc.color,
      mc.blur,
      'left',
      metaColW - 8
    );
  });
  iy += mLblPx + Math.round(mValPx * 1.45) + Math.round(fh * 0.036);

  // Hairline Divider
  ctx.strokeStyle = 'rgba(180, 145, 85, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + iw, iy);
  ctx.stroke();
  iy += Math.round(fh * 0.032);

  // 4. Global Mobility Overview (4-Column Editorial KPI Row — ZERO boxes!)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f766e';
  const mobHdr = fitSingleLineText(
    ctx,
    'GLOBAL MOBILITY OVERVIEW',
    iw * 0.65,
    Math.max(9, Math.round(iw * 0.026)),
    8,
    '800',
    fonts.sans
  );
  ctx.fillText(mobHdr.fittedText, ix, iy + mobHdr.fontPx);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  const avgFit = fitSingleLineText(
    ctx,
    `AVG ${stats.avgStayDays} DAYS / STAY`,
    iw * 0.34,
    Math.max(8, Math.round(iw * 0.022)),
    7,
    '700',
    fonts.mono
  );
  ctx.fillText(avgFit.fittedText, ix + iw, iy + mobHdr.fontPx);
  iy += mobHdr.fontPx + Math.round(fh * 0.02);

  const kpiH = Math.max(54, Math.round(fh * 0.145));
  drawMobilityKpiRow(ctx, ix, iy, iw, kpiH, stats, fonts);
  iy += kpiH + Math.round(fh * 0.028);

  // Hairline Divider
  ctx.strokeStyle = 'rgba(180, 145, 85, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + iw, iy);
  ctx.stroke();
  iy += Math.round(fh * 0.03);

  // 5. Visited Destinations Directory (clean 2-column flag grid)
  const footerReserveH = Math.max(28, Math.round(fh * 0.068));
  const destAvailH = fy + fh - innerPad - footerReserveH - iy;

  if (destAvailH >= 64) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#78350f';
    const destHdrPx = Math.max(9, Math.round(iw * 0.025));
    ctx.font = `800 ${destHdrPx}px ${fonts.sans}`;
    ctx.fillText(`DESTINATIONS LOGGED (${stats.uniqueCountriesList.length})`, ix, iy + destHdrPx);

    if (passport.visas[0]) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#3730a3';
      const visaSub = fitSingleLineText(
        ctx,
        `Featured: ${passport.visas[0].countryName} ${passport.visas[0].visaType}`,
        iw * 0.56,
        Math.max(8, Math.round(iw * 0.023)),
        7,
        '700',
        fonts.sans
      );
      ctx.fillText(visaSub.fittedText, ix + iw, iy + destHdrPx);
    }

    iy += destHdrPx + Math.round(fh * 0.022);
    const gridH = fy + fh - innerPad - footerReserveH - iy;
    const maxRows = gridH >= 130 ? 3 : 2;

    drawDestinationsFlagDirectory(ctx, ix, iy, iw, gridH, passport, stats, flagImages, fonts, {
      cols: 2,
      maxRows,
      showMetaTag: false,
    });
  }

  // 6. Quiet Authority Footer
  const footerY = fy + fh - Math.max(12, Math.round(fh * 0.032));
  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  const authFoot = fitSingleLineText(
    ctx,
    `AUTHORITY: ${passport.issuingAuthority}`,
    iw * 0.72,
    Math.max(8, Math.round(iw * 0.022)),
    7,
    '700',
    fonts.sans
  );
  ctx.fillText(authFoot.fittedText, ix, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f766e';
  ctx.font = `800 ${Math.max(8, Math.round(iw * 0.022))}px ${fonts.mono}`;
  ctx.fillText('REFIRELY VERIFIED', ix + iw, footerY);

  ctx.restore();
}

/**
 * Normalized, resolution-adaptive Immigration Stamp Card renderer on Canvas.
 * Matches the website booklet's stamp proportions so circular, oval, hexagonal, shield, and rectangular
 * stamps all fit cleanly inside their bounding box with zero clipped text or overflow, and includes
 * a subtle seamless ReFIREly emblem seal inside the stamp.
 */
function drawStampCardOnCanvas(
  ctx: CanvasRenderingContext2D,
  stamp: PassportStampItem,
  flagImages: Record<string, HTMLImageElement | null>,
  cx: number,
  cy: number,
  cardW: number,
  cardH: number,
  scaleAnim = 1
) {
  const ink = STAMP_INK_PALETTES[stamp.inkColor] || STAMP_INK_PALETTES.crimson;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(((stamp.rotationDeg || -4) * Math.PI) / 180);
  ctx.scale(scaleAnim, scaleAnim);

  ctx.fillStyle = ink.lightFillHex;
  ctx.strokeStyle = ink.hex;
  ctx.lineWidth = Math.max(2.2, Math.min(cardW, cardH) * 0.022);

  // Normalized corner radius matching the website preview's stamp cards
  const cornerR =
    stamp.shape === 'circular' || stamp.shape === 'oval'
      ? Math.min(cardH * 0.46, cardW * 0.34)
      : stamp.shape === 'hexagonal'
      ? Math.min(24, cardH * 0.22)
      : stamp.shape === 'shield'
      ? Math.min(28, cardH * 0.26)
      : Math.min(16, cardH * 0.15);

  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, cornerR);
  ctx.fill();
  ctx.stroke();

  // Clip strictly inside the stamp boundary
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, cornerR);
  ctx.clip();

  // Inner dashed security border
  const inset = Math.max(5, Math.round(Math.min(cardW, cardH) * 0.048));
  ctx.lineWidth = Math.max(1.1, Math.min(cardW, cardH) * 0.011);
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.roundRect(
    -cardW / 2 + inset,
    -cardH / 2 + inset,
    cardW - inset * 2,
    cardH - inset * 2,
    Math.max(6, cornerR - inset * 0.7)
  );
  ctx.stroke();
  ctx.setLineDash([]);

  const innerW = cardW - inset * 2 - 14;

  // Seamless miniature ReFIREly Squircle Emblem watermark on the right side of the stamp
  const miniEmblemSize = Math.max(13, Math.round(Math.min(cardW, cardH) * 0.135));
  drawRefirelySquircleEmblemOnCanvas(
    ctx,
    cardW / 2 - inset - miniEmblemSize - Math.round(cornerR * 0.28),
    -cardH * 0.36 - miniEmblemSize / 2,
    miniEmblemSize,
    flagImages,
    0.88
  );

  const fonts = getWebsitePassportFonts();

  // Row 1: IMMIGRATION + ISO3 badge
  ctx.fillStyle = ink.hex;
  ctx.textAlign = 'center';
  const row1Fit = fitSingleLineText(
    ctx,
    `IMMIGRATION  •  ${stamp.countryCode3}`,
    innerW - miniEmblemSize * 1.5,
    Math.max(8, Math.round(cardH * 0.092)),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(row1Fit.fittedText, 0, -cardH * 0.30);

  // Row 2: Official Country Flag + Country Name Centered
  const flagH = Math.max(13, Math.round(cardH * 0.145));
  const flagW = Math.round(flagH * 1.45);
  const countryFit = fitSingleLineText(
    ctx,
    stamp.countryName.toUpperCase(),
    innerW - flagW - 10,
    Math.max(11, Math.round(cardH * 0.132)),
    8,
    '800',
    fonts.sans
  );
  const textW = ctx.measureText(countryFit.fittedText).width;
  const totalRowW = flagW + 7 + textW;
  const startX = -totalRowW / 2;

  drawFlagBadgeOnCanvas(
    ctx,
    stamp.countryName,
    flagImages,
    startX,
    -cardH * 0.14 - flagH * 0.72,
    flagW,
    flagH
  );

  ctx.fillStyle = ink.hex;
  ctx.textAlign = 'left';
  ctx.font = countryFit.fontString;
  ctx.fillText(countryFit.fittedText, startX + flagW + 7, -cardH * 0.12);

  // Row 3: Port of Entry
  ctx.textAlign = 'center';
  const portFit = fitSingleLineText(
    ctx,
    stamp.portOfEntry,
    innerW,
    Math.max(8, Math.round(cardH * 0.082)),
    7,
    '700',
    fonts.sans
  );
  ctx.fillText(portFit.fittedText, 0, cardH * 0.01);

  // Divider lines above and below Entry/Exit dates
  ctx.strokeStyle = ink.hex;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-innerW * 0.46, cardH * 0.06);
  ctx.lineTo(innerW * 0.46, cardH * 0.06);
  ctx.moveTo(-innerW * 0.46, cardH * 0.34);
  ctx.lineTo(innerW * 0.46, cardH * 0.34);
  ctx.stroke();

  // Row 4: ENTRY & EXIT Dates (matches website .font-mono stamp date styling)
  const entryFit = fitSingleLineText(
    ctx,
    `ENTRY → ${stamp.entryDate}`,
    innerW,
    Math.max(9, Math.round(cardH * 0.10)),
    7,
    '700',
    fonts.mono
  );
  ctx.fillStyle = '#047857';
  ctx.fillText(entryFit.fittedText, 0, cardH * 0.18);

  if (stamp.exitDate) {
    ctx.fillStyle = '#be123c';
    const exitFit = fitSingleLineText(
      ctx,
      `← EXIT  ${stamp.exitDate}`,
      innerW,
      Math.max(8, Math.round(cardH * 0.094)),
      7,
      '700',
      fonts.mono
    );
    ctx.fillText(exitFit.fittedText, 0, cardH * 0.30);
  } else {
    ctx.fillStyle = ink.hex;
    const stayFit = fitSingleLineText(
      ctx,
      'OPEN RESIDENCY STAY',
      innerW,
      Math.max(8, Math.round(cardH * 0.085)),
      7,
      '800',
      fonts.sans
    );
    ctx.fillText(stayFit.fittedText, 0, cardH * 0.30);
  }

  // Row 5: Bottom Purpose & Stamp ID
  ctx.fillStyle = ink.hex;
  const rawFooterLabel = stamp.isPreloadedFromHistory
    ? `★ TRAVEL LOG  •  #${stamp.id.slice(-4).toUpperCase()}`
    : `${(stamp.purpose || 'APPROVED').toUpperCase().slice(0, 16)}  •  #${stamp.id.slice(-4).toUpperCase()}`;
  const footerFit = fitSingleLineText(
    ctx,
    rawFooterLabel,
    innerW * 0.88,
    Math.max(7, Math.round(cardH * 0.072)),
    6,
    '700',
    fonts.sans
  );
  ctx.fillText(footerFit.fittedText, 0, cardH * 0.42);

  ctx.restore();
}

/**
 * Renders an official Holographic Visa Foil Sticker Card inside the given bounding box `(vx, vy, cardW, cardH)`.
 * Bounds all typography by BOTH `cardW` and `cardH` (`s = Math.min(cardH, cardW * 0.31)`), clips strictly
 * inside the card border so zero text can ever escape in Story/Reel (1080×1920) or any other resolution,
 * and seamlessly integrates the official ReFIREly emblem seal inside the foil card.
 */
function drawVisaStickerCardOnCanvas(
  ctx: CanvasRenderingContext2D,
  visa: PassportVisaItem,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  vx: number,
  vy: number,
  cardW: number,
  cardH: number,
  blurPersonalInfo: boolean
) {
  ctx.save();

  // Holographic foil gradient background
  const vGrad = ctx.createLinearGradient(vx, vy, vx + cardW, vy + cardH);
  vGrad.addColorStop(0, '#ecfdf5');
  vGrad.addColorStop(0.52, '#f0fdfa');
  vGrad.addColorStop(1, '#fef9c3');

  ctx.fillStyle = vGrad;
  ctx.strokeStyle = 'rgba(13, 148, 136, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(vx, vy, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  // Strictly clip all inner content to the visa sticker's rounded border so nothing can EVER overflow
  ctx.beginPath();
  ctx.roundRect(vx, vy, cardW, cardH, 16);
  ctx.clip();

  // Left holographic rainbow security strip
  const stripW = Math.max(8, Math.round(cardW * 0.018));
  const holo = ctx.createLinearGradient(vx, vy, vx, vy + cardH);
  holo.addColorStop(0, '#14b8a6');
  holo.addColorStop(0.5, '#f59e0b');
  holo.addColorStop(1, '#6366f1');
  ctx.fillStyle = holo;
  ctx.fillRect(vx, vy, stripW, cardH);

  // Subtle guilloché watermark rings inside the visa foil sticker
  ctx.save();
  ctx.strokeStyle = 'rgba(13, 148, 136, 0.08)';
  ctx.lineWidth = 1.2;
  const wCx = vx + cardW * 0.82;
  const wCy = vy + cardH * 0.52;
  for (let r = 16; r < Math.min(cardW, cardH) * 0.42; r += 12) {
    ctx.beginPath();
    ctx.arc(wCx, wCy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Unified scale reference bounded by BOTH cardH and cardW so tall cards in Story/Reel never over-inflate font width
  const s = Math.min(cardH, Math.round(cardW * 0.30));

  const padX = stripW + Math.max(12, Math.round(cardW * 0.028));
  const innerX = vx + padX;
  const innerW = cardW - padX - Math.max(12, Math.round(cardW * 0.026));

  // Header band: Flag + VISA • CATEGORY + Country & Visa Type + ReFIREly Emblem + VALID badge
  const topY = vy + Math.max(10, Math.round(cardH * 0.075));
  const flagH = Math.max(20, Math.min(38, Math.round(s * 0.165)));
  const flagW = Math.round(flagH * 1.45);
  drawFlagBadgeOnCanvas(ctx, visa.countryName, flagImages, innerX, topY, flagW, flagH);

  // Top-right VALID / EXPIRED badge + ReFIREly Squircle Emblem
  const isExpired = visa.validUntil && new Date(visa.validUntil) < new Date();
  const statusText = isExpired ? 'EXPIRED' : 'VALID';
  const badgeH = Math.max(18, Math.min(28, Math.round(flagH * 0.78)));
  const badgeW = Math.max(50, Math.round(badgeH * 2.5));
  const emblemSize = badgeH;

  const fonts = getWebsitePassportFonts();

  // Draw VALID badge on far right
  const badgeX = innerX + innerW - badgeW;
  ctx.fillStyle = isExpired ? '#ffe4e6' : '#059669';
  ctx.beginPath();
  ctx.roundRect(badgeX, topY, badgeW, badgeH, 6);
  ctx.fill();
  ctx.fillStyle = isExpired ? '#9f1239' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `800 ${Math.max(8, Math.round(badgeH * 0.50))}px ${fonts.sans}`;
  ctx.fillText(statusText, badgeX + badgeW / 2, topY + Math.round(badgeH * 0.68));

  // Draw seamless ReFIREly squircle emblem immediately to the left of VALID badge
  const emblemX = badgeX - emblemSize - 6;
  drawRefirelySquircleEmblemOnCanvas(ctx, emblemX, topY, emblemSize, flagImages, 0.96);

  // Available width for the header text between the flag and the top-right badges
  const titleAvailW = Math.max(80, emblemX - (innerX + flagW + 10) - 8);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#115e59';
  const catFit = fitSingleLineText(
    ctx,
    `VISA  •  ${visa.visaCategory.toUpperCase()}`,
    titleAvailW,
    Math.max(9, Math.round(s * 0.062)),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(
    catFit.fittedText,
    innerX + flagW + 10,
    topY + Math.round(flagH * 0.38)
  );

  ctx.fillStyle = '#0f172a';
  const fullTitle = `${visa.countryName.toUpperCase()} — ${visa.visaType}`;
  const titleFit = fitSingleLineText(
    ctx,
    fullTitle,
    titleAvailW,
    Math.max(11, Math.round(s * 0.088)),
    9,
    '800',
    fonts.display
  );
  ctx.fillText(
    titleFit.fittedText,
    innerX + flagW + 10,
    topY + Math.round(flagH * 0.92)
  );

  // Header divider line
  const divY1 = topY + flagH + Math.max(6, Math.round(cardH * 0.045));
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerX, divY1);
  ctx.lineTo(innerX + innerW, divY1);
  ctx.stroke();

  // Reserve bottom MRZ strip height first so we know exact middle available space
  const mrzStripH = Math.max(24, Math.min(38, Math.round(s * 0.17)));
  const mrzTop = vy + cardH - mrzStripH;
  const middleAvailH = Math.max(60, mrzTop - divY1 - 6);

  // 4-Column Structured Metadata Grid: VALID FROM | VALID UNTIL | ENTRIES | CONTROL NO. (Blurred)
  const gridBoxY = divY1 + Math.max(5, Math.round(middleAvailH * 0.06));
  const gridBoxH = Math.max(36, Math.min(68, Math.round(middleAvailH * 0.44)));

  ctx.fillStyle = 'rgba(255, 255, 255, 0.66)';
  ctx.strokeStyle = 'rgba(13, 148, 136, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(innerX, gridBoxY, innerW, gridBoxH, 9);
  ctx.fill();
  ctx.stroke();

  const colW = Math.floor((innerW - 12) / 4);
  const labelFontPx = Math.max(7, Math.min(12, Math.round(s * 0.052)));
  const valFontPx = Math.max(9, Math.min(16, Math.round(Math.min(s * 0.074, colW * 0.14))));

  const colsData = [
    { label: 'VALID FROM', val: visa.validFrom, color: '#0f172a', blur: false },
    { label: 'VALID UNTIL', val: visa.validUntil, color: '#115e59', blur: false },
    { label: 'ENTRIES', val: visa.entries, color: '#312e81', blur: false },
    { label: 'CONTROL NO.', val: visa.controlNumber, color: '#be123c', blur: blurPersonalInfo },
  ];

  colsData.forEach((c, i) => {
    const cx = innerX + 8 + i * colW;
    const colMaxW = colW - 8;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    const cLblFit = fitSingleLineText(
      ctx,
      c.label,
      colMaxW,
      labelFontPx,
      6,
      '800',
      fonts.sans
    );
    ctx.fillText(cLblFit.fittedText, cx, gridBoxY + Math.round(gridBoxH * 0.36));

    drawBlurredOrClearValue(
      ctx,
      c.val,
      cx,
      gridBoxY + Math.round(gridBoxH * 0.78),
      `700 ${valFontPx}px ${fonts.mono}`,
      c.color,
      c.blur,
      'left',
      colMaxW
    );
  });

  // Issuing Post & Remarks Row (strictly fitted within innerW and available vertical space before mrzTop)
  const afterGridY = gridBoxY + gridBoxH + Math.max(6, Math.round(middleAvailH * 0.08));
  const remMetaH = mrzTop - afterGridY - 4;

  if (remMetaH >= 14) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#334155';
    const issuedText = `Issued at: ${visa.issuingPost}  •  Holder: ${passport.holderGivenNames} ${passport.holderSurname}`;
    const issuedFit = fitSingleLineText(
      ctx,
      issuedText,
      innerW,
      Math.max(8, Math.min(14, Math.round(s * 0.058))),
      7,
      '700',
      fonts.sans
    );
    ctx.fillText(issuedFit.fittedText, innerX, afterGridY + issuedFit.fontPx);

    const remarksTop = afterGridY + issuedFit.fontPx + Math.max(5, Math.round(remMetaH * 0.16));
    if (visa.remarks && remarksTop + 10 <= mrzTop - 3) {
      ctx.fillStyle = '#0f766e';
      const endorseText = `ENDORSEMENT: ${visa.remarks}`;
      const endorseFit = fitSingleLineText(
        ctx,
        endorseText,
        innerW,
        Math.max(8, Math.min(13, Math.round(s * 0.052))),
        7,
        '800',
        fonts.sans
      );
      ctx.fillText(endorseFit.fittedText, innerX, remarksTop + endorseFit.fontPx * 0.85);
    }
  }

  // Bottom Visa ICAO MRZ Strip + Seamless ReFIREly Verified Foil Seal
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerX, mrzTop);
  ctx.lineTo(innerX + innerW, mrzTop);
  ctx.stroke();

  const sealPillH = Math.max(16, Math.min(22, Math.round(mrzStripH * 0.68)));
  const sealPillW = drawRefirelySeamlessCardSealOnCanvas(
    ctx,
    innerX + innerW,
    mrzTop + Math.round((mrzStripH - sealPillH) / 2),
    sealPillH,
    flagImages,
    {
      subLabel: 'FOIL',
      bgColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: 'rgba(13, 148, 136, 0.36)',
    }
  );

  const vCode = visa.countryName
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'X');
  const visaMrz = `V<${vCode}${passport.holderSurname}<<${passport.holderGivenNames}<<<<<<<<<<<<<<<<<<<<<<<<`.slice(
    0,
    38
  );

  const mrzMaxW = Math.max(100, innerW - sealPillW - 14);
  const mrzFontPx = Math.max(8, Math.min(13, Math.round(s * 0.056)));
  drawBlurredOrClearValue(
    ctx,
    visaMrz,
    innerX,
    mrzTop + Math.round(mrzStripH * 0.68),
    `700 ${mrzFontPx}px ${fonts.mono}`,
    '#475569',
    blurPersonalInfo,
    'left',
    mrzMaxW
  );

  ctx.restore();
}

/**
 * Renders the Biographic Data Page (`PAGE 02`) inside a page rectangle using the clean 2-column grid
 * next to the biometric holder photo, and renders the Sovereign Safe Passage & Consular Endorsement card
 * with full word-wrapping, strict card clipping, and a seamless ReFIREly security seal so zero text ever
 * goes outside the card borders.
 */
function drawBiographicDataInPage(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  rect: { x: number; y: number; w: number; h: number },
  blurPersonalInfo: boolean,
  includeSafePassageCard = false
) {
  const spec = getPassportSpecForNationality(passport.nationality);
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;

  const pad = Math.max(12, Math.round(rect.w * 0.045));
  const fx = rect.x + pad;
  const fy = rect.y + pad;
  const fw = rect.w - pad * 2;
  const fh = rect.h - pad * 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.clip();

  ctx.strokeStyle = 'rgba(180, 130, 50, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.stroke();

  const ix = fx + Math.max(12, Math.round(fw * 0.042));
  let iy = fy + Math.max(12, Math.round(fh * 0.028));
  const iw = fw - Math.max(24, Math.round(fw * 0.084));

  const fonts = getWebsitePassportFonts();

  // Header Row: Flag + BIOGRAPHIC DATA PAGE + ReFIREly Emblem + PAGE 02
  const flagH = Math.max(16, Math.min(28, Math.round(fh * 0.036)));
  const flagW = Math.round(flagH * 1.45);
  drawFlagBadgeOnCanvas(ctx, passport.nationality, flagImages, ix, iy, flagW, flagH);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#115e59';
  ctx.font = `800 ${Math.max(9, Math.min(16, Math.round(iw * 0.03)))}px ${fonts.sans}`;
  ctx.fillText('BIOGRAPHIC DATA PAGE', ix + flagW + 8, iy + flagH * 0.78);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#78350f';
  const pageNoFontPx = Math.max(9, Math.min(15, Math.round(iw * 0.028)));
  ctx.font = `700 ${pageNoFontPx}px ${fonts.mono}`;
  const pageNoW = ctx.measureText('PAGE 02').width;
  ctx.fillText('PAGE 02', ix + iw, iy + flagH * 0.78);

  drawRefirelySquircleEmblemOnCanvas(
    ctx,
    ix + iw - pageNoW - flagH - 8,
    iy,
    flagH,
    flagImages,
    0.95
  );

  iy += flagH + Math.max(8, Math.round(fh * 0.02));

  // Sovereign Sub-bar with Passport No. (Blurred)
  const barH = Math.max(26, Math.min(44, Math.round(fh * 0.062)));
  ctx.fillStyle = 'rgba(120, 53, 15, 0.06)';
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, barH, 8);
  ctx.fill();
  ctx.stroke();

  const passNoFontPx = Math.max(10, Math.min(18, Math.round(iw * 0.034)));
  const passNoMaxW = Math.round(iw * 0.34);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  const sovFit = fitSingleLineText(
    ctx,
    spec.sovereignHeader,
    iw - passNoMaxW - 24,
    Math.max(10, Math.min(17, Math.round(iw * 0.031))),
    8,
    '800',
    fonts.sans
  );
  ctx.fillText(sovFit.fittedText, ix + 10, iy + Math.round(barH * 0.64));

  drawBlurredOrClearValue(
    ctx,
    passport.passportNumber,
    ix + iw - 10,
    iy + Math.round(barH * 0.66),
    `700 ${passNoFontPx}px ${fonts.mono}`,
    '#be123c',
    blurPersonalInfo,
    'right',
    passNoMaxW
  );

  iy += barH + Math.max(10, Math.round(fh * 0.025));

  // Biometric Photo on Left (30% width, capped height) + 2-Column Biographic Grid on Right (66% width)
  const photoW = Math.min(Math.round(iw * 0.30), Math.round(fh * 0.26));
  const photoH = Math.round(photoW * 1.28);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(ix, iy, photoW, photoH, 10);
  ctx.fill();
  ctx.stroke();

  const avatarImg = flagImages['__avatar__'];
  if (avatarImg && avatarImg.complete && avatarImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ix, iy, photoW, photoH, 10);
    ctx.clip();
    ctx.drawImage(avatarImg, ix, iy, photoW, photoH);
    ctx.restore();
  } else {
    const pGrad = ctx.createLinearGradient(ix, iy, ix + photoW, iy + photoH);
    pGrad.addColorStop(0, '#0f766e');
    pGrad.addColorStop(1, '#312e81');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.roundRect(ix, iy, photoW, photoH, 10);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.font = `800 ${Math.round(photoW * 0.34)}px ${fonts.display}`;
    ctx.fillText(
      `${passport.holderGivenNames.charAt(0)}${passport.holderSurname.charAt(0)}`,
      ix + photoW / 2,
      iy + photoH * 0.58
    );
  }

  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.max(7, Math.min(12, Math.round(iw * 0.021)))}px ${fonts.mono}`;
  const chipLabelY = iy + photoH + Math.max(11, Math.round(fh * 0.02));
  ctx.fillText('e-CHIP VERIFIED', ix + photoW / 2, chipLabelY);

  // 2-Column Biographic Fields Grid to the right of Photo
  const gx = ix + photoW + Math.round(iw * 0.038);
  const gw = iw - photoW - Math.round(iw * 0.038);
  const colW = Math.floor(gw / 2);
  // Bounded rowStep so that on Square/Portrait/Story there is always clean room below the 5 rows
  const rowStep = Math.max(
    25,
    Math.min(
      Math.round(iw * 0.082),
      Math.round(fh * (includeSafePassageCard ? 0.068 : 0.082))
    )
  );
  const lblPx = Math.max(7, Math.min(12, Math.round(iw * 0.022)));
  const valPx = Math.max(9, Math.min(16, Math.round(iw * 0.031)));

  const drawCell = (
    col: number,
    row: number,
    label: string,
    val: string,
    color = '#0f172a',
    blur = false,
    spanTwoCols = false,
    useMonoValue = false
  ) => {
    const cx = gx + col * colW;
    const cy = iy + row * rowStep;
    const cellMaxW = (spanTwoCols ? gw : colW) - 8;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    const lFit = fitSingleLineText(
      ctx,
      label,
      cellMaxW,
      lblPx,
      6,
      '800',
      fonts.sans
    );
    ctx.fillText(lFit.fittedText, cx, cy + lblPx);

    drawBlurredOrClearValue(
      ctx,
      val,
      cx,
      cy + lblPx + valPx + 3,
      useMonoValue ? `700 ${valPx}px ${fonts.mono}` : `800 ${valPx}px ${fonts.sans}`,
      color,
      blur,
      'left',
      cellMaxW
    );
  };

  drawCell(
    0,
    0,
    'TYPE / CLASS',
    `${typeMeta.mrzPrefix.replace('<', '')} • ${typeMeta.label.split('/')[0].trim()}`
  );
  drawCell(1, 0, 'CODE / ISO', `${spec.iso3} (${getCountryIso2Code(passport.nationality)})`, '#0f172a', false, false, true);
  drawCell(0, 1, 'SURNAME / NOM', passport.holderSurname, '#0f172a', false, true);
  drawCell(0, 2, 'GIVEN NAMES / PRÉNOMS', passport.holderGivenNames, '#0f172a', false, true);
  drawCell(0, 3, 'DATE OF BIRTH', passport.dateOfBirth, '#be123c', blurPersonalInfo, false, true);
  drawCell(
    1,
    3,
    'PLACE OF BIRTH',
    passport.placeOfBirth,
    '#334155',
    blurPersonalInfo
  );
  drawCell(0, 4, 'DATE OF ISSUE', passport.issueDate, '#0f172a', false, false, true);
  drawCell(1, 4, 'DATE OF EXPIRY', passport.expiryDate, '#065f46', false, false, true);

  const afterGridY = Math.max(chipLabelY + 8, iy + rowStep * 5 + Math.round(fh * 0.012));
  const mrzBandH = Math.max(40, Math.min(72, Math.round(fh * 0.10)));
  const noticeH = Math.max(24, Math.min(40, Math.round(fh * 0.054)));
  const noticeY = fy + fh - mrzBandH - noticeH - Math.round(fh * 0.028);
  const bottomReservedY = noticeY - Math.max(8, Math.round(fh * 0.014));

  // Sovereign Safe Passage & Consular Endorsement Card (strictly clipped & word-wrapped so text NEVER exits the card)
  if (includeSafePassageCard && bottomReservedY - afterGridY >= 58) {
    const cardY = afterGridY + 2;
    const rawAvailCardH = bottomReservedY - cardY;
    // Cap cardH on tall 9:16 Story canvases so it looks like a crisp consular endorsement card,
    // and if there is additional room below it on 9:16 Story, render a companion Mobility Summary strip!
    const maxEndorseCardH = Math.min(rawAvailCardH, Math.max(115, Math.round(iw * 0.28)));
    const cardH = rawAvailCardH;
    const primaryCardH =
      rawAvailCardH > maxEndorseCardH + 110 ? maxEndorseCardH : cardH;

    ctx.save();
    ctx.fillStyle = 'rgba(120, 53, 15, 0.05)';
    ctx.strokeStyle = 'rgba(180, 130, 50, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(ix, cardY, iw, primaryCardH, 10);
    ctx.fill();
    ctx.stroke();

    // Strict clip inside the Sovereign Safe Passage card border!
    ctx.beginPath();
    ctx.roundRect(ix, cardY, iw, primaryCardH, 10);
    ctx.clip();

    const crestR = Math.max(16, Math.min(30, Math.round(Math.min(primaryCardH * 0.30, iw * 0.055))));
    const crestCx = ix + crestR + Math.max(12, Math.round(iw * 0.022));
    const crestCy = cardY + Math.round(primaryCardH / 2);

    drawNationalCrestOnCanvas(
      ctx,
      spec.iso3,
      '#b45309',
      crestCx,
      crestCy,
      crestR,
      0.88
    );

    const tx = crestCx + crestR + Math.max(12, Math.round(iw * 0.022));
    const cardRightPad = Math.max(12, Math.round(iw * 0.022));

    // Seamless ReFIREly Verified Seal in the top-right corner inside the card
    const sealH = Math.max(16, Math.min(22, Math.round(primaryCardH * 0.20)));
    const sealW = drawRefirelySeamlessCardSealOnCanvas(
      ctx,
      ix + iw - cardRightPad,
      cardY + Math.max(8, Math.round(primaryCardH * 0.10)),
      sealH,
      flagImages,
      {
        subLabel: 'VERIFIED',
        bgColor: 'rgba(255, 253, 248, 0.94)',
        borderColor: 'rgba(217, 119, 6, 0.38)',
      }
    );

    const fullTextW = Math.max(80, ix + iw - cardRightPad - tx);
    const headerMaxW = Math.max(60, fullTextW - sealW - 10);

    // 1. Header line (fitted strictly to headerMaxW so it never collides with the seal or right border)
    const headerTopY = cardY + Math.max(10, Math.round(primaryCardH * 0.12));
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    const hdrFit = fitSingleLineText(
      ctx,
      'SOVEREIGN SAFE PASSAGE & CONSULAR ENDORSEMENT',
      headerMaxW,
      Math.max(9, Math.min(14, Math.round(iw * 0.023))),
      7,
      '800',
      fonts.sans
    );
    ctx.fillText(hdrFit.fittedText, tx, headerTopY + hdrFit.fontPx);

    // 2. Issuing Authority footer line at bottom of the card (fitted strictly to fullTextW)
    const authFontTarget = Math.max(8, Math.min(12, Math.round(iw * 0.021)));
    const authY = cardY + primaryCardH - Math.max(8, Math.round(primaryCardH * 0.11));
    ctx.fillStyle = '#0f766e';
    const authFit = fitSingleLineText(
      ctx,
      `ISSUING AUTHORITY: ${passport.issuingAuthority}`,
      fullTextW,
      authFontTarget,
      7,
      '800',
      fonts.sans
    );
    ctx.fillText(authFit.fittedText, tx, authY);

    // 3. Word-wrapped Safe Passage Quote inside the middle zone between Header and Issuing Authority (matches website font-serif italic)
    const quoteZoneTop = headerTopY + hdrFit.fontPx + Math.max(6, Math.round(primaryCardH * 0.07));
    const quoteZoneBottom = authY - authFit.fontPx - Math.max(4, Math.round(primaryCardH * 0.05));
    const quoteZoneH = Math.max(16, quoteZoneBottom - quoteZoneTop);

    const fullQuote = `“The Ministry of Foreign Affairs of ${passport.nationality} hereby requests all authorities to permit the citizen named herein to pass freely without let or hindrance and to afford lawful assistance.”`;
    let quotePx = Math.max(8, Math.min(13, Math.round(iw * 0.022)));
    ctx.font = `italic 600 ${quotePx}px ${fonts.serif}`;
    let wrappedQuote = wrapTextLines(ctx, fullQuote, fullTextW);

    while (
      quotePx > 7 &&
      wrappedQuote.length * Math.round(quotePx * 1.28) > quoteZoneH
    ) {
      quotePx -= 1;
      ctx.font = `italic 600 ${quotePx}px ${fonts.serif}`;
      wrappedQuote = wrapTextLines(ctx, fullQuote, fullTextW);
    }

    const lineStep = Math.round(quotePx * 1.26);
    const maxLines = Math.max(1, Math.floor(quoteZoneH / Math.max(10, lineStep)));
    const visibleLines = wrappedQuote.slice(0, maxLines);
    if (wrappedQuote.length > maxLines && visibleLines.length > 0) {
      const lastIdx = visibleLines.length - 1;
      let lastLine = visibleLines[lastIdx].replace(/[”."]$/, '');
      while (lastLine.length > 6 && ctx.measureText(`${lastLine}…”`).width > fullTextW) {
        lastLine = lastLine.slice(0, -1);
      }
      visibleLines[lastIdx] = `${lastLine.trimEnd()}…”`;
    }

    ctx.fillStyle = '#475569';
    ctx.font = `italic 600 ${quotePx}px ${fonts.serif}`;
    visibleLines.forEach((line, idx) => {
      ctx.fillText(line, tx, quoteZoneTop + quotePx + idx * lineStep);
    });

    ctx.restore();

    // If tall 9:16 Story canvas left extra room below primaryCardH, render a clean Consular Mobility & e-Passport Verification card
    const extraY = cardY + primaryCardH + 10;
    const extraH = bottomReservedY - extraY;
    if (extraH >= 90) {
      ctx.save();
      ctx.fillStyle = 'rgba(240, 253, 250, 0.78)';
      ctx.strokeStyle = 'rgba(13, 148, 136, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(ix, extraY, iw, extraH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(ix, extraY, iw, extraH, 10);
      ctx.clip();

      const ePad = 14;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#115e59';
      const eHdr = fitSingleLineText(
        ctx,
        'ICAO DOC 9303 BIOMETRIC E-PASSPORT & GLOBAL MOBILITY SUMMARY',
        iw - ePad * 2,
        Math.max(9, Math.min(13, Math.round(iw * 0.022))),
        7,
        '800',
        fonts.sans
      );
      ctx.fillText(eHdr.fittedText, ix + ePad, extraY + ePad + eHdr.fontPx * 0.8);

      const statY = extraY + ePad + eHdr.fontPx + 10;
      const statH = Math.max(36, extraH - ePad * 2 - eHdr.fontPx - 12);
      const statGap = 10;
      const statW = Math.floor((iw - ePad * 2 - statGap * 2) / 3);
      const stats = [
        { label: 'ACTIVE VISAS', val: `${passport.visas.length} Foils`, color: '#0f766e' },
        { label: 'STAMPED HAVENS', val: `${passport.stamps.length} Countries`, color: '#3730a3' },
        { label: 'BOOKLET CLASS', val: typeMeta.mrzPrefix.replace('<', '') + ' • ID-3', color: '#92400e' },
      ];
      stats.forEach((st, sIdx) => {
        const sx = ix + ePad + sIdx * (statW + statGap);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = 'rgba(13, 148, 136, 0.24)';
        ctx.beginPath();
        ctx.roundRect(sx, statY, statW, statH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        const sLbl = fitSingleLineText(
          ctx,
          st.label,
          statW - 14,
          Math.max(7, Math.min(10, Math.round(iw * 0.018))),
          6,
          '800',
          fonts.sans
        );
        ctx.fillText(sLbl.fittedText, sx + 8, statY + Math.round(statH * 0.36));

        ctx.fillStyle = st.color;
        const sVal = fitSingleLineText(
          ctx,
          st.val,
          statW - 14,
          Math.max(10, Math.min(15, Math.round(iw * 0.026))),
          8,
          '800',
          fonts.display
        );
        ctx.fillText(sVal.fittedText, sx + 8, statY + Math.round(statH * 0.78));
      });

      ctx.restore();
    }
  }

  // Privacy Protection Notice Bar
  ctx.fillStyle = '#ecfdf5';
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(ix, noticeY, iw, noticeH, 7);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#065f46';
  const noticeText = blurPersonalInfo
    ? '🔒 Passport #, Date of Birth & ICAO MRZ Blurred for Social Sharing'
    : 'Official Biographic Identity & ICAO Machine Readable Zone';
  const noticeFit = fitSingleLineText(
    ctx,
    noticeText,
    iw - 20,
    Math.max(8, Math.min(14, Math.round(iw * 0.025))),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(
    noticeFit.fittedText,
    ix + iw / 2,
    noticeY + Math.round(noticeH * 0.65)
  );

  // Bottom 2-Line ICAO MRZ Band (matches website .font-mono MRZ font)
  const mrzY = fy + fh - mrzBandH - Math.round(fh * 0.015);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.strokeStyle = 'rgba(217, 169, 78, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(ix, mrzY, iw, mrzBandH, 8);
  ctx.fill();
  ctx.stroke();

  const [mrz1, mrz2] = generateMrzLines(passport);
  const mrzFontPx = Math.max(8, Math.min(15, Math.round(iw * 0.027)));
  drawBlurredOrClearValue(
    ctx,
    mrz1.slice(0, 38),
    ix + iw / 2,
    mrzY + Math.round(mrzBandH * 0.42),
    `700 ${mrzFontPx}px ${fonts.mono}`,
    '#1e293b',
    blurPersonalInfo,
    'center',
    iw - 24
  );
  drawBlurredOrClearValue(
    ctx,
    mrz2.slice(0, 38),
    ix + iw / 2,
    mrzY + Math.round(mrzBandH * 0.78),
    `700 ${mrzFontPx}px ${fonts.mono}`,
    '#1e293b',
    blurPersonalInfo,
    'center',
    iw - 24
  );

  ctx.restore();
}

/**
 * Renders the Sovereign Safe Passage & Crest Page (`PAGE 01`) on the Left page of Spread 1,
 * with strict card clipping, word-wrapped Safe Passage quote, and seamless ReFIREly seal.
 */
function drawSafePassagePageInRect(
  ctx: CanvasRenderingContext2D,
  passport: DigitalPassportData,
  flagImages: Record<string, HTMLImageElement | null>,
  rect: { x: number; y: number; w: number; h: number }
) {
  const spec = getPassportSpecForNationality(passport.nationality);
  const pad = Math.max(12, Math.round(rect.w * 0.048));
  const fx = rect.x + pad;
  const fy = rect.y + pad;
  const fw = rect.w - pad * 2;
  const fh = rect.h - pad * 2;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.clip();

  ctx.strokeStyle = 'rgba(180, 130, 50, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 12);
  ctx.stroke();

  const ix = fx + Math.max(12, Math.round(fw * 0.045));
  let iy = fy + Math.max(12, Math.round(fh * 0.032));
  const iw = fw - Math.max(24, Math.round(fw * 0.09));

  const flagH = Math.max(16, Math.round(fh * 0.038));
  const flagW = Math.round(flagH * 1.45);
  drawFlagBadgeOnCanvas(ctx, passport.nationality, flagImages, ix, iy, flagW, flagH);

  const fonts = getWebsitePassportFonts();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  const hdrFit = fitSingleLineText(
    ctx,
    spec.sovereignHeader,
    iw - flagW - 72,
    Math.max(9, Math.round(iw * 0.031)),
    8,
    '800',
    fonts.sans
  );
  ctx.fillText(hdrFit.fittedText, ix + flagW + 8, iy + flagH * 0.78);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#78350f';
  ctx.font = `700 ${Math.max(9, Math.round(iw * 0.029))}px ${fonts.mono}`;
  ctx.fillText('PAGE 01', ix + iw, iy + flagH * 0.78);

  iy += flagH + Math.round(fh * 0.038);

  // Safe Passage Clause Card (strictly clipped & word-wrapped so long country names never overflow)
  const clauseH = Math.round(fh * 0.36);
  ctx.save();
  ctx.fillStyle = 'rgba(120, 53, 15, 0.05)';
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, clauseH, 12);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, clauseH, 12);
  ctx.clip();

  const clausePadX = 14;
  const clauseInnerW = iw - clausePadX * 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e293b';
  const clauseTitle = fitSingleLineText(
    ctx,
    'SOVEREIGN REQUEST & SAFE PASSAGE CLAUSE',
    clauseInnerW,
    Math.max(9, Math.round(iw * 0.031)),
    7,
    '800',
    fonts.sans
  );
  const titleY = iy + Math.max(16, Math.round(clauseH * 0.18));
  ctx.fillText(clauseTitle.fittedText, ix + clausePadX, titleY);

  const fullQuote = `“The Ministry of Foreign Affairs of ${passport.nationality} hereby requests all whom it may concern to permit the citizen named herein to pass freely without let or hindrance, and to afford lawful assistance and residency courtesies.”`;
  const quoteAvailH = clauseH - (titleY - iy) - 14;
  let quotePx = Math.max(9, Math.round(iw * 0.031));
  ctx.font = `italic 600 ${quotePx}px ${fonts.serif}`;
  let wrappedLines = wrapTextLines(ctx, fullQuote, clauseInnerW);

  while (
    quotePx > 7 &&
    wrappedLines.length * Math.round(quotePx * 1.32) > quoteAvailH
  ) {
    quotePx -= 1;
    ctx.font = `italic 600 ${quotePx}px ${fonts.serif}`;
    wrappedLines = wrapTextLines(ctx, fullQuote, clauseInnerW);
  }

  ctx.fillStyle = '#475569';
  const lineStep = Math.round(quotePx * 1.30);
  const maxLines = Math.max(1, Math.floor(quoteAvailH / Math.max(10, lineStep)));
  wrappedLines.slice(0, maxLines).forEach((line, idx) => {
    ctx.fillText(
      line,
      ix + clausePadX,
      titleY + Math.max(14, Math.round(quotePx * 1.25)) + idx * lineStep
    );
  });
  ctx.restore();

  // National Crest in center
  drawNationalCrestOnCanvas(
    ctx,
    spec.iso3,
    '#d97706',
    ix + iw / 2,
    fy + Math.round(fh * 0.67),
    Math.round(Math.min(iw, fh) * 0.165),
    0.92
  );

  // Bottom Authority Footer + Seamless ReFIREly Seal
  const footerY = fy + fh - Math.round(fh * 0.048);
  const sealH = Math.max(18, Math.round(fh * 0.042));
  const sealW = drawRefirelySeamlessCardSealOnCanvas(
    ctx,
    ix + iw,
    footerY - Math.round(sealH * 0.74),
    sealH,
    flagImages,
    {
      subLabel: 'VERIFIED',
      bgColor: 'rgba(255, 251, 235, 0.94)',
      borderColor: 'rgba(217, 119, 6, 0.4)',
    }
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = '#475569';
  const authFit = fitSingleLineText(
    ctx,
    `AUTHORITY: ${passport.issuingAuthority}`,
    iw - sealW - 12,
    Math.max(8, Math.round(iw * 0.027)),
    7,
    '800',
    fonts.sans
  );
  ctx.fillText(authFit.fittedText, ix, footerY);

  ctx.restore();
}

/**
 * Renders any slide of the Digital Passport onto the target HTML5 Canvas using light-colored backgrounds,
 * real FlagCDN country flags, the Open Passport Booklet with leatherette cover rim & natural 3D center hinge,
 * resolution-adaptive visa stickers and stamps, blurred personal information, and the official ReFIREly emblem image.
 */
export function renderPassportSocialSlideCanvas(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  passport: DigitalPassportData;
  slide: PassportCarouselSlideSpec;
  flagImages: Record<string, HTMLImageElement | null>;
  blurPersonalInfo: boolean;
  stampAnimProgress?: number; // 0..1 for video animation
}): void {
  const {
    ctx,
    width: w,
    height: h,
    passport,
    slide,
    flagImages,
    blurPersonalInfo,
    stampAnimProgress = 1,
  } = params;

  ctx.clearRect(0, 0, w, h);
  drawLightPassportBackdrop(ctx, w, h);

  const spec = getPassportSpecForNationality(passport.nationality);
  const isWideLandscape = w >= h * 1.25; // 1600x900, 1920x1080, 1760x1250
  const isTallStory = h >= w * 1.5; // 1080x1920
  const padX = Math.round(w * 0.042);
  const topY = Math.round(h * 0.034);

  // =========================================================================
  // TOP HEADER CHROME (MINIMAL BRAND LOCKUP ON SLIDE 1; HOLDER CONTEXT ON SLIDES 2+)
  // =========================================================================
  const fonts = getWebsitePassportFonts();
  const headerFlagH = Math.max(24, Math.round(Math.min(w, h) * 0.028));
  const headerFlagW = Math.round(headerFlagH * 1.48);
  const headerEmblemSize = Math.round(headerFlagH * 1.18);

  // Subtle top-right slide counter (clean hairline badge)
  const badgeText = `SLIDE ${slide.slideNumber} OF ${slide.totalSlides}`;
  const badgeFontPx = Math.max(11, Math.round(Math.min(w, h) * 0.0125));
  ctx.font = `800 ${badgeFontPx}px ${fonts.mono}`;
  const bw = ctx.measureText(badgeText).width + 26;
  const bh = Math.max(26, Math.round(headerEmblemSize * 0.82));
  const badgeY = topY + Math.round((headerEmblemSize - bh) / 2);
  ctx.fillStyle = 'rgba(255, 253, 247, 0.92)';
  ctx.strokeStyle = 'rgba(180, 145, 85, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(w - padX - bw, badgeY, bw, bh, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#78350f';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, w - padX - bw / 2, badgeY + Math.round(bh * 0.66));

  if (slide.type === 'cover-overview') {
    // Clean single brand lockup on Slide 1 (holder identity lives exclusively in the Hero section)
    drawRefirelySquircleEmblemOnCanvas(ctx, padX, topY, headerEmblemSize, flagImages, 1);

    const brandX = padX + headerEmblemSize + 12;
    const brandFontPx = Math.max(17, Math.round(Math.min(w, h) * 0.022));
    const brandBaselineY = topY + Math.round(headerEmblemSize * 0.68);
    ctx.textAlign = 'left';
    ctx.font = `800 ${brandFontPx}px ${fonts.display}`;

    let cursorX = brandX;
    ctx.fillStyle = '#0f172a';
    ctx.fillText('Re', cursorX, brandBaselineY);
    cursorX += ctx.measureText('Re').width;
    ctx.fillStyle = '#ea580c';
    ctx.fillText('FIRE', cursorX, brandBaselineY);
    cursorX += ctx.measureText('FIRE').width;
    ctx.fillStyle = '#10b981';
    ctx.fillText('ly', cursorX, brandBaselineY);
    cursorX += ctx.measureText('ly').width;
    ctx.fillStyle = '#64748b';
    ctx.font = `700 ${Math.max(12, Math.round(brandFontPx * 0.78))}px ${fonts.sans}`;
    ctx.fillText('.com', cursorX, brandBaselineY);
    cursorX += ctx.measureText('.com').width + 12;

    const studioAvailW = w - padX - bw - cursorX - 16;
    if (studioAvailW >= 120) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cursorX, topY + Math.round(headerEmblemSize * 0.2), 1.2, Math.round(headerEmblemSize * 0.6));
      ctx.fillStyle = '#0f766e';
      const tagFit = fitSingleLineText(
        ctx,
        'DIGITAL PASSPORT STUDIO',
        studioAvailW - 14,
        Math.max(10, Math.round(Math.min(w, h) * 0.0125)),
        8,
        '800',
        fonts.sans
      );
      ctx.fillText(tagFit.fittedText, cursorX + 12, topY + Math.round(headerEmblemSize * 0.64));
    }
  } else {
    // On Slides 2–4+, show compact holder context in header for carousel continuity
    drawRefirelySquircleEmblemOnCanvas(ctx, padX, topY, headerEmblemSize, flagImages, 1);
    drawFlagBadgeOnCanvas(
      ctx,
      passport.nationality,
      flagImages,
      padX + headerEmblemSize + 8,
      topY + Math.round((headerEmblemSize - headerFlagH) / 2),
      headerFlagW,
      headerFlagH
    );

    const headerTextX = padX + headerEmblemSize + 8 + headerFlagW + 12;
    const headerAvailW = Math.max(120, w - padX - bw - headerTextX - 16);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f766e';
    const topSubFit = fitSingleLineText(
      ctx,
      'REFIRELY DIGITAL PASSPORT STUDIO',
      headerAvailW,
      Math.max(10, Math.round(Math.min(w, h) * 0.012)),
      8,
      '800',
      fonts.sans
    );
    ctx.fillText(topSubFit.fittedText, headerTextX, topY + Math.round(headerFlagH * 0.42));

    ctx.fillStyle = '#0f172a';
    const topMainFit = fitSingleLineText(
      ctx,
      `${passport.holderGivenNames} ${passport.holderSurname} · ${passport.nationality}`,
      headerAvailW,
      Math.max(15, Math.round(Math.min(w, h) * 0.02)),
      11,
      '800',
      fonts.display
    );
    ctx.fillText(topMainFit.fittedText, headerTextX, topY + Math.round(headerFlagH * 1.15));
  }

  const contentTop = topY + headerEmblemSize + (isTallStory ? 28 : 18);
  const contentBottom = h - Math.round(h * 0.048);
  const contentW = w - padX * 2;
  const contentH = contentBottom - contentTop;

  // =========================================================================
  // SLIDE TYPE 1: PASSPORT COVER & GLOBAL MOBILITY OVERVIEW (ZERO DUPLICATION)
  // =========================================================================
  if (slide.type === 'cover-overview') {
    const targetSpreadRatio = 176 / 125;

    if (isWideLandscape) {
      let bookH = contentH - 6;
      let bookW = Math.round(bookH * targetSpreadRatio);
      if (bookW > contentW) {
        bookW = contentW;
        bookH = Math.round(bookW / targetSpreadRatio);
      }
      const bookX = Math.round((w - bookW) / 2);
      const bookY = contentTop + Math.round((contentH - bookH) / 2);

      const { leftPage, rightPage } = drawOpenBookletSpreadFrameOnCanvas(
        ctx,
        passport,
        bookX,
        bookY,
        bookW,
        bookH,
        true
      );
      drawFrontCoverContentInPage(ctx, passport, flagImages, leftPage);
      drawInsideCoverFolioInPage(ctx, passport, flagImages, rightPage, blurPersonalInfo);
    } else {
      // VERTICAL / SQUARE / STORY EDITORIAL ARCHITECTURE:
      // Top Hero Split: Closed Authentic Passport Cover (left) + Holder Credential Dossier (right)
      // Lower Complementary Zone: Global Mobility KPIs + Visited Destinations (appears ONCE, exclusively below)
      const stats = computePassportMobilityStatistics(passport);
      const heroGap = Math.max(20, Math.round(contentW * 0.028));
      const sectionGap = isTallStory ? 28 : 22;
      const coverAspect = 88 / 125; // Authentic ICAO ID-3 passport cover proportion

      const heroH = isTallStory
        ? Math.round(contentH * 0.365)
        : h <= w * 1.05
          ? Math.round(contentH * 0.495) // 1:1 Square
          : Math.round(contentH * 0.465); // 4:5 Portrait

      const coverW = Math.min(Math.round(contentW * 0.45), Math.round(heroH * coverAspect));
      const dossierX = padX + coverW + heroGap;
      const dossierW = contentW - coverW - heroGap;

      // ZONE 1 LEFT: Authentic Closed Leatherette Passport Cover
      drawClosedPassportCoverOnCanvas(
        ctx,
        passport,
        flagImages,
        padX,
        contentTop,
        coverW,
        heroH
      );

      // ZONE 1 RIGHT (Adjacent to Cover): Holder Identity & Document Credentials ONLY
      drawHolderCredentialDossierCard(
        ctx,
        dossierX,
        contentTop,
        dossierW,
        heroH,
        passport,
        spec,
        flagImages,
        blurPersonalInfo,
        fonts
      );

      // ZONE 2 (Below Cover): Distinct Global Mobility Summary & Destinations Directory
      const lowerY = contentTop + heroH + sectionGap;
      const lowerH = contentBottom - lowerY;

      if (isTallStory && lowerH >= 640) {
        // 9:16 Story / Reel: Three balanced, non-overlapping editorial cards
        const kpiCardH = Math.round(lowerH * 0.22);
        const destCardH = Math.round(lowerH * 0.37);
        const highlightCardH = lowerH - kpiCardH - destCardH - sectionGap * 2;

        // Card A: Global Mobility Metrics
        drawEditorialCardSurface(ctx, padX, lowerY, contentW, kpiCardH, 20);
        const kPadX = 30;
        const kPadY = 22;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f766e';
        ctx.font = `800 13px ${fonts.sans}`;
        ctx.fillText('GLOBAL MOBILITY OVERVIEW', padX + kPadX, lowerY + kPadY + 11);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 12px ${fonts.mono}`;
        ctx.fillText(
          `AVG STAY · ${stats.avgStayDays} DAYS`,
          padX + contentW - kPadX,
          lowerY + kPadY + 11
        );

        drawMobilityKpiRow(
          ctx,
          padX + kPadX,
          lowerY + kPadY + 26,
          contentW - kPadX * 2,
          kpiCardH - kPadY * 2 - 26,
          stats,
          fonts
        );

        // Card B: Visited Destinations Directory (3 x 3)
        const destY = lowerY + kpiCardH + sectionGap;
        drawEditorialCardSurface(ctx, padX, destY, contentW, destCardH, 20);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#78350f';
        ctx.font = `800 13px ${fonts.sans}`;
        ctx.fillText('DESTINATIONS LOGGED', padX + kPadX, destY + kPadY + 11);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 12px ${fonts.mono}`;
        ctx.fillText(
          `${stats.uniqueCountriesList.length} COUNTRIES`,
          padX + contentW - kPadX,
          destY + kPadY + 11
        );

        drawDestinationsFlagDirectory(
          ctx,
          padX + kPadX,
          destY + kPadY + 30,
          contentW - kPadX * 2,
          destCardH - kPadY * 2 - 30,
          passport,
          stats,
          flagImages,
          fonts,
          { cols: 3, maxRows: 3, showMetaTag: true }
        );

        // Card C: Active Visas & Recent Journey Preview (unique Story/Reel content)
        const hiY = destY + destCardH + sectionGap;
        drawEditorialCardSurface(ctx, padX, hiY, contentW, highlightCardH, 20);

        const hasVisas = passport.visas.length > 0;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#3730a3';
        ctx.font = `800 13px ${fonts.sans}`;
        ctx.fillText(
          hasVisas ? 'ACTIVE CONSULAR VISAS & RESIDENCY' : 'RECENT BORDER CROSSINGS',
          padX + kPadX,
          hiY + kPadY + 11
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = '#0f766e';
        ctx.font = `700 12px ${fonts.sans}`;
        ctx.fillText(
          'SWIPE FOR BIO ID, VISAS & STAMPS →',
          padX + contentW - kPadX,
          hiY + kPadY + 11
        );

        const listTop = hiY + kPadY + 32;
        const listAvailH = highlightCardH - kPadY * 2 - 32;
        const rowsData = hasVisas
          ? passport.visas.slice(0, 3).map(v => ({
              country: v.countryName,
              title: `${v.countryName} — ${v.visaType}`,
              sub: `${v.visaCategory} · ${v.entries} Entries`,
              rightMeta: `UNTIL ${v.validUntil}`,
              accent: '#3730a3',
            }))
          : passport.stamps.slice(0, 3).map(st => ({
              country: st.countryName,
              title: `${st.countryName} — ${st.portOfEntry}`,
              sub: st.purpose || 'Verified Immigration Entry',
              rightMeta: st.entryDate,
              accent: '#b45309',
            }));

        const itemCount = Math.max(1, rowsData.length);
        const itemGap = 12;
        const rowH = Math.min(82, Math.floor((listAvailH - itemGap * (itemCount - 1)) / itemCount));

        rowsData.forEach((rowItem, idx) => {
          const ry = listTop + idx * (rowH + itemGap);
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = 'rgba(180, 145, 85, 0.3)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.roundRect(padX + kPadX, ry, contentW - kPadX * 2, rowH, 12);
          ctx.fill();
          ctx.stroke();

          const rFlagH = Math.max(18, Math.min(26, Math.round(rowH * 0.36)));
          const rFlagW = Math.round(rFlagH * 1.46);
          drawFlagBadgeOnCanvas(
            ctx,
            rowItem.country,
            flagImages,
            padX + kPadX + 16,
            ry + Math.round((rowH - rFlagH) / 2),
            rFlagW,
            rFlagH
          );

          ctx.textAlign = 'right';
          ctx.fillStyle = rowItem.accent;
          ctx.font = `700 12px ${fonts.mono}`;
          const rightW = ctx.measureText(rowItem.rightMeta).width + 16;
          ctx.fillText(rowItem.rightMeta, padX + contentW - kPadX - 16, ry + Math.round(rowH * 0.56));

          const tx = padX + kPadX + 16 + rFlagW + 14;
          const tAvail = contentW - kPadX * 2 - (tx - (padX + kPadX)) - rightW - 14;

          ctx.textAlign = 'left';
          ctx.fillStyle = '#0f172a';
          const rTitle = fitSingleLineText(ctx, rowItem.title, tAvail, 15, 10, '800', fonts.display);
          ctx.fillText(rTitle.fittedText, tx, ry + Math.round(rowH * 0.44));

          ctx.fillStyle = '#64748b';
          const rSub = fitSingleLineText(ctx, rowItem.sub, tAvail, 12, 9, '600', fonts.sans);
          ctx.fillText(rSub.fittedText, tx, ry + Math.round(rowH * 0.74));
        });
      } else if (lowerH >= 200) {
        // 4:5 Portrait & 1:1 Square: One unified, refined Global Mobility & Destinations Ledger
        drawEditorialCardSurface(ctx, padX, lowerY, contentW, lowerH, 20);

        const lPadX = Math.max(24, Math.round(contentW * 0.032));
        const lPadY = Math.max(20, Math.round(lowerH * 0.05));
        const ix = padX + lPadX;
        const iw = contentW - lPadX * 2;
        let iy = lowerY + lPadY;

        // Top Eyebrow Row
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f766e';
        const hdrPx = Math.max(11, Math.min(13, Math.round(lowerH * 0.025)));
        ctx.font = `800 ${hdrPx}px ${fonts.sans}`;
        ctx.fillText('GLOBAL MOBILITY OVERVIEW', ix, iy + hdrPx);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 ${Math.max(10, hdrPx - 1)}px ${fonts.mono}`;
        ctx.fillText(`AVG STAY · ${stats.avgStayDays} DAYS`, ix + iw, iy + hdrPx);
        iy += hdrPx + Math.round(lowerH * 0.03);

        // 4-Column Editorial KPI Row
        const kpiH = Math.max(76, Math.min(132, Math.round(lowerH * 0.25)));
        drawMobilityKpiRow(ctx, ix, iy, iw, kpiH, stats, fonts);
        iy += kpiH + Math.round(lowerH * 0.036);

        // Hairline Divider
        ctx.strokeStyle = 'rgba(180, 145, 85, 0.28)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix + iw, iy);
        ctx.stroke();
        iy += Math.round(lowerH * 0.044);

        // Visited Destinations Directory (exclusively here — never duplicated beside the cover)
        ctx.textAlign = 'left';
        ctx.fillStyle = '#78350f';
        ctx.font = `800 ${hdrPx}px ${fonts.sans}`;
        ctx.fillText('DESTINATIONS LOGGED', ix, iy + hdrPx);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748b';
        ctx.font = `700 ${Math.max(10, hdrPx - 1)}px ${fonts.mono}`;
        ctx.fillText(
          `${stats.uniqueCountriesList.length} ${stats.uniqueCountriesList.length === 1 ? 'COUNTRY' : 'COUNTRIES'}`,
          ix + iw,
          iy + hdrPx
        );
        iy += hdrPx + Math.round(lowerH * 0.034);

        const destAvailH = lowerY + lowerH - lPadY - iy;
        const maxRows = destAvailH >= 175 ? 3 : 2;
        drawDestinationsFlagDirectory(
          ctx,
          ix,
          iy,
          iw,
          destAvailH,
          passport,
          stats,
          flagImages,
          fonts,
          { cols: 3, maxRows, showMetaTag: destAvailH >= 120 }
        );
      }
    }
  }

  // =========================================================================
  // SLIDE TYPE 2: BIOGRAPHIC ID SPREAD / PAGE (WITH 2-COLUMN GRID & BLURRED PII)
  // =========================================================================
  if (slide.type === 'biographic-id') {
    if (isWideLandscape) {
      const targetSpreadRatio = 176 / 125;
      let bookH = contentH - 6;
      let bookW = Math.round(bookH * targetSpreadRatio);
      if (bookW > contentW) {
        bookW = contentW;
        bookH = Math.round(bookW / targetSpreadRatio);
      }
      const bookX = Math.round((w - bookW) / 2);
      const bookY = contentTop + Math.round((contentH - bookH) / 2);

      const { leftPage, rightPage } = drawOpenBookletSpreadFrameOnCanvas(
        ctx,
        passport,
        bookX,
        bookY,
        bookW,
        bookH,
        false
      );
      drawSafePassagePageInRect(ctx, passport, flagImages, leftPage);
      drawBiographicDataInPage(ctx, passport, flagImages, rightPage, blurPersonalInfo, false);
    } else {
      const pageRect = drawSingleBookletPageInJacketOnCanvas(
        ctx,
        passport,
        padX,
        contentTop,
        contentW,
        contentH
      );
      drawBiographicDataInPage(ctx, passport, flagImages, pageRect, blurPersonalInfo, true);
    }
  }

  // =========================================================================
  // SLIDE TYPE 3: DEDICATED HOLOGRAPHIC VISA FOIL STICKERS ONLY (SEPARATED FROM STAMPS)
  // =========================================================================
  if (slide.type === 'visas-page') {
    const startVisaIdx = slide.visaSliceStart ?? 0;
    const endVisaIdx = slide.visaSliceEnd ?? 3;
    const visas =
      passport.visas.length > 0
        ? passport.visas.slice(startVisaIdx, endVisaIdx)
        : [];
    const visaSpreadOffset = Math.floor(startVisaIdx / 3) * 2;
    const leftVisaPageNo = 3 + visaSpreadOffset;
    const rightVisaPageNo = 4 + visaSpreadOffset;

    if (isWideLandscape) {
      const targetSpreadRatio = 176 / 125;
      let bookH = contentH - 6;
      let bookW = Math.round(bookH * targetSpreadRatio);
      if (bookW > contentW) {
        bookW = contentW;
        bookH = Math.round(bookW / targetSpreadRatio);
      }
      const bookX = Math.round((w - bookW) / 2);
      const bookY = contentTop + Math.round((contentH - bookH) / 2);

      const { leftPage, rightPage } = drawOpenBookletSpreadFrameOnCanvas(
        ctx,
        passport,
        bookX,
        bookY,
        bookW,
        bookH,
        false
      );

      const leftVisas = visas.slice(0, Math.ceil(visas.length / 2) || 1);
      const rightVisas = visas.slice(Math.ceil(visas.length / 2) || 1);

      const renderVisaPageSide = (
        rect: { x: number; y: number; w: number; h: number },
        pageNumLabel: string,
        sideVisas: PassportVisaItem[]
      ) => {
        const pad = Math.max(12, Math.round(rect.w * 0.048));
        const fx = rect.x + pad;
        const fy = rect.y + pad;
        const fw = rect.w - pad * 2;
        const fh = rect.h - pad * 2;

        ctx.strokeStyle = 'rgba(180, 130, 50, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(fx, fy, fw, fh, 12);
        ctx.stroke();

        const ix = fx + 14;
        const iy = fy + 14;
        const iw = fw - 28;

        ctx.textAlign = 'left';
        ctx.fillStyle = '#115e59';
        ctx.font = `800 ${Math.max(10, Math.round(iw * 0.031))}px ${fonts.sans}`;
        ctx.fillText('VISAS • CONSULAR ENDORSEMENTS', ix, iy + 12);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#78350f';
        ctx.font = `700 ${Math.max(10, Math.round(iw * 0.029))}px ${fonts.mono}`;
        ctx.fillText(pageNumLabel, ix + iw, iy + 12);

        const bodyY = iy + 26;
        const bodyH = fh - 52;

        if (sideVisas.length >= 2) {
          const gap = 12;
          const vCardH = Math.floor((bodyH - gap) / 2);
          sideVisas.slice(0, 2).forEach((v, idx) => {
            drawVisaStickerCardOnCanvas(
              ctx,
              v,
              passport,
              flagImages,
              ix,
              bodyY + idx * (vCardH + gap),
              iw,
              vCardH,
              blurPersonalInfo
            );
          });
        } else if (sideVisas.length === 1) {
          const vCardH = Math.min(Math.round(bodyH * 0.56), Math.round(iw * 0.58));
          drawVisaStickerCardOnCanvas(
            ctx,
            sideVisas[0],
            passport,
            flagImages,
            ix,
            bodyY,
            iw,
            vCardH,
            blurPersonalInfo
          );

          // Consular Visa Verification Box below single visa sticker (no immigration stamps on visa page)
          const noteY = bodyY + vCardH + 14;
          const noteH = bodyH - vCardH - 14;
          if (noteH >= 85) {
            ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
            ctx.strokeStyle = 'rgba(217, 119, 6, 0.38)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(ix, noteY, iw, noteH, 10);
            ctx.fill();
            ctx.stroke();

            const sealW = drawRefirelySeamlessCardSealOnCanvas(
              ctx,
              ix + iw - 10,
              noteY + 10,
              18,
              flagImages,
              {
                subLabel: 'VISA FOIL',
                bgColor: 'rgba(255, 255, 255, 0.94)',
                borderColor: 'rgba(16, 185, 129, 0.42)',
              }
            );

            ctx.textAlign = 'left';
            ctx.fillStyle = '#0f766e';
            const nHdr = fitSingleLineText(
              ctx,
              'CONSULAR RESIDENCY & MULTIPLE-ENTRY PRIVILEGE',
              iw - sealW - 28,
              10,
              8,
              '800',
              fonts.sans
            );
            ctx.fillText(nHdr.fittedText, ix + 12, noteY + 23);

            ctx.fillStyle = '#334155';
            const nBody = fitSingleLineText(
              ctx,
              `${sideVisas[0].countryName} • ${sideVisas[0].visaCategory} (${sideVisas[0].entries} Entries)`,
              iw - 24,
              11,
              8,
              '800',
              fonts.display
            );
            ctx.fillText(nBody.fittedText, ix + 12, noteY + Math.round(noteH * 0.56));

            ctx.fillStyle = '#64748b';
            const nSub = fitSingleLineText(
              ctx,
              `Valid ${sideVisas[0].validFrom} to ${sideVisas[0].validUntil} • ICAO Doc 9303 MRV-A Compliant`,
              iw - 24,
              9,
              7,
              '700',
              fonts.sans
            );
            ctx.fillText(nSub.fittedText, ix + 12, noteY + Math.round(noteH * 0.80));
          }
        } else {
          // Reserved official visa endorsement page when no additional visas occupy this side
          drawNationalCrestOnCanvas(
            ctx,
            spec.iso3,
            '#d97706',
            ix + iw / 2,
            bodyY + Math.round(bodyH * 0.44),
            Math.round(Math.min(iw, bodyH) * 0.16),
            0.16
          );
          ctx.textAlign = 'center';
          ctx.fillStyle = '#78350f';
          ctx.font = `800 ${Math.max(11, Math.round(iw * 0.032))}px ${fonts.sans}`;
          ctx.fillText(
            'RESERVED FOR CONSULAR ENDORSEMENTS',
            ix + iw / 2,
            bodyY + Math.round(bodyH * 0.72)
          );
          ctx.fillStyle = '#64748b';
          ctx.font = `600 ${Math.max(10, Math.round(iw * 0.026))}px ${fonts.sans}`;
          ctx.fillText(
            'ICAO Doc 9303 MRV-A Visa Foil Page',
            ix + iw / 2,
            bodyY + Math.round(bodyH * 0.79)
          );
        }
      };

      renderVisaPageSide(
        leftPage,
        `PAGE ${String(leftVisaPageNo).padStart(2, '0')}`,
        leftVisas
      );
      renderVisaPageSide(
        rightPage,
        `PAGE ${String(rightVisaPageNo).padStart(2, '0')}`,
        rightVisas
      );
    } else {
      // Portrait / Square / Story resolutions: Dedicated Leatherette-Rimmed Passport Visa Page (Zero Stamps)
      const pageRect = drawSingleBookletPageInJacketOnCanvas(
        ctx,
        passport,
        padX,
        contentTop,
        contentW,
        contentH
      );

      const pad = Math.max(14, Math.round(pageRect.w * 0.04));
      const fx = pageRect.x + pad;
      const fy = pageRect.y + pad;
      const fw = pageRect.w - pad * 2;
      const fh = pageRect.h - pad * 2;

      ctx.strokeStyle = 'rgba(180, 130, 50, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, fh, 14);
      ctx.stroke();

      const ix = fx + 18;
      let iy = fy + 18;
      const iw = fw - 36;

      const pagesBadgeText = `PAGES ${String(leftVisaPageNo).padStart(2, '0')}–${String(rightVisaPageNo).padStart(2, '0')}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#78350f';
      const pgFontPx = Math.max(11, Math.round(iw * 0.02));
      ctx.font = `700 ${pgFontPx}px ${fonts.mono}`;
      const pgW = ctx.measureText(pagesBadgeText).width;
      ctx.fillText(pagesBadgeText, ix + iw, iy + 14);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#115e59';
      const vHdrFit = fitSingleLineText(
        ctx,
        'VISAS & RESIDENCY PERMITS • OFFICIAL CONSULAR FOIL STICKERS',
        iw - pgW - 16,
        Math.max(11, Math.round(iw * 0.021)),
        8,
        '800',
        fonts.sans
      );
      ctx.fillText(vHdrFit.fittedText, ix, iy + 14);

      iy += 30;
      const availH = fy + fh - 22 - iy;
      const shownVisas = visas.slice(0, 3);
      const count = Math.max(1, shownVisas.length);
      const gap = 18;

      // Dedicated visa sticker sizing so stickers fill the visa page cleanly without stretching out of proportion
      const maxNaturalStickerH = Math.min(
        Math.round(iw * 0.42),
        isTallStory ? (count <= 2 ? 360 : 320) : count <= 2 ? 295 : 245
      );
      const rawAllottedH = Math.floor((availH - gap * (count - 1)) / count);
      const cardH = Math.min(maxNaturalStickerH, rawAllottedH);
      const totalVisasUsedH = cardH * count + gap * (count - 1);

      shownVisas.forEach((visa, idx) => {
        const vy = iy + idx * (cardH + gap);
        drawVisaStickerCardOnCanvas(
          ctx,
          visa,
          passport,
          flagImages,
          ix,
          vy,
          iw,
          cardH,
          blurPersonalInfo
        );
      });

      // Clean Consular Visa Registry & Sovereign Residency Privileges Summary Card in any remaining bottom space (zero stamps)
      const remainingY = iy + totalVisasUsedH + 18;
      const remainingH = fy + fh - 18 - remainingY;
      if (remainingH >= 115) {
        ctx.save();
        const boxH = Math.min(remainingH, isTallStory ? 220 : 155);
        const boxY = remainingY + Math.round((remainingH - boxH) / 2);

        const cGrad = ctx.createLinearGradient(ix, boxY, ix + iw, boxY + boxH);
        cGrad.addColorStop(0, 'rgba(240, 253, 250, 0.94)');
        cGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.95)');
        cGrad.addColorStop(1, 'rgba(238, 242, 255, 0.94)');

        ctx.fillStyle = cGrad;
        ctx.strokeStyle = 'rgba(15, 118, 110, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(ix, boxY, iw, boxH, 12);
        ctx.fill();
        ctx.stroke();

        const sealW = drawRefirelySeamlessCardSealOnCanvas(
          ctx,
          ix + iw - 14,
          boxY + 12,
          22,
          flagImages,
          {
            subLabel: 'CONSULAR',
            bgColor: 'rgba(255, 255, 255, 0.96)',
            borderColor: 'rgba(217, 119, 6, 0.42)',
          }
        );

        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f766e';
        const regHdrFit = fitSingleLineText(
          ctx,
          'CONSULAR VISA FOIL REGISTRY & SOVEREIGN RESIDENCY RIGHTS',
          iw - sealW - 36,
          Math.max(11, Math.round(iw * 0.02)),
          8,
          '800',
          fonts.sans
        );
        ctx.fillText(regHdrFit.fittedText, ix + 16, boxY + 26);

        const visaNames = passport.visas
          .map(v => `${v.countryName} (${v.visaCategory})`)
          .join('  •  ');
        ctx.fillStyle = '#0f172a';
        const vListFit = fitSingleLineText(
          ctx,
          visaNames || `${passport.nationality} Sovereign Mobility`,
          iw - 32,
          Math.max(12, Math.round(iw * 0.022)),
          9,
          '800',
          fonts.display
        );
        ctx.fillText(vListFit.fittedText, ix + 16, boxY + Math.round(boxH * 0.56));

        ctx.fillStyle = '#475569';
        const regNoteFit = fitSingleLineText(
          ctx,
          'Machine-Readable Consular Visas (ICAO Doc 9303 MRV-A) • Entry & Exit Stamps Shown on Following Pages',
          iw - 32,
          Math.max(10, Math.round(iw * 0.017)),
          8,
          '700',
          fonts.sans
        );
        ctx.fillText(regNoteFit.fittedText, ix + 16, boxY + Math.round(boxH * 0.82));
        ctx.restore();
      }
    }
  }

  // =========================================================================
  // SLIDE TYPE 4+: IMMIGRATION ENTRY & EXIT STAMP PAGES (SCALED TO RESOLUTION)
  // =========================================================================
  if (slide.type === 'stamps-page') {
    const startIdx = slide.stampSliceStart ?? 0;
    const endIdx = slide.stampSliceEnd ?? 6;
    const pageStamps = passport.stamps.slice(startIdx, endIdx);
    const spreadNum = Math.floor(startIdx / 6);
    const leftPageNum = 5 + spreadNum * 2;
    const rightPageNum = 6 + spreadNum * 2;

    if (isWideLandscape) {
      const targetSpreadRatio = 176 / 125;
      let bookH = contentH - 6;
      let bookW = Math.round(bookH * targetSpreadRatio);
      if (bookW > contentW) {
        bookW = contentW;
        bookH = Math.round(bookW / targetSpreadRatio);
      }
      const bookX = Math.round((w - bookW) / 2);
      const bookY = contentTop + Math.round((contentH - bookH) / 2);

      const { leftPage, rightPage } = drawOpenBookletSpreadFrameOnCanvas(
        ctx,
        passport,
        bookX,
        bookY,
        bookW,
        bookH,
        false
      );

      const halfSplit = Math.ceil(pageStamps.length / 2);
      const leftStamps = pageStamps.slice(0, Math.max(1, halfSplit));
      const rightStamps = pageStamps.slice(Math.max(1, halfSplit));

      const renderStampSidePage = (
        rect: { x: number; y: number; w: number; h: number },
        headerTitle: string,
        pageNo: number,
        stampsList: PassportStampItem[],
        globalOffset: number
      ) => {
        const pad = Math.max(12, Math.round(rect.w * 0.048));
        const fx = rect.x + pad;
        const fy = rect.y + pad;
        const fw = rect.w - pad * 2;
        const fh = rect.h - pad * 2;

        ctx.strokeStyle = 'rgba(180, 130, 50, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(fx, fy, fw, fh, 12);
        ctx.stroke();

        // Subtle watermark crest in center of stamp page
        drawNationalCrestOnCanvas(
          ctx,
          spec.iso3,
          '#d97706',
          fx + fw / 2,
          fy + fh / 2,
          Math.min(fw, fh) * 0.22,
          0.12
        );

        const ix = fx + 14;
        const iy = fy + 14;
        const iw = fw - 28;

        ctx.textAlign = 'left';
        ctx.fillStyle = '#78350f';
        ctx.font = `800 ${Math.max(10, Math.round(iw * 0.031))}px ${fonts.sans}`;
        ctx.fillText(headerTitle, ix, iy + 12);

        ctx.textAlign = 'right';
        ctx.font = `700 ${Math.max(10, Math.round(iw * 0.029))}px ${fonts.mono}`;
        ctx.fillText(`PAGE ${String(pageNo).padStart(2, '0')}`, ix + iw, iy + 12);

        const bodyY = iy + 24;
        const bodyH = fh - 48;
        if (stampsList.length === 0) {
          ctx.textAlign = 'center';
          ctx.fillStyle = '#78350f';
          ctx.font = `800 ${Math.max(10, Math.round(iw * 0.03))}px ${fonts.sans}`;
          ctx.fillText(
            'RESERVED FOR FUTURE IMMIGRATION STAMPS',
            ix + iw / 2,
            bodyY + Math.round(bodyH * 0.76)
          );
          return;
        }

        const rows = Math.max(1, stampsList.length);
        const slotH = bodyH / rows;

        stampsList.forEach((st, idx) => {
          const globalIdx = globalOffset + idx;
          const itemThreshold = globalIdx / Math.max(1, pageStamps.length);
          const localProgress = Math.max(
            0,
            Math.min(1, (stampAnimProgress - itemThreshold * 0.65) / 0.35)
          );
          const scaleAnim =
            localProgress <= 0 ? 0.01 : localProgress < 0.7 ? 1.25 - localProgress * 0.35 : 1;

          if (localProgress > 0.02) {
            const cardW = Math.min(iw * 0.88, slotH * 1.72);
            const cardH = Math.min(slotH * 0.86, cardW * 0.64);
            drawStampCardOnCanvas(
              ctx,
              st,
              flagImages,
              ix + iw / 2,
              bodyY + slotH / 2 + idx * slotH,
              cardW,
              cardH,
              scaleAnim
            );
          }
        });
      };

      renderStampSidePage(leftPage, 'IMMIGRATION STAMPS', leftPageNum, leftStamps, 0);
      renderStampSidePage(
        rightPage,
        'ENTRY / EXIT ENDORSEMENTS',
        rightPageNum,
        rightStamps,
        leftStamps.length
      );
    } else {
      const pageRect = drawSingleBookletPageInJacketOnCanvas(
        ctx,
        passport,
        padX,
        contentTop,
        contentW,
        contentH
      );

      const pad = Math.max(14, Math.round(pageRect.w * 0.04));
      const fx = pageRect.x + pad;
      const fy = pageRect.y + pad;
      const fw = pageRect.w - pad * 2;
      const fh = pageRect.h - pad * 2;

      ctx.strokeStyle = 'rgba(180, 130, 50, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, fh, 14);
      ctx.stroke();

      drawNationalCrestOnCanvas(
        ctx,
        spec.iso3,
        '#d97706',
        fx + fw / 2,
        fy + fh / 2,
        Math.min(fw, fh) * 0.24,
        0.11
      );

      const ix = fx + 18;
      const iy = fy + 18;
      const iw = fw - 36;

      const pageLabelText = `PAGES ${String(leftPageNum).padStart(2, '0')}–${String(rightPageNum).padStart(2, '0')}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#78350f';
      ctx.font = `700 ${Math.max(11, Math.round(iw * 0.02))}px ${fonts.mono}`;
      const pageLblW = ctx.measureText(pageLabelText).width;
      ctx.fillText(pageLabelText, ix + iw, iy + 14);

      const sealW = drawRefirelySeamlessCardSealOnCanvas(
        ctx,
        ix + iw - pageLblW - 10,
        iy - 2,
        20,
        flagImages,
        {
          subLabel: 'STAMPS',
          bgColor: 'rgba(255, 251, 235, 0.94)',
          borderColor: 'rgba(217, 119, 6, 0.38)',
        }
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#78350f';
      const stHdrFit = fitSingleLineText(
        ctx,
        `OFFICIAL IMMIGRATION ENTRY & EXIT STAMPS  •  ${slide.subtitle.toUpperCase()}`,
        iw - pageLblW - sealW - 22,
        Math.max(11, Math.round(iw * 0.021)),
        8,
        '800',
        fonts.sans
      );
      ctx.fillText(stHdrFit.fittedText, ix, iy + 14);

      const bodyY = iy + 32;
      const bodyH = fy + fh - 26 - bodyY;

      const count = Math.max(1, pageStamps.length);
      const cols = count === 1 ? 1 : 2;
      const rows = Math.max(1, Math.ceil(count / cols));
      const cellW = iw / cols;
      const cellH = bodyH / rows;

      pageStamps.forEach((st, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const isLastSingleInRow = count % 2 === 1 && idx === count - 1 && cols === 2;
        const cx = isLastSingleInRow ? ix + iw / 2 : ix + cellW / 2 + col * cellW;
        const cy = bodyY + cellH / 2 + row * cellH;

        const itemThreshold = idx / count;
        const localProgress = Math.max(
          0,
          Math.min(1, (stampAnimProgress - itemThreshold * 0.65) / 0.35)
        );
        const scaleAnim =
          localProgress <= 0 ? 0.01 : localProgress < 0.7 ? 1.25 - localProgress * 0.35 : 1;

        if (localProgress > 0.02) {
          const cardW = Math.min(cellW * 0.88, cellH * 1.55);
          const cardH = Math.min(cellH * 0.84, cardW * 0.66);
          drawStampCardOnCanvas(ctx, st, flagImages, cx, cy, cardW, cardH, scaleAnim);
        }
      });
    }
  }

  // =========================================================================
  // BOTTOM FOOTER BRANDING (QUIET, SINGLE-LINE SIGNATURE)
  // =========================================================================
  const footerFontPx = Math.max(11, Math.round(Math.min(w, h) * 0.0115));
  const footerText = blurPersonalInfo
    ? 'refirely.com/digital-passport  ·  Privacy Protected'
    : 'refirely.com/digital-passport  ·  ReFIREly Digital Passport Studio';
  ctx.font = `700 ${footerFontPx}px ${fonts.sans}`;
  const footerTextW = ctx.measureText(footerText).width;
  const footerIconSize = Math.max(15, Math.round(footerFontPx * 1.4));
  const totalFooterW = footerIconSize + 8 + footerTextW;
  const footerStartX = Math.round((w - totalFooterW) / 2);
  const footerBaselineY = h - Math.round(h * 0.017);

  drawRefirelySquircleEmblemOnCanvas(
    ctx,
    footerStartX,
    footerBaselineY - Math.round(footerIconSize * 0.78),
    footerIconSize,
    flagImages,
    0.92
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748b';
  ctx.font = `700 ${footerFontPx}px ${fonts.sans}`;
  ctx.fillText(footerText, footerStartX + footerIconSize + 8, footerBaselineY);
}

/**
 * Schedules subtle tactile passport stamp thud + celebratory chime effects on Web Audio API
 * during Story/Reel video recording.
 */
export function schedulePassportStampAudioEffects(
  audioCtx: AudioContext,
  destination: AudioNode,
  startTime: number,
  stampTimestampsSec: number[]
): AudioNode[] {
  const nodes: AudioNode[] = [];
  stampTimestampsSec.forEach(offsetSec => {
    const t = startTime + offsetSec;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.14);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

    osc.connect(g);
    g.connect(destination);
    osc.start(t);
    osc.stop(t + 0.18);
    nodes.push(osc, g);
  });
  return nodes;
}

/**
 * Generates and downloads a multi-page vector Digital Passport Booklet PDF with light pages
 * and optional privacy redaction for personal information.
 */
export function exportDigitalPassportPdf(
  passport: DigitalPassportData,
  blurPersonalInfo = false
): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a5',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const spec = getPassportSpecForNationality(passport.nationality);
  const coverThemeKey = resolveCoverTheme(
    passport.nationality,
    passport.passportType,
    passport.coverThemeOverride
  );
  const coverPalette = COVER_THEME_PALETTES[coverThemeKey];
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;

  const maskIfBlurred = (val: string, maskText = '••••••••••') =>
    blurPersonalInfo ? maskText : val;

  // PAGE 1: LIGHT WARM DESK BACKGROUND + VERTICAL 88x125 PASSPORT FRONT COVER
  doc.setFillColor(252, 249, 242);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Authentic 88mm x 125mm passport cover proportion centered
  const coverW = 88;
  const coverH = 125;
  const coverX = (pageW - coverW) / 2;
  const coverY = (pageH - coverH) / 2;

  doc.setFillColor(...coverPalette.pdfRgb);
  doc.roundedRect(coverX, coverY, coverW, coverH, 5, 5, 'F');

  doc.setDrawColor(...coverPalette.pdfFoilRgb);
  doc.setLineWidth(0.7);
  doc.roundedRect(coverX + 4, coverY + 4, coverW - 8, coverH - 8, 3, 3, 'S');
  doc.setLineWidth(0.25);
  doc.roundedRect(coverX + 6, coverY + 6, coverW - 12, coverH - 12, 2, 2, 'S');

  doc.setTextColor(...coverPalette.pdfFoilRgb);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(spec.sovereignHeader, pageW / 2, coverY + 17, {
    align: 'center',
    maxWidth: coverW - 16,
  });

  const crestCx = pageW / 2;
  const crestCy = coverY + 58;
  doc.setDrawColor(...coverPalette.pdfFoilRgb);

  if (spec.iso3 === 'IND' || spec.crestStyle === 'ashoka') {
    if (
      cachedIndianEmblemGoldImg &&
      cachedIndianEmblemGoldImg.complete &&
      cachedIndianEmblemGoldImg.naturalWidth > 0 &&
      typeof document !== 'undefined'
    ) {
      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = cachedIndianEmblemGoldImg.naturalWidth;
      tmpCanvas.height = cachedIndianEmblemGoldImg.naturalHeight;
      const tmpCtx = tmpCanvas.getContext('2d');
      if (tmpCtx) {
        tmpCtx.drawImage(cachedIndianEmblemGoldImg, 0, 0);
        const emblemDataUrl = tmpCanvas.toDataURL('image/png');
        const pdfEmblemH = 38;
        const pdfEmblemW =
          pdfEmblemH *
          (cachedIndianEmblemGoldImg.naturalWidth / cachedIndianEmblemGoldImg.naturalHeight);
        doc.addImage(
          emblemDataUrl,
          'PNG',
          crestCx - pdfEmblemW / 2,
          crestCy - pdfEmblemH / 2,
          pdfEmblemW,
          pdfEmblemH
        );
      }
    } else {
      doc.setFontSize(8);
      doc.text('SATYAMEVA JAYATE', crestCx, crestCy + 2, { align: 'center' });
    }
  } else {
    doc.setLineWidth(0.6);
    doc.circle(crestCx, crestCy, 18, 'S');
    doc.setLineWidth(0.25);
    doc.circle(crestCx, crestCy, 15, 'S');
    doc.circle(crestCx, crestCy, 10, 'S');
    doc.setFontSize(9.5);
    doc.text(spec.iso3, crestCx, crestCy + 3, { align: 'center' });
  }

  doc.setFontSize(11.5);
  doc.text('PASSPORT', pageW / 2, coverY + 93, { align: 'center' });
  doc.setFontSize(6.5);
  doc.text(typeMeta.label.toUpperCase(), pageW / 2, coverY + 99, { align: 'center' });

  // PAGE 2: BIOGRAPHIC DATA PAGE
  doc.addPage();
  doc.setFillColor(253, 250, 242);
  doc.rect(0, 0, pageW, pageH, 'F');
  doc.setDrawColor(190, 175, 140);
  doc.setLineWidth(0.5);
  doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4, 4, 'S');

  doc.setFillColor(...coverPalette.pdfRgb);
  doc.roundedRect(12, 12, pageW - 24, 15, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`${spec.sovereignHeader}  •  BIOGRAPHIC DATA PAGE`, 18, 21);
  doc.setFontSize(8);
  doc.text(
    `PASSPORT NO: ${maskIfBlurred(passport.passportNumber, 'RF•••••••')}`,
    pageW - 18,
    21,
    { align: 'right' }
  );

  doc.setFillColor(238, 234, 222);
  doc.setDrawColor(150, 135, 105);
  doc.roundedRect(16, 34, 42, 54, 2, 2, 'FD');
  doc.setTextColor(80, 70, 55);
  doc.setFontSize(17);
  const initials = `${(passport.holderGivenNames || 'A')[0]}${(passport.holderSurname || 'E')[0]}`;
  doc.text(initials, 37, 62, { align: 'center' });

  const fields: [string, string, number, number][] = [
    ['TYPE / CLASS', `${typeMeta.mrzPrefix.replace('<', '')} (${typeMeta.label})`, 66, 39],
    ['COUNTRY CODE', spec.iso3, 132, 39],
    ['PASSPORT NO.', maskIfBlurred(passport.passportNumber, 'RF•••••••'), 162, 39],
    ['SURNAME / NOM', passport.holderSurname, 66, 52],
    ['GIVEN NAMES / PRÉNOMS', passport.holderGivenNames, 66, 65],
    ['NATIONALITY', passport.nationality.toUpperCase(), 66, 78],
    ['DATE OF BIRTH', maskIfBlurred(passport.dateOfBirth, '••••-••-••'), 138, 78],
    ['PLACE OF BIRTH', maskIfBlurred(passport.placeOfBirth.toUpperCase(), '••••••••••'), 66, 91],
    ['DATE OF ISSUE', passport.issueDate, 66, 104],
    ['DATE OF EXPIRY', passport.expiryDate, 114, 104],
  ];

  fields.forEach(([label, val, fx, fy]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.5);
    doc.setTextColor(120, 105, 78);
    doc.text(label, fx, fy);
    doc.setFontSize(8.5);
    doc.setTextColor(22, 28, 45);
    doc.text(String(val || '-').slice(0, 34), fx, fy + 4.8);
  });

  doc.setFillColor(242, 238, 226);
  doc.rect(12, pageH - 30, pageW - 24, 18, 'F');
  const [mrz1, mrz2] = generateMrzLines(passport);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(35, 40, 52);
  doc.text(
    blurPersonalInfo ? 'P<REDACTED<<PRIVACY<PROTECTED<<<<<<<<<<<<<<<' : mrz1,
    18,
    pageH - 22
  );
  doc.text(
    blurPersonalInfo ? '•••••••••••REDACTED•FOR•SOCIAL•SHARE••••••••' : mrz2,
    18,
    pageH - 15
  );

  // PAGE 3: VISAS
  doc.addPage();
  doc.setFillColor(252, 250, 244);
  doc.rect(0, 0, pageW, pageH, 'F');
  doc.setDrawColor(190, 200, 215);
  doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4, 4, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 118, 110);
  doc.text('VISAS & RESIDENCY AUTHORIZATIONS  •  OFFICIAL FOIL ENDORSEMENTS', pageW / 2, 17, {
    align: 'center',
  });

  passport.visas.slice(0, 4).forEach((visa, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const vx = 14 + col * 93;
    const vy = 23 + row * 57;
    const vw = 89;
    const vh = 52;

    doc.setFillColor(240, 253, 250);
    doc.setDrawColor(13, 148, 136);
    doc.setLineWidth(0.45);
    doc.roundedRect(vx, vy, vw, vh, 2.5, 2.5, 'FD');

    doc.setFillColor(15, 118, 110);
    doc.roundedRect(vx, vy, vw, 10, 2.5, 2.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.5);
    doc.text(
      `VISA  •  ${visa.countryName.toUpperCase()} (${getCountryIso2Code(visa.countryName)})`,
      vx + 4,
      vy + 6.5
    );
    doc.setFontSize(6.5);
    doc.text(maskIfBlurred(visa.controlNumber, 'VN-••••••'), vx + vw - 4, vy + 6.5, {
      align: 'right',
    });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(7.5);
    doc.text(visa.visaType.slice(0, 44), vx + 4, vy + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`VALID FROM: ${visa.validFrom}   UNTIL: ${visa.validUntil}`, vx + 4, vy + 22);
    doc.text(`ENTRIES: ${visa.entries}   CATEGORY: ${visa.visaCategory}`, vx + 4, vy + 27.5);
    doc.text(`ISSUED AT: ${visa.issuingPost.slice(0, 42)}`, vx + 4, vy + 33);
  });

  // PAGE 4+: IMMIGRATION STAMPS
  const stampsPerPage = 6;
  const totalStampPages = Math.max(1, Math.ceil(passport.stamps.length / stampsPerPage));

  for (let p = 0; p < totalStampPages; p++) {
    doc.addPage();
    doc.setFillColor(253, 250, 242);
    doc.rect(0, 0, pageW, pageH, 'F');
    doc.setDrawColor(195, 182, 150);
    doc.roundedRect(8, 8, pageW - 16, pageH - 16, 4, 4, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text(
      `IMMIGRATION CONTROL STAMPS  •  PAGE ${p + 4} OF ${totalStampPages + 3}`,
      pageW / 2,
      17,
      { align: 'center' }
    );

    const pageStamps = passport.stamps.slice(p * stampsPerPage, (p + 1) * stampsPerPage);
    pageStamps.forEach((stamp, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = 42 + col * 63;
      const cy = 50 + row * 54;
      const ink = STAMP_INK_PALETTES[stamp.inkColor] || STAMP_INK_PALETTES.crimson;

      doc.setDrawColor(...ink.pdfRgb);
      doc.setTextColor(...ink.pdfRgb);
      doc.setLineWidth(0.75);

      if (stamp.shape === 'circular' || stamp.shape === 'oval') {
        doc.circle(cx, cy, 22, 'S');
        doc.setLineWidth(0.3);
        doc.circle(cx, cy, 19.5, 'S');
      } else {
        doc.roundedRect(cx - 25, cy - 18, 50, 36, 3, 3, 'S');
        doc.setLineWidth(0.3);
        doc.roundedRect(cx - 23, cy - 16, 46, 32, 2, 2, 'S');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.text(
        `IMMIGRATION • ${getCountryIso2Code(stamp.countryName)}`,
        cx,
        cy - 10,
        { align: 'center' }
      );
      doc.setFontSize(9.5);
      doc.text(stamp.countryName.toUpperCase().slice(0, 16), cx, cy - 3.5, { align: 'center' });
      doc.setFont('courier', 'bold');
      doc.setFontSize(8);
      doc.text(`ARR: ${stamp.entryDate}`, cx, cy + 3, { align: 'center' });
      if (stamp.exitDate) {
        doc.setFontSize(7);
        doc.text(`DEP: ${stamp.exitDate}`, cx, cy + 8.5, { align: 'center' });
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      doc.text(stamp.portOfEntry.slice(0, 22), cx, cy + 14, { align: 'center' });
    });
  }

  const cleanFileName = `ReFirely_Digital_Passport_${(passport.holderSurname || 'Traveler').toLowerCase()}_${passport.nationality.toLowerCase().replace(/\s+/g, '_')}.pdf`;
  doc.save(cleanFileName);
}

// ============================================================================
// 10. SHAREABLE HORIZONTAL PRIVACY-MODE PASSPORT PREVIEW LINK ENCODER/DECODER
// ============================================================================

interface CompactSharedPassportPayload {
  v: 1;
  n: string; // nationality
  t: PassportTypeClassification; // passportType
  c?: PassportCoverColorTheme; // coverThemeOverride
  sn: string; // holderSurname
  gn: string; // holderGivenNames
  ia: string; // issuingAuthority
  id: string; // issueDate
  ed: string; // expiryDate
  vs: [
    string, // countryName
    string, // visaType
    PassportVisaItem['visaCategory'], // visaCategory
    string, // validFrom
    string, // validUntil
    'MULT' | 'SINGLE' | 'DOUBLE', // entries
    string, // issuingPost
    string, // remarks
  ][];
  st: [
    string, // countryName
    string, // entryDate
    string, // exitDate
    string, // portOfEntry
    'air' | 'land' | 'sea', // transportMode
    StampShapeStyle, // shape
    StampInkColor, // inkColor
    number, // rotationDeg
    string, // purpose
  ][];
}

/**
 * Encodes a DigitalPassportData object into a compact, URL-safe base64url token
 * with personal identifiers (passport number, DOB, place of birth, visa control numbers)
 * pre-redacted so anyone with the shared link can view all visas, stamps, and animations
 * in strict Privacy Mode without exposing sensitive PII.
 */
export function encodeSharedPassportPayload(passport: DigitalPassportData): string {
  const payload: CompactSharedPassportPayload = {
    v: 1,
    n: passport.nationality || 'United States',
    t: passport.passportType || 'regular',
    c: passport.coverThemeOverride,
    sn: (passport.holderSurname || 'TRAVELER').slice(0, 40),
    gn: (passport.holderGivenNames || 'GLOBAL').slice(0, 40),
    ia: (passport.issuingAuthority || 'Ministry of Foreign Affairs').slice(0, 80),
    id: passport.issueDate || '2022-05-14',
    ed: passport.expiryDate || '2032-05-14',
    vs: (passport.visas || []).slice(0, 20).map(v => [
      v.countryName,
      v.visaType,
      v.visaCategory,
      v.validFrom,
      v.validUntil,
      v.entries,
      v.issuingPost,
      v.remarks || '',
    ]),
    st: (passport.stamps || []).slice(0, 40).map(s => [
      s.countryName,
      s.entryDate,
      s.exitDate || '',
      s.portOfEntry,
      s.transportMode,
      s.shape,
      s.inkColor,
      s.rotationDeg || -4,
      s.purpose || 'Approved',
    ]),
  };

  try {
    const json = JSON.stringify(payload);
    const utf8Bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < utf8Bytes.length; i++) {
      binary += String.fromCharCode(utf8Bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return '';
  }
}

/**
 * Decodes a base64url shared passport token back into a DigitalPassportData object
 * with personal identifiers masked for privacy mode rendering.
 */
export function decodeSharedPassportPayload(token: string): DigitalPassportData | null {
  if (!token || typeof token !== 'string') return null;
  try {
    const base64 = token.trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (base64.length % 4)) % 4;
    const padded = base64 + '='.repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactSharedPassportPayload;
    if (!parsed || typeof parsed.n !== 'string') return null;

    const visas: PassportVisaItem[] = (parsed.vs || []).map((tuple, idx) => ({
      id: `shared-visa-${idx}`,
      countryName: tuple[0] || 'Portugal',
      countryFlag: getWorldCountryFlag(tuple[0] || 'Portugal'),
      visaType: tuple[1] || 'Residency Visa',
      visaCategory: tuple[2] || 'Retirement / Passive Income',
      validFrom: tuple[3] || '2026-01-01',
      validUntil: tuple[4] || '2028-01-01',
      entries: tuple[5] || 'MULT',
      controlNumber: 'VN-••••••••',
      issuingPost: tuple[6] || `Consulate General • ${tuple[0] || 'Portugal'}`,
      remarks: tuple[7] || 'HOLDER AUTHORIZED FOR RESIDENCY & MULTIPLE ENTRIES',
    }));

    const stamps: PassportStampItem[] = (parsed.st || []).map((tuple, idx) => {
      const cName = tuple[0] || 'Portugal';
      const code3 = cName
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 3)
        .toUpperCase()
        .padEnd(3, 'X');
      return {
        id: `shared-stamp-${idx}`,
        countryName: cName,
        countryFlag: getWorldCountryFlag(cName),
        countryCode3: code3,
        entryDate: tuple[1] || '2026-04-10',
        exitDate: tuple[2] ? tuple[2] : undefined,
        portOfEntry: tuple[3] || getDefaultPortForCountry(cName),
        transportMode: tuple[4] || 'air',
        shape: tuple[5] || 'circular',
        inkColor: tuple[6] || 'crimson',
        rotationDeg: typeof tuple[7] === 'number' ? tuple[7] : -4,
        purpose: tuple[8] || 'Approved',
      };
    });

    return {
      nationality: parsed.n,
      passportType: parsed.t || 'regular',
      coverThemeOverride: parsed.c || undefined,
      passportNumber: 'P84••••92',
      holderSurname: parsed.sn || 'TRAVELER',
      holderGivenNames: parsed.gn || 'GLOBAL',
      dateOfBirth: '19••-••-••',
      placeOfBirth: 'PRIVATE • REDACTED',
      issueDate: parsed.id || '2022-05-14',
      expiryDate: parsed.ed || '2032-05-14',
      issuingAuthority: parsed.ia || 'Ministry of Foreign Affairs',
      visas,
      stamps,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/**
 * Redacts personal identifiers (Passport Number, Date of Birth, Place of Birth,
 * and Visa Control Numbers) from a DigitalPassportData object for safe Privacy Mode sharing.
 */
export function redactDigitalPassportForPrivacy(
  passport: DigitalPassportData
): DigitalPassportData {
  return {
    ...passport,
    passportNumber: 'P84••••92',
    dateOfBirth: '19••-••-••',
    placeOfBirth: 'PRIVATE • REDACTED',
    visas: (passport.visas || []).map(v => ({
      ...v,
      controlNumber: 'VN-••••••••',
    })),
  };
}

/**
 * Generates a clean, URL-safe short slug for a passport holder (e.g., "ganeshreddy-indireddy").
 */
export function getPassportShareSlug(passport: DigitalPassportData): string {
  const raw = `${passport.holderGivenNames || ''}-${passport.holderSurname || ''}`
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (raw || 'traveler-passport').slice(0, 48);
}

/**
 * Builds the official Refirely.com shareable URL that opens the Digital Passport
 * directly in Horizontal Open-Booklet Mode with Privacy Mode locked (personal details blurred).
 */
export function buildSharedPassportPreviewUrl(passport: DigitalPassportData): string {
  // Snapshot only. The fragment stays out of HTTP requests and referrer headers.
  const snapshot = redactDigitalPassportForPrivacy(passport);
  const token = encodeSharedPassportPayload({
    ...snapshot,
    issuingAuthority: 'Private', issueDate: 'Private', expiryDate: 'Private',
    visas: snapshot.visas.map(v => ({ ...v, remarks: '', issuingPost: 'Private' })),
    stamps: snapshot.stamps.map(s => ({ ...s, purpose: '' })),
  });
  return `https://refirely.com/digital-passport#sharedPassport=${token}`;
}


