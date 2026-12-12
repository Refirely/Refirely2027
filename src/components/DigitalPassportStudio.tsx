import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Stamp,
  BookOpen,
  Download,
  Share2,
  Plus,
  Edit3,
  Trash2,
  Sparkles,
  Check,
  ChevronLeft,
  ChevronRight,
  Plane,
  Train,
  Ship,
  ShieldCheck,
  RefreshCw,
  Copy,
  Layers,
  Eye,
  EyeOff,
  X,
  Film,
  Image as ImageIcon,
  Play,
  Square,
  Volume2,
  VolumeX,
  Lock,
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import {
  DigitalPassportData,
  PassportCoverColorTheme,
  PassportStampItem,
  PassportTypeClassification,
  PassportVisaItem,
  StampInkColor,
  StampShapeStyle,
} from '../types';
import { WORLD_COUNTRIES, getWorldCountryFlag } from '../data/userAccounts';
import { CountryFlag } from './CountryFlag';
import {
  COVER_THEME_PALETTES,
  PASSPORT_TYPE_META,
  SOCIAL_PLATFORM_PRESETS,
  STAMP_INK_PALETTES,
  SocialPlatformPresetId,
  buildInitialDigitalPassportFromProfile,
  buildPassportCarouselSlides,
  buildSharedPassportPreviewUrl,
  decodeSharedPassportPayload,
  exportDigitalPassportPdf,
  generateMrzLines,
  getDefaultPortForCountry,
  getPassportShareSlug,
  getPassportSpecForNationality,
  preloadPassportFlagImages,
  redactDigitalPassportForPrivacy,
  renderPassportSocialSlideCanvas,
  resolveCoverTheme,
  schedulePassportStampAudioEffects,
} from '../utils/digitalPassportCatalog';
import {
  pickBestVideoMimeType,
  scheduleFintechAmbientTrack,
} from '../utils/promoVideoEngine';

interface DigitalPassportStudioProps {
  embeddedInDashboard?: boolean;
}

const VISA_PRESET_TEMPLATES: { label: string; category: PassportVisaItem['visaCategory'] }[] = [
  { label: 'D7 Passive Income & Retirement Visa', category: 'Retirement / Passive Income' },
  { label: 'D8 Digital Nomad & Remote Work Visa', category: 'Digital Nomad / Remote Work' },
  { label: 'Non-Lucrative Residence Visa (NLV)', category: 'Retirement / Passive Income' },
  { label: 'Destination Thailand Visa (DTV 5-Year)', category: 'Digital Nomad / Remote Work' },
  { label: 'Pensionado / Jubilado Lifetime Residency', category: 'Retirement / Passive Income' },
  { label: 'Schengen Multi-Entry Type C Visa', category: 'Tourist / Multi-Entry' },
  { label: 'US B1/B2 10-Year Multi-Entry Visa', category: 'Tourist / Multi-Entry' },
  { label: 'Golden Visa / Investor Residence Permit', category: 'Golden Visa / Investor' },
  { label: 'Permanent Residency Card (PR)', category: 'Permanent Residency' },
];

const POPULAR_COVER_SAMPLES: {
  nationality: string;
  passportType: PassportTypeClassification;
  badge: string;
}[] = [
  { nationality: 'United States', passportType: 'regular', badge: 'US Navy' },
  { nationality: 'India', passportType: 'regular', badge: 'India Navy' },
  { nationality: 'India', passportType: 'diplomatic', badge: 'India Diplomatic' },
  { nationality: 'India', passportType: 'official', badge: 'India Official White' },
  { nationality: 'United Kingdom', passportType: 'regular', badge: 'UK Royal Blue' },
  { nationality: 'Portugal', passportType: 'regular', badge: 'EU Burgundy' },
  { nationality: 'Spain', passportType: 'regular', badge: 'Spain Burgundy' },
  { nationality: 'Turkey', passportType: 'special-green', badge: 'Turkey Special Green' },
  { nationality: 'Japan', passportType: 'regular', badge: 'Japan Crimson' },
  { nationality: 'Canada', passportType: 'regular', badge: 'Canada Navy' },
  { nationality: 'Australia', passportType: 'regular', badge: 'Australia Navy' },
  { nationality: 'Mexico', passportType: 'regular', badge: 'Mexico Emerald' },
  { nationality: 'Switzerland', passportType: 'regular', badge: 'Swiss Red' },
];

const NationalCrestSvg: React.FC<{
  crestStyle: ReturnType<typeof getPassportSpecForNationality>['crestStyle'];
  iso3: string;
  sizeClass?: string;
  surface?: 'cover' | 'paper';
}> = ({ crestStyle, iso3, sizeClass = 'w-28 h-28 sm:w-32 sm:h-32', surface = 'cover' }) => {
  const isIndianEmblem = crestStyle === 'ashoka' || iso3 === 'IND';

  if (isIndianEmblem) {
    return (
      <div className={`${sizeClass} mx-auto flex items-center justify-center select-none`}>
        <img
          src="/emblem-of-india-gold.svg"
          alt="State Emblem of India"
          className={`h-full w-auto max-w-full object-contain ${
            surface === 'paper'
              ? 'brightness-[0.82] contrast-125 saturate-150 drop-shadow-[0_1px_3px_rgba(120,53,15,0.35)]'
              : 'drop-shadow-[0_2px_10px_rgba(245,208,97,0.42)]'
          }`}
          draggable={false}
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 160 160"
      className={`${sizeClass} mx-auto drop-shadow-[0_2px_10px_rgba(245,208,97,0.35)]`}
      fill="none"
    >
      <defs>
        <linearGradient id="goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="75%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>

      <circle
        cx="80"
        cy="80"
        r="70"
        stroke="url(#goldFoilGrad)"
        strokeWidth="2.2"
        strokeDasharray="6 3"
      />
      <circle cx="80" cy="80" r="62" stroke="url(#goldFoilGrad)" strokeWidth="1.4" />
      <circle
        cx="80"
        cy="80"
        r="54"
        stroke="url(#goldFoilGrad)"
        strokeWidth="1"
        strokeOpacity="0.65"
      />

      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i * 22.5 * Math.PI) / 180;
        const x1 = 80 + Math.cos(angle) * 34;
        const y1 = 80 + Math.sin(angle) * 34;
        const x2 = 80 + Math.cos(angle) * 52;
        const y2 = 80 + Math.sin(angle) * 52;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="url(#goldFoilGrad)"
            strokeWidth="1.3"
            strokeOpacity="0.75"
          />
        );
      })}

      {crestStyle === 'shield-cross' || crestStyle === 'lion-crown' ? (
        <path
          d="M80 32 L112 46 V78 C112 102 97 118 80 127 C63 118 48 102 48 78 V46 Z"
          stroke="url(#goldFoilGrad)"
          strokeWidth="2.5"
          fill="rgba(245, 158, 11, 0.12)"
        />
      ) : crestStyle === 'crescent-star' ? (
        <>
          <path
            d="M88 46 A34 34 0 1 0 88 114 A26 26 0 1 1 88 46 Z"
            stroke="url(#goldFoilGrad)"
            strokeWidth="2.4"
            fill="rgba(245, 158, 11, 0.16)"
          />
          <polygon
            points="103,72 106,78 113,79 108,83 109,90 103,86 97,90 98,83 93,79 100,78"
            fill="url(#goldFoilGrad)"
          />
        </>
      ) : (
        <polygon
          points="80,28 93,56 124,60 101,81 107,112 80,97 53,112 59,81 36,60 67,56"
          stroke="url(#goldFoilGrad)"
          strokeWidth="2.2"
          fill="rgba(245, 158, 11, 0.12)"
        />
      )}

      <circle
        cx="80"
        cy="80"
        r="24"
        fill="rgba(15, 23, 42, 0.45)"
        stroke="url(#goldFoilGrad)"
        strokeWidth="2.2"
      />
      <text
        x="80"
        y="85"
        textAnchor="middle"
        fill="url(#goldFoilGrad)"
        fontSize="15"
        fontWeight="900"
        letterSpacing="2"
      >
        {iso3}
      </text>
    </svg>
  );
};

