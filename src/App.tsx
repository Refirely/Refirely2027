import { RelatedPlanning } from './launch50/Insights'
import {Interest} from './components/Campaigns';
import { CommerceContext } from './components/CommerceContext';
import { PricingPage } from './components/PricingPage';
import React, { Suspense, lazy, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { EditProfileModal } from './components/EditProfileModal';
import { FirebaseConnectionModal } from './components/FirebaseConnectionModal';
import { PublicProfileModal } from './components/PublicProfileModal';
import { ThailandInsiderBanner, getThailandBannerThemeForView } from './components/ThailandInsiderBanner';
import { MessageNotificationToast } from './components/MessageNotificationToast';
import { FeedbackWidget } from './components/FeedbackWidget';
import { FontThemeStudio } from './components/FontThemeStudio';
import { BrandLogo } from './components/BrandLogo';
import { BrandKitModal } from './components/BrandKitModal';
import { BadgeCodexModal } from './components/BadgeCodexModal';
import { ShareableFireCardModal } from './components/ShareableFireCardModal';
import { updatePageSeo, getCountryUrl, getViewUrl } from './utils/seo';
import {GuideArticle} from './launch50/Insights'
import {MeasurementChoice} from './components/MeasurementChoice';
import { initGoogleAnalytics, trackPageView } from './utils/analytics';
import { initGlobalRangeSliderFill, syncAllRangeInputs } from './utils/rangeSliderFill';
import {
  COMPLIANCE_BUSINESS_INFO,
  COMPLIANCE_PAGE_IDS,
  type CompliancePageId,
} from './data/complianceContent';
import { Download, Award } from 'lucide-react';

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await importer();
    } catch (err) {
      try {
        const now = Date.now();
        const last = Number(sessionStorage.getItem('refirely_chunk_reload_at') || '0');
        if (now - last > 12000) {
          sessionStorage.setItem('refirely_chunk_reload_at', String(now));
          const u = new URL(window.location.href);
          u.searchParams.set('_r', String(now));
          window.location.replace(u.toString());
          return new Promise<never>(() => {});
        }
      } catch {}
      throw err;
    }
  });
}

