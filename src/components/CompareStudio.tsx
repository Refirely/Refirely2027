import at from '../data/austria.json'
import {life,sexRatio} from '../data/lifestyle'
import {six} from '../data/sixReviews'
import {GuideLink} from './GuideLink'
import me from '../data/meExplore.json';
import React, { useState, useMemo, useEffect } from 'react';
import { CommerceContext } from './CommerceContext';
import { useApp } from '../context/AppContext';
import { Country } from '../types';
import { CountryFlag } from './CountryFlag';
import { CountryRadarChart, SLOT_THEMES } from './CountryRadarChart';
import { HavenMatcherPromoCard } from './HavenMatcherPromoCard';
import {
  getCountryComparisonMetrics,
  computeComparisonWinners,
  generateComparisonPdf,
} from '../utils/exportComparisonPdf';
import { DOSSIER_EDITION_VERSION } from '../utils/dossierFreshness';
import { Plus, X, ArrowRight, Check, SlidersHorizontal, Scale, Search, Award, Lock, Sparkles, Loader2, AlertCircle, Radar, Download, Trophy, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import compareDestinationsHeroImg from '../assets/images/compare_destinations_hero_1797505243016.jpg';

const TOP_RETIREMENT_HAVEN_IDS = [
  'portugal',
  'spain',
  'costa-rica',
  'panama',
  'mexico',
  'thailand',
  'malaysia',
  'greece',
  'italy',
  'vietnam',
  'philippines',
  'colombia',
];

export const CompareStudio: React.FC = () => {
  const {
    countries,
    comparedCountryIds,
    toggleCompareCountry,
    replaceCompareCountry,
    clearComparedCountries,
    navigateToCountry,
    isAuthenticated,
    currentUserId, setCurrentView,
    loginWithGoogle,
    openAuthModal,
  } = useApp();

  const isGuestUser = !isAuthenticated || currentUserId === 'guest';

  const pilot = React.useContext(CommerceContext);
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    if(!pilot?.comparison)return;
    const timer=setInterval(()=>tick(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[pilot?.comparison]);
  const restricted=!!pilot?.comparison && (!pilot.data?.plan || !(Number(pilot.data.end)>now));
  const [selectorSearch, setSelectorSearch] = useState('');
  const [compareGateOpen, setCompareGateOpen] = useState(false);
  const [emailGatePending, setEmailGatePending] = useState(false);
  const [pendingCountryToAdd, setPendingCountryToAdd] = useState<Country | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unlockedBanner, setUnlockedBanner] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [guideLayout,setGuideLayout] = useState(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfSuccess, setPdfSuccess] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleToggleCompareWithGate = (countryId: string) => {
    // Always allow removing an already-selected country
    if (comparedCountryIds.includes(countryId)) {
      toggleCompareCountry(countryId);
      return;
    }

    if(restricted && comparedCountryIds.length>=2){
      setCurrentView('dashboard');
      return;
    }
    // Gate adding a 3rd (or 4th) country for guests
    if (isGuestUser && comparedCountryIds.length >= 2) {
      const targetCountry = countries.find(c => c.id === countryId) || null;
      setPendingCountryToAdd(targetCountry);
      setAuthError(null);
      setCompareGateOpen(true);
      return;
    }

    toggleCompareCountry(countryId);
  };

  const handleOpenThirdCountryGate = () => {
    setPendingCountryToAdd(null);
    setAuthError(null);
    setCompareGateOpen(true);
  };

  // Auto-unlock & add pending 3rd country the moment guest signs in via Google or Email
  useEffect(() => {
    if (!isGuestUser && (compareGateOpen || emailGatePending || pendingCountryToAdd)) {
      if (
        pendingCountryToAdd &&
        !comparedCountryIds.includes(pendingCountryToAdd.id) &&
        comparedCountryIds.length < 4
      ) {
        toggleCompareCountry(pendingCountryToAdd.id);
        setUnlockedBanner(
          `4-Country Radar unlocked! ${pendingCountryToAdd.name} was added to your comparison — you can now compare up to 4 havens side-by-side.`
        );
      } else {
        setUnlockedBanner(
          '4-Country Radar unlocked! Select any 3rd and 4th countries above or inside the radar header to compare side-by-side.'
        );
      }
      setCompareGateOpen(false);
      setEmailGatePending(false);
      setPendingCountryToAdd(null);
      setAuthError(null);
    }
  }, [isGuestUser, compareGateOpen, emailGatePending, pendingCountryToAdd, comparedCountryIds, toggleCompareCountry]);

  const handleContinueWithGoogleGate = async () => {
    setAuthError(null);
    setIsGoogleLoading(true);
    try {
      const result = await loginWithGoogle();
      if (!result.success && result.error) {
        setAuthError(result.error);
      }
    } catch {
      setAuthError('Could not complete Google sign-in. Please try again or use Email.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleEmailFallbackGate = () => {
    // Close this popup while preserving unlock intent & pendingCountryToAdd so email signup auto-completes on return
    setCompareGateOpen(false);
    setEmailGatePending(true);
    openAuthModal('signup');
  };

  const comparedCountries = useMemo(
    () =>
      comparedCountryIds.slice(0,restricted?2:4)
        .map(id => countries.find(c => c.id === id))
        .filter((c): c is Country => Boolean(c)),
    [countries, comparedCountryIds, restricted]
  );

  const comparedMetrics = useMemo(
    () => comparedCountries.map(c => getCountryComparisonMetrics(c)),
    [comparedCountries]
  );

  const comparisonWinners = useMemo(
    () => computeComparisonWinners(comparedMetrics),
    [comparedMetrics]
  );

  const guideAvailable = comparedMetrics.length>=2 && comparedMetrics.length<=4 &&
    comparedMetrics.every(r=>['portugal','spain','thailand','colombia','malaysia','greece'].includes(r.country.id));
  const pageCount = guideAvailable && guideLayout ? 16 : 6;
  const executePdfExport = async () => {
    if (comparedCountries.length === 0 || isGeneratingPdf) return;
    setPdfError(null);
    setPdfSuccess(false);
    setIsGeneratingPdf(true);
    try {
      if(pilot?.comparison){
        const access=await pilot.comparison(comparedCountries.map(c=>c.id),AbortSignal.timeout(12000));
        if(access.subscription!==true)throw Error();
      }
      if(guideLayout && guideAvailable){
        const {downloadGuide}=await import('../utils/comparisonGuide');
        await downloadGuide(comparedMetrics);
      } else await generateComparisonPdf(comparedCountries);
      setPdfSuccess(true);
      setTimeout(() => setPdfSuccess(false), 4500);
    } catch {
      setPdfError('Could not generate the comparison PDF. Please try again.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadComparisonPdf = () => {
    if (comparedCountries.length === 0) return;
    const names = comparedCountries.map(c => c.name);
    const label =
      names.length === 1
        ? names[0]
        : names.length === 2
        ? `${names[0]} vs. ${names[1]}`
        : `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;

    if (isGuestUser) {
      openAuthModal(
        'signup',
        {
          badge: 'FREE VISUAL PDF BRIEFING',
          title: `Download Your ${label} Visual Comparison PDF`,
          subtitle: `Sign in to download your ${pageCount}-page comparison. Choose the illustrated guide for selected destinations or the detailed report for the full set of metrics.`,
          perks: pageCount===16 ? [
            'Linked index, country flags and destination photography',
            'Monthly costs, cash runway and retirement savings',
            'Residence, healthcare and a scouting trip worksheet',
          ] : [
            'Real destination hero photos & color-coded Category Winner strip',
            'Retina Radar overlay, Budget/Rent bars & 4% vs. 3.5% FIRE graphs',
            'Full visa, tenancy, healthcare, safety, reception & climate tables',
          ],
          ctaLabel: 'Create Free Account & Download PDF',
          pageCount,
        },
        () => {
          void executePdfExport();
        }
      );
      return;
    }

    void executePdfExport();
  };

  const availableCountriesToAdd = useMemo(() => {
    return countries
      .filter(c => !comparedCountryIds.includes(c.id))
      .filter(c => {
        if (!selectorSearch.trim()) return true;
        const q = selectorSearch.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [countries, comparedCountryIds, selectorSearch]);

  const topRetirementHavens = useMemo(() => {
    const havenSet = TOP_RETIREMENT_HAVEN_IDS
      .map(id => countries.find(c => c.id === id))
      .filter((c): c is Country => Boolean(c));

    if (havenSet.length >= 8) return havenSet;

    return [...countries]
      .sort(
        (a, b) =>
          b.lifestyle.healthcareScore +
          b.lifestyle.safetyScore -
          (a.lifestyle.healthcareScore + a.lifestyle.safetyScore)
      )
      .slice(0, 12);
  }, [countries]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {pilot?.comparison && <div className="mb-4 rounded-2xl bg-teal-50 p-4 text-sm font-semibold text-indigo-950">
        {restricted ? <>Private preview · Compare two countries for free. Monthly and annual plans include four countries and PDF reports. <button className="underline" onClick={()=>setCurrentView('dashboard')}>View test plans</button></>
          : 'Private preview · Your membership includes four countries and comparison PDFs. No dossier credits used.'}
      </div>}
      {/* Editorial Split Hero Header — Modeled on Expats Page */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        className="relative overflow-hidden rounded-3xl md:rounded-[2rem] bg-gradient-to-br from-indigo-50/90 via-white to-teal-50/85 border border-indigo-200/80 shadow-lg shadow-indigo-900/5 mb-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-teal-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-indigo-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 w-64 h-64 rounded-full bg-amber-300/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Editorial Column (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-100/90 via-violet-100/80 to-teal-100/90 border border-indigo-200/80 text-[11px] font-extrabold uppercase tracking-wider text-indigo-950 shadow-2xs">
                <Scale className="w-3.5 h-3.5 text-indigo-600" />
                <span>ReFirely Side-by-Side Matrix</span>
              </div>

              <h1
                className="font-display font-extrabold text-slate-950 tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(1.85rem, 3.1vw, 2.75rem)' }}
              >
                Country{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 bg-clip-text text-transparent">
                  Comparison Studio
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
                Evaluate up to 4 retirement &amp; nomad havens head-to-head across 55+ empirical parameters — from monthly couple budgets and passive-income visas to climate stability and synchronized D3 radar telemetry.
              </p>
              <GuideLink ids={comparedMetrics.map(m=>m.country.id)} />
            </div>

            {/* 3 Numbered Comparison Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-50 via-violet-50/75 to-white border border-indigo-200/90 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-indigo-700 bg-white/95 px-1.5 py-0.5 rounded-md border border-indigo-200/70">
                    01
                  </span>
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-xs font-extrabold text-indigo-950 pt-0.5">55+ Data Points</div>
                <p className="text-[11px] text-indigo-900/75 leading-snug">
                  Tax, healthcare, rent &amp; safety benchmarked side-by-side.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gradient-to-br from-teal-50 via-emerald-50/70 to-white border border-teal-200/90 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-teal-700 bg-white/95 px-1.5 py-0.5 rounded-md border border-teal-200/70">
                    02
                  </span>
                  <Radar className="w-4 h-4 text-teal-600" />
                </div>
                <div className="text-xs font-extrabold text-teal-950 pt-0.5">D3 Radar Sync</div>
                <p className="text-[11px] text-teal-900/75 leading-snug">
                  Spot standout lifestyle trade-offs in one glance.
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/75 to-white border border-amber-200/90 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-amber-700 bg-white/95 px-1.5 py-0.5 rounded-md border border-amber-200/70">
                    03
                  </span>
                  <Award className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-xs font-extrabold text-amber-950 pt-0.5">Up to 4 Havens</div>
                <p className="text-[11px] text-amber-950/75 leading-snug">
                  Swap destinations anytime from {countries.length} global profiles.
                </p>
              </div>
            </div>

            {/* Active Matrix Status & Clear All Control */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 border border-indigo-200/80 text-xs font-bold text-slate-800 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span>
                  {comparedCountries.length > 0
                    ? `${comparedCountries.length} of ${restricted?2:4} comparison slots active`
                    : 'Select destinations below to begin comparing'}
                </span>
              </div>

              {comparedCountries.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {guideAvailable && (
                    <select aria-label="Comparison PDF layout" className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-900" value={guideLayout?'guide':'detail'} disabled={isGeneratingPdf} onChange={e=>setGuideLayout(e.target.value==='guide')}>
                      <option value="guide">Illustrated guide · 16 pages</option>
                      <option value="detail">Detailed tables &amp; radar</option>
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={handleDownloadComparisonPdf}
                    disabled={isGeneratingPdf || restricted || (!!pilot?.comparison && comparedCountries.length<2)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60 ${
                      isGuestUser
                        ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white shadow-indigo-600/20'
                        : pdfSuccess
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-500 hover:to-violet-500 text-white shadow-teal-600/20'
                    }`}
                    title={
                      isGuestUser
                        ? 'Sign up free to download the multicolored visual comparison PDF'
                        : `Download ${pageCount}-page comparison PDF`
                    }
                  >
                    {isGeneratingPdf ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Building PDF...</span>
                      </>
                    ) : pdfSuccess ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>PDF Downloaded</span>
                      </>
                    ) : isGuestUser ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-200" />
                        <span>Download PDF Report</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PDF Report</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={clearComparedCountries}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 hover:text-rose-900 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Editorial Photography Column (5 cols) */}
          <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[320px] lg:min-h-full bg-slate-900">
            {!heroImgFailed ? (
              <img
                src={compareDestinationsHeroImg}
                alt="Early-retired couple comparing overseas retirement plans over morning espresso on a sunlit coastal terrace overlooking harbor rooftops"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full lg:absolute lg:inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-teal-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/15 to-indigo-500/10 pointer-events-none" />

            {/* Grounded Live Matrix Overlay */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 p-3.5 sm:p-4 rounded-2xl bg-slate-950/60 backdrop-blur-md border border-white/20 text-white">
              <p className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                Side-by-side clarity across cost, visas &amp; healthcare
              </p>
              <p className="text-xs text-white/90 flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-teal-300">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  <span>{comparedCountries.length}/4 active havens</span>
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="font-semibold text-amber-300">
                  {countries.length} global destinations ready
                </span>
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {!pilot?.comparison && <aside className="my-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-950">
        <p><strong>Free today</strong> · Compare two destinations as a guest. Sign in for four and a free comparison PDF.</p>
        <a href="/pricing" className="font-bold text-indigo-700 hover:underline">Preview membership plans →</a>
      </aside>}
      {/* Add country selector grid with all countries if under 4 */}
      {comparedCountries.length < 4 && (
        <div className="my-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-indigo-50/70 border border-amber-200/80 space-y-3.5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                  Select another country to add to the matrix ({comparedCountries.length}/{restricted?2:4} selected):
                </span>
                {isGuestUser && comparedCountries.length >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100/90 border border-amber-300/80 text-[10px] font-bold text-amber-900">
                    <Lock className="w-2.5 h-2.5" />
                    <span>3rd &amp; 4th slots unlock free with Google</span>
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-600 block mt-0.5">
                {restricted && comparedCountries.length >= 2 ? 'Select another destination to see membership options.' : isGuestUser && comparedCountries.length >= 2
                  ? `Showing ${availableCountriesToAdd.length} destinations — click any country to unlock 3 & 4-country radar comparison free.`
                  : `Showing ${availableCountriesToAdd.length} available retirement destinations — click any country to add it to your side-by-side matrix.`}
              </span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-indigo-600/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={selectorSearch}
                onChange={e => setSelectorSearch(e.target.value)}
                placeholder="Filter countries or regions..."
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
              />
              {selectorSearch && (
                <button
                  onClick={() => setSelectorSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {availableCountriesToAdd.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-h-72 overflow-y-auto pr-1 pt-0.5">
              {availableCountriesToAdd.map(c => {
                const isGatedAdd = (restricted || isGuestUser) && comparedCountries.length >= 2;
                return (
                  <motion.button
                    key={c.id}
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleToggleCompareWithGate(c.id)}
                    className="inline-flex items-center justify-between gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-white text-slate-700 hover:text-indigo-950 border border-indigo-200/70 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50/70 hover:to-teal-50/70 hover:border-indigo-300 transition-all shadow-2xs text-left group cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <CountryFlag countryCode={c.code} countryName={c.name} fallbackEmoji={c.flag} size="sm" />
                      <span className="truncate">{c.name}</span>
                    </span>
                    {isGatedAdd ? (
                      <Lock className="w-3 h-3 text-amber-600 shrink-0 group-hover:scale-110 transition-transform" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-indigo-600 shrink-0 group-hover:scale-110 transition-transform" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-600 py-2">
              No countries match "{selectorSearch}". Try clearing the search filter above.
            </p>
          )}
        </div>
      )}

      {/* Unlocked Confirmation Banner after Guest Signs In */}
      <AnimatePresence>
        {unlockedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-emerald-900 shadow-2xs"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span>{unlockedBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setUnlockedBanner(null)}
              className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer shrink-0"
              aria-label="Dismiss message"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* D3 Multi-Country Lifestyle & Economic Radar Chart (Synced 1-to-1 with Matrix) */}
      <CountryRadarChart
        countries={countries}
        comparedCountries={comparedCountries}
        discreetLifestyleEnabled={true}
        onToggleCompareCountry={handleToggleCompareWithGate}
        onReplaceCompareCountry={replaceCompareCountry}
        onNavigateToCountry={navigateToCountry}
        isGuestUser={isGuestUser}
        onRequestThirdCountryGate={handleOpenThirdCountryGate}
      />

      {/* Empty State with Top Retirement Havens */}
      {comparedCountries.length === 0 ? (
        <div className="p-6 sm:p-10 bg-white rounded-xl border border-slate-200 my-8 shadow-2xs">
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="w-12 h-12 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto mb-3">
              <Scale className="w-6 h-6 text-teal-700" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Start Your Side-by-Side Retirement Comparison
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              Select any destination from the full <strong>{countries.length}-country directory grid</strong> above, click <strong>"Compare"</strong> on any country card in the Explore directory, or choose from our curated <strong>Top Global Retirement Havens</strong> below.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600" />
                <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
                  Top Global Retirement Havens
                </h4>
              </div>
              <span className="text-[11px] text-slate-500">
                Ranked by healthcare, safety, visa accessibility & cost of living
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {topRetirementHavens.map(c => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-teal-500/60 bg-slate-50/60 hover:bg-white transition-all flex flex-col justify-between gap-3 group shadow-2xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CountryFlag countryCode={c.code} countryName={c.name} fallbackEmoji={c.flag} size="md" />
                        <div className="min-w-0">
                          <h5 className="text-sm font-bold text-slate-900 truncate">
                            {c.name}
                          </h5>
                          <span className="text-[11px] text-slate-500 block">
                            {c.region}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md shrink-0">
                        ${c.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 mt-3 text-[11px] text-slate-600">
                      <div className="bg-white px-2 py-1 rounded border border-slate-200/70">
                        <span className="text-slate-400 block text-[10px]">Healthcare</span>
                        <span className="font-mono font-bold text-slate-800">{c.lifestyle.healthcareScore}/100</span>
                      </div>
                      <div className="bg-white px-2 py-1 rounded border border-slate-200/70">
                        <span className="text-slate-400 block text-[10px]">Safety Index</span>
                        <span className="font-mono font-bold text-slate-800">{c.lifestyle.safetyScore}/100</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleCompareCountry(c.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-teal-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add {c.name}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Enriched Comparison Studio Matrix */
        <div className="mt-6 space-y-4">
          {/* Category Leaders Summary Strip (shown for 2+ destinations) */}
          {comparedMetrics.length >= 2 && comparisonWinners.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {comparisonWinners.map(win => {
                const slotTheme = SLOT_THEMES[win.slotIndex % SLOT_THEMES.length];
                return (
                  <div
                    key={win.label}
                    className={`p-3 rounded-xl border ${slotTheme.cardBg} shadow-2xs flex flex-col justify-between gap-1`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[9.5px] font-extrabold uppercase tracking-wider ${slotTheme.scoreText}`}>
                        {win.label}
                      </span>
                      <Trophy className={`w-3.5 h-3.5 ${slotTheme.scoreText} shrink-0`} />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${slotTheme.dotBg} shrink-0`} />
                      <span className="text-sm font-extrabold text-slate-900 truncate">{win.countryName}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">{win.value}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            {/* Table Action Toolbar with Gated Multicolored PDF Button */}
            <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-slate-50 via-indigo-50/40 to-teal-50/40 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    Detailed Side-by-Side Matrix
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-100/80 border border-indigo-200 text-[10px] font-bold text-indigo-900">
                    Edition {DOSSIER_EDITION_VERSION} · 50+ Metrics
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Reconciled Loaded FIRE budgets, tenancy norms, emergency lines, solo-female safety, reception &amp; climate benchmarks.
                </p>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-1">
                <button
                  type="button"
                  onClick={handleDownloadComparisonPdf}
                  disabled={isGeneratingPdf || restricted || (!!pilot?.comparison && comparedCountries.length<2)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm disabled:opacity-60 ${
                    isGuestUser
                      ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white shadow-indigo-600/20'
                      : pdfSuccess
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isGeneratingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generating Visual PDF...</span>
                    </>
                  ) : pdfSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Comparison PDF Ready!</span>
                    </>
                  ) : isGuestUser ? (
                    <>
                      <Lock className="w-3.5 h-3.5 text-amber-200" />
                      <span>Unlock Comparison PDF (Free)</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Visual PDF ({pageCount} Pages)</span>
                    </>
                  )}
                </button>
                {pdfError && (
                  <span className="text-[11px] font-semibold text-rose-600">{pdfError}</span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm divide-y divide-slate-200">
                {/* Table Header: Country Cards */}
                <thead className="bg-slate-50 text-slate-900 font-semibold">
                  <tr>
                    <th className="py-4 px-4 w-52 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-100/60">
                      Empirical Parameter
                    </th>
                    {comparedMetrics.map((m, idx) => {
                      const c = m.country;
                      const slotTheme = SLOT_THEMES[idx % SLOT_THEMES.length];
                      return (
                        <th key={c.id} className="py-4 px-4 min-w-[220px] align-top">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <CountryFlag countryCode={c.code} countryName={c.name} fallbackEmoji={c.flag} size="lg" className="rounded-xs" />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-2.5 h-2.5 rounded-full ${slotTheme.dotBg} shrink-0`}
                                    title={`Radar Overlay Slot ${idx + 1}`}
                                  />
                                  <span className="text-base font-bold text-slate-900 block leading-tight">
                                    {c.name}
                                  </span>
                                </div>
                                <span className="text-xs font-normal text-slate-500">{c.region} · {c.capital}</span>
                              </div>
                            </div>

                            <button
                              onClick={() => toggleCompareCountry(c.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                              title={`Remove ${c.name} from comparison`}
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <button
                            onClick={() => navigateToCountry(c.id)}
                            className="text-xs text-orange-700 hover:text-orange-900 font-semibold inline-flex items-center gap-1 mt-1 cursor-pointer"
                          >
                            <span>View Full Dossier</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {/* Section: Editorial Composite Scores & Hubs */}
                  <tr className="bg-indigo-50/60 font-semibold">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-indigo-950 font-bold">
                      Editorial Composite Scores &amp; Top Expat Hubs (Estimates)
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>3-Axis Lifestyle Index</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Health, Safety &amp; Walkability est.</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-indigo-700">
                        {m.lifestyle3AxisScore} / 100
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>6-Axis Composite Score</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Editorial balanced mean</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-teal-700">
                        {m.composite6AxisScore} / 100
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Top Expat Cities / Hubs</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">
                        {m.topHubsSummary}
                      </td>
                    ))}
                  </tr>

                  {/* Section: Financials, FIRE & Cost */}
                  <tr className="bg-orange-50/50 font-semibold text-slate-700">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-orange-950 font-bold">
                      Economic, FIRE Targets &amp; Cost Indicators
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Single Monthly Budget (Core)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-slate-900">
                        ${m.coreSingleMo.toLocaleString('en-US')} / mo
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-teal-50/30">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>Fully Loaded Single Budget</span>
                      <span className="block text-[10px] text-teal-700 font-normal">Incl. annualized periodic reserve</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-extrabold text-teal-800">
                        ${m.loadedSingleMo.toLocaleString('en-US',m.country.id==='switzerland'?{minimumFractionDigits:2,maximumFractionDigits:2}:undefined)} / mo
                        <span className="block text-[10px] font-normal text-slate-500">
                          {m.country.id==='ireland'?'Annual reserve included':<>+${m.periodicSingleYr.toLocaleString('en-US')}/yr reserve</>}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Couple Monthly Budget (Core)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        ${m.coreCoupleMo.toLocaleString('en-US')} / mo
                      </td>
                    ))}
                  </tr>

                  <tr className="bg-teal-50/30">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>Fully Loaded Couple Budget</span>
                      <span className="block text-[10px] text-teal-700 font-normal">Incl. annualized periodic reserve</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-teal-800">
                        ${m.loadedCoupleMo.toLocaleString('en-US',m.country.id==='switzerland'?{minimumFractionDigits:2,maximumFractionDigits:2}:undefined)} / mo
                        <span className="block text-[10px] font-normal text-slate-500">
                          {m.country.id==='ireland'?'Annual reserve included':<>+${m.periodicCoupleYr.toLocaleString('en-US')}/yr reserve</>}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>4.0% SWR FIRE (Single, Loaded)</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Planning assumption (25× loaded)</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-indigo-800">
                        ${m.loadedFire4Single.toLocaleString('en-US')}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>3.5% Conservative FIRE (Single)</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Planning assumption (28.6× loaded)</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        ${m.loadedFire35Single.toLocaleString('en-US')}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>4.0% SWR FIRE (Couple, Loaded)</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Planning assumption (25× loaded)</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-semibold text-indigo-800">
                        ${m.loadedFire4Couple.toLocaleString('en-US')}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Rent (1-Bed Center)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'Check district listings' : <>
                        ${m.country.costOfLiving.rent1BedCenterUSD.toLocaleString('en-US')} / mo
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Rent (2-Bed Center, avg)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'Check current tenancy listings' : <>
                        ${m.housing.avgNationalRent2BedCenterUSD.toLocaleString('en-US')} / mo
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Rent (Outside Center)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'US$2,150 solo model only' : <>
                        ${m.country.costOfLiving.rent1BedOutsideUSD.toLocaleString('en-US')} / mo
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Monthly Utilities (avg)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'US$200 solo model only' : <>
                        ${m.country.costOfLiving.utilitiesMonthlyUSD.toLocaleString('en-US')} / mo
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Groceries Index (NYC = 100)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'No verified index' : <>
                        {m.country.costOfLiving.groceriesIndex ? m.country.costOfLiving.groceriesIndex+' / 100' : '—'}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Meal (Inexpensive Diner)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'Check current menu' : <>
                        ${m.country.costOfLiving.mealInexpensiveUSD.toFixed(2)}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Verified Fiber Speed &amp; Cost</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'Check address with provider' : <>
                        {m.nomad.countryId==='austria'?'Test at address':(m.nomad.verifiedInternetMbps)+' Mbps'}
                        <span className="block text-[10px] font-normal text-slate-500">
                          ~${m.housing.highSpeedInternetUSD.toLocaleString('en-US')} / mo
                        </span>
                      </>}</td>
                    ))}
                  </tr>

                  {/* Section: Housing & Tenancy */}
                  <tr className="bg-violet-50/50 font-semibold">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-violet-950 font-bold">
                      Housing &amp; Tenancy Rules (Dec 2026 Snapshot)
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Broker Fee Norm</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">{m.country.id==='ireland' ? 'Confirm commission in writing' : <>
                        {m.housing.brokerAndFees.whoPaysBrokerFee}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Security Deposit &amp; Advance</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-600 leading-snug">{m.country.id==='ireland' ? 'Check the lease before transfer' : <>
                        {m.housing.brokerAndFees.securityDepositRequirement}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Rental Trend (YoY)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">{m.country.id==='ireland' ? 'Compare current district listings' : <>
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.housing.marketTrends.yearOverYearRentChange}
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          {m.housing.marketTrends.marketVelocity}
                        </span>
                      </>}</td>
                    ))}
                  </tr>

                  {/* Section: Visa & Immigration */}
                  <tr className="bg-purple-50/50 font-semibold text-slate-700">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-purple-950 font-bold">
                      Visa, Work Rights &amp; Legal Framework
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Retirement Visa Name</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-medium text-slate-800">
                        {m.country.id==='montenegro'?me.route:m.country.visa.retirementVisaName}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Min. Monthly Income Baseline</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-900 leading-snug">
                        <span className="font-mono tabular-nums font-bold block">
                          {m.country.id==='portugal'?'D7 reference €970 · D8 average €3,880':m.country.id==='switzerland'?'Individual assessment':m.country.id==='austria'?'€'+at.means+' per month · single':m.country.id==='montenegro'?me.floor:m.country.id==='ireland'?'Individual annual test plus reserve':six[m.country.id]?.visa || (m.country.id==='malaysia'?'Capital by tier':`$${m.country.visa.minimumIncomeUSD.toLocaleString('en-US')} / mo`)}
                        </span>
                        {m.country.id === 'portugal' && (
                          <span className="text-[10px] text-amber-800 block mt-0.5">
                            D7 is a planning reference. D8 uses the preceding three months of earnings.
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Processing &amp; Consular Difficulty</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        {m.country.id==='switzerland'?'Check with canton':m.country.id==='austria'?at.timing:m.country.id==='montenegro'?me.timing:m.country.id==='ireland'?'Stamp 0 application average 4 months. Timing varies.':<>~{m.country.visa.processingMonths} months
                        <span className="block text-[10px] font-sans font-semibold text-slate-500">
                          Difficulty: {m.country.visa.difficultyRating} / 5
                        </span></>}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Work Rights Nuance</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-xs text-slate-600 leading-relaxed">
                        {m.workRightsSummary}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Pathway to Permanent Residency</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-relaxed">
                        {m.prPathwayDisplay}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Tax Treatment on Foreign Pension</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-xs text-slate-600 leading-relaxed">
                        {m.taxSummaryNote}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <div>
                        <span>Short-Stay &amp; Trial Visas</span>
                        <span className="block text-[10px] text-slate-400 font-normal">Snowbirding &amp; Scouting</span>
                      </div>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-xs text-slate-700 leading-relaxed align-top">
                        <ul className="space-y-1">
                          {m.shortTermVisas.map(s => (
                            <li key={s.id} className="text-[11px] leading-snug">
                              <span className="font-semibold text-slate-900 block">{s.name}</span>
                              <span className="text-slate-500 font-mono text-[10px]">{s.duration}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>

                  {/* Section: Healthcare & Emergency */}
                  <tr className="bg-teal-50/50 font-semibold text-slate-700">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-teal-950 font-bold">
                      Healthcare, Insurance &amp; Emergency Services
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Healthcare Quality Index (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-purple-700">{m.country.id==='ireland' ? 'Check provider access' : <>
                        {m.country.lifestyle.healthcareScore} / 100
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Public Health System</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">{m.country.id==='ireland' ? 'Verify HSE eligibility and private cover' : <>
                        {m.healthcare.routineCare.publicSystemName}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Private Health Insurance (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">{m.country.id==='ireland' ? 'US$180 solo reserve, not a premium' : <>
                        ~${m.country.costOfLiving.healthcareMonthlyUSD.toLocaleString('en-US')} / mo
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Public Healthcare Access</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-xs text-slate-600 leading-relaxed">{m.country.id==='ireland' ? 'Verify HSE eligibility and private cover' : <>
                        {m.country.lifestyle.publicHealthcareAccess}
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      <span>Routine Care Ease &amp; GP Wait</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Indicative private clinic estimate</span>
                    </td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">{m.country.id==='ireland' ? 'Check current intake with the practice' : <>
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.healthcare.routineCare.easeScore} / 100
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          {m.healthcare.routineCare.gpWaitTimePrivate}
                        </span>
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Primary Emergency Numbers</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 leading-snug">{m.country.id==='switzerland'?'Police 117 · medical 144 · fire 118 · general 112 · poison 145':m.country.id==='austria'?'112 · police 133 · fire 122 · ambulance 144':m.country.id==='montenegro'?me.emergency:m.country.id==='ireland' ? '112 or 999' : <>
                        <span className="font-mono font-bold text-rose-700 block">
                          {m.healthcare.emergencyServices.emergencyNumberPrimary}
                        </span>
                        <span className="text-[10.5px] text-slate-500">{m.emergency.englishStatus}</span>
                      </>}</td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Emergency Reliability (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">{m.country.id==='ireland' ? 'No verified response score' : <>
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.healthcare.emergencyServices.responseReliabilityScore} / 100
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          {m.healthcare.emergencyServices.responseVerdict}
                        </span>
                      </>}</td>
                    ))}
                  </tr>

                  {/* Section: Safety, Reception & Mobility */}
                  <tr className="bg-emerald-50/50 font-semibold">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-emerald-950 font-bold">
                      Safety, Mobility &amp; Expat Community Integration (Est.)
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Overall Safety Index (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-800">
                        {m.country.lifestyle.safetyScore} / 100
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Solo Female Safety (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 leading-snug">
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.soloFemale.soloFemaleSafetyScore} / 100
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          {m.soloFemale.nightWalkabilityVerdict}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Couples / Solo Traveler Safety</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        Couples: {m.mobility.couples.safetyRating} / 100
                        <span className="block">Solo: {m.mobility.solo.safetyRating} / 100</span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Public Transit &amp; Walkability</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        Transit: {m.mobility.domesticTransit.publicTransitScore} / 100
                        <span className="block">Walk: {m.country.lifestyle.walkabilityScore} / 100</span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">English Proficiency</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-semibold text-slate-700">
                        {m.country.lifestyle.englishProficiency}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Expat Reception Warmth</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 leading-snug">
                        <span className="font-mono font-bold text-slate-900 block">
                          {m.reception.warmthScore} / 100
                        </span>
                        <span className="text-[10.5px] text-slate-500">{m.reception.sentiment}</span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Expat / Foreign Resident Size</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">
                        {m.country.lifestyle.expatCommunitySize}
                      </td>
                    ))}
                  </tr>

                  {/* Section: Climate */}
                  <tr className="bg-amber-50/50 font-semibold text-slate-700">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-amber-950 font-bold">
                      Climate &amp; Weather Seasonality
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Climate Category</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-800 font-medium">
                        {m.country.climate.category}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Annual Sunny Days</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-amber-700">
                        {m.country.climate.annualSunnyDays} days
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Average Temperature</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-800">
                        {m.country.climate.averageTempC}°C ({Math.round((m.country.climate.averageTempC * 9) / 5 + 32)}°F)
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Humidity &amp; Rainy Months</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">
                        <span className="font-mono font-semibold">{m.country.climate.humidityPercent}% humidity</span>
                        <span className="block text-[10.5px] text-slate-500">Rain: {m.country.climate.rainyMonths}</span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Best Months to Visit / Scout</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700">
                        {m.country.climate.bestMonths}
                      </td>
                    ))}
                  </tr>

                  {/* Section: Food, Water & Gastronomy */}
                  <tr className="bg-orange-50/40 font-semibold">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-orange-950 font-bold">
                      Food, Water Safety &amp; Dietary Ease
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Tap Water Safety</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 font-medium">
                        {m.gastronomy.costsAndHygiene.waterSafety}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Vegetarian / Vegan Ease</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-600 leading-snug">
                        <span className="block font-medium text-slate-800">Veg: {m.gastronomy.dietaryRestrictions.vegetarianRating}</span>
                        <span className="text-[10.5px] text-slate-500">Vegan: {m.gastronomy.dietaryRestrictions.veganRating}</span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Eating-Out Hygiene Score (Est.)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-800">
                        {m.gastronomy.costsAndHygiene.eatingOutHygieneScore} / 100
                      </td>
                    ))}
                  </tr>

                  {/* Section: Demographics & Lifestyle */}
                  <tr className="bg-purple-50/40 font-semibold text-slate-700">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider text-purple-950 font-bold">
                      Demographics &amp; Social Culture
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Median Age</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-700">
                        {m.country.demographics.medianAge} years
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Females per 100 Males (F:M Ratio)</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-bold text-purple-700">
                        {sexRatio(m.country).toFixed(1)} / 100 ({(sexRatio(m.country) / 100).toFixed(2)}:1)
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Youth Under 30 Population</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums font-semibold text-purple-700">
                        {m.country.demographics.youngPopulationPercent}%
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Meeting people</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-800">
                        {life(m.country.id)?.dating??'See country guide'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Primary Language &amp; Currency</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 text-slate-700 leading-snug">
                        {m.country.language}
                        <span className="block text-[10.5px] text-slate-500">
                          {m.country.currency} ({m.country.currencySymbol})
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Permanent Lifestyle & Adult Entertainment Section */}
                  <tr className="bg-amber-50/50 font-semibold text-amber-900">
                    <td colSpan={comparedMetrics.length + 1} className="py-2.5 px-4 uppercase text-[11px] tracking-wider">
                      Lifestyle, Nightlife &amp; Entertainment Dynamics
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Nightlife Vibrancy</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-medium text-slate-800">
                        {life(m.country.id)?.night??m.country.adultEntertainment.nightlifeVibrancy}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-medium text-slate-900">Adult entertainment</td>
                    {comparedMetrics.map(m => (
                      <td key={m.country.id} className="py-3 px-4 font-mono tabular-nums text-slate-800">
                        <details><summary>I’m 18+ · Show guidance</summary>{life(m.country.id)?.adult} · {m.country.adultEntertainment.legalStatus}</details>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Data Methodology & Edition v2.4 Caveat Footer */}
            <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-800">Methodology (Edition {DOSSIER_EDITION_VERSION} · Dec 2026 snapshot):</strong>{' '}
                All 0–100 composite, healthcare, safety, reception, walkability, transit, and hygiene figures are ReFIREly editorial estimates. 4.0% and 3.5% FIRE targets are illustrative planning assumptions on Loaded budgets (incl. indicative periodic annual reserves), not guaranteed safe withdrawal rates. Rental prices reflect blended national medians; major expat neighborhoods often cost more. Verify visa floors, PR/citizenship timelines, post-permit work rights, and tax-residency rules with qualified local counsel before relocating.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Algorithmic Haven Matcher Comparison Sign-Up Promo Card (Hidden if logged in) */}
      <HavenMatcherPromoCard
        variant="compare"
        comparedCountryNames={comparedCountries.map(c => c.name)}
        className="mt-8"
      />

      {/* Gated 3rd/4th Country Radar Comparison Google Sign-In/Sign-Up Popup Modal (Shown Only for Guests) */}
      <AnimatePresence>
        {compareGateOpen && isGuestUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setCompareGateOpen(false);
              setPendingCountryToAdd(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-white border border-indigo-200/90 shadow-2xl shadow-indigo-950/25 overflow-hidden"
            >
              {/* Multi-Colored Top Ribbon */}
              <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-indigo-600 via-55% to-amber-500" />

              <button
                type="button"
                onClick={() => {
                  setCompareGateOpen(false);
                  setPendingCountryToAdd(null);
                }}
                className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close sign-in popup"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-7 space-y-5">
                {/* Contextual Header & Copy */}
                <div className="text-center space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-teal-50 via-indigo-50 to-amber-50 border border-indigo-200/80 text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
                    <Radar className="w-3.5 h-3.5 text-teal-600" />
                    <span>Unlock 3 &amp; 4-Country Radar Comparison</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-snug">
                    {pendingCountryToAdd ? (
                      <>
                        Add{' '}
                        <span className="bg-gradient-to-r from-teal-600 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
                          {pendingCountryToAdd.name}
                        </span>{' '}
                        &amp; compare up to 4 havens at once.
                      </>
                    ) : (
                      <>
                        Two is just a preview. Compare{' '}
                        <span className="bg-gradient-to-r from-teal-600 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
                          3 or 4 countries
                        </span>{' '}
                        side-by-side.
                      </>
                    )}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                    {pendingCountryToAdd ? (
                      <>
                        Sign in free with Google in one click to drop{' '}
                        <strong className="text-slate-900">{pendingCountryToAdd.name}</strong> right onto your Multi-Country Lifestyle &amp; Economic Radar—and stack up to{' '}
                        <strong className="text-slate-900">4 destinations</strong> across 55+ live cost, visa, healthcare, and tax metrics.
                      </>
                    ) : (
                      <>
                        Sign up free with Google in one click to overlay{' '}
                        <strong className="text-slate-900">3 or 4 destinations</strong> simultaneously on the Multi-Country Lifestyle &amp; Economic Radar—spot the clear cost, visa, tax, and healthcare winner in seconds.
                      </>
                    )}
                  </p>
                </div>

                {/* Live Active vs Locked Slot Preview Strip */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-slate-50 border border-slate-200/90">
                  {comparedCountries.slice(0, 2).map((c, idx) => {
                    const theme = SLOT_THEMES[idx % SLOT_THEMES.length];
                    return (
                      <span
                        key={`gate-active-${c.id}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
                      >
                        <span className={`w-2 h-2 rounded-full ${theme.dotBg} shrink-0`} />
                        <CountryFlag
                          countryCode={c.code}
                          countryName={c.name}
                          fallbackEmoji={c.flag}
                          size="sm"
                        />
                        <span>{c.name}</span>
                      </span>
                    );
                  })}

                  <span className="text-xs font-black text-slate-400 px-0.5">+</span>

                  {pendingCountryToAdd ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-300 text-xs font-extrabold text-amber-900 shadow-2xs">
                      <CountryFlag
                        countryCode={pendingCountryToAdd.code}
                        countryName={pendingCountryToAdd.name}
                        fallbackEmoji={pendingCountryToAdd.flag}
                        size="sm"
                      />
                      <span>{pendingCountryToAdd.name}</span>
                      <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-dashed border-amber-400 text-xs font-extrabold text-amber-900">
                      <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                      <span>3rd &amp; 4th Havens</span>
                    </span>
                  )}
                </div>

                {/* Teaser Stat Chips */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-2xl bg-gradient-to-br from-teal-50/90 to-white border border-teal-200/80 text-center">
                    <div className="font-mono text-base sm:text-lg font-black text-teal-900 tabular-nums">
                      3–4
                    </div>
                    <div className="text-[10px] font-bold text-teal-700 uppercase tracking-wider">
                      Radar Overlays
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-200/80 text-center">
                    <div className="font-mono text-base sm:text-lg font-black text-indigo-900 tabular-nums">
                      55+
                    </div>
                    <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                      Live Metrics
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-50/90 to-white border border-amber-200/80 text-center">
                    <div className="font-mono text-base sm:text-lg font-black text-amber-900 tabular-nums">
                      $0
                    </div>
                    <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
                      Free Forever
                    </div>
                  </div>
                </div>

                {/* Error Banner */}
                {authError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* Primary 1-Click Google OAuth CTA */}
                <div className="space-y-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01, y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    disabled={isGoogleLoading}
                    onClick={handleContinueWithGoogleGate}
                    className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-teal-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-black text-sm sm:text-base shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 transition-all"
                  >
                    {isGoogleLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Unlocking 4-country radar...</span>
                      </>
                    ) : (
                      <>
                        <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0 shadow-2xs">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                            <path
                              fill="#4285F4"
                              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.3v3.09A12 12 0 0 0 12 24Z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.62H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.38l3.99-3.09Z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.62l3.99 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
                            />
                          </svg>
                        </span>
                        <span>
                          {pendingCountryToAdd
                            ? `Continue with Google & Add ${pendingCountryToAdd.name}`
                            : 'Continue with Google & Unlock 4-Country Compare'}
                        </span>
                      </>
                    )}
                  </motion.button>

                  <button
                    type="button"
                    onClick={handleEmailFallbackGate}
                    className="w-full py-2 text-xs font-bold text-slate-600 hover:text-indigo-700 transition-colors cursor-pointer text-center"
                  >
                    Or sign in / sign up free with Email &amp; Password
                  </button>
                </div>

                {/* Clean Value Bullets */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Stay right on this radar</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>Compare up to 4 havens</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>100% free • No card</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
