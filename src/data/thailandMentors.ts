import { EarnedBadge, PublicThailandMentor, ThailandVisaType } from '../types';

export interface ThailandCityOption {
  city: string;
  suggestedNeighborhoods: string[];
  label: string;
}

export const THAILAND_CITY_OPTIONS: ThailandCityOption[] = [
  {
    city: 'Bangkok',
    label: 'Bangkok — Sukhumvit / Silom / Ari',
    suggestedNeighborhoods: ['Sukhumvit', 'Silom', 'Ari', 'Thonglor / Ekkamai', 'Phrom Phong', 'Sathorn', 'On Nut'],
  },
  {
    city: 'Phuket',
    label: 'Phuket — Bang Tao / Rawai / Kamala',
    suggestedNeighborhoods: ['Bang Tao', 'Rawai', 'Kamala', 'Kata / Karon', 'Chalong', 'Phuket Town'],
  },
  {
    city: 'Chiang Mai',
    label: 'Chiang Mai — Nimman / Old City',
    suggestedNeighborhoods: ['Nimman', 'Old City', 'Santitham', 'Hang Dong', 'Riverside'],
  },
  {
    city: 'Pattaya',
    label: 'Pattaya',
    suggestedNeighborhoods: ['Pratumnak Hill', 'Jomtien', 'Wongamat', 'Central Pattaya'],
  },
  {
    city: 'Hua Hin',
    label: 'Hua Hin',
    suggestedNeighborhoods: ['Khao Takiab', 'Central Hua Hin', 'Hin Lek Fai'],
  },
  {
    city: 'Koh Samui',
    label: 'Koh Samui',
    suggestedNeighborhoods: ['Bophut', 'Chaweng', 'Lamai', 'Maenam'],
  },
  {
    city: 'Other',
    label: 'Other Thailand City',
    suggestedNeighborhoods: [],
  },
];

export const INDIAN_ORIGIN_CITIES: string[] = [
  'Hyderabad',
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Chennai',
  'Pune',
  'Other',
];

export const THAILAND_VISA_TYPES: ThailandVisaType[] = [
  'Destination Thailand Visa (DTV)',
  'Thailand Privilege (Elite)',
  'Long-Term Resident (LTR)',
  'Non-Immigrant O / O-A Retirement',
  'BOI / Work Permit',
  'Other',
];

export const MENTOR_EXPERTISE_TOPICS: string[] = [
  'DTV / LTR / Non-O Visas & Bank Rules',
  'Condo Rentals & Leases',
  'Bangkok/Phuket Hospitals & Insurance',
  'Indian Groceries & Vegetarian Food',
  'International Schools & Family Life',
  'FEMA / LRS & Remittances',
];

export const MENTOR_LANGUAGES: string[] = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Marathi',
  'Gujarati',
  'Thai',
];

export const TARGET_MOVE_TIMELINES: string[] = [
  'Within 3 months (Scouting / Immediate)',
  '3 – 6 months',
  '6 – 12 months',
  '1 – 2 years (FIRE Planning)',
  '2+ years (Long-term Research)',
];

export const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export function calculateMonthsInThailand(month: number, year: number): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (!year || !month || year > currentYear || (year === currentYear && month > currentMonth)) {
    return 0;
  }
  return Math.max(0, (currentYear - year) * 12 + (currentMonth - month));
}

export function formatDurationInThailand(months: number): string {
  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'} in Thailand`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (remMonths >= 6) {
    return `${years}.5+ yrs in Thailand`;
  }
  return `${years}+ ${years === 1 ? 'yr' : 'yrs'} in Thailand`;
}

/**
 * Validates and normalizes external URLs for safe <a href> rendering.
 * Blocks javascript:, data:, vbscript:, file:, and malformed schemes.
 */
export function sanitizeSafeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates image sources strictly for <img src>.
 * Allows app-bundled /assets/... paths, https:// URLs, or compressed data:image/* base64 strings.
 */
export function isSafeImageSrc(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/assets/')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
  const parsed = sanitizeSafeExternalUrl(trimmed);
  return Boolean(parsed && parsed.startsWith('https://'));
}

/**
 * Compresses an uploaded image file on the client using HTML5 Canvas so it fits safely within Firestore limits.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 720,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (JPG, PNG, or WebP).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Image file must be smaller than 10 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 260000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.58);
        }
        if (dataUrl.length > 350000) {
          reject(new Error('Image is still too large after compression. Please upload a smaller screenshot or paste an image URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reusable gold-and-emerald medallion EarnedBadge object matching Refirely's BadgePill & BadgeShowcaseCard system.
 */
export const FOUNDING_THAILAND_INSIDER_EARNED_BADGE: EarnedBadge = {
  id: 'founding_thailand_insider',
  badgeId: 'founding_thailand_insider',
  badgeName: 'Founding Thailand Insider',
  category: 'community',
  tierId: 'founding_thailand_insider',
  tierName: 'Founding Thailand Insider',
  tierLevel: 3,
  tagline: 'India → Thailand Verified Mentor',
  description: 'Verified Indian expat mentor living in Thailand helping fellow explorers relocate and FIRE.',
  iconName: 'Award',
  accentGradient: 'from-amber-400 via-yellow-400 to-emerald-500',
  borderClass: 'border-amber-400/90',
  bgClass: 'bg-emerald-950/30',
  textClass: 'text-amber-200',
  glowClass: 'shadow-emerald-500/40',
  pillBgClass:
    'bg-gradient-to-r from-emerald-950 via-emerald-900 to-amber-900 text-amber-200 border-amber-400/80 shadow-xs',
  currentValue: 1,
  targetValue: 1,
  metadata: {
    details: 'LinkedIn & Residency Verified — India → Thailand Corridor',
  },
};

