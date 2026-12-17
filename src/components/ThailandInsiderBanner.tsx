import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Award, ArrowRight, ShieldCheck, IndianRupee, Sparkles } from 'lucide-react';
import { useApp, type AppView } from '../context/AppContext';
import thailandInsiderLifestyleImg from '../assets/images/thailand_insider_lifestyle_1797502038025.jpg';

export type ThailandInsiderBannerTheme =
  | 'thailand'
  | 'landing'
  | 'explore'
  | 'country'
  | 'compare'
  | 'fire-calculator'
  | 'scout'
  | 'visa-check'
  | 'digital-passport'
  | 'community'
  | 'public-profile'
  | 'meetups'
  | 'messages'
  | 'dashboard';

interface BannerThemeTokens {
  container: string;
  topRibbon: string;
  glowTopRight: string;
  glowBottomLeft: string;
  corridorPill: string;
  corridorIcon: string;
  medallionPill: string;
  medallionIcon: string;
  headline: string;
  subtext: string;
  metaText: string;
  metaIconPrimary: string;
  metaIconSecondary: string;
  ctaButton: string;
  footnote: string;
}

const BANNER_THEMES: Record<ThailandInsiderBannerTheme, BannerThemeTokens> = {
  thailand: {
    container:
      'border-amber-300/60 bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 text-white shadow-xl shadow-emerald-950/15',
    topRibbon: 'from-amber-400 via-emerald-400 to-amber-300',
    glowTopRight: 'bg-amber-400/20',
    glowBottomLeft: 'bg-emerald-400/20',
    corridorPill: 'bg-amber-400/15 border-amber-300/45 text-amber-200',
    corridorIcon: 'text-amber-300',
    medallionPill: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200',
    medallionIcon: 'text-emerald-300',
    headline: 'text-white',
    subtext: 'text-emerald-100/90',
    metaText: 'text-amber-100/90',
    metaIconPrimary: 'text-amber-300',
    metaIconSecondary: 'text-emerald-300',
    ctaButton:
      'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/25',
    footnote: 'text-emerald-200/80',
  },
  landing: {
    container:
      'border-indigo-200/90 bg-gradient-to-br from-indigo-50/95 via-white to-teal-50/90 text-slate-900 shadow-lg shadow-indigo-950/5',
    topRibbon: 'from-teal-500 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-amber-300/25',
    glowBottomLeft: 'bg-teal-300/25',
    corridorPill: 'bg-indigo-100/90 border-indigo-200 text-indigo-900',
    corridorIcon: 'text-indigo-600',
    medallionPill: 'bg-amber-100/90 border-amber-300/80 text-amber-950',
    medallionIcon: 'text-amber-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-amber-600',
    metaIconSecondary: 'text-teal-600',
    ctaButton:
      'bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-slate-950 shadow-md shadow-amber-500/20',
    footnote: 'text-slate-500',
  },
  explore: {
    container:
      'border-teal-200/90 bg-gradient-to-br from-teal-50/90 via-white to-amber-50/80 text-slate-900 shadow-md shadow-teal-950/5',
    topRibbon: 'from-teal-500 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-amber-300/20',
    glowBottomLeft: 'bg-teal-300/20',
    corridorPill: 'bg-teal-100/90 border-teal-200 text-teal-950',
    corridorIcon: 'text-teal-700',
    medallionPill: 'bg-indigo-100/80 border-indigo-200 text-indigo-900',
    medallionIcon: 'text-indigo-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-teal-700',
    metaIconSecondary: 'text-indigo-600',
    ctaButton:
      'bg-gradient-to-r from-teal-600 via-emerald-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white shadow-md shadow-teal-600/20',
    footnote: 'text-slate-500',
  },
  country: {
    container:
      'border-indigo-200/85 bg-gradient-to-br from-white via-indigo-50/55 to-teal-50/70 text-slate-900 shadow-md shadow-indigo-950/5',
    topRibbon: 'from-teal-400 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-indigo-300/20',
    glowBottomLeft: 'bg-emerald-300/20',
    corridorPill: 'bg-emerald-100/85 border-emerald-200 text-emerald-950',
    corridorIcon: 'text-emerald-700',
    medallionPill: 'bg-amber-100/85 border-amber-200 text-amber-950',
    medallionIcon: 'text-amber-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-emerald-700',
    metaIconSecondary: 'text-indigo-600',
    ctaButton:
      'bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-md shadow-indigo-600/20',
    footnote: 'text-slate-500',
  },
  compare: {
    container:
      'border-indigo-200/90 bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/85 text-slate-900 shadow-md shadow-indigo-950/5',
    topRibbon: 'from-indigo-500 via-violet-500 to-teal-500',
    glowTopRight: 'bg-violet-300/20',
    glowBottomLeft: 'bg-teal-300/20',
    corridorPill: 'bg-indigo-100 border-indigo-200 text-indigo-950',
    corridorIcon: 'text-indigo-600',
    medallionPill: 'bg-violet-100 border-violet-200 text-violet-950',
    medallionIcon: 'text-violet-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-indigo-600',
    metaIconSecondary: 'text-teal-600',
    ctaButton:
      'bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-md shadow-indigo-600/20',
    footnote: 'text-slate-500',
  },
  'fire-calculator': {
    container:
      'border-green-200/90 bg-gradient-to-br from-green-50/85 via-white to-cyan-50/80 text-stone-900 shadow-md shadow-green-950/5',
    topRibbon: 'from-green-700 via-emerald-600 to-cyan-600',
    glowTopRight: 'bg-cyan-300/20',
    glowBottomLeft: 'bg-green-300/20',
    corridorPill: 'bg-green-100 border-green-200 text-green-950',
    corridorIcon: 'text-green-700',
    medallionPill: 'bg-cyan-100 border-cyan-200 text-cyan-950',
    medallionIcon: 'text-cyan-700',
    headline: 'text-stone-950',
    subtext: 'text-stone-700',
    metaText: 'text-stone-700',
    metaIconPrimary: 'text-green-700',
    metaIconSecondary: 'text-cyan-700',
    ctaButton:
      'bg-gradient-to-r from-green-700 via-emerald-700 to-cyan-700 hover:from-green-800 hover:to-cyan-800 text-white shadow-md shadow-green-700/20',
    footnote: 'text-stone-500',
  },
  scout: {
    container:
      'border-sky-200/90 bg-gradient-to-br from-slate-50 via-sky-50/80 to-indigo-50/80 text-slate-900 shadow-md shadow-sky-950/5',
    topRibbon: 'from-sky-400 via-indigo-500 to-violet-500',
    glowTopRight: 'bg-violet-300/20',
    glowBottomLeft: 'bg-sky-300/25',
    corridorPill: 'bg-sky-100 border-sky-200 text-sky-950',
    corridorIcon: 'text-sky-700',
    medallionPill: 'bg-indigo-100 border-indigo-200 text-indigo-950',
    medallionIcon: 'text-indigo-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-sky-700',
    metaIconSecondary: 'text-indigo-600',
    ctaButton:
      'bg-gradient-to-r from-sky-600 via-indigo-600 to-violet-600 hover:from-sky-700 hover:to-violet-700 text-white shadow-md shadow-indigo-600/20',
    footnote: 'text-slate-500',
  },
  'visa-check': {
    container:
      'border-emerald-200/90 bg-gradient-to-br from-emerald-50/95 via-teal-50/80 to-sky-50/80 text-slate-900 shadow-md shadow-emerald-950/5',
    topRibbon: 'from-emerald-500 via-teal-500 to-sky-500',
    glowTopRight: 'bg-sky-300/20',
    glowBottomLeft: 'bg-emerald-300/20',
    corridorPill: 'bg-emerald-100 border-emerald-200 text-emerald-950',
    corridorIcon: 'text-emerald-700',
    medallionPill: 'bg-teal-100 border-teal-200 text-teal-950',
    medallionIcon: 'text-teal-700',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-emerald-700',
    metaIconSecondary: 'text-teal-700',
    ctaButton:
      'bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white shadow-md shadow-teal-600/20',
    footnote: 'text-slate-500',
  },
  'digital-passport': {
    container:
      'border-amber-400/50 bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 text-white shadow-xl shadow-slate-950/20',
    topRibbon: 'from-amber-400 via-teal-400 to-indigo-400',
    glowTopRight: 'bg-amber-400/20',
    glowBottomLeft: 'bg-indigo-400/20',
    corridorPill: 'bg-amber-400/15 border-amber-300/45 text-amber-200',
    corridorIcon: 'text-amber-300',
    medallionPill: 'bg-teal-400/15 border-teal-300/40 text-teal-200',
    medallionIcon: 'text-teal-300',
    headline: 'text-white',
    subtext: 'text-slate-200/90',
    metaText: 'text-amber-100/90',
    metaIconPrimary: 'text-amber-300',
    metaIconSecondary: 'text-teal-300',
    ctaButton:
      'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/25',
    footnote: 'text-slate-300/80',
  },
  community: {
    container:
      'border-indigo-200/90 bg-gradient-to-br from-teal-50/95 via-white to-amber-50/95 text-slate-900 shadow-lg shadow-indigo-950/5',
    topRibbon: 'from-emerald-400 via-indigo-500 via-65% to-amber-400',
    glowTopRight: 'bg-amber-300/25',
    glowBottomLeft: 'bg-fuchsia-300/15',
    corridorPill: 'bg-gradient-to-r from-emerald-100 to-amber-100 border-amber-300/80 text-emerald-950',
    corridorIcon: 'text-emerald-700',
    medallionPill: 'bg-indigo-100/90 border-indigo-200 text-indigo-950',
    medallionIcon: 'text-indigo-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-orange-600',
    metaIconSecondary: 'text-teal-600',
    ctaButton:
      'bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white shadow-md shadow-indigo-600/20',
    footnote: 'text-slate-500',
  },
  'public-profile': {
    container:
      'border-indigo-200/85 bg-gradient-to-br from-teal-50/80 via-white to-amber-50/75 text-slate-900 shadow-md shadow-indigo-950/5',
    topRibbon: 'from-teal-500 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-amber-300/25',
    glowBottomLeft: 'bg-teal-300/20',
    corridorPill: 'bg-emerald-100/90 border-emerald-200 text-emerald-950',
    corridorIcon: 'text-emerald-700',
    medallionPill: 'bg-amber-100/90 border-amber-200 text-amber-950',
    medallionIcon: 'text-amber-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-orange-600',
    metaIconSecondary: 'text-emerald-600',
    ctaButton:
      'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white shadow-md shadow-orange-500/20',
    footnote: 'text-slate-500',
  },
  meetups: {
    container:
      'border-teal-200/85 bg-gradient-to-br from-teal-50/90 via-white to-indigo-50/85 text-slate-900 shadow-md shadow-teal-950/5',
    topRibbon: 'from-teal-500 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-amber-300/20',
    glowBottomLeft: 'bg-teal-300/20',
    corridorPill: 'bg-teal-100/90 border-teal-200 text-teal-950',
    corridorIcon: 'text-teal-700',
    medallionPill: 'bg-amber-100/90 border-amber-200 text-amber-950',
    medallionIcon: 'text-amber-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-teal-700',
    metaIconSecondary: 'text-indigo-600',
    ctaButton:
      'bg-gradient-to-r from-teal-600 via-emerald-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white shadow-md shadow-teal-600/20',
    footnote: 'text-slate-500',
  },
  messages: {
    container:
      'border-teal-200/90 bg-gradient-to-r from-teal-50/95 via-emerald-50/80 to-cyan-50/90 text-slate-900 shadow-sm',
    topRibbon: 'from-cyan-500 via-teal-500 to-emerald-500',
    glowTopRight: 'bg-cyan-300/20',
    glowBottomLeft: 'bg-emerald-300/20',
    corridorPill: 'bg-white/90 border-teal-200 text-teal-950',
    corridorIcon: 'text-teal-700',
    medallionPill: 'bg-emerald-100/90 border-emerald-200 text-emerald-950',
    medallionIcon: 'text-emerald-700',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-teal-700',
    metaIconSecondary: 'text-cyan-700',
    ctaButton:
      'bg-gradient-to-r from-teal-600 via-cyan-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white shadow-sm',
    footnote: 'text-slate-500',
  },
  dashboard: {
    container:
      'border-indigo-200/85 bg-gradient-to-br from-indigo-50/90 via-white to-amber-50/85 text-slate-900 shadow-md shadow-indigo-950/5',
    topRibbon: 'from-teal-500 via-indigo-500 to-amber-500',
    glowTopRight: 'bg-amber-300/20',
    glowBottomLeft: 'bg-indigo-300/20',
    corridorPill: 'bg-indigo-100/90 border-indigo-200 text-indigo-950',
    corridorIcon: 'text-indigo-600',
    medallionPill: 'bg-amber-100/90 border-amber-200 text-amber-950',
    medallionIcon: 'text-amber-600',
    headline: 'text-slate-950',
    subtext: 'text-slate-700',
    metaText: 'text-slate-700',
    metaIconPrimary: 'text-indigo-600',
    metaIconSecondary: 'text-emerald-600',
    ctaButton:
      'bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-md shadow-indigo-600/20',
    footnote: 'text-slate-500',
  },
};

