import {SwissEvidence} from './SwissEvidence'
import at from '../data/austria.json'
import {AustriaEvidence} from './AustriaEvidence'
import {Evidence} from './MontenegroEvidence'
import me from '../data/meExplore.json';
import {updatePageSeo} from '../utils/seo'
import {useCountryTopics} from './useCountryTopics'
import {IrelandPanel} from './IrelandPanel';
import { ResidenceNotes } from './ResidenceNotes';
import corrections from '../data/dossierCorrections.json';
import fiveEditions from '../data/fiveEditions.json'
import {life,sexRatio} from '../data/lifestyle'
import {listed,places} from '../data/shortlist'
import insights from '../data/shortlistNotes.json'
import {DestinationFit} from './DestinationFit'
import {six} from '../data/sixReviews'
import {reviewPlans,reviewSources} from '../data/reviewBudgets';
import { SPAIN_USD_PER_EUR } from '../data/spainCosts';
import React, { useState, useEffect } from 'react';
import {MemberNotes} from './MemberNotes';
import { Country } from '../types';
import { useApp } from '../context/AppContext';
import { CountryRadarComparison } from './CountryRadarComparison';
import { VisaRequirementsTable } from './VisaRequirementsTable';
import { ShortTermVisaOptions } from './ShortTermVisaOptions';
import { AnnualRetirementBudgetCalculator } from './AnnualRetirementBudgetCalculator';
import { CountryFaqHurdles } from './CountryFaqHurdles';
import { CountryTravelAndMobility } from './CountryTravelAndMobility';
import { CountryHealthcareTab } from './CountryHealthcareTab';
import { CountryFinancesAndTaxesTab } from './CountryFinancesAndTaxesTab';
import { CountryHousingAndRentalTab } from './CountryHousingAndRentalTab';
import { CountryFoodAndGastronomyTab } from './CountryFoodAndGastronomyTab';
import { CountryLifestyleAndDatingSection } from './CountryLifestyleAndDatingSection';
import { CountryFlag } from './CountryFlag';
import { getCountryPhotoConfig } from './CountryThumbnail';
import { CountryGuideOffer } from './CountryGuideOffer';
import { ThailandInsiderBanner } from './ThailandInsiderBanner';
import { ThailandInsiderDirectory } from './ThailandInsiderDirectory';
import { CountryExpatReceptionCard } from './CountryExpatReceptionCard';
import { CountrySoloFemaleTab } from './CountrySoloFemaleTab';
import { CountryEmergencyHelpTab } from './CountryEmergencyHelpTab';
import { CountryCustomisedForYouTab } from './CountryCustomisedForYouTab';
import {
  BuyerNationalityId,
  getDisplayNationalityName, GLOBAL_NEUTRAL_ID,
  getUserSavedNationality,
  isGlobalNeutralOrUnset,
  normalizeNationalitySelection,
} from '../data/buyerNationalityProfiles';
import { getFullCountryUrl } from '../utils/seo';
import { trackAnalyticsEvent } from '../utils/analytics';
import { getCountryNomadProfile } from '../data/countryNomadProfiles';
import { getCountryDossierFreshness } from '../utils/dossierFreshness';
import { getCountryDossierDetail } from '../data/countryDossierDetails';
import {
  ArrowLeft,
  Heart,
  Scale,
  Sun,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Calendar,
  ChevronRight,
  Share2,
  SlidersHorizontal,
  Stethoscope,
  Compass,
  BookOpen,
  Download,
  FileText,
  Sparkles,
  MapPin,
  Users,
  Shield,
  Zap,
  Wifi,
  Laptop,
  Coffee,
  ExternalLink,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { motion } from 'motion/react';

interface CountryDossierProps {
  country: Country;
}

const TOWN_CARD_ACCENTS = [
  {
    ribbon: 'from-teal-400 via-emerald-500 to-cyan-500',
    bg: 'from-teal-50/60 via-white to-emerald-50/40',
    border: 'border-teal-200/80 hover:border-teal-300',
    badge: 'bg-teal-50 text-teal-900 border-teal-200',
    btn: 'from-teal-600 to-emerald-600',
  },
  {
    ribbon: 'from-indigo-500 via-violet-500 to-purple-500',
    bg: 'from-indigo-50/60 via-white to-violet-50/40',
    border: 'border-indigo-200/80 hover:border-indigo-300',
    badge: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    btn: 'from-indigo-600 to-violet-600',
  },
  {
    ribbon: 'from-amber-400 via-orange-500 to-rose-500',
    bg: 'from-amber-50/60 via-white to-orange-50/40',
    border: 'border-amber-200/80 hover:border-amber-300',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    btn: 'from-amber-500 to-orange-600',
  },
];

export const CountryDossier: React.FC<CountryDossierProps> = ({ country: original }) => {
  const isME = original.id === 'montenegro'
  const isCH=original.id==='switzerland'
  const isAT=original.id==='austria'
  const country = React.useMemo(()=>original.id !== 'montenegro' ? original : {...original,
    overview:'Montenegro combines the Adriatic coast around Kotor, Tivat and Budva with an inland capital, Podgorica. Compare a twelve-month lease with a winter-only offer before choosing a base. Owning a home may support an application, but the property and applicant must qualify. Check the assessed value and permit conditions before paying a deposit.',
    tagline:'Compare coastal and inland living, euro budgets and residence routes',
    pros:['A choice of coastal communities and an inland capital','Euro-denominated household spending','Dedicated residence route for qualifying foreign remote workers'],
    cons:['Seasonal leases may exclude summer occupancy','Foreign pension and health cover require separate checks','Long trips abroad can put temporary residence at risk'],
    lifestyle:{...original.lifestyle,expatCommunitySize:'Check locally',healthcareSummary:'Plan routine care and urgent transport separately.',publicHealthcareAccess:'Verify eligibility with the health fund before relying on public coverage.'},
    visa:{...original.visa,
    retirementVisaName:'Temporary residence for qualifying property owners in Montenegro',
    pathwayToPR:me.cards['ME-006'].text,
    keyRequirements:[me.cards['ME-002'].text,me.cards['ME-004'].text],
    taxStatus:'Separate residence, source and treaty questions before calculating your tax bill.'}},[original])

  const {
    setCurrentView,
    navigateToDossierPdf,
    countries,
    currentPersona,
    setCurrentPersona,
    isCountrySaved,
    toggleSaveCountry,
    isCountryCompared,
    toggleCompareCountry,
    threads,
    meetups,
    startDmWithPeer,
    journalEntries,
    userProfile,
    currentUserId,
    isAuthenticated,
    isOwnerAdmin,
    openAuthModal,
    toggleRsvpMeetup,
    thailandMentorsEnabled,trackDossierDownload,
  } = useApp();
  const seenCountry=React.useRef('');
  useEffect(()=>{
    if(seenCountry.current===country.id)return;
    seenCountry.current=country.id;
    trackDossierDownload(country.id,country.name,'Country visit');
  },[country.id,country.name,trackDossierDownload]);

  const nomadProfile = getCountryNomadProfile(country);
  const report=insights[country.id as keyof typeof insights];
  const destination=places.find(x=>x.id===country.id);
  const edition = fiveEditions[country.id as keyof typeof fiveEditions]
  const seasonal = edition?.fieldGuide.find(group => group.title === "A year beyond the postcard");
  const indicator=reviewPlans[country.id];
  const researchChecks=reviewPlans[country.id]?.checks;
  const incomeTest=({malaysia:'Tech USD 36,000/year · Non-tech USD 60,000/year',colombia:'Check 3 current statutory monthly minimum wages',greece:'EUR 3,500 net per month plus family additions'} as Record<string,string>)[country.id];
  const collected = getCountryDossierFreshness(country.id, country.name, country.lastVerified);
  const reviewedMaster = ["hungary", "peru", "czech-republic", "romania", "japan", "south-korea", "taiwan", "india", "guatemala", "el-salvador"].includes(country.id);
  const populationGuide = reviewedMaster && edition ? edition.fieldGuide.find(g => g.title === 'Reading the population') : undefined;
  const freshness = seasonal && edition ? {...collected, ...(reviewedMaster ? {editionVersion:'v1.0',updated:'December 27, 2026'} : {}), lastCollectedDate:'27 December 2026',lastCollectedShort:'27 Dec 2026',latestRegulatoryHighlight:edition.check} : collected;
  const dossierDetail = getCountryDossierDetail(country);
  const photoConfig = getCountryPhotoConfig(country.id, country.imageUrl);
  const [heroPhotoAttempt, setHeroPhotoAttempt] = useState<number>(0);

  useEffect(() => {
    setHeroPhotoAttempt(0);
  }, [country.id, country.imageUrl]);

  const activeHeroSrc =
    heroPhotoAttempt < photoConfig.candidateUrls.length
      ? photoConfig.candidateUrls[heroPhotoAttempt]
      : null;

  // Active section tab
  type Tab =
    | 'overview'
    | 'visa'
    | 'healthcare'
    | 'finances'
    | 'cost'
    | 'housing'
    | 'food'
    | 'travel'
    | 'soloFemale'
    | 'emergency'
    | 'faq'
    | 'lifestyle'
    | 'cities'
    | 'community'
    | 'customised'
  const topic = useCountryTopics(country.id,setCurrentPersona)
  const Lens = topic.enabled ? 'a' : 'button'
  function handleNavigation(event: React.MouseEvent<HTMLElement>) {
    if (event.currentTarget.tagName !== 'A') return true
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return false
    event.preventDefault()
    return true
  }
  const [localTab,selectTab] = useState<Tab>('overview')
  const activeTab = topic.enabled ? topic.tab as Tab : localTab
  const setActiveTab = (tab:Tab) => topic.enabled ? topic.change(tab) : selectTab(tab)
  useEffect(()=>{
    if(topic.enabled) updatePageSeo('country-detail',country,countries,currentPersona)
  },[topic.enabled,topic.key,country,countries,currentPersona])
  const isSignedInMember = Boolean(isAuthenticated && currentUserId !== 'guest');
  const savedUserNationality = isSignedInMember ? getUserSavedNationality(userProfile) : '';
  const [selectedBuyerNationality, setSelectedBuyerNationality] = useState<BuyerNationalityId>(() => {

    return savedUserNationality
      ? normalizeNationalitySelection(savedUserNationality)
      : GLOBAL_NEUTRAL_ID;
  });
  const [copiedLink, setCopiedLink] = useState(false);

  // Auto-select saved nationality when a signed-in member loads or updates their profile
  useEffect(() => {
    if (savedUserNationality) {
      setSelectedBuyerNationality(normalizeNationalitySelection(savedUserNationality));
    } else {
      setSelectedBuyerNationality(GLOBAL_NEUTRAL_ID);
    }
  }, [country.id, currentUserId, savedUserNationality]);

  const openDossierPdfPage = (nationality?: BuyerNationalityId) => {
    const raw = nationality ?? selectedBuyerNationality;
    const resolved = isGlobalNeutralOrUnset(raw) ? GLOBAL_NEUTRAL_ID : raw;
    navigateToDossierPdf(country.id, resolved);
  };

  const saved = isCountrySaved(country.id);
  const compared = isCountryCompared(country.id);

  const handleCopyCountryLink = () => {
    const shareUrl = getFullCountryUrl(country.id);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Country specific threads and meetups
  const countryThreads = threads.filter(t => t.countryId === country.id);
  const countryMeetups = meetups.filter(m => m.countryId === country.id);

  // Local expat representatives to connect with
  const localExpats = [
    {
      name:
        country.id === 'portugal'
          ? 'Arthur Sterling'
          : country.id === 'thailand'
          ? 'David Chen'
          : country.id === 'spain'
          ? 'Elena Rostova'
          : 'Michael Thorne',
      origin: 'United States',
      yearsInCountry: '4 years living locally',
      city: country.topCities[0]?.name || country.capital,
      note: `Happy to share tips on renting, immigration appointments, and local healthcare in ${country.name}.`,
    },
    {
      name:
        country.id === 'portugal'
          ? 'Margaret O’Connor'
          : country.id === 'thailand'
          ? 'Frank Gallagher'
          : country.id === 'spain'
          ? 'Carlos Mendonza'
          : 'Claire Dupont',
      origin: 'United Kingdom / Canada',
      yearsInCountry: '2 years living locally',
      city: country.topCities[1]?.name || country.capital,
      note: `Ask me anything about daily expenses, language learning, and expat social groups in ${country.name}!`,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50/20 to-slate-50 pb-20">
      {/* Breadcrumb Navigation & Top Action Bar */}
      <div className="bg-white/90 backdrop-blur-md border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <a
            href="/explore"
            onClick={e => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                setCurrentView('explore');
              }
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-indigo-900 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Destinations</span>
          </a>

          {/* Clean unboxed breadcrumbs */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
            <a
              href="/explore"
              onClick={e => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  setCurrentView('explore');
                }
              }}
              className="hover:text-indigo-800 transition-colors"
            >
              Explore
            </a>
            <span aria-hidden="true">/</span>
            <span>{country.region}</span>
            <span aria-hidden="true">/</span>
            <span className="text-indigo-950 font-bold">{country.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href="/dossiers" className="font-bold text-xs text-indigo-700 hover:underline">Dossier store</a>
            <a href={'/dossier/'+encodeURIComponent(country.id)} className="font-bold text-xs text-teal-800 hover:underline">{country.name} PDF dossier →</a>
            {/* Share / Copy Dedicated Country URL Button */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleCopyCountryLink}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                copiedLink
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-white border-indigo-200/80 text-slate-700 hover:bg-indigo-50/50'
              }`}
              title={`Copy direct link to ${country.name} dossier (${getFullCountryUrl(country.id)})`}
            >
              {copiedLink ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Share Link</span>
                </>
              )}
            </motion.button>

            {/* Export Full Dossier PDF Button */}
            <motion.button
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openDossierPdfPage()}
              className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-teal-500 via-indigo-600 to-amber-500 hover:from-teal-600 hover:to-amber-600 text-white transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
              title={`Export complete ${country.name} master retirement dossier as a formatted PDF (${freshness.editionVersion})`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Master Dossier PDF ({freshness.editionVersion})</span>
            </motion.button>

            {journalEntries[country.id] ? (
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setCurrentView('dashboard')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="View your private notes for this country in the Country Journal"
              >
                <BookOpen className="w-3.5 h-3.5 text-amber-700" />
                <span>Journal: {journalEntries[country.id].interestLevel}</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setCurrentView('dashboard')}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-indigo-200/80 text-slate-700 hover:bg-indigo-50/50 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Log private notes and interest level in Country Journal"
              >
                <BookOpen className="w-3.5 h-3.5 text-violet-600" />
                <span>Add to Journal</span>
              </motion.button>
            )}

            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => toggleCompareCountry(country.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
                compared
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white border-indigo-200/80 text-slate-700 hover:bg-indigo-50/50'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{compared ? 'In Compare Matrix' : 'Add to Compare'}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => toggleSaveCountry(country.id)}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                saved
                  ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-2xs'
                  : 'bg-white text-slate-600 border-indigo-200/80 hover:text-rose-600'
              }`}
              title={saved ? 'Saved in your shortlist' : 'Save to shortlist'}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-rose-600' : ''}`} />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Sticky Dual-Persona Lens Switcher Bar */}
      <div className="sticky top-16 z-25 bg-white/95 backdrop-blur-md border-b border-indigo-100/90 py-2.5 px-4 sm:px-6 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline">
              Dossier Lens:
            </span>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200/90 shadow-inner">
              <Lens {...topic.link('retirement')}
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  if (!handleNavigation(event)) return
                  if(activeTab==='overview') topic.change('overview','retirement');
                  setCurrentPersona('retiree');
                  trackAnalyticsEvent('persona_switched', { persona: 'retiree', interaction_location: 'dossier_sticky' });
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentPersona === 'retiree'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🌿 Early Retirement View</span>
              </Lens>
              <Lens {...topic.link('digital-nomad')}
                onClick={(event: React.MouseEvent<HTMLElement>) => {
                  if (!handleNavigation(event)) return
                  if(activeTab==='overview') topic.change('overview','digital-nomad');
                  setCurrentPersona('nomad');
                  trackAnalyticsEvent('persona_switched', { persona: 'nomad', interaction_location: 'dossier_sticky' });
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentPersona === 'nomad'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>⚡ Nomad & Remote Work View</span>
              </Lens>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {currentPersona === 'nomad' ? (
              <div className="flex items-center gap-2.5 text-indigo-950 font-semibold">
                <span className="inline-flex items-center gap-1 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200/70">
                  <Wifi className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{isAT?'Test locally':report?report.web+'% online':edition?'Test at address':nomadProfile.verifiedInternetMbps+' Mbps'}</span>
                </span>
                <span className="inline-flex items-center gap-1 bg-violet-50 px-2.5 py-1 rounded-lg border border-violet-200/70">
                  <Laptop className="w-3.5 h-3.5 text-violet-600" />
                  <span>Burn: ${nomadProfile.monthlyNomadBurnUSD.toLocaleString()}/mo</span>
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 text-emerald-950 font-semibold">
                <span className="inline-flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/70">
                  <span>Couple: ${country.costOfLiving.monthlyBudgetCoupleUSD.toLocaleString(undefined,{maximumFractionDigits:isCH?2:3})}/mo</span>
                </span>
                <span className="inline-flex items-center gap-1 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/70">
                  <span>Nest Egg: ${(country.costOfLiving.monthlyBudgetCoupleUSD * 12 * 25).toLocaleString()}</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hero Dossier Header - Country Landmark Hero Merged with Personalized Match Evaluation */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50/90 via-white to-amber-50/85 text-slate-900 pt-6 pb-8 border-b border-indigo-200/80 shadow-xs">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Unified Merged Hero Card: Landmark Photo Banner + Match Evaluation (Guests) */}
          <div className="relative overflow-hidden rounded-3xl border border-indigo-200/90 bg-white shadow-lg">
            {/* Top Multi-Colored Brand Accent Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-indigo-500 via-55% to-amber-500" />

            {/* Country Hero Photograph Stage */}
            <div
              className={`relative w-full min-h-[270px] sm:min-h-[300px] lg:min-h-[320px] flex flex-col justify-between overflow-hidden bg-gradient-to-br ${photoConfig.gradientFallback}`}
            >
              {activeHeroSrc && (
                <img
                  src={activeHeroSrc}
                  alt={`${country.name} — ${photoConfig.landmarkLabel}`}
                  referrerPolicy="no-referrer"
                  loading="eager" fetchPriority="high"
                  onError={() => setHeroPhotoAttempt(prev => prev + 1)}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}

              {/* Balanced Editorial Contrast Scrim for WCAG AA+ Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/25 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/55 via-transparent to-slate-950/20 pointer-events-none" />

              {/* Top Overlay Bar: ReFIREly Brand Mark + Landmark Caption | Last Updated */}
              <div className="relative z-10 min-w-0 flex flex-wrap items-center justify-between gap-2.5 px-3 pt-4 sm:px-7 sm:pt-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-md shadow-sm border border-white/80 max-w-full">
                  <img
                    src="/assets/aistudio/refirely-icon.png"
                    alt="ReFIREly"
                    className="w-5 h-5 object-contain shrink-0"
                  />
                  <span className="text-xs font-black tracking-tight shrink-0">
                    <span className="text-slate-900">Re</span>
                    <span className="text-orange-600">FIRE</span>
                    <span className="text-teal-600">ly</span>
                  </span>
                  <span className="w-px h-3.5 bg-slate-300 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 text-[11px] font-semibold text-slate-700 whitespace-normal break-words sm:truncate">
                    {activeHeroSrc?.includes(".webp") && photoConfig.landmarkLabel.includes("Dossier illustration") ? photoConfig.landmarkLabel : six[country.id]?photoConfig.landmarkLabel:reviewPlans[country.id]?<><a className="underline" href={reviewPlans[country.id]!.image}>{reviewPlans[country.id]!.credit} (crop)</a> · <a className="underline" href={reviewPlans[country.id]!.license}>{reviewPlans[country.id]!.licenseName}</a></>:country.id==='thailand'?<><a className="underline" href="https://commons.wikimedia.org/wiki/File:Railay_Beach_5.jpg">Railay Beach 5 · kallerna (crop)</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></>:country.id==='spain'?<a className="underline" href="https://commons.wikimedia.org/wiki/File:Toit_salle_Abencerrages_Alhambra_Espagne.jpg">Alhambra · Jebulon · CC0</a>:country.id==='portugal'?<><a href="https://commons.wikimedia.org/wiki/File:Lisbon_(36831596786)_(cropped).jpg" className="underline">Lisbon · Deensel (crop)</a> · <a className="underline" href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></>:photoConfig.landmarkLabel}
                  </span>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/65 backdrop-blur-md text-emerald-100 border border-white/20 font-bold text-[11px] shadow-xs whitespace-nowrap"
                  title={isME?'Content revision date. Individual sources have separate dates.':freshness.auditCycle}
                >
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{isCH?'Selected Swiss facts reviewed · 2 January 2027':isAT?'Explore review · '+at.review:isME?'Explore updated '+me.contentDate:<>Edition updated: {freshness.updated} · {freshness.editionVersion}</>}</span>
                </span>
              </div>

              {/* Bottom Overlay Bar: Flag, Title, Meta & Tagline | Quick KPI Strip */}
              <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-5 px-5 pb-5 pt-10 sm:px-7 sm:pb-7 sm:pt-14">
                <div className="space-y-2.5 max-w-3xl">
                  <div className="flex items-start sm:items-center gap-3.5">
                    <CountryFlag
                      countryCode={country.code}
                      countryName={country.name}
                      fallbackEmoji={country.flag}
                      size="2xl"
                      className="w-12 h-8 sm:w-14 sm:h-9.5 rounded-xs shrink-0 shadow-md ring-2 ring-white/80"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300 drop-shadow-xs">
                        {country.region} Dossier
                      </p>
                      <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                        {country.name}{' '}
                        <span className="bg-gradient-to-r from-teal-300 via-sky-200 to-amber-200 bg-clip-text text-transparent">
                          {topic.label||(currentPersona === 'nomad' ? 'Digital Nomad & Remote Hub' : 'Retirement Guide')}
                        </span>
                      </h1>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-100/95 drop-shadow-xs">
                    <span className="font-bold text-white">Capital: {country.capital}</span>
                    <span aria-hidden="true" className="text-white/50">·</span>
                    <span>Currency: {country.currency}</span>
                    <span aria-hidden="true" className="text-white/50">·</span>
                    <span>Language: {country.language}</span>
                    <span aria-hidden="true" className="text-white/50">·</span>
                    <span className="text-teal-200 font-bold">
                      English: {country.lifestyle.englishProficiency}
                    </span>
                  </div>

                  <p className="text-sm text-slate-100/95 max-w-2xl leading-relaxed drop-shadow-xs">
                    {currentPersona === 'nomad'
                      ? `Remote work plan with furnished housing ($${nomadProfile.monthlyNomadBurnUSD.toLocaleString()}/mo), and remote visa pathways for foreign creators and telecommuters.`
                      : country.tagline}
                  </p>
                </div>

                {/* Quick KPI Strip - Dynamic Dual-Persona Metric Cards */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5 bg-white/95 backdrop-blur-md border border-white/80 rounded-2xl px-4 sm:px-5 py-3.5 shrink-0 shadow-xl w-full lg:w-auto justify-between sm:justify-start">
                  {currentPersona === 'nomad' ? (
                    <>
                      <button
                        onClick={() => setActiveTab('housing')}
                        className="text-left group cursor-pointer"
                        title="Click to view furnished rents & short-term stay rates"
                      >
                        <span className="text-[11px] text-indigo-800 font-bold uppercase tracking-wider block group-hover:underline whitespace-nowrap">
                          Turnkey Burn →
                        </span>
                        <span className="font-mono tabular-nums text-lg sm:text-xl font-extrabold text-indigo-950 whitespace-nowrap">
                          ${nomadProfile.monthlyNomadBurnUSD.toLocaleString()}
                          <span className="text-xs font-sans font-normal text-slate-500 ml-1">/mo</span>
                        </span>
                      </button>
                      <div className="hidden sm:block w-px h-9 bg-indigo-100" />
                      <div>
                        <span className="text-[11px] text-violet-800 font-bold uppercase tracking-wider block whitespace-nowrap">
                          6-Mo Runway
                        </span>
                        <span className="font-mono tabular-nums text-lg sm:text-xl font-extrabold text-violet-950 whitespace-nowrap">
                          ${nomadProfile.sixMonthRunwayUSD.toLocaleString()}
                        </span>
                      </div>
                      <div className="hidden sm:block w-px h-9 bg-indigo-100" />
                      <div>
                        <span className="text-[11px] text-teal-800 font-bold uppercase tracking-wider block whitespace-nowrap">
                          {report?'Internet use':'Fiber Speed'}
                        </span>
                        <span className="font-mono tabular-nums text-lg sm:text-xl font-extrabold text-teal-950">
                          {isAT?'Test locally':report?report.web+'%':edition?'Test at address':nomadProfile.verifiedInternetMbps+' Mbps'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setActiveTab('housing')}
                        className="text-left group cursor-pointer"
                        title="Click to open full Housing, Neighborhood Rents & Tenancy guide"
                      >
                        <span className="text-[11px] text-emerald-800 font-bold uppercase tracking-wider block group-hover:underline whitespace-nowrap">
                          Single Living →
                        </span>
                        <span className="font-mono tabular-nums text-lg sm:text-xl font-extrabold text-emerald-950 whitespace-nowrap">
                          ${country.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}
                          <span className="text-xs font-sans font-normal text-slate-500 ml-1">/mo</span>
                        </span>
                      </button>
                      <div className="hidden sm:block w-px h-9 bg-indigo-100" />
                      <button
                        onClick={() => setActiveTab('healthcare')}
                        className="text-left group cursor-pointer"
                        title="Click to open full Healthcare, Emergency & Insurance guide"
                      >
                        <span className="text-[11px] text-indigo-800 font-bold uppercase tracking-wider block group-hover:underline whitespace-nowrap">
                          {destination?'Healthcare':indicator?.healthShare?'Out of pocket · 2023':'Healthcare →'}
                        </span>
                        <span className="font-semibold text-sm text-indigo-950 leading-tight whitespace-normal">
                          {destination?destination.ratings[1]:edition?'Care guide':indicator?.healthShare ?? country.lifestyle.healthcareScore+'/100'}
                        </span>
                      </button>
                      <div className="hidden sm:block w-px h-9 bg-indigo-100" />
                      <div>
                        <span className="text-[11px] text-amber-800 font-bold uppercase tracking-wider block whitespace-nowrap">
                          {seasonal ? "Emergency medical" : "Sunny Days"}
                        </span>
                        <span className="font-mono tabular-nums text-lg sm:text-xl font-extrabold text-amber-900 whitespace-nowrap">
                          {seasonal ? edition?.emergency : country.climate.annualSunnyDays+' d/yr'+(country.id==='spain'?' (est.)':'')}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Seamlessly Merged Below Hero Photo: Animated 3D E-Book Dossier Showcase */}
            <CountryGuideOffer
              country={country}
              pageCount={country.id==='portugal'?100:38}
              variant="hero"
              onOpenEdition={() => openDossierPdfPage()}
              onOpenContents={() => openDossierPdfPage()}
              isAuthenticated={Boolean(isAuthenticated && currentUserId !== 'guest')}
              onSignUp={() => openAuthModal('signup')}
              onSignIn={() => openAuthModal('login')}
            />
          </div>

          {/* Section Navigation Tabs (Animated Segmented Controls — Full Visibility & Responsive Wrap) */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-6 pb-1 mt-2 text-xs font-medium">
            {[
              { id: 'overview', label: 'Overview', title: 'Country Overview, Climate & Core Metrics' },
              { id: 'visa', label: 'Visas', title: 'Visas, Residency & Qualification Rules' },
              { id: 'healthcare', label: 'Healthcare', title: 'Healthcare Access, Emergency & Insurance' },
              { id: 'finances', label: 'Finances & Tax', title: 'National & Private Banks, Remittances & Expat Taxes' },
              { id: 'cost', label: 'Budget', title: 'Interactive Annual Retirement Budget Calculator' },
              {
                id: 'housing',
                label: 'Housing & Rental',
                title: 'Neighborhood Rents, Latest Trends, Broker Commissions, Safe Areas & Legal Rules',
              },
              {
                id: 'food',
                label: 'Food & Dining',
                title: 'Food Culture, Routine Meals, National Dishes, Vegan Ease, Costs & Hygiene',
              },
              { id: 'travel', label: 'Travel', title: 'Travel, Leisure & Domestic Mobility' },
              {
                id: 'soloFemale',
                label: 'Solo Female Travelers',
                title: ['colombia','malaysia','greece','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id) ? 'Night travel, transport and accommodation checks for solo women' : 'Night Walkability, Rideshare Safety, Vetted Neighborhoods & Female-Specific Guidance',
              },
              {
                id: 'emergency',
                label: 'Emergency Help',
                title: 'Police, Ambulance, Fire, English Tourist Helplines, Dialing Rules & Embassy Contacts',
              },
              { id: 'faq', label: 'FAQ', title: 'Relocation FAQs & Practical Hurdles' },
              {
                id: 'lifestyle',
                label: 'Lifestyle & Dating',
                title: 'Culture, Dating Expectations, Dos & Don’ts & Scam Protection',
              },
              {
                id: 'community',
                label: 'Expat cities & Community',
                title: `Top Expat Cities, Mentors, Forum Discussions & Meetups (${
                  country.topCities.length + countryThreads.length + countryMeetups.length
                })`,
              },
              {
                id: 'customised',
                label: 'Customised for You',
                title: 'Passport, residence, tax and consular guidance — Matches PDF Ch. 18D',
              },
            ].map(tab => {
              const isActive =
                activeTab === tab.id || (tab.id === 'community' && activeTab === 'cities');
              const target = topic.tabKey(tab.id)
              const TabControl = topic.enabled && target ? motion.a : motion.button
              return (
                <TabControl {...topic.link(target)}
                  key={tab.id}
                  title={tab.title}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={(event: React.MouseEvent<HTMLElement>) => {
                    if (!handleNavigation(event)) return
                    setActiveTab(tab.id as typeof activeTab);
                    trackAnalyticsEvent('dossier_tab_select', {
                      country_id: country.id,
                      country_name: country.name,
                      tab_id: tab.id,
                      tab_label: tab.label,
                    });
                  }}
                  className={`relative px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl whitespace-nowrap transition-all font-bold cursor-pointer ${
                    isActive
                      ? 'text-white shadow-sm shadow-indigo-500/20'
                      : 'bg-white text-slate-700 hover:text-indigo-950 hover:bg-indigo-50/80 border border-indigo-200/70 shadow-2xs'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="dossierActiveTabPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-500 via-indigo-600 to-violet-600"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </TabControl>
              );
            })}
          </div>
        </div>
      </div>

      {/* Switch content without fading the outgoing panel to blank */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div key={activeTab}>
            {import.meta.env.VITE_TEST_COMMERCE_ORIGIN && ['visa','healthcare','finances'].includes(activeTab) &&
              <MemberNotes key={country.id+activeTab} id={country.id} topic={activeTab}/>}
            <ResidenceNotes id={country.id} tab={activeTab} />
            {topic.section}
            {/* TAB 1: OVERVIEW & HIGHLIGHTS */}
{isME && <div data-me-review className="mb-4 text-xs text-slate-600">Explore updated {me.contentDate} · Partial review · Scores and unreferenced prices are illustrative. ECB 31 Dec 2026 · €1 = US${me.fx}</div>}
{isAT && <aside className="mb-4 rounded-xl bg-sky-50 p-4 text-sm text-slate-700">Austria · {at.review} · Review dates appear on individual cards. Selected facts have linked sources. Treat unreferenced scores, city costs, timings and prices as illustrative planning inputs. €1 ≈ US${at.fx} · ECB {at.fxDate}. Check local quotes before committing.</aside>}
{country.id==='ireland' ? <><IrelandPanel section={activeTab}/>{activeTab==='cost' && <AnnualRetirementBudgetCalculator country={country} onNavigateToHealthcare={()=>setActiveTab('healthcare')}/>}</> : <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* India -> Thailand Corridor: Founding Thailand Insider Banner & Mentor Directory */}
                {thailandMentorsEnabled && country.id === 'thailand' && (
                  <div className="space-y-6">
                    <ThailandInsiderBanner theme="thailand" />
                    <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/40 via-white to-white p-5 sm:p-7 shadow-sm">
                      <ThailandInsiderDirectory
                        title="Thailand Insiders & Mentors"
                        subtitle="Verified Indian expats already living in Bangkok, Phuket, and Chiang Mai. Book a private 30-minute reality check call to validate your visa, condo budget, schools, and FEMA/LRS transfers."
                      />
                    </div>
                  </div>
                )}

                {/* Overview paragraph & quick card */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block mb-0.5">
                        Executive Haven Summary
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent">
                        Country Dossier Overview
                      </h2>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.02, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openDossierPdfPage()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-50 via-indigo-50 to-amber-50 hover:from-teal-100 hover:to-amber-100 text-indigo-950 border border-indigo-200/80 text-xs font-bold transition-all self-start sm:self-auto cursor-pointer shadow-2xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Preview &amp; Export {country.name} PDF ({(country.id==='portugal'?'v1.0':freshness.editionVersion)})</span>
                    </motion.button>
                  </div>
                  <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                    {country.overview}
                  </p>
{country.id==='montenegro' && <Evidence ids={[1]}/> }
{country.id==='switzerland' && <SwissEvidence ids={["CH-01-03", "CH-01-04", "CH-01-05"]}/>}
{country.id==='austria' && <AustriaEvidence ids={[1]}/> }

                  {reviewPlans[country.id]&&<aside className="mt-5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-sky-50 p-5 space-y-2 text-sm text-slate-700">
 <h3 className="font-bold text-lg text-teal-950">How to read the monthly budget</h3>
 <p>{reviewPlans[country.id]!.plan}</p>
 <p>These are ReFIREly planning limits, including illustrative rents, meals and health reserves. Get current quotes before choosing a neighbourhood or insurance plan. Dollar amounts are rounded.</p>
 <p>{reviewPlans[country.id]!.note}</p>
 {researchChecks && <div className="grid gap-3 md:grid-cols-2">{researchChecks.map((text,i)=><section key={i} className="rounded-xl border border-teal-100 bg-white/90 p-4"><h4 className="font-bold text-teal-900 mb-1">{(edition ? ['Neighbourhood trial','Local transport','Budget assumptions','Residence','Tax planning','Medical help','Meeting people'] : ['Testing your rent budget','Choosing a residence route','Local rules','Comparing medical cover'])[i]}</h4><p>{text}</p></section>)}</div>}
 {six[country.id] && <>
 <p><strong>Working remotely · </strong>{six[country.id]!.remote}</p>
 {six[country.id]!.cities.map(city=><p key={city.name}><strong>{city.name} · </strong>{city.text}</p>)}
 <p>{six[country.id]!.costCheck}</p><p><strong>Emergency help · {six[country.id]!.emergency}</strong> {six[country.id]!.safety}</p>
 <p>City and neighbourhood amounts are spending scenarios. Confirm rents, clinic fees and insurance directly. Research reviewed {edition ? 27 : 26} December 2026.</p></>}
 <div className="flex flex-wrap gap-3">{reviewPlans[country.id]!.refs.map(r=><a href={r.url} key={r.url} className="text-indigo-700 underline font-semibold">{r.label}</a>)}</div>
 </aside>}
 {edition && <section className="my-6 rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 sm:p-7">
 <h3 className="text-xl font-bold text-slate-900">{country.id === 'india' ? 'NRI & FIRE · Returning to India' : 'Planning your move to ' + country.name}</h3>
 <p className="my-2 text-sm text-slate-600">Explore local examples by topic. Chapter numbers match the Master dossier.</p>
 <div className="mt-4 space-y-2">{edition.fieldGuide.map(group=>
 <details key={group.title} data-guide-chapter={group.chapter} className="rounded-2xl border border-slate-100 bg-white px-4">
 <summary className="cursor-pointer py-4 font-semibold text-slate-800"><span className="mx-2 text-sm text-teal-700">{String(group.chapter).padStart(2,'0')}</span>{group.title}</summary>
 <div className="grid gap-4 pb-5 sm:grid-cols-2">{group.cards.map(card=><div key={card.title}><h4 className="font-semibold text-indigo-900">{card.title}</h4><p data-guide-text className="mt-1 text-sm leading-relaxed text-slate-700">{card.text}</p></div>)}</div>
 </details>)}</div></section>}
 {country.id==='spain'&&<aside className="mt-5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-base font-extrabold text-indigo-950">Planning a month in Spain</h3><span className="text-xs font-semibold text-teal-800">Planning allowances · EUR</span></div>
                    <div className="my-3 grid grid-cols-2 gap-3">{[country.costOfLiving.monthlyBudgetSingleUSD,country.costOfLiving.monthlyBudgetCoupleUSD].map((amount,i)=><div key={i} className="rounded-xl border border-indigo-100 bg-white/90 px-3 py-2"><div className="text-xs font-semibold text-slate-600">{i?'Two adults':'One adult'}</div><strong className="text-xl tabular-nums text-indigo-900">{new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(amount/SPAIN_USD_PER_EUR)}</strong></div>)}</div>
                    <p className="text-sm leading-relaxed text-slate-700">These examples cover rent, groceries, utilities, a health reserve, meals out and transport. Allow separately for tax and occasional expenses. Compare a recent rental listing and a personal insurance quote before deciding.</p>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">Prepared by the author using data extracted from the INE website: www.ine.es. Compare the <a className="font-bold text-indigo-700 underline" href="https://www.ine.es/dyngs/Prensa/en/EPF2025.htm">2025 household survey</a> and <a className="font-bold text-indigo-700 underline" href="https://www.ine.es/jaxiT3/Tabla.htm?t=69302&amp;L=0">2024 rental figures</a> under <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The survey includes imputed rent.</p>
                  </aside>}
                  {/* Latest 2026 Regulatory & Data Collection Callout */}
                  <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-indigo-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-700 leading-relaxed">
                        <span className="font-extrabold text-emerald-950">
                          {isCH?'Residence review · 2 January 2027':(isME||isAT)?'Residence review · 1 January 2027':(seasonal?'Residence planning':'Latest 2026 Regulatory & Residency Audit')+' ('+freshness.lastCollectedDate+')'}:{' '}
                        </span>
                        <span>{isAT?'A quota slot, financial evidence and insurance are separate checks. Confirm the correct title with the Austrian authority before filing.':freshness.latestRegulatoryHighlight}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-emerald-900 bg-white/90 px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0 self-start">
                      {(isCH||isME||isAT)?'Partial review':'Verified: '+freshness.lastCollectedShort}
                    </span>
                  </div>

                  {/* Unified Global Module: Optional FIRE Target Reconciliation & Itemized Nomad Budget */}
                  {(dossierDetail.fireReconciliation || dossierDetail.nomadBudgetBreakdown) && (
                    <div
                      className={`mt-5 grid grid-cols-1 gap-4 ${
                        dossierDetail.fireReconciliation && dossierDetail.nomadBudgetBreakdown
                          ? 'lg:grid-cols-2'
                          : ''
                      }`}
                    >
                      {dossierDetail.fireReconciliation && (
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-teal-50/70 border border-indigo-200/80 shadow-2xs">
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                              <Scale className="w-3.5 h-3.5 text-indigo-600" />
                              <span>{dossierDetail.fireReconciliation.title}</span>
                              {dossierDetail.fireReconciliation.refNum && (
                                <a
                                  href={`#ref-${dossierDetail.fireReconciliation.refNum}`}
                                  className="text-[10px] font-mono text-indigo-700 hover:underline"
                                  title="View reference"
                                >
                                  [{dossierDetail.fireReconciliation.refNum}]
                                </a>
                              )}
                            </h3>
                            <span className="text-[10px] font-mono font-bold text-indigo-800 bg-indigo-100/80 px-2 py-0.5 rounded-md">
                              {dossierDetail.fireReconciliation.badgeText}
                            </span>
                          </div>
                          <div className="space-y-1.5 text-xs text-slate-700">
                            <div className="flex items-center justify-between py-1 border-b border-indigo-100/80">
                              <span>{dossierDetail.fireReconciliation.coreLabel}</span>
                              <span className="font-mono font-bold text-slate-900">
                                {dossierDetail.fireReconciliation.coreValue}
                              </span>
                            </div>
                            <div className="flex items-center justify-between py-1 border-b border-indigo-100/80">
                              <span>{dossierDetail.fireReconciliation.loadedLabel}</span>
                              <span className="font-mono font-bold text-slate-900">
                                {dossierDetail.fireReconciliation.loadedValue}
                              </span>
                            </div>
                            {dossierDetail.fireReconciliation.adjustedLabel && (
                              <div className="flex items-center justify-between py-1 border-b border-indigo-100/80">
                                <span>{dossierDetail.fireReconciliation.adjustedLabel}</span>
                                <span className="font-mono font-extrabold text-teal-800">
                                  {dossierDetail.fireReconciliation.adjustedValue}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center justify-between pt-1">
                              <span>{dossierDetail.fireReconciliation.conservativeLabel}</span>
                              <span className="font-mono font-extrabold text-indigo-900">
                                {dossierDetail.fireReconciliation.conservativeValue}
                              </span>
                            </div>
                          </div>
                          <p className="mt-2.5 text-[11px] text-slate-500 leading-relaxed">
                            {dossierDetail.fireReconciliation.footnote}
                          </p>
                        </div>
                      )}

                      {dossierDetail.nomadBudgetBreakdown && (
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/80 via-white to-violet-50/70 border border-amber-200/80 shadow-2xs">
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                              <Laptop className="w-3.5 h-3.5 text-amber-600" />
                              <span>{dossierDetail.nomadBudgetBreakdown.title}</span>
                            </h3>
                            <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-md">
                              {dossierDetail.nomadBudgetBreakdown.badgeText}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-700">
                            {dossierDetail.nomadBudgetBreakdown.items.map(item => (
                              <div
                                key={item.label}
                                className="flex justify-between border-b border-amber-100/80 py-0.5"
                              >
                                <span>{item.label}</span>
                                <span className="font-mono font-bold">${item.amountUSD}</span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2.5 pt-2 border-t border-amber-200/70 flex items-center justify-between text-[11px] font-bold text-slate-800">
                            <span>
                              Total Nomad Burn (6-mo runway: $
                              {dossierDetail.nomadBudgetBreakdown.sixMonthRunwayUSD.toLocaleString()})
                            </span>
                            <span className="font-mono text-amber-900">
                              ${dossierDetail.nomadBudgetBreakdown.totalMonthlyUSD.toLocaleString()}/mo
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                            {dossierDetail.nomadBudgetBreakdown.note}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {listed(country.id) ? <DestinationFit id={country.id}/> : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-indigo-100/80">
                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-teal-50/50 to-white border border-emerald-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 block">
                        {(isME||isAT)?'Safety Index':edition?'Police':indicator?.homicideRate?(country.id==='indonesia'?'Homicides / 100k · 2022':country.id==='vietnam'?'Homicides / 100k':'Homicides / 100k · 2023'):'Safety Index'}
                      </span>
                      <div className="font-mono tabular-nums text-2xl font-extrabold text-emerald-950 mt-1">
                        {(isME||isAT)?'Local risks':edition?edition.police:indicator?.homicideRate ?? country.lifestyle.safetyScore+'/100'}
                      </div>
                      <span className="text-[11px] text-emerald-700/80 font-medium mt-0.5 block">
                        {(isME||isAT)?'Plan a safe return after dark':edition?'Local emergency line':'Global Peace metric'}
                      </span>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-blue-50/50 to-white border border-indigo-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 block">
                        {(isME||isAT)?'Walkability Score':edition?'Ambulance':indicator?.healthShare?'Walkability':'Walkability Score'}
                      </span>
                      <div className="font-mono tabular-nums text-2xl font-extrabold text-indigo-950 mt-1">
                        {(isME||isAT)?'Route check':edition?edition.emergency:indicator?.healthShare?'Check locally':country.lifestyle.walkabilityScore+'/100'}
                      </div>
                      <span className="text-[11px] text-indigo-700/80 font-medium mt-0.5 block">
                        {(isME||isAT)?'Test slopes and step-free access':edition?'Medical emergency':'Town center accessibility'}
                      </span>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-violet-50/90 via-purple-50/50 to-white border border-violet-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-purple-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-violet-800 block">
                        Expat Community
                      </span>
                      <div
                        className="text-sm sm:text-base font-extrabold text-violet-950 mt-1.5 truncate"
                        title={country.lifestyle.expatCommunitySize}
                      >
                        {country.lifestyle.expatCommunitySize}
                      </div>
                      <span className="text-[11px] text-violet-700/80 font-medium mt-0.5 block">
                        {(isME||isAT)?'No verified count':'Active resident base'}
                      </span>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-white border border-amber-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                        Tax Treatment
                      </span>
                      <div
                        className="text-sm sm:text-base font-extrabold text-amber-950 mt-1.5 truncate"
                        title={country.visa.taxStatus}
                      >
                        {(isME||isAT)?'Income specific':'Special Expat Regime'}
                      </div>
                      <span className="text-[11px] text-amber-700/80 font-medium mt-0.5 block">
                        {(isME||isAT)?'Check treaty scope':'Favorable treaties'}
                      </span>
                    </motion.div>
                    {isME && <div className="col-span-full rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                      <p><strong>Personal safety.</strong> Map the route from your address to a staffed pickup point and save an offline map. See Solo Female Travelers for the return-trip checklist.</p>
                      <p className="mt-2"><strong>Walking your daily route.</strong> Try the walk from a potential home to the nearest grocer, pharmacy and bus stop. Check pavements, kerbs, gradients and lighting on the return trip. In Kotor, test the route with luggage before signing a lease. Compare the journey in daylight and after dark with a companion. These checks depend on your address and mobility needs.</p>
                    </div>}
                  </div>
                  )}
                </div>

                {/* NOMAD LENS EXCLUSIVE: WORK & CREATOR INFRASTRUCTURE */}
                {currentPersona === 'nomad' && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="relative overflow-hidden bg-white rounded-3xl border border-indigo-200/90 p-6 sm:p-8 shadow-sm"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-600 to-violet-600" />

                    {/* Indexing Fallback Banner when no curated nomad data */}
                    {!nomadProfile.hasCuratedData && (
                      <div className="mb-6 p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-2xs">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>⚡ Nomad &amp; Remote metrics are currently indexing for this country. Showing standard living costs and entry rules.</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-100 text-indigo-900 border border-indigo-300">
                            <Laptop className="w-3.5 h-3.5 text-indigo-600" />
                            Work &amp; Creator Infrastructure
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-semibold text-slate-600">
                            Remote Work &amp; Nomad Feasibility
                          </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          Connectivity and working conditions
                        </h3>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-200/80 rounded-xl text-xs font-bold text-indigo-950 shrink-0">
                        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{report?'National · 2024':nomadProfile.internetReliability}</span>
                      </div>
                    </div>

                    {/* 4 Infrastructure Metric Pillars */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-200/80 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-indigo-900 mb-1">
                          <Wifi className="w-4 h-4 text-indigo-600" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">{report?'Internet use':'Fiber Download'}</span>
                        </div>
                        <div className="font-mono text-2xl font-extrabold text-indigo-950">
                          {isAT?'Test locally':report?report.web+'%':edition?'Test at address':nomadProfile.verifiedInternetMbps+' Mbps'}
                        </div>
                        <span className="text-[11px] text-indigo-700/80 font-medium mt-0.5 block">
                          {report?'National · 2024':nomadProfile.internetReliability}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50/90 to-white border border-teal-200/80 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-teal-900 mb-1">
                          <Laptop className="w-4 h-4 text-teal-600" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Coworking Desks</span>
                        </div>
                        <div className="font-mono text-2xl font-extrabold text-teal-950">
                          ${nomadProfile.coworkingMonthlyUSD} <span className="text-xs font-sans font-normal text-slate-500">/mo</span>
                        </div>
                        <span className="text-[11px] text-teal-700/80 font-medium mt-0.5 block">
                          Density: {nomadProfile.coworkingDensity}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 to-white border border-amber-200/80 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-amber-900 mb-1">
                          <Coffee className="w-4 h-4 text-amber-600" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Café Work Culture</span>
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-amber-950 mt-1">
                          {nomadProfile.cafeWorkCulture}
                        </div>
                        <span className="text-[11px] text-amber-700/80 font-medium mt-0.5 block">
                          Laptop &amp; plug friendly
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50/90 to-white border border-violet-200/80 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-violet-900 mb-1">
                          <Zap className="w-4 h-4 text-violet-600" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Power Grid Stability</span>
                        </div>
                        <div className="text-base sm:text-lg font-extrabold text-violet-950 mt-1 truncate" title={nomadProfile.powerAndBackupStability}>
                          {nomadProfile.powerAndBackupStability}
                        </div>
                        <span className="text-[11px] text-violet-700/80 font-medium mt-0.5 block">
                          Zoom call continuity
                        </span>
                      </div>
                    </div>

                    {/* Top Nomad Hubs & Short-term Furnished Living */}
                    <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                          Top Hubs for Remote Workers &amp; Digital Nomads
                        </span>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {nomadProfile.topNomadCities.map((hub: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-3 py-1 rounded-xl text-xs font-bold bg-white text-indigo-950 border border-indigo-200/80 shadow-2xs"
                            >
                              📍 {hub}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                          Short-Term Furnished Stay
                        </span>
                        <span className="font-mono text-base font-extrabold text-slate-900 mt-0.5 block">
                          ${nomadProfile.furnishedShortTermRentUSD.toLocaleString()}/mo <span className="text-xs font-normal text-slate-500">(1-mo turnkey)</span>
                        </span>
                      </div>
                    </div>

                    {/* DNV & Remote Visa Quick Snapshot */}
                    <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-teal-50/60 to-amber-50/70 border border-indigo-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-800 block">
                          Digital Nomad &amp; Remote Work Visa
                        </span>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {edition ? 'Remote work permission' : nomadProfile.remoteWorkVisaName}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                          {edition ? edition.remote : incomeTest ? incomeTest+" · "+nomadProfile.remoteWorkVisaDetails : nomadProfile.remoteWorkVisaIncomeUSD === null ? 'Check work authorisation' : nomadProfile.remoteWorkVisaIncomeUSD > 0
                            ? `Requires verified remote monthly earnings of ~$${nomadProfile.remoteWorkVisaIncomeUSD.toLocaleString()}/mo. Duration: ${nomadProfile.remoteWorkVisaStay}. ${nomadProfile.remoteWorkVisaDetails}`
                            : isAT ? 'Get work authorisation before starting any remote assignment.' : isME?'Check the prior-year earnings evidence and foreign employer requirements under Visas before committing to accommodation.':`${nomadProfile.remoteWorkVisaStay}. ${nomadProfile.remoteWorkVisaDetails}`}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveTab('visa')}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
                      >
                        Explore Remote Visa Rules →
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Recharts Radar Comparison: Country vs. Global Benchmark */}
                {report ? null : indicator?.healthShare ? <section className="rounded-3xl bg-teal-50 p-6 text-slate-800"><h3 className="text-lg font-bold">National indicators</h3><p className="my-3">In 2023 households paid {indicator.healthShare} of current health spending out of pocket. Individual bills depend on coverage and treatment.</p><p>{country.id==='vietnam'?'No recent homicide observation in this series.':`In ${country.id==='indonesia'?2022:2023} there were ${indicator.homicideRate} intentional homicides per 100,000 residents.`} Check local travel advice for the specific district and route.</p><p className="mt-3 text-sm">World Bank WDI · <a className="underline" href="https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS">WHO</a> and <a className="underline" href="https://data.worldbank.org/indicator/VC.IHR.PSRC.P5">UNODC</a> · rounded · <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p></section> : <CountryRadarComparison country={country} />}

                {/* Pros & Cons Balanced Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className="relative overflow-hidden bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40 rounded-3xl border border-emerald-200/90 p-6 sm:p-7 shadow-xs"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500" />
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-2xs">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {currentPersona === 'nomad' ? 'Nomad & Remote Advantages' : 'Retirement Advantages'}
                      </h3>
                    </div>
                    <ul className="space-y-3 text-sm text-slate-700">
                      {(currentPersona === 'nomad'
                        ? [
                            nomadProfile.creatorVibe,
                            isAT?'Test the upload speed and video calling at the exact address.':edition ? edition.remote : report ? report.digital : `Verified ${edition?'Test at address':nomadProfile.verifiedInternetMbps+' Mbps'} fiber download speeds (${nomadProfile.internetReliability})`,
                            `Coworking hub network: ${nomadProfile.coworkingDensity} (~$${nomadProfile.coworkingMonthlyUSD}/mo hotdesk)`,
                            `Remote visa pathway: ${edition ? 'Remote work permission' : nomadProfile.remoteWorkVisaName} (${nomadProfile.remoteWorkVisaStay})`,
                          ]
                        : country.pros
                      ).map((pro: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 mt-2 shrink-0" />
                          <span className="leading-relaxed">{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -3 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                    className="relative overflow-hidden bg-gradient-to-br from-amber-50/60 via-white to-rose-50/40 rounded-3xl border border-amber-200/90 p-6 sm:p-7 shadow-xs"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
                    <div className="flex items-center gap-2.5 mb-4">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-2xs">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {currentPersona === 'nomad' ? 'Nomad Trade-offs & Hurdles' : 'Trade-offs & Considerations'}
                      </h3>
                    </div>
                    <ul className="space-y-3 text-sm text-slate-700">
                      {(currentPersona === 'nomad'
                        ? [
                            `Furnished turnkey stays ($${nomadProfile.furnishedShortTermRentUSD.toLocaleString()}/mo) carry a markup over unfurnished 1-year leases`,
                            `Café work expectations: ${nomadProfile.cafeWorkCulture}`,
                            `Power continuity: ${nomadProfile.powerAndBackupStability}`,
                            isAT ? 'Check work rights, payroll and data access with your employer.' : isME?'Ask your employer about payroll, data access and permission to work from Montenegro before booking a long stay.':`Remote legal residency parameters: ${nomadProfile.remoteWorkVisaDetails}`,
                          ]
                        : country.cons
                      ).map((con: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-2 h-2 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 mt-2 shrink-0" />
                          <span className="leading-relaxed">{con}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </div>

                {/* Climate & Meteorological Profile (Integrated under Overview) */}
                {seasonal ? <section className="rounded-3xl bg-gradient-to-br from-sky-50 via-white to-amber-50 p-6 border border-sky-100">
                  <h3 className="text-xl font-bold text-slate-900">Climate and seasonal planning</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">{seasonal.cards.map(v=><div key={v.title}><h4 className="font-semibold text-teal-800">{v.title}</h4><p className="text-sm leading-relaxed text-slate-700">{v.text}</p></div>)}</div>
                </section> : (
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-teal-500 to-indigo-500" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block mb-0.5">
                    Atmospheric &amp; Seasonal Profile
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent mb-1">
                    Climate &amp; Weather Overview
                  </h2>
                  <p className="text-xs text-slate-500 mb-6">
                    {isAT?'Illustrative climate figures. Check the forecast and local station records for the altitude, district and season you plan to visit.':'Objective climate data for '+country.name+' to help you plan outdoor living and seasonal travel.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-white border border-amber-200/80 shadow-xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
                      <div className="flex items-center gap-2 text-amber-800">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-2xs">
                          <Sun className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Annual Sunshine
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-3xl font-extrabold text-amber-950 mt-3">
                        {country.climate.annualSunnyDays}{country.id==='spain'&&' (coastal scenario)'}
                        <span className="text-sm font-sans font-normal text-slate-500 ml-1">
                          days / year
                        </span>
                      </div>
                      <p className="text-xs text-amber-900/80 mt-2 font-medium">
                        Ranked among top sunny destinations worldwide.
                      </p>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-violet-50/50 to-white border border-indigo-200/80 shadow-xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500" />
                      <div className="flex items-center gap-2 text-indigo-900">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-2xs">
                          <Compass className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Average Temperature
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-3xl font-extrabold text-indigo-950 mt-3">
                        {country.climate.averageTempC}°C
                        <span className="text-sm font-sans font-normal text-slate-500 ml-1">
                          ({Math.round((country.climate.averageTempC * 9) / 5 + 32)}°F)
                        </span>
                      </div>
                      <p className="text-xs text-indigo-900/80 mt-2 font-medium">
                        Category: {country.climate.category}
                      </p>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                      className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-teal-50/90 via-cyan-50/50 to-white border border-teal-200/80 shadow-xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-emerald-500 to-cyan-500" />
                      <div className="flex items-center gap-2 text-teal-900">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white flex items-center justify-center shadow-2xs">
                          <SlidersHorizontal className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-extrabold uppercase tracking-wider">
                          Relative Humidity
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-3xl font-extrabold text-teal-950 mt-3">
                        {country.climate.humidityPercent}%
                      </div>
                      <p className="text-xs text-teal-900/80 mt-2 font-medium">
                        Annual average ambient relative humidity.
                      </p>
                    </motion.div>
                  </div>

                  {/* Seasonal Calendar Summary */}
                  <div className="mt-8 pt-6 border-t border-indigo-100/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-emerald-50/70 to-teal-50/50 border border-emerald-200/80">
                      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-emerald-400 to-teal-500" />
                      <span className="text-xs font-bold text-emerald-900 block mb-1 pl-2">
                        Peak Ideal Weather Months
                      </span>
                      <span className="text-sm font-extrabold text-emerald-950 pl-2 block">
                        {country.climate.bestMonths}
                      </span>
                    </div>
                    <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-indigo-50/70 to-blue-50/50 border border-indigo-200/80">
                      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-indigo-400 to-blue-500" />
                      <span className="text-xs font-bold text-indigo-900 block mb-1 pl-2">
                        Rainfall &amp; Wet Season
                      </span>
                      <span className="text-sm font-extrabold text-indigo-950 pl-2 block">
                        {country.climate.rainyMonths}
                      </span>
                    </div>
                  </div>
                </div>
                )}
                {/* Healthcare, Emergency & Insurance Snapshot Callout */}
                <div className="relative overflow-hidden bg-gradient-to-r from-teal-50/90 via-white to-indigo-50/80 border border-teal-200/90 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 via-cyan-500 to-indigo-500" />
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      {currentPersona === 'nomad' ? <ShieldCheck className="w-5 h-5" /> : <Stethoscope className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                          {currentPersona === 'nomad'
                            ? 'Flexible Travel Medical & Evacuation Insurance (Nomad Lens)'
                            : 'Healthcare Access, Emergency Services & Expat Insurance'}
                        </h4>
                        <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-teal-100/80 text-teal-900 border border-teal-200">
                          {isAT?'Confirm cover':destination?destination.ratings[1]:researchChecks ? 'Request an age-specific quote' : currentPersona === 'nomad'
                            ? `SafetyWing Nomad Insurance · ~$${nomadProfile.travelMedicalInsuranceRecommendation.estimatedMonthlyUSD}/mo`
                            : `Score: ${country.lifestyle.healthcareScore}/100 · ~$${country.costOfLiving.healthcareMonthlyUSD}/mo`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                        {isAT?'Obtain a policy accepted for your residence route. Travel cover may exclude regular care, long stays and work. Check the terms before purchase.':report?report.care:researchChecks ? researchChecks[3] : currentPersona === 'nomad'
                          ? `For remote creators and nomads in ${country.name}, lock-in annual expat policies aren’t required. We recommend SafetyWing Nomad Insurance (~$${nomadProfile.travelMedicalInsuranceRecommendation.estimatedMonthlyUSD}/mo) for flexible month-to-month medical, outpatient accidents, and 30-day visits back to your home country.`
                          : `${country.lifestyle.healthcareSummary} ${country.lifestyle.publicHealthcareAccess}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {currentPersona === 'nomad' && (
                      <motion.a
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        href="https://safetywing.com/nomad-insurance?referenceID=26623834&utm_source=26623834&utm_medium=Ambassador"
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Check SafetyWing Plan</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </motion.a>
                    )}
                    <motion.button
                      whileHover={{ scale: 1.03, x: 2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveTab('healthcare')}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white font-bold text-xs transition-all whitespace-nowrap flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <span>Healthcare &amp; Insurance Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </div>

                {/* Pre-Retirement FAQ & Relocation Hurdles Callout */}
                <div className="relative overflow-hidden bg-gradient-to-r from-indigo-50/80 via-white to-amber-50/80 border border-indigo-200/80 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500" />
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                      {currentPersona === 'nomad' ? <Laptop className="w-5 h-5" /> : <FileCheck className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                        {currentPersona === 'nomad'
                          ? isAT?'Remote work, tax residence and rental checks': 'Nomad Knowledge Base: Remote Visas, 183-Day Tax Treaties & Co-living'
                          : 'Pre-Retirement Hurdles & Knowledge Base: Banking, Taxes & Leases'}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                        {currentPersona === 'nomad'
                          ? `Review legal stay durations, digital nomad visa qualification, ${isAT?'the home and residence tests':'cross-border 183-day tax residency triggers'}, furnished month-to-month contracts, and Wise banking in ${country.name}.`
                          : `Review concrete requirements for opening local bank accounts, cross-border tax residency rules ${isAT?'(including home availability)':'(183-day thresholds)'}, language bureaucracy, and rental lease protocols in ${country.name}.`}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.03, x: 2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveTab('faq')}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-amber-500 text-white font-bold text-xs transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <span>Explore Relocation FAQ</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </motion.button>
                </div>

                {/* Meet Fellow Expats Teaser */}
                <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-950 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md text-white">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-400 to-amber-400" />
                  <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-teal-400/15 blur-3xl" />
                  <div className="relative">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-teal-300 border border-white/15 mb-2">
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      {isAT?'Local connections':'Verified Local Network'}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                      Connect with {country.name} Expats
                    </h3>
                    <p className="text-indigo-200/90 text-xs sm:text-sm mt-1 max-w-xl leading-relaxed">
                      Chat directly with fellow retirees already living in {country.name} or join upcoming meetups in {country.topCities[0]?.name || country.capital}.
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setActiveTab('community')}
                    className="relative px-5 py-3 rounded-xl bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500 text-white font-extrabold text-xs transition-all whitespace-nowrap shrink-0 shadow-md cursor-pointer"
                  >
                    Explore Expat Cities &amp; Community →
                  </motion.button>
                </div>
              </div>
            )}

            {/* TAB 2: VISA & RESIDENCY RULES */}
            {activeTab === 'visa' && (
              <div className="space-y-6">
                {reviewedMaster && edition ? (
                  <section data-residence-review className="space-y-5">
                    <header className="rounded-3xl bg-gradient-to-br from-teal-50 via-white to-indigo-50 p-6 sm:p-8 border border-indigo-100 shadow-sm">
                      <span className="text-xs font-bold tracking-widest uppercase text-teal-800">{country.name} · {currentPersona === 'nomad' ? 'Remote work' : 'Retirement'} · 27 Dec 2026</span>
                      <h2 className="my-3 text-2xl font-extrabold text-indigo-950">{edition.visa}</h2>
                      <p className="text-sm leading-relaxed text-slate-700">{currentPersona === 'nomad' ? edition.remote : edition.residence}</p>
                      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                        {[[currentPersona === 'nomad' ? 'Residence' : 'Working abroad',currentPersona === 'nomad' ? edition.residence : edition.remote],['Timing and conditions',edition.check],['Tax residence',edition.tax],['Short stays','Your passport and purpose determine visitor admission. Check the destination mission before booking a trial stay. A visitor stamp alone does not establish a right to work.']].map(([label,body]) =>
                          <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-teal-100">
                            <dt className="font-bold text-teal-800">{label}</dt><dd className="mt-1 text-sm leading-relaxed text-slate-700">{body}</dd>
                          </div>)}
                      </dl>
                    </header>
                    {edition.fieldGuide.filter(g => g.chapter === 3).map((group,i) =>
                      <details key={group.title} open={i===0} className="border border-indigo-100 bg-white shadow-sm rounded-2xl p-5">
                        <summary className="font-bold text-indigo-950 cursor-pointer">{group.title}</summary>
                        <div className="mt-4 grid gap-5 sm:grid-cols-2">{group.cards.map(card =>
                          <div key={card.title}><h3 className="font-semibold text-teal-800">{card.title}</h3><p data-residence-card className="mt-1 text-sm leading-relaxed text-slate-700">{card.text}</p></div>)}</div>
                      </details>)}
                    <div className="rounded-2xl bg-amber-50 p-5">
                      <h3 className="font-bold text-amber-950">Official application resources</h3>
                      <ul className="mt-2 flex flex-col gap-2">{edition.refs.filter(ref => /gov|gob|mzv|mae[.]ro|mofa|oif[.]|igi[.]|ociservices/.test(ref.url) && !ref.url.includes('gov.uk')).map(ref =>
                        <li key={ref.url}><a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-800 underline underline-offset-4">{ref.label} ↗</a></li>)}</ul>
                    </div>
                  </section>
                ) : <>
                {/* Primary Visa Card */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-100/80">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-800 border border-indigo-200">
                        <Shield className="w-3 h-3 text-indigo-600" />
                        {currentPersona === 'nomad' ? 'Digital Nomad & Remote Work Visa' : 'Official Visa Classification'}
                      </span>
                      <h2 className="text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent mt-1.5">
                        {currentPersona === 'nomad' ? nomadProfile.remoteWorkVisaName : country.visa.retirementVisaName}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Permitted to work locally:{' '}
                        <strong className="text-slate-800">
                          {isCH ? 'Work needs separate clearance' : isAT ? 'Non-working permit excludes work. Confirm any other activity separately.' : isME ? 'Check separate local work authorisation' : edition ? 'Depends on the permit and activity' : currentPersona === 'nomad'
                            ? 'Yes — Remote employment & foreign clients fully permitted'
                            : country.visa.allowedToWork
                            ? 'Yes (Remote / Investment)'
                            : 'Strictly passive income only (No local employment)'}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-4 bg-gradient-to-r from-emerald-50/80 via-indigo-50/50 to-amber-50/70 border border-indigo-200/80 rounded-2xl p-3.5 shrink-0 shadow-2xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                          {country.id==='portugal'?(currentPersona==='nomad'?'D8 · 3-month average':'D7 · planning reference'):isCH ? 'Means assessment' : isAT ? (currentPersona==='nomad'?'Work permission':'Monthly means · single') : isME?(currentPersona==='nomad'?'Remote earnings test':'Financial evidence'):edition?'Residence route':currentPersona === 'nomad' ? 'Min. Remote Income' : 'Min. Passive Income'}
                        </span>
                        <span className="font-mono tabular-nums text-lg font-extrabold text-emerald-950">
                          {isCH ? 'Individual review' : isAT ? (currentPersona==='nomad'?'Route dependent':'€'+at.means) : isME ? (currentPersona==='nomad'?'Prior-year earnings':'Means of support and property evidence') : currentPersona === 'nomad'
                            ? edition?'Remote work':incomeTest || (nomadProfile.remoteWorkVisaIncomeUSD === null ? 'Check work authorisation' : nomadProfile.remoteWorkVisaIncomeUSD > 0 ? `$${nomadProfile.remoteWorkVisaIncomeUSD.toLocaleString()}` : 'Tourist Limits')
                             : reviewPlans[country.id]?.visa ?? `$${country.visa.minimumIncomeUSD.toLocaleString()}`}
                          {!isCH && !isAT && !isME && !researchChecks && (country.id!=='malaysia'||currentPersona==='nomad')&&<span className="text-xs font-sans text-slate-500 font-normal">/mo</span>}
                        </span>
                      </div>
                      <div className="w-px h-8 bg-indigo-200/80" />
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 block">
                          {currentPersona === 'nomad' ? 'Stay Duration' : 'Processing Time'}
                        </span>
                        <span className="font-mono tabular-nums text-lg font-extrabold text-indigo-950">
                          {isCH ? 'Ask the canton' : isAT ? (currentPersona==='nomad'?'Depends on permit':at.timing) : isME ? (currentPersona==='nomad'?'Up to 2 years':'40 days from complete filing') : edition || (country.id in corrections && currentPersona !== "nomad") ? 'By application' : currentPersona === 'nomad' ? nomadProfile.remoteWorkVisaStay : `~${country.visa.processingMonths} mos`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Roadmap to PR / Stay Status */}
                  <div className="my-6 p-4 rounded-2xl bg-gradient-to-r from-teal-50/90 via-indigo-50/60 to-amber-50/70 border border-teal-200/80 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                          {currentPersona === 'nomad' ? <Laptop className="w-4 h-4" /> : <FileCheck className="w-4 h-4" />}
                        </div>
                        <div>
                          <span className="text-xs font-extrabold text-indigo-950 block">
                            {currentPersona === 'nomad' ? 'Remote Status & Stay Longevity' : 'Path to Permanent Residency & Citizenship'}
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-slate-800 mt-0.5 leading-relaxed">
                            {isAT ? country.visa.pathwayToPR : isME ? 'Plan around five years of qualifying residence. Keep every permit and a dated travel log. See FAQ for the absence limits, older permits and partial study credit.' : currentPersona === 'nomad'
                              ? nomadProfile.remoteWorkVisaDetails
                              : country.visa.pathwayToPR}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 border border-teal-200 text-[11px] font-bold text-teal-900 shrink-0">
                        <Clock className="w-3 h-3 text-teal-600" />
                        <span>{isCH?'Swiss route review · 2 January 2027':(isME||isAT)?'Route review · 1 January 2027':'Verified: '+freshness.lastCollectedDate}</span>
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-teal-200/60 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-indigo-950">{country.id==='portugal'?'Visa figures reviewed 2 Jan 2027':(isME||isAT)?'Application guidance':'2026 Statutory Audit Note:'}</strong>{' '}
                      {isAT?'A quota slot, financial evidence and insurance are separate checks. Confirm the correct title with the Austrian authority before filing.':freshness.latestRegulatoryHighlight}
                    </div>
                  </div>

{country.id==='montenegro' && <Evidence ids={[2, 3, 4, 5]}/> }
                  {/* Mandatory Checklist / Requirements */}
                  <h3 className="text-base font-extrabold text-slate-900 mb-3">
                    {currentPersona === 'nomad' ? 'Remote Worker & Nomad Checklist' : 'Key Qualification Requirements'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(isAT ? (currentPersona==='nomad'?['Document duties and employer location.','Get written confirmation of work rights before starting.','Check payroll and social insurance obligations.']:country.visa.keyRequirements) : isME ? (currentPersona==='nomad'?['Create a month-by-month income file and flag gaps between contracts.','Keep certified company records separate from proof of your own work and earnings.','Mark entry permission and residence expiry on separate calendars.']:['Match the land register entry to the property address, ownership share and assessed value.','Record the expiry date of each certificate and allow time for a certified translation.','Keep the submission receipt. Record when the Ministry accepted the application as complete.']) : edition ? country.visa.keyRequirements : currentPersona === 'nomad'
                      ? [
                          'Valid passport with minimum 6 months validity beyond intended stay',
                          incomeTest || (nomadProfile.remoteWorkVisaIncomeUSD === null ? 'Check work authorisation' : nomadProfile.remoteWorkVisaIncomeUSD > 0
                            ? `Documented remote employment contracts or foreign clients earning ~$${nomadProfile.remoteWorkVisaIncomeUSD.toLocaleString()}/mo`
                            : 'Proof of liquid savings or deposit certificate demonstrating financial independence'),
                          researchChecks ? 'Obtain written confirmation of required medical and evacuation cover before buying a policy.' : `Active rolling travel medical insurance (e.g., SafetyWing Nomad Insurance ~$${nomadProfile.travelMedicalInsuranceRecommendation.estimatedMonthlyUSD}/mo)`,
                          'Clear criminal background clearance and verified local accommodation address',
                        ]
                      : country.visa.keyRequirements
                    ).map((req: string, idx: number) => {
                      const badgeGradients = [
                        'from-teal-500 to-emerald-600',
                        'from-indigo-500 to-violet-600',
                        'from-amber-500 to-orange-600',
                        'from-rose-500 to-pink-600',
                      ];
                      return (
                        <motion.div
                          key={idx}
                          whileHover={{ y: -2 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                          className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/90 hover:bg-white border border-slate-200/80 hover:border-indigo-200 text-xs sm:text-sm text-slate-700 shadow-2xs transition-colors"
                        >
                          <span
                            className={`w-6 h-6 rounded-lg bg-gradient-to-br ${
                              badgeGradients[idx % badgeGradients.length]
                            } text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs`}
                          >
                            {idx + 1}
                          </span>
                          <span className="leading-relaxed">{req}</span>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Tax Regime Information */}
                  <div className="mt-8 pt-6 border-t border-indigo-100/80">
                    <h3 className="text-base font-extrabold text-slate-900 mb-2">
                      {currentPersona === 'nomad' ? 'Nomad & Remote Worker Tax Framework' : 'Retiree Tax Landscape'}
                    </h3>
                    <div className="relative overflow-hidden text-xs sm:text-sm text-slate-700 leading-relaxed bg-gradient-to-r from-amber-50/80 via-orange-50/50 to-indigo-50/50 border border-amber-200/80 p-4 rounded-2xl">
                      <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-400 via-orange-500 to-indigo-500" />
                      <strong className="text-amber-950 block mb-1 pl-2">
                        {currentPersona === 'nomad' ? isAT?'Remote work and tax residence:':'Digital Nomad Tax Exemption / Status:' : 'Fiscal Status & Treaties:'}
                      </strong>
                      <p className="pl-2">
                        {isCH ? country.visa.taxStatus : isAT ? country.visa.taxStatus : isME ? 'Immigration permission does not classify your income. Before applying, list pension payments, salary, dividends and withdrawals by payer and country. Use Finances & Tax to check which streams may qualify for relief.' : currentPersona === 'nomad' ? nomadProfile.remoteWorkVisaDetails : country.visa.taxStatus}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Unified Global Module: Age Eligibility & Under-50 Guide */}
                {dossierDetail.ageEligibilityGuide && (
                  <div className="bg-white rounded-3xl border border-indigo-200/90 shadow-xs p-5 sm:p-7 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-indigo-100">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                          {dossierDetail.ageEligibilityGuide.eyebrow}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {dossierDetail.ageEligibilityGuide.headline}
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 self-start sm:self-auto">
                        {dossierDetail.ageEligibilityGuide.badgeText}
                      </span>
                    </div>

                    <div
                      className={`grid grid-cols-1 gap-4 ${
                        dossierDetail.ageEligibilityGuide.notEligibleItems?.length
                          ? 'md:grid-cols-2'
                          : ''
                      }`}
                    >
                      {dossierDetail.ageEligibilityGuide.notEligibleItems &&
                        dossierDetail.ageEligibilityGuide.notEligibleItems.length > 0 && (
                          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80">
                            <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-900 flex items-center gap-1.5 mb-2">
                              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>
                                {dossierDetail.ageEligibilityGuide.notEligibleTitle ||
                                  'Age-Gated Programs'}
                              </span>
                            </h4>
                            <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                              {dossierDetail.ageEligibilityGuide.notEligibleItems.map(item => (
                                <li key={item.program}>
                                  <strong className="text-slate-900">{item.program}:</strong>{' '}
                                  {item.detail}
                                  {item.refNum && (
                                    <a
                                      href={`#ref-${item.refNum}`}
                                      className="ml-1 text-[10px] font-mono font-bold text-indigo-700 hover:underline"
                                      title={`Jump to reference [${item.refNum}]`}
                                    >
                                      [{item.refNum}]
                                    </a>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5 mb-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{dossierDetail.ageEligibilityGuide.eligibleTitle}</span>
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed list-disc pl-4">
                          {dossierDetail.ageEligibilityGuide.eligibleItems.map(item => (
                            <li key={item.program}>
                              <strong className="text-slate-900">{item.program}:</strong>{' '}
                              {item.detail}
                              {item.refNum && (
                                <a
                                  href={`#ref-${item.refNum}`}
                                  className="ml-1 text-[10px] font-mono font-bold text-indigo-700 hover:underline"
                                  title={`Jump to reference [${item.refNum}]`}
                                >
                                  [{item.refNum}]
                                </a>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {dossierDetail.ageEligibilityGuide.notices &&
                      dossierDetail.ageEligibilityGuide.notices.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          {dossierDetail.ageEligibilityGuide.notices.map(notice => (
                            <div
                              key={notice.title}
                              className={`p-3.5 rounded-2xl text-xs text-slate-700 leading-relaxed border ${
                                notice.tone === 'amber'
                                  ? 'bg-amber-50/80 border-amber-200/80'
                                  : 'bg-indigo-50/80 border-indigo-200/80'
                              }`}
                            >
                              <strong
                                className={`block mb-0.5 ${
                                  notice.tone === 'amber'
                                    ? 'text-amber-950'
                                    : 'text-indigo-950'
                                }`}
                              >
                                {notice.title}
                                {notice.refNum && (
                                  <a
                                    href={`#ref-${notice.refNum}`}
                                    className="ml-1 text-[10px] font-mono font-bold text-indigo-700 hover:underline"
                                    title={`Jump to reference [${notice.refNum}]`}
                                  >
                                    [{notice.refNum}]
                                  </a>
                                )}
                              </strong>
                              <span>{notice.body}</span>
                            </div>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                {/* Dedicated Structured Visa Eligibility, Duration & Financial Matrix */}
                <VisaRequirementsTable country={country} />

                {/* Short-Stay, Trial & Alternative Visa Pathways */}
                <ShortTermVisaOptions country={country} />

                </>}
                {/* Cross-link to Healthcare Insurance & Relocation Hurdles FAQ */}
                <div className="relative overflow-hidden bg-gradient-to-r from-teal-50/90 via-indigo-50/70 to-amber-50/80 border border-indigo-200/80 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />
                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <span>
                        {isAT?'Compare residence insurance, banking and tax rules': 'Need Compliant Visa Health Insurance or Banking / 183-Day Tax Guidance?'}
                      </span>
                    </h4>
                    <p className="text-xs text-slate-600 mt-1">
                      Review mandatory consular health insurance policies in the Healthcare tab, or explore banking, FATCA, and tax treaties in our Relocation FAQ.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveTab('healthcare')}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white font-bold text-xs shadow-2xs cursor-pointer"
                    >
                      Visa Health Insurance Guide →
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveTab('finances')}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-xs shadow-2xs cursor-pointer"
                    >
                      Finances, Banking &amp; Expat Taxes →
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveTab('faq')}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-2xs cursor-pointer"
                    >
                      Relocation &amp; Hurdles FAQ →
                    </motion.button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2.5: HEALTHCARE ACCESS, EMERGENCY SERVICES & INSURANCE */}
            {activeTab === 'healthcare' && (
              <CountryHealthcareTab
                country={country}
                onNavigateTab={tab => setActiveTab(tab)}
              />
            )}

            {/* TAB 2.75: FINANCES, NATIONAL & PRIVATE BANKS, REMITTANCES & EXPAT TAXES */}
            {activeTab === 'finances' && (
              <CountryFinancesAndTaxesTab
                country={country}
                onNavigateTab={tab => setActiveTab(tab)}
              />
            )}

            {/* TAB 3: ANNUAL RETIREMENT BUDGET CALCULATOR */}
            {activeTab === 'cost' && (
              <div className="space-y-8">
                <AnnualRetirementBudgetCalculator
                  country={country}
                  onNavigateToHealthcare={() => setActiveTab('healthcare')}
                />
              </div>
            )}

            {/* TAB 3.5: HOUSING, NEIGHBORHOOD RENTS, BROKER COMMISSIONS & LEGAL RULES */}
            {activeTab === 'housing' && (
              <CountryHousingAndRentalTab
                country={country}
                onNavigateTab={tab => setActiveTab(tab)}
              />
            )}

            {/* TAB 3.8: FOOD, GASTRONOMY, NATIONAL DISHES & LOCAL DINING */}
            {activeTab === 'food' && (
              <CountryFoodAndGastronomyTab
                country={country}
                onNavigateTab={tab => setActiveTab(tab as typeof activeTab)}
              />
            )}

            {/* TAB 4: TRAVEL, FAMOUS RETIREMENT ACTIVITIES & DOMESTIC MOBILITY */}
            {activeTab === 'travel' && (
              <CountryTravelAndMobility
                country={country}
                onNavigateTab={tab => setActiveTab(tab)}
              />
            )}

            {/* TAB 4.5: DEDICATED SOLO FEMALE TRAVELERS GUIDE */}
            {activeTab === 'soloFemale' && (
              <CountrySoloFemaleTab
                country={country}
                onNavigateTab={tab => setActiveTab(tab)}
              />
            )}

            {/* TAB 4.8: DEDICATED EMERGENCY HELP & EMBASSY CONTACTS */}
            {activeTab === 'emergency' && (
              <CountryEmergencyHelpTab
                country={country}
                isAuthenticated={isAuthenticated}
                currentUserId={currentUserId}
                passportNationality={getDisplayNationalityName(selectedBuyerNationality)}
                originCountry={userProfile.originCountry}
                residenceCountry={userProfile.residingCountry}
                onOpenLogin={() => openAuthModal('login')}
                onOpenProfile={() => setCurrentView('dashboard')}
              />
            )}

            {/* TAB 4.9: CUSTOMISED FOR YOU (MATCHES PDF CHAPTER 18D) */}
            {activeTab === 'customised' && (
              <CountryCustomisedForYouTab
                country={country}
                selectedNationality={selectedBuyerNationality}
                onChangeNationality={setSelectedBuyerNationality}
                onOpenPdfModal={() => openDossierPdfPage(selectedBuyerNationality)}
                viewerId={currentUserId} savedPassportNationality={savedUserNationality}
                savedResidenceCountry={userProfile.residingCountry || userProfile.originCountry}
                isOwnerAdmin={isOwnerAdmin}
                isAuthenticated={isSignedInMember}
                countries={countries}
                onOpenDashboard={() => setCurrentView('dashboard')}
                onOpenSignIn={() => openAuthModal('login')}
              />
            )}

            {/* TAB 5: PRE-RETIREMENT FAQS & RELOCATION HURDLES */}
            {activeTab === 'faq' && (
              <div className="space-y-8">
                <CountryFaqHurdles
                  country={country}
                  onNavigateToHealthcare={() => setActiveTab('healthcare')}
                />
              </div>
            )}

            {/* TAB 7: DEMOGRAPHICS, DATING & NIGHTLIFE */}
            {activeTab === 'lifestyle' && (
              <div className="space-y-6">
                {/* Demographics Card */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 block mb-0.5">
                    Social Fabric &amp; Community Dynamics
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-violet-900 bg-clip-text text-transparent mb-1">
                    Demographics &amp; Social Atmosphere
                  </h2>
{country.id==='montenegro' && <Evidence ids={[25]}/> }
{country.id==='switzerland' && <SwissEvidence ids={["CH-12-01", "CH-12-02", "CH-12-03"]}/>}
{country.id==='austria' && <AustriaEvidence ids={[25]}/> }
                  <p className="text-xs text-slate-500 mb-6">
                    {['spain','portugal'].includes(country.id)?<>Eurostat, 1 January 2025 · <a className='underline' href='https://ec.europa.eu/eurostat/databrowser/view/demo_pjanind/default/table'>Median age</a> and <a className='underline' href='https://ec.europa.eu/eurostat/databrowser/view/demo_pjan/default/table'>population</a>. ReFIREly calculated both ratios. Social ratings are editorial.</>:isAT?<>Eurostat · 1 January 2025 · Age and sex structure. Social scores are editorial and cannot predict individual experiences.</>:<>Factual population metrics and local social dynamics for {country.name}.</>}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {populationGuide && edition ? <>
                      {populationGuide.cards.slice(0,2).map(card =>
                        <div className="rounded-2xl bg-indigo-50 p-4 text-sm leading-relaxed text-slate-700" key={card.title}>
                          <strong className="mb-2 block text-indigo-800">{card.title}</strong>{card.text}
                        </div>)}
                      <div className="rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-slate-700">
                        {edition.ratio == null ? populationGuide.cards[3].text : <>
                          <strong className="mb-2 block text-amber-900">{edition.ratio.toFixed(1)} women per 100 men</strong>
                          World Bank, 2024 · All ages. Population counts do not indicate relationship availability.
                        </>}
                      </div>
                    </> : <><motion.div
                      whileHover={{ y: -3 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-white border border-indigo-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-800 block">
                        Median National Age
                      </span>
                      <span className="font-mono tabular-nums text-2xl font-extrabold text-indigo-950 mt-1 block">
                        {country.demographics.medianAge} yrs
                      </span>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-violet-50/90 to-white border border-violet-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-violet-800 block">
                        Females per 100 Males
                      </span>
                      <span className="font-mono tabular-nums text-2xl font-extrabold text-violet-950 mt-1 block">
                        {sexRatio(country).toFixed(1)} : 100
                      </span>
                      <span className="text-[11px] text-violet-700 mt-0.5 block">
                        Ratio {(sexRatio(country) / 100).toFixed(2)} F : 1 M
                      </span>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-teal-50/90 to-white border border-teal-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 to-emerald-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800 block">
                        Youth Population (&lt;30)
                      </span>
                      <span className="font-mono tabular-nums text-2xl font-extrabold text-teal-950 mt-1 block">
                        {country.demographics.youngPopulationPercent}%
                      </span>
                    </motion.div></>}

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-amber-50/90 to-white border border-amber-200/80 shadow-2xs"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-rose-500" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                        {destination?'Social life':(indicator?.healthShare||edition)?'Dating and social life':'Dating Openness Score'}
                      </span>
                      <span className="font-mono tabular-nums text-2xl font-extrabold text-amber-950 mt-1 block">
                        {destination?life(country.id)?.dating:(indicator?.healthShare||edition)?'Local context':country.demographics.datingRating+' / 5'}
                      </span>
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-700">
                    <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-rose-50/50 via-white to-amber-50/40 border border-rose-200/70">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-400 to-amber-400" />
                      <strong className="text-slate-900 font-extrabold block mb-1">
                        Dating Culture Dynamics:
                      </strong>
                      <p className="leading-relaxed">{country.demographics.datingCultureSummary}</p>
                    </div>
                    <div className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-teal-50/50 via-white to-indigo-50/40 border border-teal-200/70">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 to-indigo-500" />
                      <strong className="text-slate-900 font-extrabold block mb-1">
                        Everyday Social Atmosphere:
                      </strong>
                      <p className="leading-relaxed">{country.demographics.socialAtmosphere}</p>
                    </div>
                  </div>
                </div>

                {/* Deep-Dive Dating Style, Partner Expectations, Normal vs Not Normal, Dos/Don'ts & Scam Protection */}
                <CountryLifestyleAndDatingSection country={country} />

                {/* Nightlife & Adult Entertainment Section (with discreet toggle) */}
                <details key={country.id}><summary className="font-bold cursor-pointer">I’m 18+ · Show local adult entertainment guidance</summary>
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-violet-600" />
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        Nightlife, Venues &amp; Adult Entertainment
                      </h3>
                      <span className="text-xs text-slate-500">
                        Editorial guidance. Confirm current local rules.
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        18+ guidance
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 mt-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/80 to-white border border-amber-200/80">
                        <span className="text-xs font-bold text-amber-800 block">
                          Evening &amp; Cultural Vibrancy
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 mt-1 block">
                          {country.adultEntertainment.nightlifeVibrancy}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-50/80 to-white border border-violet-200/80">
                        <span className="text-xs font-bold text-violet-800 block">
                          Regulatory Framework
                        </span>
                        <span className="text-xs font-bold text-slate-800 mt-1 block">
                          {edition?'Check local licensing':country.adultEntertainment.legalStatus}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-xs sm:text-sm text-slate-700 space-y-3">
                      <p className="leading-relaxed">{edition?'Check admission policies, service charges and transport home before entering a venue. Respect privacy and consent.':country.adultEntertainment.overview}</p>
                      <div>
                        <strong className="text-slate-900 block mb-1.5">
                          Key Entertainment Zones:
                        </strong>
                        <div className="flex flex-wrap gap-2">
                          {country.adultEntertainment.topVenuesOrDistricts.map((d, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/80 text-indigo-950 text-xs font-bold"
                            >
                              {d}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 border-t border-slate-200 pt-2.5">
                        <strong className="text-slate-800">Safety Guidance:</strong>{' '}
                        {country.adultEntertainment.safetyGuidance}
                      </p>
                    </div>
                  </div>
                </div>
                </details>
              </div>
            )}

            {/* TAB 8: EXPAT CITIES & COMMUNITY (COMBINED TOWNS, MENTORS, MEETUPS & FORUM) */}
            {(activeTab === 'community' || activeTab === 'cities') && (
              <div className="space-y-8">
                {/* Premier Expat Towns & Regions */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 block mb-0.5">
                    Regional Micro-Markets
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent mb-1">
                    Premier Expat Cities, Towns &amp; Regions in {country.name}
                  </h2>
{country.id==='montenegro' && <Evidence ids={[28]}/> }
{country.id==='switzerland' && <SwissEvidence ids={["CH-13-01", "CH-13-02", "CH-13-03"]}/>}
{country.id==='austria' && <AustriaEvidence ids={[28]}/> }
                  <p className="text-xs text-slate-500 mb-6">
                    {isCH?'Compare these three lake regions. Prices are illustrative household spending scenarios, not market quotes or ratings.':isAT?'Compare Vienna, Salzburg and Graz by transport, climate and daily routine. Check local groups before planning a visit.':`Explore the top retirement hubs across ${country.name}, from coastal beach havens to cultural mountain valleys, and connect with local residents below.`}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {country.topCities.map((city, idx) => {
                      const theme = TOWN_CARD_ACCENTS[idx % TOWN_CARD_ACCENTS.length];
                      return (
                        <motion.div
                          key={idx}
                          whileHover={{ y: -5 }}
                          transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                          className={`relative overflow-hidden p-5 rounded-2xl border bg-gradient-to-br ${theme.bg} ${theme.border} flex flex-col justify-between shadow-xs`}
                        >
                          <div
                            className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${theme.ribbon}`}
                          />
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5 pt-1">
                              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                                <span>{city.name}</span>
                              </h3>
                              <span
                                className={`font-mono tabular-nums text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${theme.badge}`}
                              >
                                ~${city.monthlyCostUSD}/mo
                              </span>
                            </div>
                            <p className="text-xs font-bold text-indigo-950 mb-2">{city.vibe}</p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {city.highlight}
                            </p>
                          </div>

                          <div className="mt-5 pt-3.5 border-t border-slate-200/70 flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-semibold">
                              Hub #{idx + 1} in {country.name}
                            </span>
                            <motion.button
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => {
                                if (!isAuthenticated) {
                                  openAuthModal('login');
                                  return;
                                }
                                startDmWithPeer(
                                  `Resident of ${city.name}`,
                                  country.name,
                                  city.name,
                                  `Hi! I saw ${city.name} on ReFirely and would love to ask about living there.`
                                );
                              }}
                              className={`px-3 py-1 rounded-lg bg-gradient-to-r ${theme.btn} text-white font-bold text-[11px] shadow-2xs cursor-pointer`}
                            >
                              Ask a Local →
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Local Reception, Foreigner Sentiment & Personalized Residence Corridor Card */}
                <CountryExpatReceptionCard
                  country={country}
                  isAuthenticated={isAuthenticated}
                  currentUserId={currentUserId}
                  residenceCountry={userProfile.residingCountry}
                  originCountry={userProfile.originCountry}
                  onOpenLogin={() => openAuthModal('login')}
                  onOpenProfile={() => setCurrentView('dashboard')}
                />

                {/* Direct Connect with Local Expats Box */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 block mb-0.5">
                        Direct Peer-to-Peer Mentorship
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent">
                        Connect with Fellow Retirees in {country.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Reach out directly for firsthand answers on leases, healthcare, and expat friendship circles.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    {localExpats.map((expat, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ y: -3 }}
                        transition={{ type: 'spring', stiffness: 340, damping: 24 }}
                        className="relative overflow-hidden p-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/30 to-teal-50/30 flex items-start justify-between gap-4 shadow-2xs"
                      >
                        <div
                          className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                            idx % 2 === 0
                              ? 'from-teal-400 via-emerald-500 to-indigo-500'
                              : 'from-indigo-500 via-violet-500 to-amber-500'
                          }`}
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                              {expat.name.charAt(0)}
                            </div>
                            <div>
                              <h4 className="text-sm font-extrabold text-slate-900">
                                {expat.name}
                              </h4>
                              <div className="flex items-center gap-2 text-[11px] text-indigo-700 font-semibold">
                                <span>{expat.city}</span>
                                <span aria-hidden="true">·</span>
                                <span>{expat.yearsInCountry}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed mt-3 italic">
                            "{expat.note}"
                          </p>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            if (!isAuthenticated) {
                              openAuthModal('login');
                              return;
                            }
                            startDmWithPeer(
                              expat.name,
                              country.name,
                              expat.city,
                              `Hello ${expat.name}! I am exploring retirement in ${country.name} and would love to ask your advice.`
                            );
                          }}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-500 via-indigo-600 to-amber-500 text-white font-bold text-xs transition-all shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Meetups in Country */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500" />
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-600" />
                      <span>Expat Meetups in {country.name}</span>
                    </h3>
                    <button
                      onClick={() => setCurrentView('meetups')}
                      className="text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
                    >
                      View All Platform Meetups →
                    </button>
                  </div>

                  {countryMeetups.length > 0 ? (
                    <div className="space-y-3">
                      {countryMeetups.map(meetup => (
                        <motion.div
                          key={meetup.id}
                          whileHover={{ y: -2 }}
                          className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-indigo-50/40 to-amber-50/30 border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-teal-400 via-indigo-500 to-amber-500" />
                          <div className="pl-2">
                            <div className="flex items-center gap-2 text-xs text-indigo-800 font-semibold mb-1">
                              <Calendar className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                {meetup.date} ({meetup.time})
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{meetup.city}</span>
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900">
                              {meetup.title}
                            </h4>
                            <p className="text-xs text-slate-600 mt-1">{meetup.location}</p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 pl-2 sm:pl-0">
                            <span className="text-xs font-mono tabular-nums font-bold text-indigo-900 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200/70">
                              {meetup.attendeesCount} attending
                            </span>
                            <motion.button
                              whileHover={{ scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => toggleRsvpMeetup(meetup.id)}
                              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                                meetup.isRsvped
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white'
                                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                              }`}
                            >
                              {meetup.isRsvped ? 'RSVP Confirmed ✓' : 'RSVP Free'}
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      No scheduled meetups in {country.name} this month. Visit the Expats &amp; Forum page to connect with peers or propose one!
                    </p>
                  )}
                </div>

                {/* Forum Discussions */}
                <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Discussion Threads on {country.name}
                    </h3>
                    <button
                      onClick={() => setCurrentView('community')}
                      className="text-xs font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
                    >
                      Explore Expats &amp; Forum →
                    </button>
                  </div>

                  {countryThreads.length > 0 ? (
                    <div className="space-y-3">
                      {countryThreads.map(thread => (
                        <motion.div
                          key={thread.id}
                          whileHover={{ y: -2 }}
                          onClick={() => setCurrentView('community')}
                          className="relative overflow-hidden p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-indigo-50/30 border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer"
                        >
                          <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-400 to-indigo-500" />
                          <div className="pl-2">
                            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-bold text-[10px] border border-indigo-200/70">
                                {thread.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-slate-700">
                                {thread.authorName}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{thread.createdAt}</span>
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900 hover:text-indigo-700">
                              {thread.title}
                            </h4>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                              {thread.content}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Be the first to start a discussion thread for {country.name}!
                    </p>
                  )}
                </div>
              </div>
            )}
            </>}
          </div>

        {/* Authoritative Dossier Data Collection & Verification Timestamp Footer */}
        <div className="mt-10 relative overflow-hidden bg-white rounded-2xl border border-indigo-200/80 p-5 shadow-2xs">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-extrabold">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isCH?'Selected Swiss facts reviewed · 2 January 2027':isAT?'Explore review · '+at.review:isME?'Explore updated '+me.contentDate+' · Full verification pending':<>Edition updated: {freshness.updated} · Last checked: {freshness.lastCollectedDate}</>}</span>
                </span>
                <span className="text-xs font-bold text-indigo-900 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200/80">
                  {(isME||isAT)?'Archive · '+freshness.auditCycle:freshness.auditCycle}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                <strong className="text-slate-900">Primary Statutory Sources:</strong> {freshness.primaryAuthority}.{' '}
                {isAT?'A quota slot, financial evidence and insurance are separate checks. Confirm the correct title with the Austrian authority before filing.':freshness.latestRegulatoryHighlight}
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                <strong className="text-slate-700">Update Policy:</strong> {freshness.updatePolicy}{' '}
                {destination?'Rankings compare the 15 featured destinations. Read the methodology for the indicators and their limits.':'Category scores are ReFIREly editorial estimates.'} Independent publication, unaffiliated with governments.
              </p>
              {/* Unified Global Numbered References & Official Rule Citations */}
              <div className="pt-3 mt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  {(isME||isAT)?'Original reference list · access dates apply to these sources only':'References & Official Rule Links'}
                </h4>
                <ol className="space-y-1.5 text-[11px] text-slate-600">
                  {dossierDetail.references.map(ref => (
                    <li
                      key={ref.num}
                      id={`ref-${ref.num}`}
                      className="scroll-mt-24 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 leading-relaxed"
                    >
                      <span className="font-mono font-extrabold text-indigo-800 shrink-0">
                        [{ref.num}]
                      </span>
                      <strong className="text-slate-800">{ref.domain}:</strong>
                      <span>{ref.title}</span>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-indigo-700 hover:text-indigo-900 font-semibold hover:underline"
                      >
                        <span>{ref.url.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      </a>
                      <span className="text-slate-400 font-mono text-[10px]">
                        (accessed {ref.accessed})
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