export const DigitalPassportStudio: React.FC<DigitalPassportStudioProps> = ({
  embeddedInDashboard = false,
}) => {
  const { userProfile, updateUserProfile, journalEntries, countries, registeredAccounts } =
    useApp();

  const [ownerPassport, setOwnerPassport] = useState<DigitalPassportData>(() =>
    buildInitialDigitalPassportFromProfile(userProfile, journalEntries, countries)
  );

  // Helper to resolve a shared passport by short slug (?p=<slug>) from local state or registeredAccounts
  const findLocalPassportBySlug = (slug: string): DigitalPassportData | null => {
    const clean = slug.trim().toLowerCase();
    if (!clean) return null;
    if (getPassportShareSlug(ownerPassport) === clean) {
      return redactDigitalPassportForPrivacy(ownerPassport);
    }
    for (const acc of registeredAccounts || []) {
      const accPassport = acc.profile?.digitalPassport;
      if (accPassport) {
        const accSlug = getPassportShareSlug(accPassport);
        const nameSlug = (acc.name || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        if (
          accSlug === clean ||
          nameSlug === clean ||
          acc.id.toLowerCase() === clean ||
          (acc.username || '').toLowerCase() === clean
        ) {
          return redactDigitalPassportForPrivacy(accPassport);
        }
      }
    }
    return null;
  };

  // Detect if the page was opened via a shared Digital Passport Preview link (?p=<slug> or ?sharedPassport=<token>)
  const initialSharedInfo = useMemo(() => {
    if (typeof window === 'undefined' || embeddedInDashboard) {
      return { isShared: false, slug: null as string | null, data: null as DigitalPassportData | null };
    }
    const params = new URLSearchParams(window.location.search);
    const shortSlug = params.get('p')?.trim().toLowerCase() || null;
    if (shortSlug) {
      return {
        isShared: true,
        slug: shortSlug,
        data: findLocalPassportBySlug(shortSlug) || redactDigitalPassportForPrivacy(ownerPassport),
      };
    }
    const token = params.get('sharedPassport') || params.get('passportShare');
    const decoded = token ? decodeSharedPassportPayload(token) : null;
    return {
      isShared: Boolean(decoded),
      slug: null,
      data: decoded,
    };
  }, [embeddedInDashboard]);

  const [sharedSlugParam, setSharedSlugParam] = useState<string | null>(initialSharedInfo.slug);
  const [sharedPassportViewData, setSharedPassportViewData] =
    useState<DigitalPassportData | null>(initialSharedInfo.data);
  const [isSharedPreviewMode, setIsSharedPreviewMode] = useState<boolean>(
    initialSharedInfo.isShared
  );
  const [isExternalSharedVisitor, setIsExternalSharedVisitor] = useState<boolean>(
    initialSharedInfo.isShared
  );
  const [isShareLinkModalOpen, setIsShareLinkModalOpen] = useState<boolean>(false);
  const [isHorizontalBookletForced, setIsHorizontalBookletForced] = useState<boolean>(true);
  const [isAutoTourPlaying, setIsAutoTourPlaying] = useState<boolean>(false);

  // Sync a privacy-redacted passport snapshot to Firestore (/savedAccounts/usr-p-<slug>) so clean https://refirely.com/digital-passport?p=<slug> links load on any device
  const syncRedactedPassportToCloud = (passportToSync: DigitalPassportData) => {
    try {
      const slug = getPassportShareSlug(passportToSync);
      const docId = `usr-p-${slug}`;
      const redacted = redactDigitalPassportForPrivacy(passportToSync);
      const holderName =
        `${passportToSync.holderGivenNames} ${passportToSync.holderSurname}`.trim().slice(0, 100) ||
        'Traveler';
      setDoc(
        doc(db, 'savedAccounts', docId),
        {
          id: docId,
          name: holderName,
          username: slug.slice(0, 64),
          profile: {
            id: docId,
            name: holderName,
            digitalPassport: JSON.parse(JSON.stringify(redacted)),
          },
        },
        { merge: true }
      ).catch(() => {});
    } catch {}
  };

  useEffect(() => {
    if (!isSharedPreviewMode && ownerPassport) {
      syncRedactedPassportToCloud(ownerPassport);
    }
  }, [
    isSharedPreviewMode,
    ownerPassport.nationality,
    ownerPassport.passportType,
    ownerPassport.coverThemeOverride,
    ownerPassport.holderGivenNames,
    ownerPassport.holderSurname,
    ownerPassport.visas.length,
    ownerPassport.stamps.length,
    ownerPassport.updatedAt,
  ]);

  // When viewing a ?p=<slug> shared link, resolve the privacy-redacted passport from Firestore /savedAccounts/usr-p-<slug> or registeredAccounts
  useEffect(() => {
    if (!isSharedPreviewMode || !sharedSlugParam) return;
    const localMatch = findLocalPassportBySlug(sharedSlugParam);
    if (localMatch) {
      setSharedPassportViewData(localMatch);
    }
    let active = true;
    const docId = `usr-p-${sharedSlugParam}`;
    getDoc(doc(db, 'savedAccounts', docId))
      .then(snap => {
        if (!active || !snap.exists()) return;
        const data = snap.data() as { profile?: { digitalPassport?: DigitalPassportData } };
        if (data?.profile?.digitalPassport) {
          setSharedPassportViewData(
            redactDigitalPassportForPrivacy(data.profile.digitalPassport)
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSharedPreviewMode, sharedSlugParam, registeredAccounts]);

  // Listen for browser popstate changes when entering/exiting shared passport links
  useEffect(() => {
    if (typeof window === 'undefined' || embeddedInDashboard) return;
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const shortSlug = params.get('p')?.trim().toLowerCase() || null;
      if (shortSlug) {
        setSharedSlugParam(shortSlug);
        setSharedPassportViewData(
          findLocalPassportBySlug(shortSlug) || redactDigitalPassportForPrivacy(ownerPassport)
        );
        setIsSharedPreviewMode(true);
        setIsExternalSharedVisitor(true);
        return;
      }
      const token = params.get('sharedPassport') || params.get('passportShare');
      const decoded = token ? decodeSharedPassportPayload(token) : null;
      if (decoded) {
        setSharedSlugParam(null);
        setSharedPassportViewData(decoded);
        setIsSharedPreviewMode(true);
        setIsExternalSharedVisitor(true);
      } else {
        setSharedSlugParam(null);
        setIsSharedPreviewMode(false);
        setIsExternalSharedVisitor(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [embeddedInDashboard, ownerPassport]);

  useEffect(() => {
    if (userProfile.digitalPassport) {
      setOwnerPassport(userProfile.digitalPassport);
    }
  }, [userProfile.digitalPassport]);

  // Active passport displayed in the booklet & stamp wall (shared snapshot when in Shared Preview Mode, or owner's passport in Studio Mode)
  const passport =
    isSharedPreviewMode && sharedPassportViewData ? sharedPassportViewData : ownerPassport;

  const persistPassport = (next: DigitalPassportData) => {
    if (isSharedPreviewMode) return;
    const stamped: DigitalPassportData = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setOwnerPassport(stamped);
    updateUserProfile({ digitalPassport: stamped });
    syncRedactedPassportToCloud(stamped);
  };

  // Active Booklet Spread Index:
  // 0 = Front Cover (Left 88:125) + Inside Front Cover Index (Right 88:125)
  // 1 = Biographic ID Spread (Left 88:125 Endorsements + Right 88:125 Biographic ID & MRZ)
  // 2 = Holographic Visa Stickers Spread (Left 88:125 Page 03 + Right 88:125 Page 04)
  // 3..N = Color-Inked Immigration Stamp Pages Spread (Left 88:125 Page + Right 88:125 Page)
  const [activeSpreadIndex, setActiveSpreadIndex] = useState<number>(0);
  const [pageTurnDirection, setPageTurnDirection] = useState<'next' | 'prev'>('next');
  const [pageTurnTick, setPageTurnTick] = useState<number>(0);
  const [turningFromCover, setTurningFromCover] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'booklet' | 'gallery'>('booklet');

  const navigateToSpread = (targetIndex: number) => {
    if (targetIndex === activeSpreadIndex) return;
    const dir: 'next' | 'prev' = targetIndex > activeSpreadIndex ? 'next' : 'prev';
    setPageTurnDirection(dir);
    setTurningFromCover(activeSpreadIndex === 0 || targetIndex === 0);
    setPageTurnTick(t => t + 1);
    setActiveSpreadIndex(targetIndex);
  };

  // Privacy Blur Toggle (ON by default, and strictly LOCKED ON in Shared Preview Mode so personal details are always blurred)
  const [ownerBlurPersonalInfo, setOwnerBlurPersonalInfo] = useState<boolean>(true);
  const blurPersonalInfo = isSharedPreviewMode ? true : ownerBlurPersonalInfo;
  const setBlurPersonalInfo: React.Dispatch<React.SetStateAction<boolean>> = val => {
    if (isSharedPreviewMode) return;
    setOwnerBlurPersonalInfo(val);
  };

  // Horizontal Spread Mode is always enforced in Shared Preview Mode (and toggled on in Studio Mode)
  const isHorizontalSpread = isSharedPreviewMode || isHorizontalBookletForced;

  // Newly stamped animation state
  const [recentlyStampedId, setRecentlyStampedId] = useState<string | null>(null);
  const [stampSoundEffectBanner, setStampSoundEffectBanner] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Stamp Form State (Add or Edit)
  const [isStampModalOpen, setIsStampModalOpen] = useState<boolean>(false);
  const [editingStampId, setEditingStampId] = useState<string | null>(null);
  const [stampCountry, setStampCountry] = useState<string>(
    userProfile.targetCountry || 'Portugal'
  );
  const [stampEntryDate, setStampEntryDate] = useState<string>('2026-04-10');
  const [stampExitDate, setStampExitDate] = useState<string>('2026-04-28');
  const [stampPort, setStampPort] = useState<string>(() =>
    getDefaultPortForCountry(userProfile.targetCountry || 'Portugal')
  );
  const [stampTransport, setStampTransport] = useState<'air' | 'land' | 'sea'>('air');
  const [stampShape, setStampShape] = useState<StampShapeStyle>('circular');
  const [stampInk, setStampInk] = useState<StampInkColor>('crimson');
  const [stampPurpose, setStampPurpose] = useState<string>('Scouting & Haven Discovery');

  // Visa Form State (Add or Edit)
  const [isVisaModalOpen, setIsVisaModalOpen] = useState<boolean>(false);
  const [editingVisaId, setEditingVisaId] = useState<string | null>(null);
  const [visaCountry, setVisaCountry] = useState<string>(
    userProfile.targetCountry || 'Portugal'
  );
  const [visaType, setVisaType] = useState<string>('D7 Passive Income & Retirement Visa');
  const [visaCategory, setVisaCategory] = useState<PassportVisaItem['visaCategory']>(
    'Retirement / Passive Income'
  );
  const [visaValidFrom, setVisaValidFrom] = useState<string>('2026-02-01');
  const [visaValidUntil, setVisaValidUntil] = useState<string>('2028-02-01');
  const [visaEntries, setVisaEntries] = useState<'MULT' | 'SINGLE' | 'DOUBLE'>('MULT');
  const [visaControlNo, setVisaControlNo] = useState<string>('VN-20269481');
  const [visaIssuingPost, setVisaIssuingPost] = useState<string>(
    `Consulate General • ${userProfile.targetCountry || 'Portugal'}`
  );
  const [visaRemarks, setVisaRemarks] = useState<string>(
    'RESIDENCY & MULTIPLE ENTRY AUTHORIZED'
  );

  // Holder Biographic Editor Toggle
  const [isBioModalOpen, setIsBioModalOpen] = useState<boolean>(false);

  // =========================================================================
  // SOCIAL EXPORT STUDIO: PLATFORM RESOLUTION, MULTI-IMAGE CAROUSEL & REEL VIDEO
  // =========================================================================
  const [socialExportMode, setSocialExportMode] = useState<'carousel-images' | 'story-video'>(
    'carousel-images'
  );
  const [selectedPlatformId, setSelectedPlatformId] =
    useState<SocialPlatformPresetId>('ig-portrait');
  const [activeCarouselSlideIdx, setActiveCarouselSlideIdx] = useState<number>(0);
  const [flagImageMap, setFlagImageMap] = useState<Record<string, HTMLImageElement | null>>({});

  // Video Recorder State (mirrors AdminPromoVideoStudio.tsx)
  const socialCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeAudioNodesRef = useRef<AudioNode[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);
  const cancelledVideoRef = useRef<boolean>(false);

  const [videoDurationSec, setVideoDurationSec] = useState<number>(15);
  const [includeVideoMusic, setIncludeVideoMusic] = useState<boolean>(true);
  const [isPlayingVideoPreview, setIsPlayingVideoPreview] = useState<boolean>(false);
  const [isRecordingVideo, setIsRecordingVideo] = useState<boolean>(false);
  const [videoProgress, setVideoProgress] = useState<number>(0);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [recordedVideoFilename, setRecordedVideoFilename] = useState<string>('');
  const [recordedVideoExt, setRecordedVideoExt] = useState<'mp4' | 'webm'>('mp4');
  const [fontThemeTick, setFontThemeTick] = useState(0);

  const carouselSlides = useMemo(() => buildPassportCarouselSlides(passport), [passport]);
  const currentPlatform = SOCIAL_PLATFORM_PRESETS[selectedPlatformId];

  // Re-render canvas once web fonts finish loading and whenever the website's active font theme changes
  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (active) setFontThemeTick(t => t + 1);
      });
    }
    if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
      const observer = new MutationObserver(() => {
        if (active) setFontThemeTick(t => t + 1);
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['style', 'class'],
      });
      return () => {
        active = false;
        observer.disconnect();
      };
    }
    return () => {
      active = false;
    };
  }, []);

  // Preload FlagCDN images whenever passport countries or avatar change
  useEffect(() => {
    let active = true;
    preloadPassportFlagImages(passport, userProfile.avatarUrl).then(loaded => {
      if (active) {
        setFlagImageMap(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [passport, userProfile.avatarUrl]);

  // Paint the live WYSIWYG Social Canvas whenever slide, resolution, blur, flags, or website font theme update
  useEffect(() => {
    if (isPlayingVideoPreview || isRecordingVideo) return;
    const canvas = socialCanvasRef.current;
    if (!canvas) return;
    canvas.width = currentPlatform.width;
    canvas.height = currentPlatform.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const safeSlide =
      carouselSlides[Math.min(activeCarouselSlideIdx, carouselSlides.length - 1)] ||
      carouselSlides[0];

    renderPassportSocialSlideCanvas({
      ctx,
      width: currentPlatform.width,
      height: currentPlatform.height,
      passport,
      slide: safeSlide,
      flagImages: flagImageMap,
      blurPersonalInfo,
      stampAnimProgress: 1,
    });
  }, [
    passport,
    currentPlatform,
    carouselSlides,
    activeCarouselSlideIdx,
    flagImageMap,
    blurPersonalInfo,
    isPlayingVideoPreview,
    isRecordingVideo,
    fontThemeTick,
  ]);

  // Cleanup audio/video on unmount
  useEffect(() => {
    return () => {
      stopVideoPlayback();
    };
  }, []);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 4200);
  };

  const triggerStampAnimation = (stampId: string, countryName: string) => {
    setRecentlyStampedId(stampId);
    setStampSoundEffectBanner(
      `STAMPED! ${countryName.toUpperCase()} IMMIGRATION APPROVED`
    );
    setTimeout(() => {
      setStampSoundEffectBanner(null);
    }, 3200);
  };

  const stampsPerSpread = 6; // 3 on Left Vertical Passport Page + 3 on Right Vertical Passport Page
  const stampSpreadCount = Math.max(1, Math.ceil(passport.stamps.length / stampsPerSpread));
  const totalSpreads = 3 + stampSpreadCount;

  const spreadLabels = useMemo(() => {
    const list = [
      { index: 0, label: '1. Cover & Index' },
      { index: 1, label: '2. Biographic ID & MRZ' },
      { index: 2, label: `3. Visa Stickers (${passport.visas.length})` },
    ];
    for (let i = 0; i < stampSpreadCount; i++) {
      list.push({
        index: 3 + i,
        label: `${4 + i}. Stamps Spread ${i + 1}`,
      });
    }
    return list;
  }, [passport.visas.length, stampSpreadCount]);

  const spec = useMemo(
    () => getPassportSpecForNationality(passport.nationality),
    [passport.nationality]
  );
  const activeCoverTheme = useMemo(
    () =>
      resolveCoverTheme(
        passport.nationality,
        passport.passportType,
        passport.coverThemeOverride
      ),
    [passport.nationality, passport.passportType, passport.coverThemeOverride]
  );
  const coverPalette = COVER_THEME_PALETTES[activeCoverTheme];
  const typeMeta = PASSPORT_TYPE_META[passport.passportType] || PASSPORT_TYPE_META.regular;
  const [mrzLine1, mrzLine2] = useMemo(() => generateMrzLines(passport), [passport]);

  // Sync from user's logged Travel History & Country Journal
  const handleSyncFromLoggedCountries = () => {
    const existingNames = new Set(passport.stamps.map(s => s.countryName.toLowerCase()));
    const shapes: StampShapeStyle[] = ['circular', 'hexagonal', 'oval', 'rectangular', 'shield'];
    const inks: StampInkColor[] = ['crimson', 'indigo', 'emerald', 'violet', 'amber', 'teal'];
    const rotations = [-6, 4, -3, 6, -5, 3];

    const newStamps: PassportStampItem[] = [];

    const tryAddCountry = (cName: string, year?: number, purpose?: string) => {
      const clean = (cName || '').trim();
      if (!clean || existingNames.has(clean.toLowerCase())) return;
      existingNames.add(clean.toLowerCase());
      const idx = passport.stamps.length + newStamps.length;
      const y = year && year >= 1990 && year <= 2030 ? year : 2026;
      const m = ((idx * 2 + 2) % 11) + 1;
      const d = ((idx * 4 + 5) % 22) + 1;
      const entryDate = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const exitObj = new Date(`${entryDate}T12:00:00Z`);
      exitObj.setUTCDate(exitObj.getUTCDate() + 14);

      newStamps.push({
        id: `stamp-sync-${Date.now()}-${idx}`,
        countryName: clean,
        countryFlag: getWorldCountryFlag(clean),
        countryCode3: clean.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'X'),
        entryDate,
        exitDate: exitObj.toISOString().slice(0, 10),
        portOfEntry: getDefaultPortForCountry(clean),
        transportMode: 'air',
        shape: shapes[idx % shapes.length],
        inkColor: inks[idx % inks.length],
        rotationDeg: rotations[idx % rotations.length],
        purpose: purpose || 'Logged Travel History',
        isPreloadedFromHistory: true,
      });
    };

    (userProfile.travelHistory || []).forEach(v => {
      tryAddCountry(v.countryName, v.yearVisited, v.purpose);
    });
    Object.values(journalEntries || {}).forEach(entry => {
      if (entry.visitedBefore) {
        const matched = countries.find(c => c.id === entry.countryId);
        if (matched) tryAddCountry(matched.name, 2025, 'Country Journal Visit');
      }
    });
    if (
      userProfile.residingCountry &&
      userProfile.residingCountry.toLowerCase() !== passport.nationality.toLowerCase()
    ) {
      tryAddCountry(userProfile.residingCountry, 2026, 'Residing Haven');
    }

    if (newStamps.length === 0) {
      showToast(
        'All your logged profile & journal countries are already in your Digital Passport! Click any stamp to edit its dates.'
      );
      navigateToSpread(3);
      return;
    }

    const updatedStamps = [...newStamps, ...passport.stamps];
    persistPassport({
      ...passport,
      stamps: updatedStamps,
    });
    navigateToSpread(3);
    triggerStampAnimation(newStamps[0].id, newStamps[0].countryName);
    showToast(
      `Synced ${newStamps.length} logged ${newStamps.length === 1 ? 'country' : 'countries'} into your Digital Passport!`
    );
  };

  // =========================================================================
  // DOWNLOAD EXACT CANVAS IMAGE (SINGLE OR MULTI-SLIDE INSTAGRAM CAROUSEL)
  // =========================================================================
  const handleDownloadCurrentSlidePng = () => {
    const canvas = socialCanvasRef.current;
    if (!canvas) return;
    const slide =
      carouselSlides[Math.min(activeCarouselSlideIdx, carouselSlides.length - 1)] ||
      carouselSlides[0];
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `ReFirely_Passport_${selectedPlatformId}_Slide${slide.slideNumber}_${currentPlatform.width}x${currentPlatform.height}.png`;
    link.href = dataUrl;
    link.click();
    showToast(
      `Downloaded Slide ${slide.slideNumber} (${currentPlatform.width}×${currentPlatform.height}px) matching your exact preview!`
    );
  };

  const handleDownloadAllCarouselSlidesPng = async () => {
    const offscreen = document.createElement('canvas');
    offscreen.width = currentPlatform.width;
    offscreen.height = currentPlatform.height;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    const loadedFlags = await preloadPassportFlagImages(passport, userProfile.avatarUrl);
    setFlagImageMap(loadedFlags);

    for (let i = 0; i < carouselSlides.length; i++) {
      const slide = carouselSlides[i];
      renderPassportSocialSlideCanvas({
        ctx,
        width: currentPlatform.width,
        height: currentPlatform.height,
        passport,
        slide,
        flagImages: loadedFlags,
        blurPersonalInfo,
        stampAnimProgress: 1,
      });
      const dataUrl = offscreen.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ReFirely_Passport_Carousel_${i + 1}_of_${carouselSlides.length}_${currentPlatform.width}x${currentPlatform.height}.png`;
      link.href = dataUrl;
      link.click();
      // Brief pause between downloads so browser allows all files in the batch
      await new Promise(r => setTimeout(r, 240));
    }

    showToast(
      `Downloaded all ${carouselSlides.length} Instagram Carousel slides at ${currentPlatform.width}×${currentPlatform.height}px!`
    );
  };

  // =========================================================================
  // STORY / REEL ANIMATED VIDEO GENERATOR (SAME ENGINE AS SOCIAL PROMO STUDIO)
  // =========================================================================
  const getOrCreateAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  };

  const stopVideoPlayback = () => {
    cancelledVideoRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    activeAudioNodesRef.current.forEach(node => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {}
    });
    activeAudioNodesRef.current = [];
    setIsPlayingVideoPreview(false);
    setIsRecordingVideo(false);
  };

  const startPassportVideoTimeline = async (mode: 'preview' | 'export') => {
    stopVideoPlayback();
    cancelledVideoRef.current = false;

    const canvas = socialCanvasRef.current;
    if (!canvas) return;
    canvas.width = currentPlatform.width;
    canvas.height = currentPlatform.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (
      mode === 'export' &&
      (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function')
    ) {
      showToast(
        'Your browser does not support MediaRecorder canvas video capture. Try Chrome or Edge.'
      );
      return;
    }

    const loadedFlags = await preloadPassportFlagImages(passport, userProfile.avatarUrl);
    setFlagImageMap(loadedFlags);

    const audioCtx = getOrCreateAudioContext();
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    const totalSec = videoDurationSec;
    const slides = carouselSlides;
    const secPerSlide = totalSec / Math.max(1, slides.length);

    // Web Audio mixing bus -> MediaRecorder + Speakers
    const mixBus = audioCtx.createGain();
    mixBus.gain.value = 1.0;
    activeAudioNodesRef.current.push(mixBus);

    let streamDest: MediaStreamAudioDestinationNode | null = null;
    if (mode === 'export') {
      streamDest = audioCtx.createMediaStreamDestination();
      mixBus.connect(streamDest);
      const monitor = audioCtx.createGain();
      monitor.gain.value = 0.65;
      mixBus.connect(monitor);
      monitor.connect(audioCtx.destination);
      activeAudioNodesRef.current.push(monitor);
    } else {
      mixBus.connect(audioCtx.destination);
    }

    // Paint frame 0 cleanly BEFORE starting MediaRecorder
    renderPassportSocialSlideCanvas({
      ctx,
      width: currentPlatform.width,
      height: currentPlatform.height,
      passport,
      slide: slides[0],
      flagImages: loadedFlags,
      blurPersonalInfo,
      stampAnimProgress: 0.2,
    });

    const chunks: Blob[] = [];
    const { mimeType, extension } = pickBestVideoMimeType();

    if (mode === 'export') {
      setIsRecordingVideo(true);
      const videoStream = canvas.captureStream(30);
      const combinedTracks = [
        ...videoStream.getVideoTracks(),
        ...(streamDest ? streamDest.stream.getAudioTracks() : []),
      ];
      const combinedStream = new MediaStream(combinedTracks);

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 6_500_000,
        audioBitsPerSecond: 192_000,
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        if (cancelledVideoRef.current) return;
        const blob = new Blob(chunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const fileName = `ReFirely_Digital_Passport_${selectedPlatformId}_${totalSec}s.${extension}`;

        setRecordedVideoUrl(prev => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setRecordedVideoFilename(fileName);
        setRecordedVideoExt(extension);
        setIsRecordingVideo(false);
        showToast(
          `Rendered ${totalSec}s Digital Passport Reel/Story video (${currentPlatform.width}×${currentPlatform.height}px)! Click Download Video below.`
        );
      };

      recorder.start(250);
    } else {
      setIsPlayingVideoPreview(true);
    }

    const audioStart = audioCtx.currentTime + 0.08;
    if (includeVideoMusic) {
      const musicNodes = scheduleFintechAmbientTrack(
        audioCtx,
        mixBus,
        audioStart,
        totalSec,
        0.11
      );
      activeAudioNodesRef.current.push(...musicNodes);

      // Schedule subtle stamp thuds on stamp slides
      const thudOffsets: number[] = [];
      slides.forEach((sl, idx) => {
        if (sl.type === 'stamps-page') {
          const slideStart = idx * secPerSlide;
          thudOffsets.push(slideStart + 0.3, slideStart + 0.85, slideStart + 1.4);
        }
      });
      const thudNodes = schedulePassportStampAudioEffects(
        audioCtx,
        mixBus,
        audioStart,
        thudOffsets
      );
      activeAudioNodesRef.current.push(...thudNodes);
    } else if (mode === 'export') {
      const silentOsc = audioCtx.createOscillator();
      const silentGain = audioCtx.createGain();
      silentGain.gain.value = 0.00001;
      silentOsc.connect(silentGain);
      silentGain.connect(mixBus);
      silentOsc.start(audioStart);
      silentOsc.stop(audioStart + totalSec + 0.1);
      activeAudioNodesRef.current.push(silentOsc, silentGain);
    }

    const wallStartMs = performance.now() + 80;

    const tick = (nowMs: number) => {
      if (cancelledVideoRef.current) return;
      const elapsedSec = Math.max(0, (nowMs - wallStartMs) / 1000);
      const clampedSec = Math.min(totalSec, elapsedSec);

      const slideIdx = Math.min(
        slides.length - 1,
        Math.floor(clampedSec / Math.max(0.1, secPerSlide))
      );
      const slideLocalSec = clampedSec - slideIdx * secPerSlide;
      const slideProgress = Math.min(1, slideLocalSec / Math.max(0.1, secPerSlide));

      setActiveCarouselSlideIdx(slideIdx);
      setVideoProgress(Math.min(1, clampedSec / Math.max(0.1, totalSec)));

      renderPassportSocialSlideCanvas({
        ctx,
        width: currentPlatform.width,
        height: currentPlatform.height,
        passport,
        slide: slides[slideIdx],
        flagImages: loadedFlags,
        blurPersonalInfo,
        stampAnimProgress: slideProgress,
      });

      if (elapsedSec < totalSec) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        if (
          mode === 'export' &&
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state !== 'inactive'
        ) {
          setTimeout(() => {
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state !== 'inactive'
            ) {
              mediaRecorderRef.current.stop();
            }
          }, 180);
        } else {
          setIsPlayingVideoPreview(false);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  // =========================================================================
  // STAMP & VISA CRUD HANDLERS
  // =========================================================================
  const openAddStampModal = (prefillCountry?: string) => {
    const defaultC = prefillCountry || userProfile.targetCountry || 'Portugal';
    const shapes: StampShapeStyle[] = ['circular', 'hexagonal', 'oval', 'rectangular', 'shield'];
    const inks: StampInkColor[] = ['crimson', 'indigo', 'emerald', 'violet', 'amber', 'teal'];
    const nextIdx = passport.stamps.length;
    setEditingStampId(null);
    setStampCountry(defaultC);
    setStampEntryDate(new Date().toISOString().slice(0, 10));
    const exitD = new Date();
    exitD.setDate(exitD.getDate() + 21);
    setStampExitDate(exitD.toISOString().slice(0, 10));
    setStampPort(getDefaultPortForCountry(defaultC));
    setStampTransport('air');
    setStampShape(shapes[nextIdx % shapes.length]);
    setStampInk(inks[nextIdx % inks.length]);
    setStampPurpose('Scouting & Leisure');
    setIsStampModalOpen(true);
  };

  const openEditStampModal = (stamp: PassportStampItem) => {
    setEditingStampId(stamp.id);
    setStampCountry(stamp.countryName);
    setStampEntryDate(stamp.entryDate);
    setStampExitDate(stamp.exitDate || '');
    setStampPort(stamp.portOfEntry);
    setStampTransport(stamp.transportMode);
    setStampShape(stamp.shape);
    setStampInk(stamp.inkColor);
    setStampPurpose(stamp.purpose || 'Scouting & Leisure');
    setIsStampModalOpen(true);
  };

  const handleSaveStamp = (e: React.FormEvent) => {
    e.preventDefault();
    const rotations = [-5, 4, -3, 6, -4, 3, -6, 5];
    const code3 = stampCountry
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');

    if (editingStampId) {
      const nextStamps = passport.stamps.map(s =>
        s.id === editingStampId
          ? {
              ...s,
              countryName: stampCountry,
              countryFlag: getWorldCountryFlag(stampCountry),
              countryCode3: code3,
              entryDate: stampEntryDate,
              exitDate: stampExitDate || undefined,
              portOfEntry: stampPort || getDefaultPortForCountry(stampCountry),
              transportMode: stampTransport,
              shape: stampShape,
              inkColor: stampInk,
              purpose: stampPurpose,
              isPreloadedFromHistory: false,
            }
          : s
      );
      persistPassport({ ...passport, stamps: nextStamps });
      setIsStampModalOpen(false);
      triggerStampAnimation(editingStampId, stampCountry);
      return;
    }

    const newId = `stamp-${Date.now()}`;
    const newStamp: PassportStampItem = {
      id: newId,
      countryName: stampCountry,
      countryFlag: getWorldCountryFlag(stampCountry),
      countryCode3: code3,
      entryDate: stampEntryDate,
      exitDate: stampExitDate || undefined,
      portOfEntry: stampPort || getDefaultPortForCountry(stampCountry),
      transportMode: stampTransport,
      shape: stampShape,
      inkColor: stampInk,
      rotationDeg: rotations[passport.stamps.length % rotations.length],
      purpose: stampPurpose,
      isPreloadedFromHistory: false,
    };

    const nextStamps = [newStamp, ...passport.stamps];
    persistPassport({ ...passport, stamps: nextStamps });
    setIsStampModalOpen(false);
    navigateToSpread(3);
    triggerStampAnimation(newId, stampCountry);
  };

  const handleDeleteStamp = (stampId: string) => {
    const nextStamps = passport.stamps.filter(s => s.id !== stampId);
    persistPassport({ ...passport, stamps: nextStamps });
    showToast('Immigration stamp removed from booklet.');
  };

  const openAddVisaModal = () => {
    const defaultC = userProfile.targetCountry || 'Portugal';
    setEditingVisaId(null);
    setVisaCountry(defaultC);
    setVisaType('D7 Passive Income & Retirement Visa');
    setVisaCategory('Retirement / Passive Income');
    setVisaValidFrom(new Date().toISOString().slice(0, 10));
    const until = new Date();
    until.setFullYear(until.getFullYear() + 2);
    setVisaValidUntil(until.toISOString().slice(0, 10));
    setVisaEntries('MULT');
    setVisaControlNo(
      `${defaultC.slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`
    );
    setVisaIssuingPost(`Consulate General of ${defaultC}`);
    setVisaRemarks('HOLDER AUTHORIZED FOR RESIDENCY & MULTIPLE ENTRIES');
    setIsVisaModalOpen(true);
  };

  const openEditVisaModal = (visa: PassportVisaItem) => {
    setEditingVisaId(visa.id);
    setVisaCountry(visa.countryName);
    setVisaType(visa.visaType);
    setVisaCategory(visa.visaCategory);
    setVisaValidFrom(visa.validFrom);
    setVisaValidUntil(visa.validUntil);
    setVisaEntries(visa.entries);
    setVisaControlNo(visa.controlNumber);
    setVisaIssuingPost(visa.issuingPost);
    setVisaRemarks(visa.remarks || '');
    setIsVisaModalOpen(true);
  };

  const handleSaveVisa = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVisaId) {
      const nextVisas = passport.visas.map(v =>
        v.id === editingVisaId
          ? {
              ...v,
              countryName: visaCountry,
              countryFlag: getWorldCountryFlag(visaCountry),
              visaType,
              visaCategory,
              validFrom: visaValidFrom,
              validUntil: visaValidUntil,
              entries: visaEntries,
              controlNumber: visaControlNo,
              issuingPost: visaIssuingPost,
              remarks: visaRemarks,
            }
          : v
      );
      persistPassport({ ...passport, visas: nextVisas });
      setIsVisaModalOpen(false);
      navigateToSpread(2);
      showToast(`Updated ${visaCountry} visa foil sticker.`);
      return;
    }

    const newVisa: PassportVisaItem = {
      id: `visa-${Date.now()}`,
      countryName: visaCountry,
      countryFlag: getWorldCountryFlag(visaCountry),
      visaType,
      visaCategory,
      validFrom: visaValidFrom,
      validUntil: visaValidUntil,
      entries: visaEntries,
      controlNumber: visaControlNo,
      issuingPost: visaIssuingPost,
      remarks: visaRemarks,
    };

    persistPassport({
      ...passport,
      visas: [newVisa, ...passport.visas],
    });
    setIsVisaModalOpen(false);
    navigateToSpread(2);
    showToast(`Added official ${visaCountry} visa sticker to your Digital Passport!`);
  };

  const handleDeleteVisa = (visaId: string) => {
    persistPassport({
      ...passport,
      visas: passport.visas.filter(v => v.id !== visaId),
    });
    showToast('Visa sticker removed from booklet.');
  };

  const shareUrl = useMemo(() => buildSharedPassportPreviewUrl(passport), [passport]);
  const shareSummaryText = `Check out my live interactive Digital Passport on ReFirely! 🛂✨ ${passport.nationality} (${typeMeta.label}) with ${passport.stamps.length} countries stamped & ${passport.visas.length} international visas (Horizontal Open-Booklet & Privacy Mode): ${passport.stamps
    .slice(0, 5)
    .map(s => s.countryName)
    .join(', ')}.`;

  const handleCopyShareLinkOnly = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(
        'Copied Shareable Digital Passport Preview link (opens in Horizontal & Privacy Mode)!'
      );
    } catch {
      showToast('Share link ready! Copy it from the Share Passport Link box.');
    }
  };

  const handleNativeOrCopyShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${passport.holderGivenNames} ${passport.holderSurname}’s Digital Passport | ReFirely`,
          text: shareSummaryText,
          url: shareUrl,
        });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(`${shareSummaryText} ${shareUrl}`);
      showToast('Share caption & live Horizontal Privacy-Mode link copied to clipboard!');
    } catch {
      showToast('Ready to share! Copy your link or download your images/video below.');
    }
  };

  const handleEnterSharedHorizontalPreview = () => {
    const slug = getPassportShareSlug(ownerPassport);
    syncRedactedPassportToCloud(ownerPassport);
    setSharedSlugParam(slug);
    setSharedPassportViewData(redactDigitalPassportForPrivacy(ownerPassport));
    try {
      if (typeof window !== 'undefined') {
        window.history.pushState(
          { view: 'digital-passport' },
          '',
          `/digital-passport?p=${encodeURIComponent(slug)}`
        );
      }
    } catch {}
    setIsSharedPreviewMode(true);
    setIsExternalSharedVisitor(false);
    setViewMode('booklet');
    setIsShareLinkModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      'Viewing your Digital Passport in Horizontal Shared Preview & Locked Privacy Mode!'
    );
  };

  const handleExitSharedHorizontalPreview = () => {
    setIsAutoTourPlaying(false);
    setSharedSlugParam(null);
    setIsSharedPreviewMode(false);
    setIsExternalSharedVisitor(false);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('p');
        url.searchParams.delete('sharedPassport');
        url.searchParams.delete('passportShare');
        url.searchParams.delete('mode');
        url.searchParams.delete('privacy');
        const nextSearch = url.searchParams.toString();
        window.history.pushState(
          { view: 'digital-passport' },
          '',
          `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}`
        );
      } catch {}
    }
    showToast('Returned to your editable Digital Passport Studio.');
  };

  const triggerReplayAllVisibleStamps = () => {
    if (passport.stamps.length === 0) return;
    let targetSpread = activeSpreadIndex;
    if (viewMode === 'booklet' && activeSpreadIndex < 3) {
      targetSpread = 3;
      navigateToSpread(3);
    }
    const spreadIdx = Math.max(0, targetSpread - 3);
    const sliceStart = spreadIdx * stampsPerSpread;
    const visibleStamps =
      viewMode === 'booklet'
        ? passport.stamps.slice(sliceStart, sliceStart + stampsPerSpread)
        : passport.stamps.slice(0, 6);

    visibleStamps.forEach((st, idx) => {
      setTimeout(() => {
        triggerStampAnimation(st.id, st.countryName);
      }, idx * 420);
    });
  };

  // Auto-Flip Booklet Tour: flips through Cover -> Biographic ID -> Visas -> Stamp Spreads with 3D page turns & stamp animations
  useEffect(() => {
    if (!isAutoTourPlaying) return;
    const timer = setInterval(() => {
      setActiveSpreadIndex(prev => {
        const nextIdx = (prev + 1) % totalSpreads;
        const dir: 'next' | 'prev' = nextIdx > prev ? 'next' : 'prev';
        setPageTurnDirection(dir);
        setTurningFromCover(prev === 0 || nextIdx === 0);
        setPageTurnTick(t => t + 1);

        if (nextIdx >= 3) {
          const sIdx = nextIdx - 3;
          const firstStamp = passport.stamps[sIdx * stampsPerSpread];
          if (firstStamp) {
            setTimeout(() => {
              triggerStampAnimation(firstStamp.id, firstStamp.countryName);
            }, 650);
          }
        }
        return nextIdx;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [isAutoTourPlaying, totalSpreads, passport.stamps, stampsPerSpread]);

  // Render an authentic vector immigration stamp card with crisp FlagCDN <CountryFlag />
  const renderImmigrationStampCard = (stamp: PassportStampItem, isCompact = false) => {
    const ink = STAMP_INK_PALETTES[stamp.inkColor] || STAMP_INK_PALETTES.crimson;
    const isJustStamped = recentlyStampedId === stamp.id;

    const shapeRadiusClass =
      stamp.shape === 'circular'
        ? 'rounded-[48px] max-w-[240px] mx-auto px-3 py-2'
        : stamp.shape === 'oval'
        ? 'rounded-[999px] px-3.5 py-2'
        : stamp.shape === 'hexagonal'
        ? 'rounded-3xl px-3 py-2'
        : stamp.shape === 'shield'
        ? 'rounded-t-2xl rounded-b-[34px] px-3 py-2'
        : 'rounded-2xl px-3 py-2';

    return (
      <motion.div
        key={stamp.id}
        onClick={
          isSharedPreviewMode
            ? () => triggerStampAnimation(stamp.id, stamp.countryName)
            : undefined
        }
        title={
          isSharedPreviewMode
            ? `Click to replay ${stamp.countryName} immigration stamp animation`
            : undefined
        }
        initial={
          isJustStamped
            ? { scale: 2.35, opacity: 0, rotate: (stamp.rotationDeg || -4) - 18 }
            : { scale: 0.96, opacity: 0, rotate: stamp.rotationDeg || -4 }
        }
        animate={{
          scale: 1,
          opacity: 1,
          rotate: stamp.rotationDeg || -4,
        }}
        transition={
          isJustStamped
            ? { type: 'spring', stiffness: 420, damping: 16 }
            : { duration: 0.25 }
        }
        whileHover={{ scale: 1.03, rotate: 0, zIndex: 20 }}
        className={`relative group select-none ${isSharedPreviewMode ? 'cursor-pointer' : ''}`}
      >
        {isJustStamped && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0.95 }}
            animate={{ scale: 1.45, opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className={`absolute inset-0 rounded-3xl border-4 ${ink.borderClass} pointer-events-none`}
          />
        )}

        <div
          className={`relative border-[2.5px] border-double ${ink.borderClass} ${ink.bgTintClass} ${shapeRadiusClass} shadow-xs transition-shadow group-hover:shadow-md`}
        >
          <div
            className={`border border-dashed ${ink.borderClass} opacity-90 ${
              stamp.shape === 'circular'
                ? 'rounded-[40px] px-2.5 py-1.5'
                : 'rounded-xl px-2 py-1.5'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[8.5px] font-black tracking-widest uppercase">
              <span className={ink.textClass}>IMMIGRATION</span>
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded ${ink.badgeBgClass} text-[8px] font-black`}
              >
                {stamp.transportMode === 'air' ? (
                  <Plane className="w-2.5 h-2.5" />
                ) : stamp.transportMode === 'land' ? (
                  <Train className="w-2.5 h-2.5" />
                ) : (
                  <Ship className="w-2.5 h-2.5" />
                )}
                <span>{stamp.countryCode3}</span>
              </span>
            </div>

            <div className="my-1 text-center">
              <div className="flex items-center justify-center gap-1.5">
                <CountryFlag
                  countryName={stamp.countryName}
                  fallbackEmoji={stamp.countryFlag}
                  size="sm"
                />
                <span
                  className={`text-xs font-black uppercase tracking-tight ${ink.textClass} leading-tight`}
                >
                  {stamp.countryName}
                </span>
              </div>
              <p className={`text-[8.5px] font-bold ${ink.textClass} opacity-80 truncate mt-0.5`}>
                {stamp.portOfEntry}
              </p>
            </div>

            <div
              className={`border-y ${ink.borderClass} py-0.5 my-0.5 text-center font-mono text-[9.5px] font-black ${ink.textClass} space-y-0.5`}
            >
              <div className="flex items-center justify-center gap-1">
                <span className="px-1 rounded bg-emerald-600/15 text-emerald-800 text-[7.5px]">
                  ENTRY →
                </span>
                <span>{stamp.entryDate}</span>
              </div>
              {stamp.exitDate ? (
                <div className="flex items-center justify-center gap-1 opacity-90">
                  <span className="px-1 rounded bg-rose-600/15 text-rose-800 text-[7.5px]">
                    ← EXIT
                  </span>
                  <span>{stamp.exitDate}</span>
                </div>
              ) : (
                <div className="text-[7.5px] uppercase tracking-wider opacity-75">
                  OPEN STAY
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-1 mt-0.5 text-[7.5px] font-bold uppercase">
              <span className={`${ink.textClass} opacity-75 truncate`}>
                {stamp.isPreloadedFromHistory ? '★ Travel Log' : stamp.purpose || 'Approved'}
              </span>
              <span className={`${ink.textClass} font-mono`}>
                #{stamp.id.slice(-4).toUpperCase()}
              </span>
            </div>
          </div>

          {!isCompact && (
            <div className="absolute -top-2.5 -right-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white text-slate-800 border border-slate-300 px-2 py-1 rounded-xl shadow-lg z-30">
              {!isSharedPreviewMode && (
                <button
                  type="button"
                  onClick={() => openEditStampModal(stamp)}
                  title="Edit entry/exit dates & stamp style"
                  className="p-1 hover:text-amber-600 cursor-pointer flex items-center gap-0.5 text-[10px] font-bold"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Dates</span>
                </button>
              )}
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  triggerStampAnimation(stamp.id, stamp.countryName);
                }}
                title="Replay stamp animation"
                className="p-1 hover:text-teal-600 cursor-pointer flex items-center gap-0.5 text-[10px] font-bold"
              >
                <Stamp className="w-3 h-3" />
                {isSharedPreviewMode && <span>Animate</span>}
              </button>
              {!isSharedPreviewMode && (
                <button
                  type="button"
                  onClick={() => handleDeleteStamp(stamp.id)}
                  title="Remove stamp"
                  className="p-1 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  // Helper to render a single Visa Foil Sticker card inside a vertical passport page
  const renderVisaStickerCard = (visa: PassportVisaItem) => {
    const isExpired = visa.validUntil && new Date(visa.validUntil) < new Date();
    const vCode = visa.countryName
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');

    return (
      <motion.div
        key={visa.id}
        whileHover={{ y: -2 }}
        className="relative overflow-hidden rounded-2xl border-2 border-teal-600/45 bg-gradient-to-br from-emerald-50/95 via-teal-50/85 to-amber-50/80 p-3.5 shadow-sm group"
      >
        <div className="absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b from-teal-400 via-amber-400 to-indigo-500" />

        <div className="pl-2 space-y-2">
          <div className="flex items-start justify-between gap-2 border-b border-teal-800/15 pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <CountryFlag
                countryName={visa.countryName}
                fallbackEmoji={visa.countryFlag}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-[9px] font-black tracking-widest text-teal-900 uppercase truncate">
                  VISA • {visa.visaCategory}
                </p>
                <h4 className="text-xs sm:text-sm font-black text-slate-900 uppercase truncate">
                  {visa.countryName} — {visa.visaType}
                </h4>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                  isExpired ? 'bg-rose-100 text-rose-800' : 'bg-emerald-600 text-white'
                }`}
              >
                {isExpired ? 'EXPIRED' : 'VALID'}
              </span>
              {!isSharedPreviewMode && (
                <>
                  <button
                    type="button"
                    onClick={() => openEditVisaModal(visa)}
                    className="p-1 rounded-lg bg-white/90 hover:bg-white text-slate-700 hover:text-indigo-700 cursor-pointer border border-slate-200/80"
                    title="Edit visa"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteVisa(visa.id)}
                    className="p-1 rounded-lg bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 cursor-pointer border border-slate-200/80"
                    title="Delete visa"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
            <div>
              <p className="text-[8.5px] font-bold text-slate-500 uppercase">Valid From</p>
              <p className="text-[11px] font-mono font-black text-slate-900">{visa.validFrom}</p>
            </div>
            <div>
              <p className="text-[8.5px] font-bold text-slate-500 uppercase">Valid Until</p>
              <p className="text-[11px] font-mono font-black text-teal-900">{visa.validUntil}</p>
            </div>
            <div>
              <p className="text-[8.5px] font-bold text-slate-500 uppercase">Entries</p>
              <p className="text-[11px] font-mono font-black text-indigo-900">{visa.entries}</p>
            </div>
            <div>
              <p className="text-[8.5px] font-bold text-slate-500 uppercase">Control No.</p>
              <p
                className={`text-[11px] font-mono font-black text-rose-700 ${
                  blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                }`}
              >
                {visa.controlNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-600">
            <span className="font-semibold truncate">
              Issued at: <strong className="text-slate-900">{visa.issuingPost}</strong>
            </span>
          </div>

          <div
            className={`pt-1.5 border-t border-teal-900/15 font-mono text-[9px] font-bold text-slate-600 tracking-widest truncate ${
              blurPersonalInfo ? 'blur-[4px] select-none' : ''
            }`}
          >
            V&lt;{vCode}
            {passport.holderSurname}&lt;&lt;{passport.holderGivenNames}
            &lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
          </div>
        </div>
      </motion.div>
    );
  };

  // Natural 3D Center Hinge / Spine Gutter between the Left and Right Passport Pages
  const renderNaturalPassportHinge = () => (
    <div
      aria-hidden="true"
      className={`${
        isHorizontalSpread ? 'flex' : 'hidden md:flex'
      } absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 pointer-events-none z-20 items-stretch justify-center select-none`}
    >
      {/* Left page curved gutter roll shadow + subtle paper arch highlight */}
      <div
        className="w-11 h-full"
        style={{
          background:
            'linear-gradient(to right, rgba(255,253,248,0) 0%, rgba(255,255,255,0.32) 26%, rgba(145,102,42,0.06) 62%, rgba(75,42,14,0.18) 88%, rgba(35,18,5,0.34) 100%)',
        }}
      />

      {/* Central recessed fold channel + woven headband/tailband + taut saddle-stitch threads */}
      <div className="relative w-[3px] h-full flex flex-col items-center justify-between py-2.5 bg-gradient-to-r from-[#3d230e]/45 via-[#1c0e04]/70 to-[#3d230e]/45 shadow-[0_0_6px_rgba(28,14,4,0.35)]">
        {/* Top woven passport headband tab */}
        <div className="w-2.5 h-2 -mt-3 rounded-t-xs bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 border border-amber-950/40 shadow-2xs" />

        {/* Continuous fine sewing thread groove with 14 saddle stitches & tiny needle pinholes */}
        <div className="flex-1 w-full flex flex-col items-center justify-between py-1.5">
          {Array.from({ length: 14 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-[1.5px]">
              <div className="w-[2.5px] h-[2.5px] rounded-full bg-[#1e0f04]/80" />
              <div className="w-[1.5px] h-2.5 rounded-full bg-gradient-to-b from-[#fffef7] via-[#fde68a] to-[#e5c478] shadow-[0_0_1.5px_rgba(0,0,0,0.55)]" />
            </div>
          ))}
        </div>

        {/* Bottom woven passport tailband tab */}
        <div className="w-2.5 h-2 -mb-3 rounded-b-xs bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700 border border-amber-950/40 shadow-2xs" />
      </div>

      {/* Right page curved gutter roll shadow + curved paper specular highlight */}
      <div
        className="w-11 h-full"
        style={{
          background:
            'linear-gradient(to left, rgba(255,253,248,0) 0%, rgba(255,255,255,0.46) 30%, rgba(145,102,42,0.07) 64%, rgba(75,42,14,0.20) 89%, rgba(35,18,5,0.36) 100%)',
        }}
      />
    </div>
  );

  // Realistic 3D Spine-Hinged Page Leaf that swings 180° across the center spine when turning pages
  const render3DPageTurnOverlay = () => {
    if (pageTurnTick === 0) return null;
    const isNext = pageTurnDirection === 'next';

    return (
      <div
        key={`passport-3d-turn-${pageTurnTick}`}
        aria-hidden="true"
        className={`${
          isHorizontalSpread ? 'block' : 'hidden md:block'
        } absolute inset-0 pointer-events-none z-30 overflow-visible`}
        style={{ perspective: '2400px', transformStyle: 'preserve-3d' }}
      >
        {/* Dynamic sweeping shadow cast onto the open pages underneath as the leaf arcs overhead */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.28, 0.18, 0] }}
          transition={{ duration: 1.55, ease: 'easeInOut' }}
          className={`absolute inset-y-2.5 ${
            isNext ? 'left-3 right-1/2 rounded-l-[14px]' : 'left-1/2 right-3 rounded-r-[14px]'
          } bg-gradient-to-r from-amber-950/35 via-amber-900/20 to-amber-950/35`}
        />

        {/* 3D Hinged Passport Page Leaf anchored strictly at the center spine */}
        <motion.div
          initial={{
            rotateY: 0,
            opacity: 0.99,
          }}
          animate={{
            rotateY: isNext ? -178 : 178,
            opacity: [0.99, 0.99, 0.92, 0],
          }}
          transition={{
            duration: 1.55,
            ease: [0.3, 0.1, 0.2, 1],
            opacity: {
              duration: 1.55,
              times: [0, 0.65, 0.9, 1],
            },
          }}
          style={{
            transformOrigin: isNext ? 'left center' : 'right center',
            transformStyle: 'preserve-3d',
          }}
          className={`absolute top-2.5 bottom-2.5 ${
            isNext
              ? 'left-1/2 right-2.5 rounded-r-[14px]'
              : 'left-2.5 right-1/2 rounded-l-[14px]'
          } shadow-[0_18px_40px_rgba(35,20,8,0.38)] border border-amber-400/70 overflow-hidden ${
            turningFromCover
              ? `bg-gradient-to-br ${coverPalette.bgGradient}`
              : 'bg-gradient-to-br from-[#fffdf8] via-[#f9f1dd] to-[#ede0c2]'
          }`}
        >
          {/* Guilloché security frame & sovereign crest watermark on the turning leaf */}
          <div className="w-full h-full p-4 flex flex-col justify-between">
            <div
              className={`flex-1 rounded-xl border border-dashed ${
                turningFromCover ? coverPalette.innerBorder : 'border-amber-800/30'
              } p-4 flex flex-col items-center justify-between`}
            >
              <div className="w-full flex items-center justify-between text-[9px] font-mono uppercase tracking-widest opacity-60">
                <span
                  className={
                    turningFromCover && activeCoverTheme !== 'white'
                      ? 'text-amber-200'
                      : 'text-amber-900'
                  }
                >
                  {spec.iso3} • PASSPORT
                </span>
                <span
                  className={
                    turningFromCover && activeCoverTheme !== 'white'
                      ? 'text-amber-200'
                      : 'text-amber-900'
                  }
                >
                  ICAO ID-3
                </span>
              </div>
              <div className="opacity-35">
                <NationalCrestSvg
                  crestStyle={spec.crestStyle}
                  iso3={spec.iso3}
                  sizeClass="w-24 h-28"
                  surface={
                    turningFromCover && activeCoverTheme !== 'white' ? 'cover' : 'paper'
                  }
                />
              </div>
              <div
                className={`text-[9px] font-mono tracking-widest uppercase opacity-50 ${
                  turningFromCover && activeCoverTheme !== 'white'
                    ? 'text-amber-200'
                    : 'text-amber-900'
                }`}
              >
                {spec.sovereignHeader.slice(0, 26)}
              </div>
            </div>
          </div>

          {/* Dynamic 3D curvature lighting sweep across the turning page */}
          <motion.div
            initial={{ opacity: 0.08 }}
            animate={{ opacity: [0.08, 0.34, 0.14] }}
            transition={{ duration: 1.55 }}
            className="absolute inset-0 bg-gradient-to-r from-amber-950/35 via-transparent to-white/25"
          />
        </motion.div>
      </div>
    );
  };

  return (
    <div
      className={
        embeddedInDashboard
          ? 'space-y-6'
          : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8'
      }
    >
      {/* Floating Toast & Animated Stamp Banner */}
      <AnimatePresence>
        {stampSoundEffectBanner && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-teal-600 text-white font-black text-xs sm:text-sm tracking-wider uppercase shadow-xl border-2 border-white flex items-center gap-2.5"
          >
            <Stamp className="w-5 h-5 animate-bounce" />
            <span>{stampSoundEffectBanner}</span>
          </motion.div>
        )}
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 max-w-md px-5 py-3.5 rounded-2xl bg-white text-slate-900 text-xs font-bold shadow-2xl border-2 border-teal-500 flex items-center gap-2.5"
          >
            <Check className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{statusToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* HEADER BANNER: SHARED HORIZONTAL PRIVACY VIEW vs FULL STUDIO HEADER   */}
      {/* ===================================================================== */}
      {isSharedPreviewMode ? (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-50/95 via-white to-teal-50/95 text-slate-900 p-5 sm:p-6 border-2 border-teal-400/70 shadow-md">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />
          <div className="relative flex flex-col gap-5">
            <div className="space-y-2.5 max-w-4xl">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Shared in Privacy Mode • Personal Details Blurred</span>
                </span>
                <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-950 text-[11px] font-black uppercase tracking-wider border border-amber-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                  <span>Horizontal Open-Booklet Mode</span>
                </span>
                <span className="px-2.5 py-1 rounded-md bg-teal-50 text-teal-900 text-[11px] font-bold border border-teal-200 flex items-center gap-1.5">
                  <CountryFlag countryName={passport.nationality} size="xs" />
                  <span>
                    {passport.visas.length} Visas • {passport.stamps.length} Immigration Stamps
                  </span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-slate-900 leading-tight flex flex-wrap items-center gap-2.5">
                <CountryFlag countryName={passport.nationality} size="md" />
                <span>
                  {passport.holderGivenNames} {passport.holderSurname}’s{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-700 via-indigo-700 to-amber-600">
                    {passport.nationality} Digital Passport
                  </span>
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
                Flip through the horizontal passport pages below to inspect all visa foil stickers and animated entry/exit immigration stamps. Personal details (Passport Number, Date of Birth, Place of Birth, Visa Control Numbers &amp; MRZ) are protected in Privacy Mode. Click any stamp to replay its live stamp animation!
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-3.5 border-t border-amber-200/70">
              <button
                type="button"
                onClick={() => {
                  setViewMode('booklet');
                  setIsAutoTourPlaying(p => !p);
                }}
                className={`px-3.5 py-2.5 rounded-xl font-black text-xs sm:text-sm shadow-sm flex items-center gap-1.5 cursor-pointer transition-all ${
                  isAutoTourPlaying
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950'
                }`}
              >
                {isAutoTourPlaying ? (
                  <>
                    <Square className="w-4 h-4" />
                    <span>Stop Auto-Flip Tour</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Auto-Flip Animated Tour</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={triggerReplayAllVisibleStamps}
                className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Stamp className="w-4 h-4" />
                <span>Animate Stamps</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'booklet' ? 'gallery' : 'booklet')}
                className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-slate-800 font-bold text-xs sm:text-sm border border-amber-300 shadow-2xs flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-teal-700" />
                <span>
                  {viewMode === 'booklet' ? 'All Visas & Stamps Wall' : '3D Horizontal Booklet'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLinkOnly}
                className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 font-bold text-xs sm:text-sm border border-teal-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-teal-700" />
                <span>Copy Link</span>
              </button>

              <button
                type="button"
                onClick={handleExitSharedHorizontalPreview}
                className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>
                  {isExternalSharedVisitor
                    ? 'Create Your Own Passport →'
                    : '← Back to Edit Studio'}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50/95 via-white to-teal-50/90 text-slate-900 p-6 sm:p-8 border border-amber-200/80 shadow-md">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500" />
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-amber-300/25 via-rose-200/20 to-teal-300/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-gradient-to-tr from-sky-200/25 to-emerald-200/25 blur-3xl pointer-events-none" />

            <div className="relative flex flex-col gap-5">
              <div className="space-y-3 max-w-4xl">
                <div className="inline-flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-md bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-2xs">
                    <Stamp className="w-3.5 h-3.5" />
                    <span>Interactive Digital Passport Booklet</span>
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-teal-50 text-teal-900 text-[11px] font-bold border border-teal-200 flex items-center gap-1.5">
                    <CountryFlag countryName={passport.nationality} size="xs" />
                    <span>
                      {passport.stamps.length} Immigration Stamps • {passport.visas.length} Visas
                    </span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 leading-tight">
                  Your Global Digital Passport,{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-700 via-indigo-700 to-amber-600">
                    Visa Folio &amp; Animated Stamp Booklet
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
                  Customize your foil-stamped passport cover by nationality and passport class, log your active visas, and generate animated entry &amp; exit immigration stamps in true vertical passport page proportions. Share a live Horizontal Privacy-Mode link or export multi-slide Instagram Carousels, Story/Reel videos, and PDF booklets.
                </p>
              </div>

              {/* Primary Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-amber-200/70">
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsShareLinkModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-600 hover:from-indigo-700 hover:to-emerald-700 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Passport Preview Link</span>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => openAddStampModal()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Stamp className="w-4 h-4" />
                  <span>+ Stamp New Country</span>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={openAddVisaModal}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>+ Add Visa Sticker</span>
                </motion.button>

                <motion.button
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    exportDigitalPassportPdf(passport, blurPersonalInfo);
                    showToast('Downloaded full multi-page Digital Passport Booklet PDF!');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-slate-800 font-bold text-xs sm:text-sm border border-amber-300 shadow-2xs flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-600" />
                  <span>Download PDF Booklet</span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => setBlurPersonalInfo(prev => !prev)}
                  className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    blurPersonalInfo
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                  title="Blur Passport Number, Date of Birth, Visa Control Numbers & MRZ in previews, images, and videos"
                >
                  {blurPersonalInfo ? (
                    <EyeOff className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-600" />
                  )}
                  <span>
                    {blurPersonalInfo ? 'Personal Info Blurred 🔒' : 'Personal Info Visible'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Control Bar: Nationality, Passport Type, Cover Theme & Pre-load Sync */}
          <div className="bg-white rounded-2xl border border-amber-200/80 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Passport Nationality
                </label>
                <select
                  value={passport.nationality}
                  onChange={e => {
                    const nextNat = e.target.value;
                    const nextSpec = getPassportSpecForNationality(nextNat);
                    persistPassport({
                      ...passport,
                      nationality: nextNat,
                      issuingAuthority: nextSpec.issuingAuthority,
                      coverThemeOverride: undefined,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-amber-50/40 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {WORLD_COUNTRIES.map(c => (
                    <option key={`${c.code}-${c.name}`} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Passport Class / Type
                </label>
                <select
                  value={passport.passportType}
                  onChange={e => {
                    persistPassport({
                      ...passport,
                      passportType: e.target.value as PassportTypeClassification,
                      coverThemeOverride: undefined,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-amber-50/40 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {(Object.keys(PASSPORT_TYPE_META) as PassportTypeClassification[]).map(k => (
                    <option key={k} value={k}>
                      {PASSPORT_TYPE_META[k].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Cover Color &amp; Foil Finish
                </label>
                <div className="flex items-center gap-1.5 pt-0.5">
                  {(Object.keys(COVER_THEME_PALETTES) as PassportCoverColorTheme[]).map(
                    themeKey => {
                      const isSelected = activeCoverTheme === themeKey;
                      const sw = COVER_THEME_PALETTES[themeKey];
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          onClick={() =>
                            persistPassport({
                              ...passport,
                              coverThemeOverride: themeKey,
                            })
                          }
                          title={sw.name}
                          className={`w-8 h-8 rounded-lg bg-gradient-to-br ${sw.bgGradient} border-2 transition-all cursor-pointer flex items-center justify-center ${
                            isSelected
                              ? 'border-amber-500 scale-110 ring-2 ring-teal-500/40 shadow-sm'
                              : themeKey === 'white'
                              ? 'border-slate-300 opacity-90 hover:opacity-100'
                              : 'border-slate-200 opacity-80 hover:opacity-100'
                          }`}
                        >
                          {isSelected && (
                            <Check
                              className={`w-3.5 h-3.5 ${
                                themeKey === 'white' ? 'text-amber-700' : 'text-amber-300'
                              }`}
                            />
                          )}
                        </button>
                      );
                    }
                  )}
                  <button
                    type="button"
                    onClick={() => setIsBioModalOpen(true)}
                    className="ml-auto px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-teal-400 bg-amber-50/50 text-[11px] font-bold text-slate-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Holder ID</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Pre-load Logged Countries
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSyncFromLoggedCountries}
                    className="flex-1 px-3 py-2 rounded-xl bg-gradient-to-r from-teal-50 to-amber-50 hover:from-teal-100 hover:to-amber-100 border border-teal-200 text-teal-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-teal-700" />
                    <span>Sync Travel Log</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === 'booklet' ? 'gallery' : 'booklet')}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-amber-600" />
                    <span>{viewMode === 'booklet' ? 'All Stamps Wall' : '3D Booklet'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sample Cover Quick-Pick Bar with Real Country Flags */}
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0">
                Sample Covers:
              </span>
              {POPULAR_COVER_SAMPLES.map((sample, idx) => {
                const isCurr =
                  passport.nationality === sample.nationality &&
                  passport.passportType === sample.passportType;
                return (
                  <button
                    key={`${sample.nationality}-${sample.passportType}-${idx}`}
                    type="button"
                    onClick={() => {
                      const sSpec = getPassportSpecForNationality(sample.nationality);
                      persistPassport({
                        ...passport,
                        nationality: sample.nationality,
                        passportType: sample.passportType,
                        issuingAuthority: sSpec.issuingAuthority,
                        coverThemeOverride: undefined,
                      });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                      isCurr
                        ? 'bg-amber-100/90 text-amber-950 border-amber-400 shadow-2xs'
                        : 'bg-slate-50 hover:bg-amber-50/60 text-slate-700 border-slate-200/80'
                    }`}
                  >
                    <CountryFlag countryName={sample.nationality} size="xs" />
                    <span>{sample.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ===================================================================== */}
      {/* MODE A: INTERACTIVE REAL-PROPORTION (88:125) 2-PAGE PASSPORT BOOKLET  */}
      {/* ===================================================================== */}
      {viewMode === 'booklet' ? (
        <div className="space-y-4">
          {/* Light-Themed Booklet Spread Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50 via-white to-teal-50 text-slate-800 px-4 py-3 rounded-2xl border border-amber-200/80 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {spreadLabels.map(tab => (
                <button
                  key={tab.index}
                  type="button"
                  onClick={() => navigateToSpread(tab.index)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                    activeSpreadIndex === tab.index
                      ? 'bg-gradient-to-r from-teal-600 to-indigo-600 text-white border-teal-700 shadow-xs'
                      : 'bg-white/80 text-slate-700 border-slate-200 hover:bg-amber-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 ml-auto">
              {!isSharedPreviewMode && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsShareLinkModalOpen(true)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    title="Share a live link that opens your passport in Horizontal Mode with personal details blurred"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share Horizontal Link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHorizontalBookletForced(p => !p)}
                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      isHorizontalBookletForced
                        ? 'bg-amber-100/90 border-amber-400 text-amber-950'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                    title="Keep both passport pages side-by-side in Horizontal Mode across all screen sizes"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                    <span>{isHorizontalBookletForced ? 'Horizontal 2-Page' : 'Responsive'}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                disabled={activeSpreadIndex === 0}
                onClick={() => navigateToSpread(Math.max(0, activeSpreadIndex - 1))}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 disabled:opacity-40 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev Page</span>
              </button>
              <button
                type="button"
                disabled={activeSpreadIndex >= totalSpreads - 1}
                onClick={() =>
                  navigateToSpread(Math.min(totalSpreads - 1, activeSpreadIndex + 1))
                }
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 disabled:opacity-40 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Next Page</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Warm Light Linen Desk Surface holding the Real-Proportion Open Passport Booklet */}
          <div
            className="rounded-3xl bg-gradient-to-br from-[#faf5eb] via-[#fffdf8] to-[#eff8f6] border border-amber-200/80 p-3 sm:p-8 shadow-inner overflow-x-auto no-scrollbar"
            style={{ perspective: '2400px' }}
          >
            {/* OUTER OPEN PASSPORT LEATHERETTE JACKET RIM & STACKED PAGE EDGES */}
            <div
              className={`relative ${
                isHorizontalSpread ? 'min-w-[680px] max-w-[820px]' : 'max-w-[796px]'
              } mx-auto rounded-[24px] p-2 sm:p-3 bg-gradient-to-br ${coverPalette.bgGradient} shadow-[0_22px_50px_rgba(38,24,10,0.24)] border border-amber-300/45`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Gold-stitched perimeter seam on the open leatherette passport jacket */}
              <div
                aria-hidden="true"
                className={`${
                  isHorizontalSpread ? 'block' : 'hidden md:block'
                } absolute inset-1.5 rounded-[19px] border border-dashed border-amber-300/35 pointer-events-none`}
              />

              {/* Stacked cream paper page-edge ridges visible on left and right sides of the open booklet */}
              <div
                className={`relative rounded-[16px] ${
                  isHorizontalSpread ? 'px-[4px]' : 'md:px-[4px]'
                } bg-gradient-to-r from-[#d8c7a0] via-[#f6eedb] to-[#d8c7a0] shadow-inner`}
              >
                {/* 3D Spine-Hinged Turning Page Leaf Overlay */}
                {render3DPageTurnOverlay()}

                {/* Natural 3D Center Hinge / Curved Paper Gutter / Saddle-Stitch Binding */}
                {renderNaturalPassportHinge()}

                <AnimatePresence mode="wait" initial={false}>
                  {/* =============================================================== */}
                  {/* SPREAD 0: LEFT = 88:125 FRONT COVER, RIGHT = 88:125 INSIDE FOLIO */}
                  {/* =============================================================== */}
                  {activeSpreadIndex === 0 && (
                    <motion.div
                      key="spread-cover-open"
                      initial={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? 10 : -10,
                      }}
                      animate={{ opacity: 1, rotateY: 0 }}
                      exit={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? -10 : 10,
                      }}
                      transition={{ duration: 0.78, ease: [0.25, 0.8, 0.25, 1] }}
                      className={`grid ${
                        isHorizontalSpread
                          ? 'grid-cols-2 gap-0'
                          : 'grid-cols-1 md:grid-cols-2 gap-3 md:gap-0'
                      } items-stretch`}
                    >
                      {/* LEFT PAGE: Locked 556px Height Authentic Vertical 88:125 Foil-Stamped Front Passport Cover */}
                      <div
                        onClick={() => navigateToSpread(1)}
                        title="Click to open passport to Biographic ID page"
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-l-[14px] rounded-r-none border-r-0'
                            : 'rounded-2xl md:rounded-l-[14px] md:rounded-r-none md:border-r-0'
                        } bg-gradient-to-br ${coverPalette.bgGradient} p-5 border border-amber-300/45 cursor-pointer select-none flex flex-col justify-between overflow-hidden`}
                      >
                        <div
                          className={`absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r ${coverPalette.spineClass} ${
                            activeCoverTheme === 'white'
                              ? 'border-r border-slate-300/70'
                              : 'border-r border-black/30'
                          }`}
                        />
                        <div
                          className={`relative ml-2 flex-1 min-h-0 rounded-xl border-2 ${coverPalette.innerBorder} p-4 flex flex-col justify-between text-center`}
                        >
                          <div className="space-y-1.5 pt-1">
                            <div className="flex justify-center mb-1">
                              <CountryFlag
                                countryName={passport.nationality}
                                size="md"
                                className={`ring-2 ${
                                  activeCoverTheme === 'white'
                                    ? 'ring-amber-600/60'
                                    : 'ring-amber-300/60'
                                } rounded-xs shadow-xs`}
                              />
                            </div>
                            <p
                              className={`text-[9px] font-bold tracking-[0.22em] uppercase ${
                                activeCoverTheme === 'white'
                                  ? 'text-amber-900/85'
                                  : 'text-amber-300/85'
                              }`}
                            >
                              {typeMeta.coverLabel.split('•')[0]}
                            </p>
                            <h2
                              className={`text-sm sm:text-base font-black tracking-[0.12em] uppercase ${coverPalette.foilTextClass} leading-snug line-clamp-2`}
                            >
                              {spec.sovereignHeader}
                            </h2>
                            {spec.subHeader && (
                              <p
                                className={`text-[10px] font-bold tracking-[0.12em] uppercase truncate ${
                                  activeCoverTheme === 'white'
                                    ? 'text-amber-800/90'
                                    : 'text-amber-200/90'
                                }`}
                              >
                                {spec.subHeader}
                              </p>
                            )}
                          </div>

                          <div className="my-1">
                            <NationalCrestSvg
                              crestStyle={spec.crestStyle}
                              iso3={spec.iso3}
                              sizeClass="w-28 h-32"
                              surface={activeCoverTheme === 'white' ? 'paper' : 'cover'}
                            />
                          </div>

                          <div className="space-y-1.5 pb-1">
                            <div
                              className={`inline-block px-2.5 py-0.5 rounded border ${
                                activeCoverTheme === 'white'
                                  ? 'border-amber-700/50 bg-amber-500/10'
                                  : 'border-amber-300/45 bg-black/20'
                              }`}
                            >
                              <span
                                className={`text-[9px] font-black tracking-[0.16em] uppercase ${
                                  activeCoverTheme === 'white'
                                    ? 'text-amber-900'
                                    : 'text-amber-200'
                                }`}
                              >
                                {typeMeta.label}
                              </span>
                            </div>
                            <p
                              className={`text-lg font-black tracking-[0.26em] uppercase ${coverPalette.foilTextClass}`}
                            >
                              PASSPORT
                            </p>
                            <div className="flex items-center justify-center pt-0.5">
                              <div
                                className={`w-7 h-4.5 rounded-xs border-2 ${
                                  activeCoverTheme === 'white'
                                    ? 'border-amber-700/85'
                                    : 'border-amber-300/85'
                                } flex items-center justify-center relative`}
                              >
                                <div
                                  className={`w-2 h-2 rounded-full border-2 ${
                                    activeCoverTheme === 'white'
                                      ? 'border-amber-700/85'
                                      : 'border-amber-300/85'
                                  }`}
                                />
                                <div
                                  className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] ${
                                    activeCoverTheme === 'white'
                                      ? 'bg-amber-700/75'
                                      : 'bg-amber-300/75'
                                  }`}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT PAGE: Locked 556px Height Authentic Vertical 88:125 Inside Passport Page */}
                      <div
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-r-[14px] rounded-l-none pl-6 border-l-0'
                            : 'rounded-2xl md:rounded-r-[14px] md:rounded-l-none md:pl-6 md:border-l-0'
                        } bg-gradient-to-br from-[#fffdf8] via-[#fcf7eb] to-[#f4ead2] p-5 border border-amber-300/80 flex flex-col justify-between text-slate-800 overflow-hidden`}
                      >
                        <div className="flex-1 min-h-0 rounded-xl border border-dashed border-amber-700/35 p-4 flex flex-col justify-between">
                          <div className="space-y-1.5 border-b border-amber-900/15 pb-2.5">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-100 text-amber-950 text-[10px] font-black uppercase">
                                <CountryFlag countryName={passport.nationality} size="xs" />
                                <span>{passport.nationality}</span>
                              </span>
                              <span className="text-[9px] font-mono font-bold text-amber-800">
                                INSIDE COVER • FOLIO
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug pt-0.5">
                              Open Your Booklet to Inspect Visas &amp; Stamp Pages
                            </h3>
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              {isSharedPreviewMode
                                ? 'Presented in horizontal 2-page ICAO ID-3 (88×125 mm) passport proportions with personal details blurred. Flip through the pages or click any country below to animate its stamp.'
                                : 'Presented in authentic ICAO ID-3 (88×125 mm) vertical passport page proportions. Flip through your pages or click any country stamp below to edit entry/exit dates.'}
                            </p>
                          </div>

                          {/* 2x2 Compact Passport Folio Summary */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="p-2.5 rounded-xl bg-white/90 border border-amber-200/90">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Passport No.
                              </p>
                              <p
                                className={`text-xs font-black font-mono text-rose-700 mt-0.5 ${
                                  blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                                }`}
                              >
                                {passport.passportNumber}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white/90 border border-amber-200/90">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Countries Stamped
                              </p>
                              <p className="text-xs font-black text-teal-800 mt-0.5">
                                {passport.stamps.length} Havens
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white/90 border border-amber-200/90">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Active Visas
                              </p>
                              <p className="text-xs font-black text-indigo-800 mt-0.5">
                                {passport.visas.length} Endorsements
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white/90 border border-amber-200/90">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">
                                Valid Until
                              </p>
                              <p className="text-xs font-black text-emerald-800 mt-0.5">
                                {passport.expiryDate}
                              </p>
                            </div>
                          </div>

                          {/* Loaded Country Stamps Quick-Jump Chips with Real Flags */}
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-bold uppercase text-amber-900">
                              <span>Loaded Stamps ({passport.stamps.length})</span>
                              <button
                                type="button"
                                onClick={() => navigateToSpread(3)}
                                className="text-teal-700 hover:underline cursor-pointer"
                              >
                                All Stamp Pages →
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto no-scrollbar pr-1">
                              {passport.stamps.slice(0, 6).map(st => (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => {
                                    navigateToSpread(3);
                                    if (isSharedPreviewMode) {
                                      setTimeout(() => {
                                        triggerStampAnimation(st.id, st.countryName);
                                      }, 650);
                                    } else {
                                      openEditStampModal(st);
                                    }
                                  }}
                                  className="px-2 py-1 rounded-lg bg-white hover:bg-amber-50 border border-amber-200/90 text-[10px] font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                >
                                  <CountryFlag
                                    countryName={st.countryName}
                                    fallbackEmoji={st.countryFlag}
                                    size="xs"
                                  />
                                  <span>{st.countryName}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Booklet Open Action Buttons */}
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => navigateToSpread(1)}
                              className="px-3 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white font-black text-[11px] shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Biographic ID →</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => navigateToSpread(3)}
                              className="px-3 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black text-[11px] shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Stamp className="w-3.5 h-3.5" />
                              <span>Stamp Pages →</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* =============================================================== */}
                  {/* SPREAD 1: BIOGRAPHIC ID SPREAD (LOCKED EQUAL 556px HEIGHT)      */}
                  {/* =============================================================== */}
                  {activeSpreadIndex === 1 && (
                    <motion.div
                      key="spread-bio-pages"
                      initial={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? 10 : -10,
                      }}
                      animate={{ opacity: 1, rotateY: 0 }}
                      exit={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? -10 : 10,
                      }}
                      transition={{ duration: 0.78, ease: [0.25, 0.8, 0.25, 1] }}
                      className={`grid ${
                        isHorizontalSpread
                          ? 'grid-cols-2 gap-0'
                          : 'grid-cols-1 md:grid-cols-2 gap-3 md:gap-0'
                      } items-stretch`}
                    >
                      {/* LEFT VERTICAL 88:125 PAGE: Sovereign Crest & Safe Passage Endorsement */}
                      <div
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-l-[14px] rounded-r-none pr-6 border-r-0'
                            : 'rounded-2xl md:rounded-l-[14px] md:rounded-r-none md:pr-6 md:border-r-0'
                        } bg-gradient-to-br from-[#fffdf8] via-[#faf4e6] to-[#f2e8cf] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                      >
                        <div className="flex-1 min-h-0 rounded-xl border border-amber-800/20 p-3.5 flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-amber-900/15 pb-2">
                              <span className="text-[10px] font-black tracking-widest uppercase text-slate-700 flex items-center gap-1.5">
                                <CountryFlag countryName={passport.nationality} size="xs" />
                                <span>{spec.sovereignHeader.slice(0, 22)}</span>
                              </span>
                              <span className="text-[10px] font-mono font-bold text-amber-900">
                                PAGE 01
                              </span>
                            </div>

                            <div className="p-3.5 rounded-xl bg-amber-950/5 border border-amber-900/15 space-y-1.5">
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-800">
                                Sovereign Request &amp; Safe Passage Clause
                              </p>
                              <p className="text-[11px] text-slate-600 italic leading-relaxed font-serif">
                                “The Ministry of Foreign Affairs of{' '}
                                <strong className="text-slate-900">{passport.nationality}</strong>{' '}
                                hereby requests all whom it may concern to permit the citizen named
                                herein to pass freely without let or hindrance, and to afford the
                                holder lawful assistance and residency courtesies.”
                              </p>
                            </div>
                          </div>

                          <div className="my-2 text-center opacity-90">
                            <NationalCrestSvg
                              crestStyle={spec.crestStyle}
                              iso3={spec.iso3}
                              sizeClass="w-24 h-28"
                              surface="paper"
                            />
                          </div>

                          <div className="space-y-1.5 border-t border-amber-900/15 pt-2 text-[10px]">
                            <p className="font-bold text-slate-600 truncate">
                              AUTHORITY: {passport.issuingAuthority}
                            </p>
                            {isSharedPreviewMode ? (
                              <span className="text-emerald-800 font-bold flex items-center gap-1">
                                <Lock className="w-3 h-3 text-emerald-700" />
                                <span>Privacy Mode Protected View</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setIsBioModalOpen(true)}
                                className="text-teal-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit Biographic Details</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT VERTICAL 88:125 PAGE: Biographic Identity Data & ICAO MRZ */}
                      <div
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-r-[14px] rounded-l-none pl-6 border-l-0'
                            : 'rounded-2xl md:rounded-r-[14px] md:rounded-l-none md:pl-6 md:border-l-0'
                        } bg-gradient-to-br from-[#fffdf9] via-[#faf5e8] to-[#f3ead4] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                      >
                        <div className="flex-1 min-h-0 rounded-xl border border-amber-800/25 p-3.5 flex flex-col justify-between">
                          <div className="flex items-center justify-between border-b border-amber-900/20 pb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <CountryFlag countryName={passport.nationality} size="xs" />
                              <span className="text-[10px] font-black tracking-widest text-teal-800 uppercase truncate">
                                BIOGRAPHIC DATA
                              </span>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-amber-900 shrink-0">
                              PAGE 02
                            </span>
                          </div>

                          {/* Passport Number & Sovereign Title Sub-bar */}
                          <div className="flex items-center justify-between bg-amber-950/5 px-2.5 py-1.5 rounded-lg border border-amber-900/10">
                            <span className="text-[10px] font-black text-slate-800 uppercase truncate pr-2">
                              {spec.sovereignHeader}
                            </span>
                            <div className="text-right shrink-0 flex items-center gap-1.5">
                              <span className="text-[8px] font-bold text-slate-500 uppercase">
                                NO.
                              </span>
                              <span
                                className={`text-[11px] font-black font-mono text-rose-700 ${
                                  blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                                }`}
                              >
                                {passport.passportNumber}
                              </span>
                            </div>
                          </div>

                          {/* Photo + Biographic Fields */}
                          <div className="grid grid-cols-12 gap-3 items-start">
                            <div className="col-span-4 flex flex-col items-center">
                              <div className="w-full aspect-[3/4] rounded-xl border-2 border-slate-700 bg-slate-200 overflow-hidden shadow-inner relative">
                                {!isSharedPreviewMode && userProfile.avatarUrl ? (
                                  <img
                                    src={userProfile.avatarUrl}
                                    alt={passport.holderGivenNames}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-teal-700 to-indigo-800 text-amber-200 flex items-center justify-center text-xl font-black">
                                    {passport.holderGivenNames.charAt(0)}
                                    {passport.holderSurname.charAt(0)}
                                  </div>
                                )}
                              </div>
                              <span className="text-[8px] font-mono font-bold text-slate-500 uppercase mt-1">
                                e-CHIP VERIFIED
                              </span>
                            </div>

                            <div className="col-span-8 grid grid-cols-2 gap-x-2 gap-y-1.5 text-left">
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Type / Class
                                </p>
                                <p className="text-[10px] font-black text-slate-900 truncate">
                                  {typeMeta.mrzPrefix.replace('<', '')} •{' '}
                                  {typeMeta.label.split('/')[0]}
                                </p>
                              </div>
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Code / ISO
                                </p>
                                <p className="text-[10px] font-black font-mono text-slate-900 flex items-center gap-1">
                                  <span>{spec.iso3}</span>
                                  <CountryFlag countryName={passport.nationality} size="xs" />
                                </p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Surname / Nom
                                </p>
                                <p className="text-xs font-black text-slate-900 truncate">
                                  {passport.holderSurname}
                                </p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Given Names / Prénoms
                                </p>
                                <p className="text-xs font-black text-slate-900 truncate">
                                  {passport.holderGivenNames}
                                </p>
                              </div>
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Date of Birth
                                </p>
                                <p
                                  className={`text-[10px] font-mono font-bold text-rose-700 ${
                                    blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                                  }`}
                                >
                                  {passport.dateOfBirth}
                                </p>
                              </div>
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Place of Birth
                                </p>
                                <p
                                  className={`text-[10px] font-bold text-slate-800 truncate ${
                                    blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                                  }`}
                                >
                                  {passport.placeOfBirth}
                                </p>
                              </div>
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Date of Issue
                                </p>
                                <p className="text-[10px] font-mono font-bold text-slate-900">
                                  {passport.issueDate}
                                </p>
                              </div>
                              <div>
                                <p className="text-[8px] font-bold text-slate-500 uppercase">
                                  Date of Expiry
                                </p>
                                <p className="text-[10px] font-mono font-bold text-emerald-800">
                                  {passport.expiryDate}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Privacy Protection Notice */}
                          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-[9.5px] font-bold text-emerald-900">
                            <span className="flex items-center gap-1">
                              <Lock className="w-3 h-3 text-emerald-700 shrink-0" />
                              <span>
                                {blurPersonalInfo
                                  ? 'Passport #, DOB & MRZ Blurred for Social Sharing'
                                  : 'Personal ID Numbers Visible'}
                              </span>
                            </span>
                            {isSharedPreviewMode ? (
                              <span className="text-[9px] font-black uppercase text-emerald-700 ml-2 shrink-0">
                                Privacy Locked
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setBlurPersonalInfo(p => !p)}
                                className="underline text-teal-800 cursor-pointer ml-2 shrink-0"
                              >
                                {blurPersonalInfo ? 'Show' : 'Blur'}
                              </button>
                            )}
                          </div>

                          {/* ICAO MRZ Band */}
                          <div
                            className={`p-2 rounded-lg bg-white/95 border border-amber-300/80 font-mono text-[9.5px] font-black tracking-widest text-slate-800 leading-relaxed overflow-hidden ${
                              blurPersonalInfo ? 'blur-[4.5px] select-none' : ''
                            }`}
                          >
                            <p className="truncate">{mrzLine1}</p>
                            <p className="truncate">{mrzLine2}</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* =============================================================== */}
                  {/* SPREAD 2: HOLOGRAPHIC VISA FOIL STICKERS (LOCKED 556px HEIGHT)  */}
                  {/* =============================================================== */}
                  {activeSpreadIndex === 2 && (
                    <motion.div
                      key="spread-visas-pages"
                      initial={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? 10 : -10,
                      }}
                      animate={{ opacity: 1, rotateY: 0 }}
                      exit={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? -10 : 10,
                      }}
                      transition={{ duration: 0.78, ease: [0.25, 0.8, 0.25, 1] }}
                      className={`grid ${
                        isHorizontalSpread
                          ? 'grid-cols-2 gap-0'
                          : 'grid-cols-1 md:grid-cols-2 gap-3 md:gap-0'
                      } items-stretch`}
                    >
                      {/* LEFT VERTICAL 88:125 PAGE: Page 03 Visas */}
                      <div
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-l-[14px] rounded-r-none pr-6 border-r-0'
                            : 'rounded-2xl md:rounded-l-[14px] md:rounded-r-none md:pr-6 md:border-r-0'
                        } bg-gradient-to-br from-[#fffdf8] via-[#faf4e6] to-[#f2e8cf] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                      >
                        <div className="flex-1 min-h-0 rounded-xl border border-amber-800/20 p-3.5 flex flex-col justify-between">
                          <div className="flex items-center justify-between border-b border-amber-900/15 pb-2 shrink-0">
                            <span className="text-[10px] font-black tracking-widest uppercase text-teal-900">
                              VISAS • CONSULAR ENDORSEMENTS
                            </span>
                            <span className="text-[10px] font-mono font-bold text-amber-900">
                              PAGE 03
                            </span>
                          </div>

                          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-2.5 space-y-3 flex flex-col justify-start">
                            {passport.visas
                              .slice(0, Math.ceil(passport.visas.length / 2) || 1)
                              .map(v => renderVisaStickerCard(v))}
                          </div>

                          <div className="text-center text-[9px] font-mono text-amber-900/70 pt-1.5 border-t border-amber-900/10 shrink-0">
                            OFFICIAL VISA FOIL ENDORSEMENTS • {spec.iso3}
                          </div>
                        </div>
                      </div>

                      {/* RIGHT VERTICAL 88:125 PAGE: Page 04 Visas + Add Visa Slot */}
                      <div
                        className={`relative w-full h-[536px] sm:h-[556px] ${
                          isHorizontalSpread
                            ? 'rounded-r-[14px] rounded-l-none pl-6 border-l-0'
                            : 'rounded-2xl md:rounded-r-[14px] md:rounded-l-none md:pl-6 md:border-l-0'
                        } bg-gradient-to-br from-[#fffdf9] via-[#faf5e8] to-[#f3ead4] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                      >
                        <div className="flex-1 min-h-0 rounded-xl border border-amber-800/20 p-3.5 flex flex-col justify-between">
                          <div className="flex items-center justify-between border-b border-amber-900/15 pb-2 shrink-0">
                            <span className="text-[10px] font-black tracking-widest uppercase text-teal-900">
                              VISAS • RESIDENCY PERMITS
                            </span>
                            <span className="text-[10px] font-mono font-bold text-amber-900">
                              PAGE 04
                            </span>
                          </div>

                          <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-2.5 space-y-3 flex flex-col justify-start">
                            {passport.visas
                              .slice(Math.ceil(passport.visas.length / 2) || 1)
                              .map(v => renderVisaStickerCard(v))}

                            {isSharedPreviewMode ? (
                              <div className="w-full py-3.5 px-4 rounded-2xl border border-dashed border-emerald-500/50 bg-emerald-50/60 text-emerald-950 text-[11px] flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                                  <span className="font-bold">
                                    Visa Control Numbers &amp; MRZ Redacted in Shared Privacy Mode
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => navigateToSpread(3)}
                                  className="px-2.5 py-1 rounded-lg bg-teal-700 text-white font-black text-[10px] shrink-0 cursor-pointer"
                                >
                                  View Stamps →
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={openAddVisaModal}
                                className="w-full py-4 rounded-2xl border-2 border-dashed border-teal-500/50 bg-teal-50/40 hover:bg-teal-50 text-teal-900 font-bold text-xs flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <Plus className="w-5 h-5 text-teal-600" />
                                <span>+ Affix New Visa Foil Sticker to Page 04</span>
                              </button>
                            )}
                          </div>

                          <div className="text-center text-[9px] font-mono text-amber-900/70 pt-1.5 border-t border-amber-900/10 shrink-0">
                            CONTROL NUMBERS {blurPersonalInfo ? 'BLURRED FOR PRIVACY' : 'VISIBLE'}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* =============================================================== */}
                  {/* SPREAD 3+: IMMIGRATION STAMP PAGES (LOCKED EQUAL 556px HEIGHT)  */}
                  {/* =============================================================== */}
                  {activeSpreadIndex >= 3 && (
                    <motion.div
                      key={`spread-stamps-pages-${activeSpreadIndex}`}
                      initial={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? 10 : -10,
                      }}
                      animate={{ opacity: 1, rotateY: 0 }}
                      exit={{
                        opacity: 0.9,
                        rotateY: pageTurnDirection === 'next' ? -10 : 10,
                      }}
                      transition={{ duration: 0.78, ease: [0.25, 0.8, 0.25, 1] }}
                    >
                      {(() => {
                        const spreadIdx = activeSpreadIndex - 3;
                        const sliceStart = spreadIdx * stampsPerSpread;
                        const pageStamps = passport.stamps.slice(
                          sliceStart,
                          sliceStart + stampsPerSpread
                        );
                        const leftPageStamps = pageStamps.slice(0, 3);
                        const rightPageStamps = pageStamps.slice(3, 6);
                        const leftPageNum = 5 + spreadIdx * 2;
                        const rightPageNum = 6 + spreadIdx * 2;

                        return (
                          <div
                            className={`grid ${
                              isHorizontalSpread
                                ? 'grid-cols-2 gap-0'
                                : 'grid-cols-1 md:grid-cols-2 gap-3 md:gap-0'
                            } items-stretch`}
                          >
                            {/* LEFT VERTICAL 88:125 STAMP PAGE (LOCKED 556px HEIGHT) */}
                            <div
                              className={`relative w-full h-[536px] sm:h-[556px] ${
                                isHorizontalSpread
                                  ? 'rounded-l-[14px] rounded-r-none pr-6 border-r-0'
                                  : 'rounded-2xl md:rounded-l-[14px] md:rounded-r-none md:pr-6 md:border-r-0'
                              } bg-gradient-to-br from-[#fffdf8] via-[#faf4e6] to-[#f2e8cf] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                            >
                              <div className="flex-1 min-h-0 rounded-xl border border-amber-800/20 p-3 flex flex-col justify-between">
                                <div className="flex items-center justify-between border-b border-amber-900/15 pb-1.5 shrink-0">
                                  <span className="text-[10px] font-black tracking-widest uppercase text-amber-900">
                                    IMMIGRATION STAMPS
                                  </span>
                                  <span className="text-[10px] font-mono font-bold text-amber-900">
                                    PAGE {String(leftPageNum).padStart(2, '0')}
                                  </span>
                                </div>

                                <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1.5 space-y-1.5">
                                  {leftPageStamps.map(st => renderImmigrationStampCard(st))}
                                </div>

                                <div className="text-center text-[8.5px] font-mono text-amber-900/70 pt-1 border-t border-amber-900/10 shrink-0">
                                  {isSharedPreviewMode
                                    ? 'CLICK ANY STAMP TO REPLAY LIVE STAMP ANIMATION'
                                    : 'HOVER ANY STAMP TO EDIT ENTRY / EXIT DATES'}
                                </div>
                              </div>
                            </div>

                            {/* RIGHT VERTICAL 88:125 STAMP PAGE (LOCKED 556px HEIGHT) */}
                            <div
                              className={`relative w-full h-[536px] sm:h-[556px] ${
                                isHorizontalSpread
                                  ? 'rounded-r-[14px] rounded-l-none pl-6 border-l-0'
                                  : 'rounded-2xl md:rounded-r-[14px] md:rounded-l-none md:pl-6 md:border-l-0'
                              } bg-gradient-to-br from-[#fffdf9] via-[#faf5e8] to-[#f3ead4] p-5 border border-amber-300/80 flex flex-col justify-between overflow-hidden`}
                            >
                              <div className="flex-1 min-h-0 rounded-xl border border-amber-800/20 p-3 flex flex-col justify-between">
                                <div className="flex items-center justify-between border-b border-amber-900/15 pb-1.5 shrink-0">
                                  <span className="text-[10px] font-black tracking-widest uppercase text-amber-900">
                                    ENTRY / EXIT ENDORSEMENTS
                                  </span>
                                  <span className="text-[10px] font-mono font-bold text-amber-900">
                                    PAGE {String(rightPageNum).padStart(2, '0')}
                                  </span>
                                </div>

                                <div className="flex-1 min-h-0 flex flex-col justify-evenly py-1.5 space-y-1.5">
                                  {rightPageStamps.map(st => renderImmigrationStampCard(st))}

                                  {rightPageStamps.length < 3 &&
                                    (isSharedPreviewMode ? (
                                      <button
                                        type="button"
                                        onClick={triggerReplayAllVisibleStamps}
                                        className="mx-auto px-4 py-2.5 rounded-2xl border border-dashed border-amber-500/60 bg-amber-50/70 hover:bg-amber-100 text-amber-950 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                                      >
                                        <Stamp className="w-4 h-4 text-rose-600" />
                                        <span>Replay All Stamp Animations on This Page</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => openAddStampModal()}
                                        className="mx-auto px-4 py-2.5 rounded-2xl border-2 border-dashed border-rose-400/60 bg-rose-50/50 hover:bg-rose-50 text-rose-800 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                                      >
                                        <Stamp className="w-4 h-4 text-rose-600" />
                                        <span>+ Stamp New Country Here</span>
                                      </button>
                                    ))}
                                </div>

                                <div className="text-center text-[8.5px] font-mono text-amber-900/70 pt-1 border-t border-amber-900/10 shrink-0">
                                  {spec.sovereignHeader.slice(0, 26)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ===================================================================== */
        /* MODE B: ALL VISAS & STAMPS FULL GALLERY WALL (LIGHT PARCHMENT)        */
        /* ===================================================================== */
        <div className="bg-gradient-to-br from-[#fffdf8] via-[#faf4e4] to-[#f4ebd4] rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-md space-y-8">
          {/* Visas Section in Gallery Mode (always shown with Control Numbers & MRZ blurred in Privacy Mode) */}
          {passport.visas.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/15 pb-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-700" />
                    <span>
                      Official Visa Foil Endorsements ({passport.visas.length}{' '}
                      {passport.visas.length === 1 ? 'Visa' : 'Visas'})
                    </span>
                  </h2>
                  <p className="text-xs text-slate-600">
                    Control numbers and machine-readable lines are blurred in Privacy Mode.
                  </p>
                </div>
                {!isSharedPreviewMode && (
                  <button
                    type="button"
                    onClick={openAddVisaModal}
                    className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Visa Sticker</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {passport.visas.map(v => renderVisaStickerCard(v))}
              </div>
            </div>
          )}

          {/* Immigration Stamps Section */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/15 pb-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Complete Immigration Stamp Wall ({passport.stamps.length} Countries)
                </h2>
                <p className="text-xs text-slate-600">
                  {isSharedPreviewMode
                    ? 'Click any stamp card below to replay its live rubber-stamp animation.'
                    : 'Click any stamp to customize entry/exit dates, port code, shape, or ink color, or replay the stamp animation.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerReplayAllVisibleStamps}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Stamp className="w-4 h-4" />
                  <span>Animate Stamps</span>
                </button>
                {!isSharedPreviewMode && (
                  <button
                    type="button"
                    onClick={() => openAddStampModal()}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Country Stamp</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {passport.stamps.map(st => renderImmigrationStampCard(st))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SOCIAL MEDIA EXPORT STUDIO: PLATFORM RESOLUTIONS, IG CAROUSEL & REEL  */}
      {/* ===================================================================== */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-50/90 via-white to-teal-50/90 text-slate-900 p-6 sm:p-8 border border-amber-200/90 shadow-md space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-amber-200/70 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-teal-800 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Multi-Resolution Social Post, Carousel &amp; Story/Reel Studio</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Download Exact Light-Themed Images or Generate a Story / Reel Video
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl">
              The live preview canvas below is the exact image and video frame that downloads—complete with light pastel backgrounds, official country flags, real passport proportions, and blurred personal information (Passport #, DOB, Visa Control # &amp; MRZ).
            </p>
          </div>

          {/* Mode Toggle: Multi-Image IG Post Carousel vs Single Story/Reel Video */}
          <div className="inline-flex p-1 rounded-2xl bg-amber-100/70 border border-amber-300/80 shrink-0 self-start">
            <button
              type="button"
              onClick={() => {
                stopVideoPlayback();
                setSocialExportMode('carousel-images');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                socialExportMode === 'carousel-images'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-teal-600" />
              <span>Multi-Image Post / Carousel (PNGs)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSocialExportMode('story-video');
                setSelectedPlatformId('story-reel');
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                socialExportMode === 'story-video'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Single Story / Reel Video (MP4/WebM)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (5 Cols): Platform Resolution Selector, Privacy Blur & Export Controls */}
          <div className="lg:col-span-5 space-y-5 bg-white/90 rounded-2xl p-5 border border-amber-200/80 shadow-2xs">
            {/* 1. Platform & Resolution Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                1. Choose Target Platform &amp; Image/Video Resolution
              </label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(SOCIAL_PLATFORM_PRESETS) as SocialPlatformPresetId[]).map(pid => {
                  const p = SOCIAL_PLATFORM_PRESETS[pid];
                  const isSel = selectedPlatformId === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => {
                        stopVideoPlayback();
                        setSelectedPlatformId(pid);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        isSel
                          ? 'bg-gradient-to-r from-teal-50 to-amber-50 border-teal-500 ring-2 ring-teal-500/20'
                          : 'bg-slate-50/70 hover:bg-amber-50/40 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">
                          {p.shortLabel}
                        </p>
                        <p className="text-[10px] font-semibold text-slate-500 truncate">
                          {p.platformTag}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[10px] font-black text-teal-800 shrink-0">
                        {p.width}×{p.height} ({p.aspectRatioLabel})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Privacy Blur Protection Toggle */}
            <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Blur Personal IDs (Passport #, DOB, Visa #)</span>
                </p>
                <p className="text-[11px] text-emerald-800">
                  Keeps sensitive numbers safely blurred in downloaded images &amp; videos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBlurPersonalInfo(p => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer shrink-0 ${
                  blurPersonalInfo
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white text-slate-700 border border-slate-300'
                }`}
              >
                {blurPersonalInfo ? 'Blurred (Safe)' : 'Unblurred'}
              </button>
            </div>

            {/* 3. Mode-Specific Export Controls */}
            {socialExportMode === 'carousel-images' ? (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                    2. Inspect Carousel Slides ({carouselSlides.length} Slides)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {carouselSlides.map((sl, idx) => (
                      <button
                        key={sl.id}
                        type="button"
                        onClick={() => setActiveCarouselSlideIdx(idx)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          activeCarouselSlideIdx === idx
                            ? 'bg-amber-100/80 border-amber-500 text-slate-900 font-black'
                            : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 font-bold'
                        }`}
                      >
                        <p className="text-xs truncate">{sl.title}</p>
                        <p className="text-[10px] text-slate-500 truncate">{sl.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadCurrentSlidePng}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      Download Current Slide ({currentPlatform.width}×{currentPlatform.height} PNG)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadAllCarouselSlidesPng}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-slate-950 font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Layers className="w-4 h-4" />
                    <span>
                      Download All {carouselSlides.length} Instagram Carousel Images (PNGs)
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Story / Reel Duration
                    </label>
                    <select
                      value={videoDurationSec}
                      onChange={e => setVideoDurationSec(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900"
                    >
                      <option value={12}>12s Quick Story</option>
                      <option value={15}>15s Instagram Reel / Story</option>
                      <option value={24}>24s Extended Showcase</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Soundtrack &amp; Stamp SFX
                    </label>
                    <button
                      type="button"
                      onClick={() => setIncludeVideoMusic(p => !p)}
                      className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        includeVideoMusic
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {includeVideoMusic ? (
                        <Volume2 className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{includeVideoMusic ? 'Music + Stamp SFX' : 'Muted'}</span>
                    </button>
                  </div>
                </div>

                {/* Live Recording / Playback Progress Bar */}
                {(isPlayingVideoPreview || isRecordingVideo) && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold text-rose-700">
                      <span>
                        {isRecordingVideo
                          ? 'Recording 30fps Story/Reel Video...'
                          : 'Playing Live Story/Reel Preview...'}
                      </span>
                      <span>{Math.round(videoProgress * 100)}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 via-amber-500 to-teal-500 transition-all duration-150"
                        style={{ width: `${Math.round(videoProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {isPlayingVideoPreview || isRecordingVideo ? (
                    <button
                      type="button"
                      onClick={stopVideoPlayback}
                      className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Square className="w-4 h-4" />
                      <span>Stop Video</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startPassportVideoTimeline('preview')}
                        className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-amber-50 text-slate-800 border border-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 text-amber-600" />
                        <span>Preview Animated Story / Reel on Canvas</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startPassportVideoTimeline('export')}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Film className="w-4 h-4" />
                        <span>
                          Generate &amp; Record Story / Reel Video ({currentPlatform.width}×
                          {currentPlatform.height})
                        </span>
                      </button>
                    </>
                  )}

                  {recordedVideoUrl && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-950">
                          ✅ Story / Reel Video Ready (.{recordedVideoExt})
                        </span>
                        <a
                          href={recordedVideoUrl}
                          download={recordedVideoFilename}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center gap-1.5 shadow-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Video</span>
                        </a>
                      </div>
                      <video
                        src={recordedVideoUrl}
                        controls
                        playsInline
                        className="w-full max-h-60 rounded-xl border border-emerald-200 bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Direct Social Platform Share Links */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareSummaryText)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
              >
                Post on X
              </a>
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareSummaryText} ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs"
              >
                LinkedIn
              </a>
              <button
                type="button"
                onClick={handleNativeOrCopyShare}
                className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Caption</span>
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN (7 Cols): LIVE WYSIWYG CANVAS PREVIEW (100% EXACT MATCH TO DOWNLOAD) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-gradient-to-br from-[#fdfbf7] via-[#f7faf9] to-[#fef8eb] rounded-2xl border border-amber-200/80 p-4 sm:p-6 shadow-inner">
            <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3.5 pb-2.5 border-b border-amber-200/60">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-teal-700" />
                <span>
                  Exact Download Preview ({currentPlatform.width} × {currentPlatform.height} px ·{' '}
                  {currentPlatform.aspectRatioLabel})
                </span>
              </span>
              <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                Light Theme · {blurPersonalInfo ? 'Privacy Blur On' : 'Privacy Blur Off'}
              </span>
            </div>

            <div className="w-full flex items-center justify-center overflow-hidden">
              <canvas
                ref={socialCanvasRef}
                className="max-w-full max-h-[600px] w-auto h-auto rounded-2xl shadow-lg border border-amber-200/80 bg-[#fffdf7]"
              />
            </div>

            {/* Carousel Slide Selector underneath canvas */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4">
              {carouselSlides.map((sl, idx) => (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => setActiveCarouselSlideIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    activeCarouselSlideIdx === idx
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50 hover:text-slate-900'
                  }`}
                >
                  Slide {sl.slideNumber}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT IMMIGRATION STAMP GENERATOR                       */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isStampModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-amber-200 space-y-5 my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-sm">
                    <Stamp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {editingStampId
                        ? 'Customize Immigration Stamp & Dates'
                        : 'Generate Animated Immigration Stamp'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Enter country, entry &amp; exit dates, port code, and stamp style
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsStampModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveStamp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Country Visited
                  </label>
                  <select
                    value={stampCountry}
                    onChange={e => {
                      const c = e.target.value;
                      setStampCountry(c);
                      setStampPort(getDefaultPortForCountry(c));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900"
                  >
                    {WORLD_COUNTRIES.map(c => (
                      <option key={`${c.code}-${c.name}`} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Entry (Arrival)
                    </label>
                    <input
                      type="date"
                      required
                      value={stampEntryDate}
                      onChange={e => setStampEntryDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Exit (Departure)
                    </label>
                    <input
                      type="date"
                      value={stampExitDate}
                      onChange={e => setStampExitDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Port of Entry / Airport Code
                    </label>
                    <input
                      type="text"
                      value={stampPort}
                      onChange={e => setStampPort(e.target.value)}
                      placeholder="e.g. LIS • Lisboa Aeroporto"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mode of Arrival
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'air', label: 'Air ✈️' },
                          { id: 'land', label: 'Land 🚆' },
                          { id: 'sea', label: 'Sea ⛴️' },
                        ] as const
                      ).map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setStampTransport(m.id)}
                          className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                            stampTransport === m.id
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Stamp Border Shape
                    </label>
                    <select
                      value={stampShape}
                      onChange={e => setStampShape(e.target.value as StampShapeStyle)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                    >
                      <option value="circular">Circular Officer Seal</option>
                      <option value="rectangular">Rectangular Border Box</option>
                      <option value="oval">Elliptical Airport Oval</option>
                      <option value="hexagonal">Hexagonal Schengen Stamp</option>
                      <option value="shield">Sovereign Crest Shield</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Official Ink Color
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      {(Object.keys(STAMP_INK_PALETTES) as StampInkColor[]).map(inkKey => {
                        const ink = STAMP_INK_PALETTES[inkKey];
                        const active = stampInk === inkKey;
                        return (
                          <button
                            key={inkKey}
                            type="button"
                            onClick={() => setStampInk(inkKey)}
                            title={ink.label}
                            className={`w-7 h-7 rounded-full ${ink.badgeBgClass} flex items-center justify-center cursor-pointer transition-transform ${
                              active ? 'scale-115 ring-2 ring-offset-2 ring-teal-700' : 'opacity-75'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsStampModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-amber-500 to-orange-500 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Stamp className="w-4 h-4" />
                    <span>{editingStampId ? 'Update & Re-Stamp!' : 'Stamp My Passport!'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 2: ADD / EDIT VISA FOIL STICKER                                 */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isVisaModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-amber-200 space-y-5 my-8"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      {editingVisaId ? 'Edit Visa Foil Endorsement' : 'Add Visa to Digital Passport'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Enter issuing country, visa type, and validity dates
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVisaModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveVisa} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Visa Issuing Country
                    </label>
                    <select
                      value={visaCountry}
                      onChange={e => {
                        const c = e.target.value;
                        setVisaCountry(c);
                        setVisaIssuingPost(`Consulate General of ${c}`);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-bold text-slate-900"
                    >
                      {WORLD_COUNTRIES.map(c => (
                        <option key={`${c.code}-${c.name}`} value={c.name}>
                          {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Visa Category
                    </label>
                    <select
                      value={visaCategory}
                      onChange={e =>
                        setVisaCategory(e.target.value as PassportVisaItem['visaCategory'])
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900"
                    >
                      <option value="Retirement / Passive Income">
                        Retirement / Passive Income
                      </option>
                      <option value="Digital Nomad / Remote Work">
                        Digital Nomad / Remote Work
                      </option>
                      <option value="Golden Visa / Investor">Golden Visa / Investor</option>
                      <option value="Tourist / Multi-Entry">Tourist / Multi-Entry</option>
                      <option value="Permanent Residency">Permanent Residency</option>
                      <option value="Work / Business">Work / Business</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Type / Title of Visa
                  </label>
                  <input
                    type="text"
                    required
                    value={visaType}
                    onChange={e => setVisaType(e.target.value)}
                    placeholder="e.g. D7 Passive Income Visa, NLV, DTV 5-Year, B1/B2"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-900"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {VISA_PRESET_TEMPLATES.slice(0, 5).map(p => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setVisaType(p.label);
                          setVisaCategory(p.category);
                        }}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-teal-50 text-[10px] font-bold text-slate-700 hover:text-teal-800 cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Valid From
                    </label>
                    <input
                      type="date"
                      required
                      value={visaValidFrom}
                      onChange={e => setVisaValidFrom(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Valid Until
                    </label>
                    <input
                      type="date"
                      required
                      value={visaValidUntil}
                      onChange={e => setVisaValidUntil(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Entries
                    </label>
                    <select
                      value={visaEntries}
                      onChange={e =>
                        setVisaEntries(e.target.value as 'MULT' | 'SINGLE' | 'DOUBLE')
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900"
                    >
                      <option value="MULT">MULTIPLE (MULT)</option>
                      <option value="SINGLE">SINGLE ENTRY</option>
                      <option value="DOUBLE">DOUBLE ENTRY</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Control / Foil Number
                    </label>
                    <input
                      type="text"
                      value={visaControlNo}
                      onChange={e => setVisaControlNo(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Issuing Post / Embassy
                    </label>
                    <input
                      type="text"
                      value={visaIssuingPost}
                      onChange={e => setVisaIssuingPost(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Endorsement Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={visaRemarks}
                    onChange={e => setVisaRemarks(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsVisaModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{editingVisaId ? 'Save Visa Changes' : 'Affix Visa Sticker'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 3: HOLDER BIOGRAPHIC DETAILS EDITOR                             */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isBioModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-amber-200 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900">
                  Customize Passport Holder Biographic ID
                </h3>
                <button
                  type="button"
                  onClick={() => setIsBioModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Given Names
                  </label>
                  <input
                    type="text"
                    value={passport.holderGivenNames}
                    onChange={e =>
                      persistPassport({
                        ...passport,
                        holderGivenNames: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Surname
                  </label>
                  <input
                    type="text"
                    value={passport.holderSurname}
                    onChange={e =>
                      persistPassport({
                        ...passport,
                        holderSurname: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Passport Number
                  </label>
                  <input
                    type="text"
                    value={passport.passportNumber}
                    onChange={e =>
                      persistPassport({
                        ...passport,
                        passportNumber: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={passport.dateOfBirth}
                    onChange={e =>
                      persistPassport({ ...passport, dateOfBirth: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={passport.issueDate}
                    onChange={e =>
                      persistPassport({ ...passport, issueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={passport.expiryDate}
                    onChange={e =>
                      persistPassport({ ...passport, expiryDate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsBioModalOpen(false);
                    showToast('Passport biographic page & MRZ updated!');
                  }}
                  className="px-5 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 4: SHARE HORIZONTAL PRIVACY-MODE DIGITAL PASSPORT PREVIEW LINK  */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isShareLinkModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border-2 border-teal-300/80 space-y-5 my-8"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 via-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900">
                      Share Your Interactive Digital Passport Preview
                    </h3>
                    <p className="text-xs text-slate-500">
                      Anyone with this link opens your passport in Horizontal Open-Booklet Mode with personal details blurred
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsShareLinkModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Privacy & Horizontal Mode Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-900 font-black text-xs">
                    <Lock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Privacy Mode Locked</span>
                  </div>
                  <p className="text-[11px] text-emerald-800/90 leading-snug">
                    Passport #, DOB, Place of Birth, Visa Control # &amp; MRZ are automatically redacted &amp; blurred.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-950 font-black text-xs">
                    <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                    <span>Horizontal 2-Page Mode</span>
                  </div>
                  <p className="text-[11px] text-amber-900/90 leading-snug">
                    Opens side-by-side in horizontal 2-page spread with realistic center saddle-stitch hinge.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-teal-50/90 border border-teal-200 space-y-1">
                  <div className="flex items-center gap-1.5 text-teal-950 font-black text-xs">
                    <Stamp className="w-3.5 h-3.5 text-teal-700" />
                    <span>Full 3D Animations</span>
                  </div>
                  <p className="text-[11px] text-teal-900/90 leading-snug">
                    Viewers can flip all {totalSpreads} spreads, inspect {passport.visas.length} visas &amp; animate all {passport.stamps.length} stamps.
                  </p>
                </div>
              </div>

              {/* Shareable Link Input + Copy Button */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-slate-700">
                  Public Shareable Passport Preview Link (Anyone with the link can view)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={e => e.currentTarget.select()}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <button
                    type="button"
                    onClick={handleCopyShareLinkOnly}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>

              {/* Direct Social Share Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-600">
                  Or share directly with friends &amp; community:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareSummaryText} ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <span>Share on WhatsApp</span>
                  </a>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareSummaryText)}&url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <span>Post on X</span>
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs flex items-center gap-1.5"
                  >
                    <span>Share on LinkedIn</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleNativeOrCopyShare}
                    className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Caption + Link</span>
                  </button>
                </div>
              </div>

              {/* Footer Actions: Test Horizontal Shared View Now */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsShareLinkModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleEnterSharedHorizontalPreview}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-teal-600 to-amber-500 hover:from-indigo-700 hover:to-amber-600 text-white font-black text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Horizontal Shared View Preview →</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