export function getThailandBannerThemeForView(
  view: AppView,
  countryId?: string
): ThailandInsiderBannerTheme {
  if (view === 'country-detail') {
    return countryId === 'thailand' ? 'thailand' : 'country';
  }
  switch (view) {
    case 'landing':
      return 'landing';
    case 'explore':
      return 'explore';
    case 'compare':
      return 'compare';
    case 'fire-calculator':
      return 'fire-calculator';
    case 'scout':
      return 'scout';
    case 'visa-check':
      return 'visa-check';
    case 'digital-passport':
      return 'digital-passport';
    case 'community':
      return 'community';
    case 'public-profile':
      return 'public-profile';
    case 'meetups':
      return 'meetups';
    case 'messages':
      return 'messages';
    case 'dashboard':
      return 'dashboard';
    case 'iq-quiz':
      return 'fire-calculator';
    default:
      return 'thailand';
  }
}

interface ThailandInsiderBannerProps {
  theme?: ThailandInsiderBannerTheme;
  compact?: boolean;
  className?: string;
}

export const ThailandInsiderBanner: React.FC<ThailandInsiderBannerProps> = ({
  theme = 'thailand',
  compact = false,
  className = '',
}) => {
  const { setCurrentView } = useApp();
  const [bannerImgFailed, setBannerImgFailed] = useState(false);
  const t = BANNER_THEMES[theme] || BANNER_THEMES.thailand;

  const handleApplyClick = () => {
    setCurrentView('become-a-mentor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden rounded-[2rem] border ${t.container} ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      } ${className}`}
    >
      {/* Page-matched luminous accents */}
      <div className={`pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full ${t.glowTopRight} blur-3xl`} />
      <div className={`pointer-events-none absolute -bottom-24 -left-20 w-72 h-72 rounded-full ${t.glowBottomLeft} blur-3xl`} />
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${t.topRibbon}`} />

      <div className="relative z-10 flex flex-col lg:flex-row items-stretch justify-between gap-5 lg:gap-6">
        {/* Visual Editorial Photo Frame */}
        <div
          className={`relative shrink-0 overflow-hidden rounded-2xl border border-black/10 bg-gradient-to-br from-emerald-900 via-teal-800 to-slate-900 shadow-sm ${
            compact
              ? 'w-full h-44 lg:h-auto lg:w-52'
              : 'w-full h-48 sm:h-56 lg:h-auto lg:w-64 xl:w-72'
          }`}
        >
          {!bannerImgFailed ? (
            <img
              src={thailandInsiderLifestyleImg}
              alt="Indian couple enjoying coffee and remote life on a sunlit tropical veranda in Thailand"
              referrerPolicy="no-referrer"
              onError={() => setBannerImgFailed(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white gap-1.5">
              <Award className="w-7 h-7 text-amber-300" />
              <span className="text-xs font-bold">India → Thailand Cohort</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 pb-2.5 pt-6">
            <span className="text-[11px] font-bold text-white tracking-tight">
              Bangkok · Phuket · Chiang Mai
            </span>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider ${t.corridorPill}`}
              >
                <Award className={`w-3.5 h-3.5 ${t.corridorIcon}`} />
                <span>🇮🇳 → 🇹🇭 India to Thailand Corridor</span>
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${t.medallionPill}`}
              >
                <ShieldCheck className={`w-3.5 h-3.5 ${t.medallionIcon}`} />
                <span>Permanent Founding Medallion</span>
              </span>
            </div>

            <h2
              className={`font-extrabold tracking-tight leading-tight text-balance ${t.headline} ${
                compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl lg:text-[1.7rem]'
              }`}
            >
              Living in Bangkok, Phuket, or Chiang Mai? Become a Founding Thailand Insider
            </h2>

            <p className={`text-sm leading-relaxed max-w-2xl ${t.subtext}`}>
              Help fellow Indians plan their move to Thailand—get a permanent Founding Thailand Insider badge, free profile visibility, and earn ₹1,500 per ₹1,999 30-minute video call.
            </p>

            <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-xs font-semibold ${t.metaText}`}>
              <span className="inline-flex items-center gap-1.5">
                <IndianRupee className={`w-3.5 h-3.5 ${t.metaIconPrimary}`} />
                <span>75% payout split via UPI or Wise</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className={`w-3.5 h-3.5 ${t.metaIconSecondary}`} />
                <span>Your private WhatsApp &amp; email stay 100% hidden</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleApplyClick}
              className={`group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap ${t.ctaButton}`}
            >
              <span>Apply in 2 Minutes →</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1" />
            </button>
            <span className={`text-[11px] font-medium text-center lg:text-right ${t.footnote}`}>
              6+ months living in Thailand required
            </span>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
