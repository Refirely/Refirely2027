import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Flame,
  Globe,
  Stamp,
  Plane,
  Users,
  Calendar,
  Award,
  Compass,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  TrendingDown,
  SlidersHorizontal,
  FileBadge,
  PhoneCall,
  Brain,
  Trophy,
  FileText,
  ArrowLeftRight,
  Check,
  Minus,
} from 'lucide-react';
import type { AppView } from '../context/AppContext';
import heroCoastalHavenImg from '../assets/images/home_hero_coastal_haven_1795244442300.jpg';
import scoutHopItineraryImg from '../assets/images/home_scout_hop_itinerary_1795244438884.jpg';
import expatMeetupImg from '../assets/images/home_expat_community_meetup_1795244439195.jpg';
import fireLifestyleImg from '../assets/images/fire_runway_calculator_card_1797918733457.jpg';
import visaPassportsImg from '../assets/images/visa_passports_infographic_1795241302411.jpg';
import globalFreedomIqHeroImg from '../assets/images/global_freedom_iq_game_hero_1797649284724.jpg';

// ============================================================================
// 1. HERO VISUAL SHOWCASE + LIVE GEO-ARBITRAGE & RELOCATION PULSE INFOGRAPHIC
// ============================================================================

interface HeroVisualShowcaseProps {
  countriesCount: number;
  currentPersona: 'retiree' | 'nomad';
  onScrollTo: (id: string) => void;
  onNavigateView: (view: AppView) => void;
}