export function getShortVisaLabel(visaType: string): string {
  if (visaType.includes('DTV')) return 'DTV Visa';
  if (visaType.includes('LTR')) return 'LTR Visa';
  if (visaType.includes('Privilege') || visaType.includes('Elite')) return 'Thailand Privilege';
  if (visaType.includes('Non-Immigrant O')) return 'Non-O / O-A Visa';
  if (visaType.includes('BOI')) return 'BOI / Work Permit';
  return visaType;
}

/**
 * Founding Thailand Insiders (strictly public-safe fields only).
 * Merged with live Firestore `thailandMentors` approvals.
 */
export const SEEDED_THAILAND_MENTORS: PublicThailandMentor[] = [
  {
    id: 'mentor-rohan-bangkok',
    userId: 'usr-rohan-bkk',
    displayName: 'Rohan Kulkarni',
    headshotUrl: '/assets/insider-rohan-bangkok.jpg',
    thailandCity: 'Bangkok',
    thailandNeighborhood: 'Sukhumvit',
    originCityIndia: 'Hyderabad',
    relocatedMonth: 4,
    relocatedYear: 2023,
    monthsInThailand: calculateMonthsInThailand(4, 2023),
    visaType: 'Destination Thailand Visa (DTV)',
    expertiseTopics: [
      'DTV / LTR / Non-O Visas & Bank Rules',
      'Condo Rentals & Leases',
      'FEMA / LRS & Remittances',
      'Indian Groceries & Vegetarian Food',
    ],
    languagesSpoken: ['English', 'Hindi', 'Telugu', 'Marathi'],
    corridor: 'india-thailand',
    isVerifiedMentor: true,
    linkedinVerified: true,
    residencyVerified: true,
    badges: ['founding_thailand_insider'],
    shortBio:
      'Former Hyderabad SaaS architect who transitioned to Coast FIRE on the DTV visa. Helps Indian families navigate Bangkok condo leases, Thai bank accounts, and compliant LRS remittances.',
    callPriceINR: 1999,
    callDurationMinutes: 30,
    publishedAt: '2026-01-15T09:00:00.000Z',
    updatedAt: '2026-01-15T09:00:00.000Z',
  },
  {
    id: 'mentor-ananya-phuket',
    userId: 'usr-ananya-hkt',
    displayName: 'Ananya Nair',
    headshotUrl: '/assets/insider-ananya-phuket.jpg',
    thailandCity: 'Phuket',
    thailandNeighborhood: 'Bang Tao',
    originCityIndia: 'Bengaluru',
    relocatedMonth: 9,
    relocatedYear: 2022,
    monthsInThailand: calculateMonthsInThailand(9, 2022),
    visaType: 'Long-Term Resident (LTR)',
    expertiseTopics: [
      'International Schools & Family Life',
      'Bangkok/Phuket Hospitals & Insurance',
      'Indian Groceries & Vegetarian Food',
      'Condo Rentals & Leases',
    ],
    languagesSpoken: ['English', 'Hindi', 'Kannada', 'Tamil'],
    corridor: 'india-thailand',
    isVerifiedMentor: true,
    linkedinVerified: true,
    residencyVerified: true,
    badges: ['founding_thailand_insider'],
    shortBio:
      'Relocated from Bengaluru to Bang Tao with her spouse and school-going daughter on Thailand’s LTR visa. Deep firsthand playbook on Phuket international schools, Bumrungrad/Bangkok Hospital insurance, and vegetarian living.',
    callPriceINR: 1999,
    callDurationMinutes: 30,
    publishedAt: '2026-01-18T10:30:00.000Z',
    updatedAt: '2026-01-18T10:30:00.000Z',
  },
  {
    id: 'mentor-vikram-chiangmai',
    userId: 'usr-vikram-cnx',
    displayName: 'Vikram Deshmukh',
    headshotUrl: '/assets/insider-vikram-chiangmai.jpg',
    thailandCity: 'Chiang Mai',
    thailandNeighborhood: 'Nimman',
    originCityIndia: 'Mumbai',
    relocatedMonth: 11,
    relocatedYear: 2021,
    monthsInThailand: calculateMonthsInThailand(11, 2021),
    visaType: 'Non-Immigrant O / O-A Retirement',
    expertiseTopics: [
      'DTV / LTR / Non-O Visas & Bank Rules',
      'FEMA / LRS & Remittances',
      'Bangkok/Phuket Hospitals & Insurance',
      'Condo Rentals & Leases',
    ],
    languagesSpoken: ['English', 'Hindi', 'Marathi', 'Gujarati', 'Thai'],
    corridor: 'india-thailand',
    isVerifiedMentor: true,
    linkedinVerified: true,
    residencyVerified: true,
    badges: ['founding_thailand_insider'],
    shortBio:
      'Early-retired Mumbai investment banker living slow-FIRE in Nimman for 4+ years. Advises Indian retirees on 800k THB deposit rules, NRI tax residency planning, burning-season escapes, and private health cover.',
    callPriceINR: 1999,
    callDurationMinutes: 30,
    publishedAt: '2026-01-22T14:00:00.000Z',
    updatedAt: '2026-01-22T14:00:00.000Z',
  },
];