const DirectoryExplorer = lazyWithRetry(() =>
  import('./components/DirectoryExplorer').then(m => ({ default: m.DirectoryExplorer }))
);
const CountryDossier = lazyWithRetry(() =>
  import('./components/CountryDossier').then(m => ({ default: m.CountryDossier }))
);
const CountryDossierPdfPage = lazyWithRetry(() =>
  import('./components/CountryDossierPdfPage').then(m => ({ default: m.CountryDossierPdfPage }))
);
const DossiersStorefrontPage = lazyWithRetry(() =>
  import('./components/DossiersStorefrontPage').then(m => ({ default: m.DossiersStorefrontPage }))
);
const CompareStudio = lazyWithRetry(() =>
  import('./components/CompareStudio').then(m => ({ default: m.CompareStudio }))
);
const FireCalculatorPage = lazyWithRetry(() =>
  import('./components/FireCalculatorPage').then(m => ({ default: m.FireCalculatorPage }))
);
const ScoutHopPlanner = lazyWithRetry(() =>
  import('./components/ScoutHopPlanner').then(m => ({ default: m.ScoutHopPlanner }))
);
const VisaCheckPage = lazyWithRetry(() =>
  import('./components/VisaCheckPage').then(m => ({ default: m.VisaCheckPage }))
);
const DigitalPassportStudio = lazyWithRetry(() =>
  import('./components/DigitalPassportStudio').then(m => ({ default: m.DigitalPassportStudio }))
);
const CommunityHub = lazyWithRetry(() =>
  import('./components/CommunityHub').then(m => ({ default: m.CommunityHub }))
);
const MeetupsView = lazyWithRetry(() =>
  import('./components/MeetupsView').then(m => ({ default: m.MeetupsView }))
);
const DirectMessenger = lazyWithRetry(() =>
  import('./components/DirectMessenger').then(m => ({ default: m.DirectMessenger }))
);
const DirectMessagesAuthGate = lazyWithRetry(() =>
  import('./components/DirectMessagesAuthGate').then(m => ({ default: m.DirectMessagesAuthGate }))
);
const UserDashboard = lazyWithRetry(() =>
  import('./components/UserDashboard').then(m => ({ default: m.UserDashboard }))
);
const AdminDashboard = lazyWithRetry(() =>
  import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard }))
);
const PublicProfilePage = lazyWithRetry(() =>
  import('./components/PublicProfilePage').then(m => ({ default: m.PublicProfilePage }))
);
const BecomeMentorPage = lazyWithRetry(() =>
  import('./components/BecomeMentorPage').then(m => ({ default: m.BecomeMentorPage }))
);
const GlobalFreedomIqQuiz = lazyWithRetry(() =>
  import('./components/GlobalFreedomIqQuiz').then(m => ({ default: m.GlobalFreedomIqQuiz }))
);
const CompliancePage = lazyWithRetry(() =>
  import('./components/CompliancePage').then(m => ({ default: m.CompliancePage }))
);
const AndroidAppShell = lazyWithRetry(() =>
  import('./components/android/AndroidAppShell').then(m => ({ default: m.AndroidAppShell }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="min-h-[100svh] flex flex-col items-center justify-center p-8 text-center">
    <div className="w-8 h-8 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin mb-3" />
    <p className="text-xs font-semibold text-slate-600">Loading workspace...</p>
  </div>
);

const MainContent: React.FC = () => {
  const commerce = React.useContext(CommerceContext);
  const {
    currentView,
    selectedCountry,
    setCurrentView,
    countries,
    userProfile,
    isOwnerAdmin,
    toggleRole,
    navigateToCountry,
    pendingDossierNationality,
    isAuthenticated,
    currentUserId,
    currentPersona,
    isBadgeModalOpen,
    setIsBadgeModalOpen,
    openBadgeModal,
    badgeModalCategory,
    isShareFireCardModalOpen,
    shareFireCardData,
    closeShareFireCardModal,
    isAndroidApp,
    enterAndroidAppPreview,
    selectedPublicProfileId,
    pendingPublicProfileSlug,
    thailandMentorsEnabled,
    dossierStoreSettings,
  } = useApp();

  const [brandKitOpen, setBrandKitOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    initGoogleAnalytics();
    initGlobalRangeSliderFill();
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const mapsQuotaBanner = mapsQuotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  useEffect(() => {
    if(currentView!=='guide-article')updatePageSeo(currentView, selectedCountry, countries, currentPersona);
    requestAnimationFrame(() => syncAllRangeInputs());
  }, [currentView, selectedCountry, countries, currentPersona]);

  useEffect(() => {
    if(currentView!=='guide-article')updatePageSeo(currentView, selectedCountry, countries, currentPersona);
    const measure=()=>trackPageView(currentView,selectedCountry);
    measure();
    window.addEventListener('rf-measurement',measure);
    return ()=>window.removeEventListener('rf-measurement',measure);
  }, [currentView, selectedCountry?.id]);

  const handleSpaViewClick = (e: React.MouseEvent<HTMLAnchorElement>, view: typeof currentView) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSpaCountryClick = (e: React.MouseEvent<HTMLAnchorElement>, countryId: string) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateToCountry(countryId);
    }
  };

  if (isAndroidApp) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-950 overflow-x-hidden">
        {mapsQuotaBanner}
        <Suspense fallback={<ViewLoadingFallback />}>
          <AndroidAppShell />
        </Suspense>

        {/* Global Shared Modals & Notifications */}
        <MessageNotificationToast />
        <AuthModal />
        <EditProfileModal />
        <FirebaseConnectionModal />
        <PublicProfileModal />
        <BadgeCodexModal
          isOpen={isBadgeModalOpen}
          onClose={() => setIsBadgeModalOpen(false)}
          initialCategory={badgeModalCategory}
        />
        <ShareableFireCardModal
          isOpen={isShareFireCardModalOpen}
          onClose={closeShareFireCardModal}
          initialData={shareFireCardData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-indigo-50/15 to-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-950">
      {mapsQuotaBanner}

      {/* Top Bar (Follows 3-zone contract) */}
      <Navbar onOpenBrandKit={() => setBrandKitOpen(true)} />

      {/* Main Viewport Router with Smooth Page Transitions */}
      <div className="flex-1">
        <AppErrorBoundary key={`view-boundary-${currentView}-${selectedCountry?.id || ''}`}>
          <Suspense fallback={<ViewLoadingFallback />}>
            <AnimatePresence mode="wait">
              <motion.div
                key={
                  currentView === 'country-detail'
                    ? `country-${selectedCountry?.id}`
                    : currentView === 'dossier-pdf'
                    ? `dossier-pdf-${selectedCountry?.id}`
                    : currentView === 'public-profile'
                    ? `profile-${selectedPublicProfileId || pendingPublicProfileSlug || 'view'}`
                    : currentView
                }
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {currentView==='guide-article'&&<GuideArticle/>}
                {currentView === 'landing' && <LandingPage />}
                {currentView === 'explore' && <DirectoryExplorer />}
                {currentView === 'pricing' && <PricingPage waitlist={<Interest/>} tiers={dossierStoreSettings.pricingTiers} />}
                {currentView === 'dossiers' && <>{commerce?.storefront}<DossiersStorefrontPage /></>}
                {currentView === 'country-detail' &&
                  (selectedCountry ? <CountryDossier country={selectedCountry} /> : <DirectoryExplorer />)}
                {currentView === 'dossier-pdf' &&
                  (selectedCountry ? (
                    <CountryDossierPdfPage
                      country={selectedCountry}
                      initialBuyerNationality={pendingDossierNationality}
                    />
                  ) : (
                    <DirectoryExplorer />
                  ))}
                {currentView === 'compare' && <CompareStudio />}
                {currentView === 'fire-calculator' && <FireCalculatorPage />}
                {currentView === 'scout' && <ScoutHopPlanner />}
                {currentView === 'visa-check' && <VisaCheckPage />}
                {currentView === 'digital-passport' && <DigitalPassportStudio />}
                {currentView === 'community' && <CommunityHub />}
                {currentView === 'public-profile' && <PublicProfilePage />}
                {currentView === 'meetups' && <MeetupsView />}
                {currentView === 'iq-quiz' && <GlobalFreedomIqQuiz />}
                {currentView === 'messages' && (
                  isAuthenticated && currentUserId !== 'guest' ? (
                    <DirectMessenger />
                  ) : (
                    <DirectMessagesAuthGate />
                  )
                )}
                {isOwnerAdmin && (currentView==='admin'||currentView==='dashboard') && (
                  <section aria-label="Dashboard view" className="bg-slate-900 text-white flex flex-wrap gap-3 items-center justify-between px-6 py-3">
                    <div><strong>{currentView==='admin'?'Admin console':'Customer view'}</strong>
                      <p className="text-xs text-slate-200">Same account · {currentView==='admin'?'Manage orders and content':'Only your purchases and downloads'}</p></div>
                    <button type="button" className="rounded-xl bg-teal-200 text-slate-950 px-4 py-2 font-semibold hover:bg-teal-100"
                      onClick={()=>setCurrentView(currentView==='admin'?'dashboard':'admin')}>
                      {currentView==='admin'?'Switch to customer view':'Return to admin'}
                    </button>
                  </section>
                )}
                {currentView === 'dashboard' && <>{commerce?.dashboard}<UserDashboard dossierData={commerce?.data} /></>}
                {currentView === 'become-a-mentor' && (
                  thailandMentorsEnabled ? (
                    <BecomeMentorPage />
                  ) : isOwnerAdmin ? (
                    <div className="space-y-4">
                      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs font-bold text-amber-950">
                        Admin Preview Mode — Founding Thailand Insiders is currently <span className="underline">ON HOLD</span> and hidden from live website visitors. Enable it anytime from Admin Dashboard → Thailand Mentor Apps.
                      </div>
                      <BecomeMentorPage />
                    </div>
                  ) : (
                    <LandingPage />
                  )
                )}
                {COMPLIANCE_PAGE_IDS.includes(currentView as CompliancePageId) && (
                  <CompliancePage
                    pageId={currentView as CompliancePageId}
                    onNavigate={targetId => {
                      setCurrentView(targetId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onBackHome={() => {
                      setCurrentView('landing');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                )}
                {currentView === 'admin' && (
                  isOwnerAdmin ? (
                    <AdminDashboard onOpenBrandKit={() => setBrandKitOpen(true)} />
                  ) : (
                    <LandingPage />
                  )
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </AppErrorBoundary>

        {/* Site-wide Founding Thailand Insider Banner (themed to each individual page) */}
        {thailandMentorsEnabled &&
          currentView !== 'landing' &&
          currentView !== 'community' &&
          currentView !== 'become-a-mentor' &&
          currentView !== 'admin' &&
          currentView !== 'dossier-pdf' &&
          currentView !== 'pricing' &&
          currentView !== 'dossiers' &&
          !COMPLIANCE_PAGE_IDS.includes(currentView as CompliancePageId) &&
          !(currentView === 'country-detail' && selectedCountry?.id === 'thailand') && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
              <ThailandInsiderBanner
                theme={getThailandBannerThemeForView(currentView, selectedCountry?.id)}
                compact
              />
            </div>
          )}
      </div>

      {/* Global In-App Notifications Toast */}
      <MessageNotificationToast />

      {/* Global Auth, Profile & Brand Kit Modals */}
      <AuthModal />
      <EditProfileModal />
      <FirebaseConnectionModal />
      <BrandKitModal isOpen={brandKitOpen} onClose={() => setBrandKitOpen(false)} />
      <FeedbackWidget />
      <FontThemeStudio />
      <BadgeCodexModal
        isOpen={isBadgeModalOpen}
        onClose={() => setIsBadgeModalOpen(false)}
        initialCategory={badgeModalCategory}
      />
      <ShareableFireCardModal
        isOpen={isShareFireCardModalOpen}
        onClose={closeShareFireCardModal}
        initialData={shareFireCardData}
      />

      {typeof window !== "undefined" && <RelatedPlanning path={window.location.pathname} />}
      {/* Multi-Colored Elegant Footer */}
      <footer className="relative bg-white text-slate-600 border-t border-indigo-100 text-xs py-12 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-indigo-500 via-50% to-amber-500" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-100">
            
            {/* Col 1: Wordmark & Purpose */}
            <div className="space-y-3 sm:col-span-2 lg:col-span-1">
              <a
                href={getViewUrl(isOwnerAdmin ? 'admin' : 'landing')}
                onClick={(e) => handleSpaViewClick(e, isOwnerAdmin ? 'admin' : 'landing')}
                className="inline-flex items-center focus:outline-none group"
                aria-label="ReFIREly Home"
              >
                <BrandLogo variant="full" size="md" showTagline />
              </a>
              <p className="text-slate-500 text-xs leading-relaxed">
                Independent relocation research, interactive planning tools, and digital country dossiers for retirees and remote professionals worldwide.
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Support:{' '}
                <a
                  href={`mailto:${COMPLIANCE_BUSINESS_INFO.supportEmail}`}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  {COMPLIANCE_BUSINESS_INFO.supportEmail}
                </a>
                <br />
                Phone / WhatsApp:{' '}
                <a
                  href={COMPLIANCE_BUSINESS_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-slate-700 hover:text-emerald-700 hover:underline"
                >
                  {COMPLIANCE_BUSINESS_INFO.supportPhoneDisplay}
                </a>
              </p>
            </div>

            {/* Col 2: Top Havens */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 block mb-2 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                <span>Top Havens</span>
              </span>
              <ul className="space-y-1.5">
                <li><a href={getCountryUrl('portugal')} onClick={(e) => handleSpaCountryClick(e, 'portugal')} className="hover:text-orange-600 hover:underline transition-colors">Portugal (D7 / Algarve)</a></li>
                <li><a href={getCountryUrl('spain')} onClick={(e) => handleSpaCountryClick(e, 'spain')} className="hover:text-orange-600 hover:underline transition-colors">Spain (Costa del Sol)</a></li>
                <li><a href={getCountryUrl('thailand')} onClick={(e) => handleSpaCountryClick(e, 'thailand')} className="hover:text-orange-600 hover:underline transition-colors">Thailand (Chiang Mai)</a></li>
                <li><a href={getCountryUrl('costa-rica')} onClick={(e) => handleSpaCountryClick(e, 'costa-rica')} className="hover:text-orange-600 hover:underline transition-colors">Costa Rica (Central Valley)</a></li>
                <li><a href={getCountryUrl('panama')} onClick={(e) => handleSpaCountryClick(e, 'panama')} className="hover:text-orange-600 hover:underline transition-colors">Panama (Boquete)</a></li>
              </ul>
            </div>

            {/* Col 3: Explore & Community */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 block mb-2 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                <span>Explore</span>
              </span>
              <ul className="space-y-1.5">
                <li><a href={getViewUrl('explore')} onClick={(e) => handleSpaViewClick(e, 'explore')} className="hover:text-orange-600 hover:underline transition-colors">Haven Directory &amp; Filters</a></li>
                <li><a href={getViewUrl('pricing')} onClick={(e) => handleSpaViewClick(e, 'pricing')} className="hover:text-indigo-600 hover:underline">Pricing &amp; Membership</a></li>
                <li><a href="/guides" className="hover:text-indigo-700">Planning guides &amp; rankings</a></li>
                <li><a href={getViewUrl('dossiers')} onClick={(e) => handleSpaViewClick(e, 'dossiers')} className="hover:text-indigo-600 hover:underline transition-colors font-semibold text-indigo-700">Country Dossiers Store</a></li>
                <li><a href={getViewUrl('compare')} onClick={(e) => handleSpaViewClick(e, 'compare')} className="hover:text-orange-600 hover:underline transition-colors">Side-by-Side Compare Matrix</a></li>
                <li><a href={getViewUrl('fire-calculator')} onClick={(e) => handleSpaViewClick(e, 'fire-calculator')} className="hover:text-orange-600 hover:underline transition-colors font-semibold text-orange-700">FIRE &amp; Geo-Arbitrage Calculator</a></li>
                <li><a href={getViewUrl('scout')} onClick={(e) => handleSpaViewClick(e, 'scout')} className="hover:text-indigo-600 hover:underline transition-colors font-semibold text-indigo-700">Scout &amp; Hop Trip Planner</a></li>
                <li><a href={getViewUrl('visa-check')} onClick={(e) => handleSpaViewClick(e, 'visa-check')} className="hover:text-teal-700 hover:underline transition-colors font-semibold text-teal-700">Global Visa Check</a></li>
                <li><a href={getViewUrl('iq-quiz')} onClick={(e) => handleSpaViewClick(e, 'iq-quiz')} className="hover:text-indigo-700 hover:underline transition-colors">Global Freedom IQ Quiz</a></li>
                <li><a href={getViewUrl('digital-passport')} onClick={(e) => handleSpaViewClick(e, 'digital-passport')} className="hover:text-rose-600 hover:underline transition-colors">Digital Passport Studio</a></li>
                <li><a href={getViewUrl('community')} onClick={(e) => handleSpaViewClick(e, 'community')} className="hover:text-orange-600 hover:underline transition-colors">Expats &amp; Discussion Forum</a></li>
                <li><a href={getViewUrl('meetups')} onClick={(e) => handleSpaViewClick(e, 'meetups')} className="hover:text-orange-600 hover:underline transition-colors">Meetups &amp; Expat Socials</a></li>
                <li><a href={getViewUrl('messages')} onClick={(e) => handleSpaViewClick(e, 'messages')} className="hover:text-orange-600 hover:underline transition-colors">Direct Member Messaging</a></li>
                {isAuthenticated && !isOwnerAdmin && (
                  <li><a href={getViewUrl('dashboard')} onClick={(e) => handleSpaViewClick(e, 'dashboard')} className="hover:text-orange-600 hover:underline transition-colors">My Dashboard &amp; Checklist</a></li>
                )}
              </ul>
            </div>

            {/* Col 4: Company */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 block mb-2 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-600" />
                <span>Company</span>
              </span>
              <ul className="space-y-1.5">
                <li><a href={getViewUrl('about')} onClick={(e) => handleSpaViewClick(e, 'about')} className="hover:text-indigo-700 hover:underline transition-colors">About Us</a></li>
                <li><a href={getViewUrl('contact')} onClick={(e) => handleSpaViewClick(e, 'contact')} className="hover:text-indigo-700 hover:underline transition-colors">Contact Us</a></li>
                <li><a href={getViewUrl('methodology')} onClick={(e) => handleSpaViewClick(e, 'methodology')} className="hover:text-indigo-700 hover:underline transition-colors">Data Sources &amp; Methodology</a></li>
                {thailandMentorsEnabled && (
                  <li><a href={getViewUrl('become-a-mentor')} onClick={(e) => handleSpaViewClick(e, 'become-a-mentor')} className="hover:text-emerald-700 hover:underline transition-colors font-semibold text-emerald-700">Become a Thailand Insider</a></li>
                )}
                <li>
                  <button
                    onClick={() => openBadgeModal('all')}
                    className="hover:text-amber-600 hover:underline transition-colors flex items-center gap-1.5 font-semibold text-amber-700 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>Expat Badges &amp; Honors</span>
                  </button>
                </li>
              </ul>
              {isOwnerAdmin && (
                <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Active Role:</span>
                    <span className="font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                      Admin
                    </span>
                  </div>
                  <button
                    onClick={() => setBrandKitOpen(true)}
                    className="w-full py-1.5 px-2 text-center text-[11px] font-bold rounded-lg bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 text-white hover:from-indigo-700 hover:to-teal-700 transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>4K Brand Kit</span>
                  </button>
                </div>
              )}
            </div>

            {/* Col 5: Legal */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 block mb-2 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                <span>Legal</span>
              </span>
              <ul className="space-y-1.5">
                <li><a href={getViewUrl('terms')} onClick={(e) => handleSpaViewClick(e, 'terms')} className="hover:text-indigo-700 hover:underline transition-colors">Terms &amp; Conditions</a></li>
                <li><a href={getViewUrl('privacy')} onClick={(e) => handleSpaViewClick(e, 'privacy')} className="hover:text-indigo-700 hover:underline transition-colors">Privacy Policy</a></li>
                <li><a href={getViewUrl('refund-policy')} onClick={(e) => handleSpaViewClick(e, 'refund-policy')} className="hover:text-indigo-700 hover:underline transition-colors">Refund &amp; Cancellation Policy</a></li>
                <li><a href={getViewUrl('delivery-policy')} onClick={(e) => handleSpaViewClick(e, 'delivery-policy')} className="hover:text-indigo-700 hover:underline transition-colors">Digital Delivery Policy</a></li>
                <li><a href={getViewUrl('disclaimer')} onClick={(e) => handleSpaViewClick(e, 'disclaimer')} className="hover:text-indigo-700 hover:underline transition-colors">Disclaimer</a></li>
                <li><MeasurementChoice inline={import.meta.env.VITE_INDIA_ACCESS==="true" && currentView==="dashboard" && !isAuthenticated}/></li>
                <li><a href={getViewUrl('cookie-policy')} onClick={(e) => handleSpaViewClick(e, 'cookie-policy')} className="hover:text-indigo-700 hover:underline transition-colors">Cookie Policy</a></li>
              </ul>
              <p className="text-[11px] text-slate-500 leading-relaxed pt-2">
                General information only — not legal, tax, financial, or immigration advice.
              </p>
            </div>

          </div>

          {/* Crawlable Global Retirement Dossiers Index (SEO Sitemap Links) */}
          <nav aria-label="Global Retirement Havens Directory" className="py-6 border-b border-slate-100">
            <span className="font-bold text-slate-800 block mb-3 uppercase tracking-wider text-[10px]">
              Global Retirement &amp; FIRE Dossiers (Direct Country Links)
            </span>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
              {[...countries]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((c) => (
                  <a
                    key={c.id}
                    href={getCountryUrl(c.id)}
                    onClick={(e) => handleSpaCountryClick(e, c.id)}
                    className={`hover:text-orange-600 hover:underline transition-colors ${
                      currentView === 'country-detail' && selectedCountry?.id === c.id
                        ? 'text-orange-600 font-bold'
                        : ''
                    }`}
                  >
                    {c.name}
                  </a>
                ))}
            </div>
          </nav>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
            <span>© 2026 ReFIREly · Operated by {COMPLIANCE_BUSINESS_INFO.legalProprietor} (India). All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-3">
              {(isOwnerAdmin ||
                userProfile.role === 'admin' ||
                (typeof window !== 'undefined' &&
                  (window.location.hostname.includes('run.app') ||
                    window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1'))) && (
                <>
                  <button
                    type="button"
                    onClick={enterAndroidAppPreview}
                    className="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    title="Switch to Native Android App UI Mode (?app=android) — Preview & Admin Only"
                  >
                    <span>📱 Android App Mode</span>
                  </button>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <button
                onClick={() => openBadgeModal('all')}
                className="text-amber-600 hover:text-amber-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Award className="w-3 h-3 text-amber-500" />
                <span>Expat Badges &amp; Honors</span>
              </button>
              <span aria-hidden="true">·</span>
              <span className="text-orange-600 font-medium">Verified Immigration Standards</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">Direct Expat Connections</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('ReFIREly UI boundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const resetLocalCacheAndReload = () => {
        try {
          Object.keys(localStorage).forEach((k) => {
            if (k.startsWith('refirely_') || k.startsWith('havenroute_')) {
              localStorage.removeItem(k);
            }
          });
        } catch {}
        try {
          sessionStorage.clear();
        } catch {}
        window.location.replace('/');
      };
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-indigo-200 p-8 shadow-lg text-center space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Something went wrong loading this view</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your cloud account and saved data are safe. Click below to restore this page or refresh your local cache.
            </p>
            {this.state.errorMessage && (
              <p className="text-[11px] text-slate-500 bg-slate-100 rounded-xl px-3 py-2 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Retry View
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={resetLocalCacheAndReload}
                className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App({ Integration = React.Fragment }: { Integration?: React.ComponentType<React.PropsWithChildren> } = {}) {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <Integration><MainContent /></Integration>
      </AppProvider>
    </AppErrorBoundary>
  );
}