export const HeroVisualShowcase: React.FC<HeroVisualShowcaseProps> = ({
  countriesCount,
  currentPersona,
  onScrollTo,
  onNavigateView,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const steps = [
    {
      id: 'match',
      label: 'Match',
      sub: `${countriesCount} Havens`,
      icon: Sparkles,
      accent: 'from-indigo-500 to-violet-600',
      tint: 'bg-indigo-50/90 border-indigo-200/80 text-indigo-800',
      onClick: () => onScrollTo('haven-matcher'),
    },
    {
      id: 'visa',
      label: 'Digital Passport',
      sub: '155+ Visa Rules',
      icon: Stamp,
      accent: 'from-teal-500 to-emerald-600',
      tint: 'bg-teal-50/90 border-teal-200/80 text-teal-800',
      onClick: () => onNavigateView('visa-check'),
    },
    {
      id: 'fire',
      label: currentPersona === 'nomad' ? 'Runway' : 'FIRE Plan',
      sub: currentPersona === 'nomad' ? 'Burn Calc' : '8.4 Yrs Saved',
      icon: Flame,
      accent: 'from-amber-500 to-orange-600',
      tint: 'bg-amber-50/90 border-amber-200/80 text-amber-900',
      onClick: () => onNavigateView('fire-calculator'),
    },
    {
      id: 'scout',
      label: 'Scout & Meet',
      sub: 'Trips & Expats',
      icon: Plane,
      accent: 'from-sky-500 to-indigo-600',
      tint: 'bg-sky-50/90 border-sky-200/80 text-sky-900',
      onClick: () => onNavigateView('scout'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-4 h-full justify-between"
    >
      {/* Sunlit Mediterranean Haven Panorama Card */}
      <div className="relative rounded-3xl overflow-hidden border border-indigo-200/80 bg-gradient-to-br from-sky-100 via-white to-teal-100 shadow-lg shadow-indigo-950/5 flex-1 min-h-[240px] lg:min-h-[290px]">
        {!heroImgFailed ? (
          <img
            src={heroCoastalHavenImg}
            alt="Sunlit Mediterranean coastal terrace overlooking turquoise sea with travel journal and brass compass"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-sky-100 via-indigo-50 to-teal-100">
            <Globe className="w-12 h-12 text-indigo-600 mb-2" />
            <span className="text-sm font-bold text-slate-900">{countriesCount} Verified Global Havens</span>
          </div>
        )}
      </div>

      {/* Live Geo-Arbitrage Savings & 4-Step Relocation Flow Infographic */}
      <div className="rounded-3xl bg-white/95 backdrop-blur-md border border-indigo-200/80 p-4 sm:p-5 shadow-md shadow-indigo-950/5 space-y-4">
        {/* Geo-Arbitrage Visual Bar Comparison */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-teal-600" />
              <span>{currentPersona === 'nomad' ? 'Monthly Nomad Burn Advantage' : 'Geo-Arbitrage Monthly Snapshot'}</span>
            </span>
            <span className="font-mono tabular-nums font-bold text-emerald-700">
              {currentPersona === 'nomad' ? '-48% Lower Burn' : '-54% Monthly Cost'}
            </span>
          </div>

          <div className="space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                <span>Typical US / UK Metro Base</span>
                <span className="font-mono tabular-nums text-slate-800 font-bold">
                  {currentPersona === 'nomad' ? '$3,600/mo' : '$5,200/mo'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-slate-300 via-rose-300 to-amber-300"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-teal-800">
                <span>{currentPersona === 'nomad' ? 'Verified Nomad Hub (Turnkey + Fiber)' : 'Verified Top-Tier Haven (Couple)'}</span>
                <span className="font-mono tabular-nums text-teal-700 font-extrabold">
                  {currentPersona === 'nomad' ? '$1,850/mo' : '$2,400/mo'}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-teal-50 overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: currentPersona === 'nomad' ? 0.52 : 0.46 }}
                  transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left' }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clickable 4-Step Relocation Flow Nodes */}
        <div className="pt-3 border-t border-slate-100">
          <div className="grid grid-cols-4 gap-2">
            {steps.map(step => {
              const Icon = step.icon;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={step.onClick}
                  className={`group p-2 rounded-2xl border text-left transition-all hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${step.tint}`}
                >
                  <div className={`w-7 h-7 rounded-xl bg-gradient-to-br ${step.accent} text-white flex items-center justify-center mb-1.5 shadow-xs group-hover:scale-105 transition-transform`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-[11px] font-extrabold text-slate-900 leading-tight truncate">
                    {step.label}
                  </div>
                  <div className="text-[10px] font-medium text-slate-600 truncate mt-0.5">
                    {step.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ============================================================================
// 2. "BUILT FOR REAL PLANNERS" — 12 DISTINCT TOOLS (ZERO DUPLICATION)
// ============================================================================

interface RelocationEcosystemShowcaseProps {
  countriesCount: number;
  isGuestUser: boolean;
  onScrollTo: (id: string) => void;
  onNavigateView: (view: AppView) => void;
  onOpenExplorer: () => void;
  onOpenBadges: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const RelocationEcosystemShowcase: React.FC<RelocationEcosystemShowcaseProps> = ({
  countriesCount,
  isGuestUser,
  onScrollTo,
  onNavigateView,
  onOpenExplorer,
  onOpenBadges,
  onOpenAuth,
}) => {
  const [passportsImgErr, setPassportsImgErr] = useState(false);
  const [fireImgErr, setFireImgErr] = useState(false);
  const [scoutImgErr, setScoutImgErr] = useState(false);
  const [meetupImgErr, setMeetupImgErr] = useState(false);
  const [iqImgErr, setIqImgErr] = useState(false);

  // Compact swipeable mobile rail (< md) — covers every distinct tool once
  const mobileTools = [
    {
      id: 'visa-check',
      num: '01',
      title: 'Digital Passport & Visas',
      desc: 'Check 155+ official visa portals by passport class and held US/Schengen visas.',
      cta: 'Open Visa Check',
      icon: Stamp,
      iconBg: 'bg-teal-600',
      ctaColor: 'text-teal-700',
      onClick: () => onNavigateView('visa-check'),
    },
    {
      id: 'global-freedom-iq',
      num: '02',
      title: 'Global Freedom IQ',
      desc: '10 rapid-fire questions on geoarbitrage, visas, taxes & Schengen 90/180 rules.',
      cta: 'Take the Quiz',
      icon: Brain,
      iconBg: 'bg-indigo-600',
      ctaColor: 'text-indigo-700',
      onClick: () => onNavigateView('iq-quiz'),
    },
    {
      id: 'fire-calc',
      num: '03',
      title: 'FIRE & Nomad Runway',
      desc: 'Model 3%–5% withdrawal rates, inflation & monthly burn for singles or couples.',
      cta: 'Open Calculator',
      icon: Flame,
      iconBg: 'bg-orange-600',
      ctaColor: 'text-orange-700',
      onClick: () => onNavigateView('fire-calculator'),
    },
    {
      id: 'scout-hop',
      num: '04',
      title: 'Scout & Hop Planner',
      desc: 'Plan multi-stop scouting trips and track Schengen 90/180-day stay limits.',
      cta: 'Plan Trip',
      icon: Plane,
      iconBg: 'bg-sky-600',
      ctaColor: 'text-sky-700',
      onClick: () => onNavigateView('scout'),
    },
    {
      id: 'expats-meetups',
      num: '05',
      title: 'Expats, Meetups & DMs',
      desc: 'Browse member profiles, RSVP to local socials & message expats directly.',
      cta: 'Open Hub',
      icon: Users,
      iconBg: 'bg-rose-600',
      ctaColor: 'text-rose-700',
      onClick: () => onNavigateView('community'),
    },
    {
      id: 'explorer',
      num: '06',
      title: 'Haven Explorer',
      desc: `Filter all ${countriesCount} countries by budget, climate, fiber speed & visa rules.`,
      cta: 'Browse Directory',
      icon: SlidersHorizontal,
      iconBg: 'bg-emerald-600',
      ctaColor: 'text-emerald-700',
      onClick: onOpenExplorer,
    },
    {
      id: 'compare',
      num: '07',
      title: 'Compare & PDF Report',
      desc: 'Stack finalists side by side across 55+ metrics and export a comparison PDF.',
      cta: 'Compare Countries',
      icon: ArrowLeftRight,
      iconBg: 'bg-teal-700',
      ctaColor: 'text-teal-800',
      onClick: () => onNavigateView('compare'),
    },
    {
      id: 'solo-female',
      num: '08',
      title: 'Solo Female Safety',
      desc: 'Night walkability, ride-hail reliability, safe districts & areas to avoid.',
      cta: 'View Countries',
      icon: ShieldCheck,
      iconBg: 'bg-rose-500',
      ctaColor: 'text-rose-700',
      onClick: () => onScrollTo('haven-matcher'),
    },
    {
      id: 'emergency-help',
      num: '09',
      title: 'Emergency & Embassies',
      desc: `Local Police, EMS, English lines & lost-passport desks across ${countriesCount} nations.`,
      cta: 'Open Directory',
      icon: PhoneCall,
      iconBg: 'bg-amber-600',
      ctaColor: 'text-amber-800',
      onClick: onOpenExplorer,
    },
    {
      id: 'local-reception',
      num: '10',
      title: 'Local Reception Intel',
      desc: 'How locals welcome foreigners, over-tourism friction & cultural watchouts.',
      cta: 'Inspect Guides',
      icon: Globe,
      iconBg: 'bg-sky-700',
      ctaColor: 'text-sky-800',
      onClick: () => onScrollTo('haven-matcher'),
    },
    {
      id: 'badges',
      num: '11',
      title: 'Profile Badges',
      desc: 'Milestones earned for shortlists, scouting hops, meetups & quiz scores.',
      cta: 'View Badges',
      icon: Award,
      iconBg: 'bg-amber-500',
      ctaColor: 'text-amber-800',
      onClick: onOpenBadges,
    },
    {
      id: 'pdf-dossiers',
      num: '12',
      title: 'Country PDF Dossiers',
      desc: 'Free visual preview & 1-page index plus downloadable multi-page country guides.',
      cta: 'Pick a Country',
      icon: FileText,
      iconBg: 'bg-indigo-700',
      ctaColor: 'text-indigo-800',
      onClick: onOpenExplorer,
    },
  ];

  // Row 3: 6 distinct specialized intelligence & workspace tools (zero overlap with Rows 1–2)
  const specializedTools = [
    {
      num: '06',
      title: 'Haven Explorer & Filters',
      desc: `Filter all ${countriesCount} destinations by monthly budget, climate, visa income rules, healthcare score, and fiber speed.`,
      icon: SlidersHorizontal,
      iconBg: 'bg-emerald-600',
      actionLabel: 'Browse All',
      actionClass: 'text-emerald-700 hover:text-emerald-950',
      onClick: onOpenExplorer,
    },
    {
      num: '07',
      title: 'Side-by-Side Compare & PDF',
      desc: 'Compare shortlisted countries across 55+ parameters, category winners, and export a formatted landscape comparison PDF.',
      icon: ArrowLeftRight,
      iconBg: 'bg-teal-600',
      actionLabel: 'Open Compare',
      actionClass: 'text-teal-700 hover:text-teal-950',
      onClick: () => onNavigateView('compare'),
    },
    {
      num: '08',
      title: 'Solo Female Safety Intel',
      desc: `Night walkability ratings, Grab/Bolt/Uber reliability, vetted expat neighborhoods, and areas to avoid in all ${countriesCount} countries.`,
      icon: ShieldCheck,
      iconBg: 'bg-rose-600',
      actionLabel: 'Inspect Guides',
      actionClass: 'text-rose-700 hover:text-rose-950',
      onClick: () => onScrollTo('haven-matcher'),
    },
    {
      num: '09',
      title: 'Emergency Lines & Embassy Desk',
      desc: 'Verified local Police, Ambulance, Fire, and Tourist Police numbers, English support notes, and lost-passport embassy contacts.',
      icon: PhoneCall,
      iconBg: 'bg-amber-600',
      actionLabel: 'Open Directory',
      actionClass: 'text-amber-800 hover:text-amber-950',
      onClick: onOpenExplorer,
    },
    {
      num: '10',
      title: 'Local Reception & Sentiment',
      desc: 'Candid notes on how locals treat foreign residents, over-tourism pushback, and home-country cultural considerations.',
      icon: Globe,
      iconBg: 'bg-sky-600',
      actionLabel: 'See Country Intel',
      actionClass: 'text-sky-700 hover:text-sky-950',
      onClick: () => onScrollTo('haven-matcher'),
    },
    {
      num: '11',
      title: 'Profile Badges & Milestones',
      desc: 'Track earned milestones as you shortlist destinations, plan scouting trips, score well on Freedom IQ, or host meetups.',
      icon: Award,
      iconBg: 'bg-violet-600',
      actionLabel: 'View Badges',
      actionClass: 'text-violet-700 hover:text-violet-950',
      onClick: onOpenBadges,
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ======================================================== */}
      {/* MOBILE COMPACT TOOLS RAIL (< md)                         */}
      {/* ======================================================== */}
      <div className="md:hidden space-y-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-600" />
              <span>Built for Real Planners</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-teal-700">12 Tools</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-950 tracking-tight leading-snug">
              Every Tool in One Workspace
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenExplorer}
            className="text-xs font-bold text-indigo-700 hover:text-indigo-950 inline-flex items-center gap-0.5 shrink-0 min-h-[36px] cursor-pointer whitespace-nowrap"
          >
            <span>Explore</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory -mx-4 px-4 no-scrollbar">
          {mobileTools.map(mod => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={mod.onClick}
                className="snap-start shrink-0 w-[232px] p-4 rounded-2xl bg-white border border-slate-200/90 text-left shadow-xs active:scale-[0.98] transition-transform flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 rounded-xl ${mod.iconBg} text-white flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-400">
                      {mod.num}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-950 leading-snug">{mod.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">{mod.desc}</p>
                  </div>
                </div>
                <div className={`text-xs font-bold ${mod.ctaColor} inline-flex items-center gap-1`}>
                  <span>{mod.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ======================================================== */}
      {/* DESKTOP & TABLET ECOSYSTEM GRID (>= md)                  */}
      {/* ======================================================== */}
      <div className="hidden md:block">
        {/* Clean Editorial Header */}
        <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
            <Compass className="w-4 h-4 text-indigo-600" />
            <span>Built for Real Planners</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-teal-700">12 Distinct Tools, Zero Overlap</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight text-balance">
            Every Tool to Research, Vet, and{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-teal-600 to-amber-600 bg-clip-text text-transparent">
              Plan Your Move Abroad
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Each tool below serves a single job—from official visa checks and safe-withdrawal math to safety intel, local expats, and printable country guides.
          </p>
        </div>

        {/* ROW 1: ASYMMETRIC MARQUEE SPLIT (01 Digital Passport + 02 Global Freedom IQ) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 items-stretch">
          {/* 01. Digital Passport & Global Visa Check (7 cols) */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow grid grid-cols-1 md:grid-cols-12"
          >
            <div className="md:col-span-7 p-6 lg:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-teal-700 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-slate-400">01.</span>
                  <span>Visa &amp; Treaty Intelligence</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-950 leading-tight text-balance">
                  Digital Passport &amp; Global Visa Check
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Select your nationality, passport class (Ordinary, Official, Diplomatic, or Special), and held US B1/B2 or Schengen visas to query 155+ official visa portals and bilateral treaty waivers.
                </p>

                {/* Passport Reach Spectrum */}
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                    <span>Entry leverage categories</span>
                    <span className="text-teal-700 font-mono tabular-nums">BVWA + Official Links</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex gap-0.5">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: '44%', transformOrigin: 'left' }}
                      className="h-full bg-teal-500 rounded-l-full"
                    />
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: '24%', transformOrigin: 'left' }}
                      className="h-full bg-sky-500"
                    />
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      style={{ width: '20%', transformOrigin: 'left' }}
                      className="h-full bg-indigo-500"
                    />
                    <div style={{ width: '12%' }} className="h-full bg-amber-400 rounded-r-full" />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-600">
                    <span className="text-teal-700 font-semibold">Visa-Free</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-sky-700 font-semibold">eTA / VoA</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-indigo-700 font-semibold">US/Schengen Bonus</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-amber-800 font-semibold">BVWA Treaties</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateView('visa-check')}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <span>Open Visa Check</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs text-slate-500">Ordinary, Official &amp; Diplomatic</span>
              </div>
            </div>

            <div className="md:col-span-5 relative min-h-[220px] bg-slate-100 overflow-hidden">
              {!passportsImgErr ? (
                <img
                  src={visaPassportsImg}
                  alt="International Ordinary, Official, and Diplomatic passport booklets beside a brass compass"
                  referrerPolicy="no-referrer"
                  onError={() => setPassportsImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-teal-700 gap-2 bg-teal-50">
                  <FileBadge className="w-10 h-10" />
                  <span className="text-xs font-bold">Global Visa Check</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* 02. Global Freedom IQ Challenge (5 cols) */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative h-44 w-full bg-slate-900 overflow-hidden shrink-0">
              {!iqImgErr ? (
                <img
                  src={globalFreedomIqHeroImg}
                  alt="Global trivia challenge featuring spinning globe, golden trophy, passport stamps, and quiz cards"
                  referrerPolicy="no-referrer"
                  onError={() => setIqImgErr(true)}
                  className="w-full h-full object-cover object-[72%_center]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-indigo-200 gap-2 bg-indigo-950">
                  <Brain className="w-10 h-10" />
                  <span className="text-xs font-bold">Global Freedom IQ</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs font-semibold">
                <span>10 Questions · 90 Seconds</span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Shareable Scorecard</span>
                </span>
              </div>
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-indigo-700 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-slate-400">02.</span>
                  <span>Interactive Challenge</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-950 leading-tight">
                  Global Freedom IQ Quiz
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Test your instincts on portfolio runways, DTV/D7/NLV visas, 0%–7% tax regimes, and Schengen 90/180 resets—then send a rematch link to friends.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateView('iq-quiz')}
                  className="text-xs font-bold text-indigo-700 hover:text-indigo-950 inline-flex items-center gap-1 group cursor-pointer whitespace-nowrap"
                >
                  <span>Start Quiz</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <span className="text-xs text-slate-500">Free guest &amp; member modes</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ROW 2: 3 EDITORIAL PHOTO CARDS (03 FIRE, 04 Scout & Hop, 05 Expats & Meetups) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 items-stretch">
          {/* 03. FIRE & Nomad Runway Calculator */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative h-40 w-full overflow-hidden bg-amber-50 shrink-0">
              {!fireImgErr ? (
                <img
                  src={fireLifestyleImg}
                  alt="Sunlit coastal work desk with laptop showing portfolio growth and runway bar charts, calculator, savings journal, and passport overlooking the ocean"
                  referrerPolicy="no-referrer"
                  onError={() => setFireImgErr(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-orange-600">
                  <Flame className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-orange-700 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-slate-400">03.</span>
                  <span>Financial Modeling</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-950 leading-snug">
                  FIRE &amp; Nomad Runway Calculator
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Model 3%–5% withdrawal rates, inflation assumptions, and single vs. couple budgets—or estimate remote-work cash runway by destination.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateView('fire-calculator')}
                  className="text-xs font-bold text-orange-700 hover:text-orange-950 inline-flex items-center gap-1 group cursor-pointer whitespace-nowrap"
                >
                  <span>Open Calculator</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <span className="text-xs text-slate-500">Worked examples</span>
              </div>
            </div>
          </motion.div>

          {/* 04. Scout & Hop Trip Planner */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative h-40 w-full overflow-hidden bg-sky-50 shrink-0">
              {!scoutImgErr ? (
                <img
                  src={scoutHopItineraryImg}
                  alt="Illustrated coastal scouting travel map with wooden markers, journal, and brass compass"
                  referrerPolicy="no-referrer"
                  onError={() => setScoutImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sky-600">
                  <Plane className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-sky-700 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-slate-400">04.</span>
                  <span>Pre-Move Scouting</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-950 leading-snug">
                  Scout &amp; Hop Trip Planner
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Test-drive finalists before signing a lease. Build seasonal multi-stop itineraries, budget your loop, and track Schengen 90/180-day stay limits.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateView('scout')}
                  className="text-xs font-bold text-sky-700 hover:text-indigo-950 inline-flex items-center gap-1 group cursor-pointer whitespace-nowrap"
                >
                  <span>Build Scouting Trip</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <span className="text-xs text-slate-500">90/180 tracker</span>
              </div>
            </div>
          </motion.div>

          {/* 05. Expat Hub, Meetups & Direct Messages */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative h-40 w-full overflow-hidden bg-rose-50 shrink-0">
              {!meetupImgErr ? (
                <img
                  src={expatMeetupImg}
                  alt="International expats and early retirees chatting over morning coffee at a sunlit European plaza"
                  referrerPolicy="no-referrer"
                  onError={() => setMeetupImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-rose-600">
                  <Users className="w-10 h-10" />
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-rose-700 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-slate-400">05.</span>
                  <span>Community &amp; Network</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-950 leading-snug">
                  Expats Hub, Meetups &amp; DMs
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Browse relocated member profiles by city, exchange relocation notes over direct messages, and RSVP to coffee socials and coworking meetups.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigateView('community')}
                  className="text-xs font-bold text-rose-700 hover:text-rose-950 inline-flex items-center gap-1 group cursor-pointer whitespace-nowrap"
                >
                  <span>Browse Expats</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateView('meetups')}
                  className="text-xs font-bold text-orange-700 hover:text-orange-950 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Meetups</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ROW 3: 6 SPECIALIZED INTELLIGENCE & WORKSPACE TOOLS (06–11, 3×2 balanced grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-6">
          {specializedTools.map(tool => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.num}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 rounded-xl ${tool.iconBg} text-white flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-400">
                      {tool.num}.
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-950">{tool.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
                  </div>
                </div>
                <div className="pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={tool.onClick}
                    className={`text-xs font-bold inline-flex items-center gap-1 group cursor-pointer whitespace-nowrap ${tool.actionClass}`}
                  >
                    <span>{tool.actionLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ROW 4: TOOL 12 — PRINTABLE COUNTRY PDF DOSSIERS (Full-width anchor strip, no orphan) */}
        <div className="rounded-3xl bg-slate-50/90 border border-slate-200/90 p-6 lg:px-7 lg:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-3xl">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold text-indigo-700 flex items-center gap-2">
                <span className="font-mono tabular-nums text-slate-400">12.</span>
                <span>Offline &amp; Printable Exports</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                Country PDF Dossiers, Visual Previews &amp; 1-Page Index
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Download a free visual preview or 1-page Contents sheet on any country page without signing in—or generate the full multi-page PDF dossier with selectable chapters, including an optional personalized chapter for your nationality.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenExplorer}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <span>Browse {countriesCount} Dossiers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {isGuestUser && (
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="text-xs font-bold text-indigo-700 hover:text-indigo-950 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Save &amp; export full PDFs
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
// 3. GUEST VS. FREE MEMBER ACCESS MATRIX (BOTTOM ACCOUNT CONVERSION SECTION)
// ============================================================================

export const MemberAccessComparison: React.FC<{ countriesCount?: number }> = ({
  countriesCount = 209,
}) => {
  const rows: {
    capability: string;
    guest: string;
    member: string;
    guestIncluded: boolean;
  }[] = [
    {
      capability: `${countriesCount} country guides, Visa Check & FIRE calculator`,
      guest: 'Included',
      member: 'Included',
      guestIncluded: true,
    },
    {
      capability: 'PDF Preview & 1-page Contents sheet',
      guest: 'Free download',
      member: 'Free download',
      guestIncluded: true,
    },
    {
      capability: 'Full country & comparison PDF exports',
      guest: '—',
      member: 'Included',
      guestIncluded: false,
    },
    {
      capability: 'Saved shortlists, FIRE plans & Scout trips',
      guest: '—',
      member: 'Synced',
      guestIncluded: false,
    },
    {
      capability: 'Passport-tailored embassy & sentiment notes',
      guest: 'General',
      member: 'Tailored',
      guestIncluded: false,
    },
    {
      capability: 'Direct expat DMs, meetups & profile badges',
      guest: 'Browse only',
      member: 'Full access',
      guestIncluded: false,
    },
  ];

  return (
    <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold text-indigo-700">Account Access</div>
          <h3 className="text-base font-extrabold text-slate-950">Guest vs. Free Member</h3>
        </div>
        <span className="text-xs font-bold text-emerald-700">$0 forever</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-500 bg-slate-50/70">
              <th className="py-2.5 pl-5 pr-3">What you get</th>
              <th className="py-2.5 px-3 text-center whitespace-nowrap">Guest</th>
              <th className="py-2.5 pl-3 pr-5 text-center whitespace-nowrap text-indigo-700">Free Member</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map(row => (
              <tr key={row.capability}>
                <td className="py-3 pl-5 pr-3 font-medium text-slate-800 leading-snug">
                  {row.capability}
                </td>
                <td className="py-3 px-3 text-center whitespace-nowrap">
                  {row.guest === '—' ? (
                    <span className="inline-flex items-center justify-center text-slate-300" aria-label="Not included">
                      <Minus className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className={row.guestIncluded ? 'text-slate-700 font-semibold' : 'text-slate-500'}>
                      {row.guest}
                    </span>
                  )}
                </td>
                <td className="py-3 pl-3 pr-5 text-center whitespace-nowrap">
                  <span className="inline-flex items-center justify-center gap-1 font-bold text-emerald-700">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{row.member}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

