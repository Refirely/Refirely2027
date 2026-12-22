import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  Country, UserProfile, CommunityThread, ExpatMeetup, DirectMessageThread, 
  RelocationChecklistTask, Region, ClimateCategory, VisitedCountry, KnownLanguage, 
  UserAccount, CountryJournalEntry, InterestLevel, UserFinancialPortfolio, SortByType,
  InAppMessageNotification, FeedbackReport, FeedbackType, FeedbackStatus, FeedbackPriority,
  FireNumbersRating, DossierDownloadRecord, Persona, BadgeCategory,
  CommunityMemberRole, UserSocialToggles
} from '../types';
import type { ShareFireCardPayload } from '../components/ShareableFireCardModal';
import { INITIAL_COUNTRIES } from '../data/countries';
import { getCountryTravelLeisureScore } from '../data/countryTravelMobility';
import { getCountryNomadProfile } from '../data/countryNomadProfiles';
import { INITIAL_THREADS, INITIAL_MEETUPS, INITIAL_DM_THREADS, INITIAL_CHECKLIST } from '../data/community';
import { DEFAULT_ACCOUNTS, DEFAULT_FINANCIAL_PORTFOLIO, GUEST_PROFILE, isPublicMemberAccount } from '../data/userAccounts';
import { INITIAL_JOURNAL_ENTRIES } from '../data/initialJournal';
import { INITIAL_FEEDBACK_REPORTS } from '../data/seedFeedback';
import { INITIAL_DOSSIER_DOWNLOADS } from '../data/seedDossierDownloads';
import { playNotificationChime } from '../utils/audioNotification';
import { parseUrlToRoute, getViewUrl, getPublicProfileUrl, updatePublicProfileSeo } from '../utils/seo';
import { checkIsAndroidApp } from '../utils/platform';
import { matchesContinentFilter } from '../utils/continents';
import { trackAnalyticsEvent, trackSignupConversion } from '../utils/analytics';
import {
  DEFAULT_PUBLIC_MEMBER_BIO,
  containsEmailAddress,
  sanitizePublicBio,
  sanitizePublicHandle,
} from '../utils/privacySanitizer';
import {
  loadUserDmThreads,
  saveUserDmThreads,
  dispatchMessageToRecipient,
  popPendingNotificationForUser,
  sortDmThreadsByLatest
} from '../utils/messagingMultiUser';
import {
  FreedomQuizState,
  clearFreedomQuizState,
  clearPendingFreedomQuizHydration,
  hasPendingFreedomQuizHydration,
  hydrateUserProfileFromFreedomQuiz,
  loadFreedomQuizState,
  normalizeFreedomQuizState,
  pickNewestFreedomQuizState,
  saveFreedomQuizState,
} from '../utils/freedomMapQuiz';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  getAdditionalUserInfo,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, getDocFromServer, setDoc, updateDoc, getDocs, deleteDoc, deleteField, collection, onSnapshot } from 'firebase/firestore';

export type AppView = 
  | 'landing'
  | 'explore' 
  | 'country-detail' 
  | 'compare' 
  | 'fire-calculator'
  | 'scout'
  | 'visa-check'
  | 'digital-passport'
  | 'community' 
  | 'public-profile'
  | 'meetups' 
  | 'messages' 
  | 'dashboard' 
  | 'become-a-mentor'
  | 'iq-quiz'
  | 'admin';

export interface AuthModalPrompt {
  badge?: string;
  title: string;
  subtitle: string;
  perks?: string[];
  ctaLabel?: string;
  countryName?: string;
  pageCount?: number;
}

export interface AuthSuccessSession {
  userId: string;
  userProfile: UserProfile;
  isAuthenticated: boolean;
  journalEntries: Record<string, CountryJournalEntry>;
}

interface AppContextType {
  // Navigation & View
  isAndroidApp: boolean;
  enterAndroidAppPreview: () => void;
  exitAndroidAppPreview: () => void;
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  activeCountryId: string;
  setActiveCountryId: (id: string) => void;
  navigateToCountry: (id: string) => void;

  // Data & Countries
  countries: Country[];
  selectedCountry: Country | undefined;
  updateCountry: (country: Country) => void;
  addCountry: (country: Country) => void;
  deleteCountry: (id: string) => void;

  // Authentication & Registered Accounts
  isAuthenticated: boolean;
  currentUserId: string;
  registeredAccounts: UserAccount[];
  login: (identifier: string, password?: string) => { success: boolean; error?: string };
  signup: (data: {
    customUserId?: string;
    name: string;
    email: string;
    password?: string;
    originCountry?: string;
    residingCountry?: string;
    originCity?: string;
    targetCountry?: string;
    retirementTimelineYear?: number;
    monthlyBudgetUSD?: number;
    preferredClimate?: ClimateCategory | 'Any';
    relocationStatus?: 'Exploring Options' | 'Scouting In-Person' | 'Visa In-Progress' | 'Relocated & Settled' | 'Early Retired (FIRE)';
    occupationOrBackground?: string;
    communityRole?: CommunityMemberRole;
    socialToggles?: UserSocialToggles;
    bio?: string;
    aboutMe?: string;
    avatarUrl?: string;
    interests?: string[];
    languagesKnown?: KnownLanguage[];
    travelHistory?: VisitedCountry[];
    skipAnalytics?: boolean;
  }) => { success: boolean; error?: string; createdUserId?: string };
  logout: () => void;
  switchAccount: (userId: string) => void;
  deleteUserAccount: (userId: string) => Promise<{ success: boolean; error?: string }>;
  deleteAllTestAccounts: () => Promise<{ success: boolean; deletedCount: number }>;
  adminUpdateUserAccount: (updatedAccount: UserAccount) => Promise<void>;
  refreshRegisteredUsersFromCloud: () => Promise<{ success: boolean; count: number; error?: string }>;

  // Modals for Auth, Profile & Firebase Cloud Connection
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalTab: 'login' | 'signup';
  setAuthModalTab: (tab: 'login' | 'signup') => void;
  authModalPrompt: AuthModalPrompt | null;
  openAuthModal: (
    tab?: 'login' | 'signup',
    prompt?: AuthModalPrompt,
    onSuccess?: (session: AuthSuccessSession) => void
  ) => void;
  completeAuthModalSuccess: () => void;

  isFirebaseModalOpen: boolean;
  setIsFirebaseModalOpen: (open: boolean) => void;
  openFirebaseModal: () => void;

  isEditProfileOpen: boolean;
  setIsEditProfileOpen: (open: boolean) => void;
  editProfileInitialTab: 'about' | 'picture' | 'finances' | 'travel' | 'languages' | 'interests';
  setEditProfileInitialTab: (tab: 'about' | 'picture' | 'finances' | 'travel' | 'languages' | 'interests') => void;
  openEditProfile: (tab?: 'about' | 'picture' | 'finances' | 'travel' | 'languages' | 'interests') => void;

  // Badges & Honors
  isBadgeModalOpen: boolean;
  setIsBadgeModalOpen: (open: boolean) => void;
  openBadgeModal: (category?: BadgeCategory | 'all' | 'user') => void;
  badgeModalCategory: BadgeCategory | 'all' | 'user';
  setBadgeModalCategory: (cat: BadgeCategory | 'all' | 'user') => void;
  earlyPioneerThreshold: number;
  updateEarlyPioneerThreshold: (newThreshold: number) => Promise<{ success: boolean; error?: string }>;
  thailandMentorsEnabled: boolean;
  updateThailandMentorsEnabled: (enabled: boolean) => Promise<{ success: boolean; error?: string }>;

  // Shareable FIRE Badge & Freedom Card Generator Modal
  isShareFireCardModalOpen: boolean;
  shareFireCardData: ShareFireCardPayload | null;
  openShareFireCardModal: (data?: ShareFireCardPayload) => void;
  closeShareFireCardModal: () => void;

  // Public Member Profiles (Strictly Non-Admin Registered Users)
  publicMemberAccounts: UserAccount[];
  selectedPublicProfileId: string | null;
  selectedPublicProfileAccount: UserAccount | null;
  pendingPublicProfileSlug: string | null;
  isResolvingPublicProfile: boolean;
  previousViewBeforeProfile: AppView;
  openPublicProfile: (identifier: string) => boolean;
  closePublicProfile: () => void;

  // Role & User
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  isOwnerAdmin: boolean;
  toggleRole: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  updateFinances: (finances: Partial<UserFinancialPortfolio>) => void;
  saveFreedomMapQuiz: (quizState: FreedomQuizState, options?: { immediate?: boolean }) => void;

  // Travel History, Languages, Interests actions
  addVisitedCountry: (entry: Omit<VisitedCountry, 'id'>) => void;
  updateVisitedCountry: (id: string, entry: Partial<VisitedCountry>) => void;
  removeVisitedCountry: (id: string) => void;

  addLanguage: (entry: Omit<KnownLanguage, 'id'>) => void;
  removeLanguage: (id: string) => void;

  toggleInterest: (interest: string) => void;

  // Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedRegion: string;
  setSelectedRegion: (region: string) => void;
  budgetMax: number;
  setBudgetMax: (budget: number) => void;
  selectedClimate: string;
  setSelectedClimate: (climate: string) => void;
  visaDifficultyMax: number;
  setVisaDifficultyMax: (difficulty: number) => void;
  visaIncomeMax: number;
  setVisaIncomeMax: (income: number) => void;
  discreetLifestyleEnabled: boolean;
  setDiscreetLifestyleEnabled: (enabled: boolean) => void;
  currentPersona: Persona;
  setCurrentPersona: (persona: Persona) => void;
  sortBy: SortByType;
  setSortBy: (sort: SortByType) => void;
  resetFilters: () => void;
  filteredCountries: Country[];

  // Saved / Compare / Ignore
  savedCountryIds: string[];
  toggleSaveCountry: (id: string) => void;
  isCountrySaved: (id: string) => boolean;
  ignoredCountryIds: string[];
  toggleIgnoreCountry: (id: string) => void;
  isCountryIgnored: (id: string) => boolean;
  restoreCountry: (id: string) => void;
  comparedCountryIds: string[];
  toggleCompareCountry: (id: string) => void;
  replaceCompareCountry: (oldId: string, newId: string) => void;
  isCountryCompared: (id: string) => boolean;
  clearComparedCountries: () => void;

  // Relocation Checklist
  checklist: RelocationChecklistTask[];
  toggleChecklistTask: (id: string) => void;
  addChecklistTask: (task: Omit<RelocationChecklistTask, 'id' | 'completed'>) => void;

  // Community & Social
  threads: CommunityThread[];
  addThread: (thread: Omit<CommunityThread, 'id' | 'createdAt' | 'upvotes' | 'comments'>) => void;
  addComment: (threadId: string, text: string) => void;
  toggleUpvoteThread: (threadId: string) => void;
  deleteThread: (threadId: string) => void;
  togglePinThread: (threadId: string) => void;

  // Meetups
  meetups: ExpatMeetup[];
  toggleRsvpMeetup: (meetupId: string) => void;
  addMeetup: (meetup: Omit<ExpatMeetup, 'id' | 'attendeesCount' | 'isRsvped'>) => void;
  deleteMeetup: (meetupId: string) => void;

  // Direct Messages & Notification Mechanism
  dmThreads: DirectMessageThread[];
  activeDmThreadId: string | null;
  setActiveDmThreadId: (id: string | null) => void;
  sendMessage: (threadId: string, text: string) => void;
  startDmWithPeer: (
    peerName: string,
    peerCountry: string,
    peerCity: string,
    initialNote?: string,
    peerOptions?: {
      peerAvatar?: string;
      peerStatus?: string;
      peerUserId?: string;
      stayOnCurrentView?: boolean;
    }
  ) => string;
  totalUnreadDms: number;
  markThreadAsRead: (threadId: string) => void;
  markAllThreadsAsRead: () => void;
  incomingNotification: InAppMessageNotification | null;
  dismissNotification: () => void;
  enablePeerAutoReplies: boolean;
  setEnablePeerAutoReplies: (enabled: boolean) => void;
  notificationSoundEnabled: boolean;
  setNotificationSoundEnabled: (enabled: boolean) => void;
  openChatThread: (threadId: string) => void;
  simulateIncomingPeerMessage: (threadId?: string, customText?: string) => void;

  // Country Journal & Interest Level Tracking
  journalEntries: Record<string, CountryJournalEntry>;
  getJournalEntry: (countryId: string) => CountryJournalEntry | undefined;
  saveJournalEntry: (entry: {
    countryId: string;
    countryName: string;
    countryFlag: string;
    interestLevel: InterestLevel;
    privateNotes: string;
    tags?: string[];
    scoutingTimeline?: string;
    personalBudgetEstimateUSD?: number;
    visitedBefore?: boolean;
    isFavorited?: boolean;
  }) => Promise<{ success: boolean; error?: string }>;
  deleteJournalEntry: (countryId: string) => Promise<{ success: boolean; error?: string }>;

  // Feedback & Bug Reports
  feedbackReports: FeedbackReport[];
  submitFeedbackReport: (
    data: Omit<FeedbackReport, 'id' | 'createdAt' | 'status'>
  ) => Promise<{ success: boolean; id?: string; error?: string }>;
  updateFeedbackStatus: (
    id: string,
    status: FeedbackStatus,
    adminNotes?: string,
    priority?: FeedbackPriority
  ) => Promise<{ success: boolean; error?: string }>;
  deleteFeedbackReport: (id: string) => Promise<{ success: boolean; error?: string }>;
  deleteAllTestFeedbacks: () => Promise<{ success: boolean; deletedCount: number }>;
  isFeedbackModalOpen: boolean;
  setIsFeedbackModalOpen: (open: boolean) => void;
  feedbackInitialType: FeedbackType;
  openFeedbackModal: (initialType?: FeedbackType) => void;
  closeFeedbackModal: () => void;

  // Dossier Downloads Tracking & Analytics
  dossierDownloads: DossierDownloadRecord[];
  trackDossierDownload: (countryId: string, countryName: string, exportFormat?: string) => void;
  clearAllDossierDownloads: () => void;

  // Firebase Auth & Cloud Sync
  firebaseUser: FirebaseUser | null;
  isFirebaseConnected: boolean;
  isFirebaseSyncing: boolean;
  lastCloudSyncTime: string | null;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  syncAllAccountsToCloud: () => Promise<{ success: boolean; syncedCount: number; error?: string }>;
  resetCloudAndLocalState: () => Promise<{ success: boolean; message: string }>;
  testFirestoreConnection: () => Promise<{ connected: boolean; latencyMs: number; message: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'refirely_app_state_v1';

function safeStorageGet(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, value);
  } catch {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(`${LOCAL_STORAGE_KEY}_countries`);
        window.localStorage.removeItem('havenroute_app_state_v1_countries');
        window.localStorage.setItem(key, value);
      }
    } catch {}
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const COUNTRIES_DATA_REVISION = '2026-12-22-global-dossier-v5';

  // Load initial state with local storage fallback, ensuring newly added & revised INITIAL_COUNTRIES are always refreshed
  const [countries, setCountries] = useState<Country[]>(() => {
    try {
      const savedRev = safeStorageGet(`${LOCAL_STORAGE_KEY}_countries_rev`);
      const saved =
        safeStorageGet(`${LOCAL_STORAGE_KEY}_countries`) ||
        safeStorageGet('havenroute_app_state_v1_countries');
      if (saved) {
        const parsed: Country[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const isCurrentRevision = savedRev === COUNTRIES_DATA_REVISION;
          const savedMap = new Map(parsed.filter(c => c && c.id).map(c => [c.id, c]));
          const merged = isCurrentRevision
            ? INITIAL_COUNTRIES.map(initCountry => {
            const savedC = savedMap.get(initCountry.id);
            if (!savedC) return initCountry;
            return {
              ...initCountry,
              ...savedC,
              costOfLiving: {
                ...initCountry.costOfLiving,
                ...(savedC.costOfLiving || {}),
              },
              visa: {
                ...initCountry.visa,
                ...(savedC.visa || {}),
              },
              lifestyle: {
                ...initCountry.lifestyle,
                ...(savedC.lifestyle || {}),
              },
              climate: {
                ...initCountry.climate,
                ...(savedC.climate || {}),
              },
              adultEntertainment: {
                ...initCountry.adultEntertainment,
                ...(savedC.adultEntertainment || {}),
              },
              demographics: {
                ...initCountry.demographics,
                ...(savedC.demographics || {}),
                femalesPer100Males:
                  savedC.demographics?.femalesPer100Males ?? initCountry.demographics.femalesPer100Males,
              },
              topCities:
                Array.isArray(savedC.topCities) && savedC.topCities.length > 0
                  ? savedC.topCities
                  : initCountry.topCities,
              pros:
                Array.isArray(savedC.pros) && savedC.pros.length > 0
                  ? savedC.pros
                  : initCountry.pros,
              cons:
                Array.isArray(savedC.cons) && savedC.cons.length > 0
                  ? savedC.cons
                  : initCountry.cons,
            };
          })
            : INITIAL_COUNTRIES;
          const customAdded = parsed
            .filter(
              c =>
                c &&
                c.id &&
                c.name &&
                c.costOfLiving &&
                c.visa &&
                c.lifestyle &&
                !INITIAL_COUNTRIES.some(initC => initC.id === c.id)
            )
            .map(c => ({
              ...c,
              demographics: {
                ...c.demographics,
                femalesPer100Males: c.demographics?.femalesPer100Males ?? 100.0,
              },
            }));
          return [...customAdded, ...merged];
        }
      }
      return INITIAL_COUNTRIES;
    } catch {
      return INITIAL_COUNTRIES;
    }
  });

  const initialRoute = React.useMemo(() => parseUrlToRoute(countries), []);
  const [currentView, setCurrentView] = useState<AppView>(() => {
    try {
      if (initialRoute.view === 'public-profile' && initialRoute.profileSlug) {
        return 'public-profile';
      }
      if (typeof window !== 'undefined') {
        const initParams = new URLSearchParams(window.location.search);
        if (
          initParams.has('p') ||
          initParams.has('sharedPassport') ||
          initParams.has('passportShare')
        ) {
          return 'digital-passport';
        }
      }
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      const savedUserId = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_user_id`);
      if (explicitAuth === 'true' && savedUserId === 'usr-ganesh' && initialRoute.view === 'landing') {
        return 'admin';
      }
    } catch {}
    return initialRoute.view;
  });
  const [activeCountryId, setActiveCountryId] = useState<string>(initialRoute.countryId || 'portugal');
  const [previousViewBeforeProfile, setPreviousViewBeforeProfile] = useState<AppView>('community');
  const [pendingPublicProfileSlug, setPendingPublicProfileSlug] = useState<string | null>(
    initialRoute.profileSlug || null
  );
  const isPopStateNavigationRef = React.useRef<boolean>(false);

  const [isAndroidApp, setIsAndroidApp] = useState<boolean>(() => checkIsAndroidApp());

  const enterAndroidAppPreview = () => {
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('app', 'android');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      } catch {}
    }
    setIsAndroidApp(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAndroidAppPreview = () => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('refirely_android_app_mode');
        const url = new URL(window.location.href);
        url.searchParams.delete('app');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      } catch {}
    }
    setIsAndroidApp(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen to browser Back / Forward buttons (popstate)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      isPopStateNavigationRef.current = true;
      setIsAndroidApp(checkIsAndroidApp());
      const parsed = parseUrlToRoute(countries);
      if (parsed.countryId) {
        setActiveCountryId(parsed.countryId);
      }
      if (parsed.view === 'public-profile' && parsed.profileSlug) {
        setPendingPublicProfileSlug(parsed.profileSlug);
      } else {
        setPendingPublicProfileSlug(null);
      }
      setCurrentView(parsed.view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [countries]);

  // Synchronize URL address bar when currentView or activeCountryId changes (except public-profile which manages its own slug URL)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (currentView === 'public-profile') {
      return;
    }
    if (isPopStateNavigationRef.current) {
      isPopStateNavigationRef.current = false;
      return;
    }
    const baseTargetUrl = getViewUrl(currentView, currentView === 'country-detail' ? activeCountryId : undefined);
    const currentParams = new URLSearchParams(window.location.search);
    const hasAndroidPreviewParam =
      typeof window !== 'undefined' &&
      currentParams.get('app')?.toLowerCase() === 'android';
    const challengeParam = currentView === 'iq-quiz' ? currentParams.get('challenge')?.trim() : null;
    const extraParams = new URLSearchParams();
    if (challengeParam) extraParams.set('challenge', challengeParam);
    if (hasAndroidPreviewParam && !baseTargetUrl.includes('app=android')) extraParams.set('app', 'android');
    const extraQuery = extraParams.toString();
    const targetUrl = extraQuery
      ? `${baseTargetUrl}${baseTargetUrl.includes('?') ? '&' : '?'}${extraQuery}`
      : baseTargetUrl;
    const currentFull = window.location.pathname + window.location.search;
    // Preserve '?signup=success' while staying on the same path, but allow normal URL updates when navigating elsewhere
    if (window.location.search.includes('signup=success')) {
      const targetPathOnly = targetUrl.split('?')[0];
      if (window.location.pathname === targetPathOnly) {
        return;
      }
    }
    // Preserve deep-linked Digital Passport shared preview parameters (?p=..., ?sharedPassport=... or ?passportShare=...)
    if (currentView === 'digital-passport') {
      if (
        currentParams.has('p') ||
        currentParams.has('sharedPassport') ||
        currentParams.has('passportShare')
      ) {
        return;
      }
    }
    // Preserve deep-linked Visa Check route parameters (e.g. /visa-check/in-to-pt or /visa-check?from=IN&to=PT)
    if (
      currentView === 'visa-check' &&
      (window.location.pathname.startsWith('/visa-check/') ||
        ((window.location.search.includes('view=visa-check') || window.location.pathname === '/visa-check') &&
          (window.location.search.includes('from=') || window.location.search.includes('to='))))
    ) {
      return;
    }
    if (currentFull !== targetUrl) {
      try {
        const isLegacyQueryRedirect =
          window.location.pathname === '/' &&
          (currentParams.has('view') || currentParams.has('country'));
        if (isLegacyQueryRedirect) {
          window.history.replaceState({ view: currentView, countryId: activeCountryId }, '', targetUrl);
        } else {
          window.history.pushState({ view: currentView, countryId: activeCountryId }, '', targetUrl);
        }
      } catch {
        // Ignore if history push is restricted in iframe
      }
    }
  }, [currentView, activeCountryId]);

  // Helper to sanitize custom User IDs to adhere to Firestore document ID rules ^[a-zA-Z0-9_\-]+$
  const sanitizeAccountId = (rawId: string): string => {
    const cleaned = rawId
      .trim()
      .replace(/[^a-zA-Z0-9_\-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64);
    return cleaned || `usr-${Date.now()}`;
  };

  // Helper to detect preloaded sample Unsplash stock avatars so they never override a user's real Gmail photoURL
  const isSampleStockAvatar = (url?: string | null): boolean => {
    if (!url) return true;
    const clean = url.trim();
    if (!clean) return true;
    return clean.includes('images.unsplash.com');
  };

  // Set of built-in demo persona IDs that live in DEFAULT_ACCOUNTS in code.
  // Only these 6 static demo IDs need persistent tombstones to prevent re-seeding from the JS bundle;
  // real user accounts are deleted directly from Firestore (/users and /savedAccounts) so they can re-register with the same Gmail ID at any time.
  const STATIC_DEMO_ACCOUNT_IDS = new Set<string>([
    'usr-elena',
    'usr-marcus',
    'usr-arthur',
    'usr-margaret',
    'usr-david',
    'usr-carlos',
    'usr-iberia-haven',
    'usr-siam-relocate',
    'usr-pimchanok-th',
    'usr-arthit-th',
    'usr-kanya-th',
  ]);
  // Permanently removed Thailand mentor test/demo accounts (excluded locally & purged from Firestore on admin login)
  const REMOVED_THAILAND_MENTOR_TEST_IDS = new Set<string>([
    'usr-pimchanok-th',
    'usr-arthit-th',
    'usr-kanya-th',
    'usr-rohan-bkk',
    'usr-ananya-hkt',
    'usr-vikram-cnx',
  ]);
  const activelyDeletingIdsRef = React.useRef<Set<string>>(new Set());

  const getDeletedUserAccountIds = (): Set<string> => {
    const result = new Set<string>();
    REMOVED_THAILAND_MENTOR_TEST_IDS.forEach(id => result.add(id));
    activelyDeletingIdsRef.current.forEach(id => result.add(id));
    try {
      const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_deleted_user_ids`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const filteredStatic = parsed.filter(
            (id: string) => typeof id === 'string' && STATIC_DEMO_ACCOUNT_IDS.has(id)
          );
          filteredStatic.forEach((id: string) => result.add(id));
          if (filteredStatic.length !== parsed.length) {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_user_ids`, JSON.stringify(filteredStatic));
          }
        }
      }
      localStorage.removeItem('refirely_deleted_user_ids');
    } catch {}
    return result;
  };

  const unmarkUserAccountIdsDeleted = (ids: string[]) => {
    try {
      const toRemove = new Set(ids.filter(Boolean));
      toRemove.forEach(id => activelyDeletingIdsRef.current.delete(id));
      const current = getDeletedUserAccountIds();
      let changed = false;
      toRemove.forEach(id => {
        if (current.has(id)) {
          current.delete(id);
          changed = true;
        }
      });
      const arr = Array.from(current).filter(id => STATIC_DEMO_ACCOUNT_IDS.has(id));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_user_ids`, JSON.stringify(arr));
      localStorage.removeItem('refirely_deleted_user_ids');
      if (changed) {
        if (auth.currentUser) {
          setDoc(doc(db, 'users', auth.currentUser.uid, 'workspace', 'deletedAccounts'), {
            id: 'deletedAccounts',
            userId: auth.currentUser.uid,
            deletedUserIds: arr,
            updatedAt: new Date().toISOString(),
          }).catch(() => {});
        }
        setDoc(doc(db, 'platformSettings', 'deletedAccounts'), {
          id: 'deletedAccounts',
          deletedUserIds: arr,
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    } catch {}
  };

  const markUserAccountIdsDeleted = (ids: string[]) => {
    try {
      ids.forEach(id => {
        if (id && id !== 'usr-ganesh') {
          activelyDeletingIdsRef.current.add(id);
        }
      });
      const current = getDeletedUserAccountIds();
      ids.forEach(id => {
        if (id && id !== 'usr-ganesh' && STATIC_DEMO_ACCOUNT_IDS.has(id)) {
          current.add(id);
        }
      });
      const arr = Array.from(current).filter(id => STATIC_DEMO_ACCOUNT_IDS.has(id));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_user_ids`, JSON.stringify(arr));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_accounts_seeded`, 'true');

      if (auth.currentUser) {
        const nowIso = new Date().toISOString();
        setDoc(doc(db, 'users', auth.currentUser.uid, 'workspace', 'deletedAccounts'), {
          id: 'deletedAccounts',
          userId: auth.currentUser.uid,
          deletedUserIds: arr,
          updatedAt: nowIso,
        }).catch(() => {});
      }

      try {
        setDoc(doc(db, 'platformSettings', 'deletedAccounts'), {
          id: 'deletedAccounts',
          deletedUserIds: arr,
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      } catch {}
    } catch {}
  };

  // Helper to check if a string is a guest placeholder that should never overwrite a real Google user's name/email
  const isGuestPlaceholder = (val?: string | null): boolean => {
    if (!val) return true;
    const clean = val.trim().toLowerCase();
    return (
      clean === '' ||
      clean === 'guest' ||
      clean === 'guest explorer' ||
      clean === 'guest@refirely.org' ||
      clean === 'member@refirely.org' ||
      clean === 'retiree member' ||
      clean === 'expat member'
    );
  };

  // Format an email prefix (e.g. "rahul.sharma@gmail.com") into a clean display name ("Rahul Sharma")
  const formatNameFromEmail = (email?: string | null): string => {
    if (!email) return 'Expat Member';
    const prefix = email.split('@')[0] || '';
    const words = prefix
      .replace(/[._\-+]+/g, ' ')
      .replace(/\d+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return prefix || 'Expat Member';
    return words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  };

  // Helper to merge two VisitedCountry[] arrays without losing logged travel history to a stale empty array
  const mergeTravelHistoryLists = (
    primaryList?: VisitedCountry[] | null,
    secondaryList?: VisitedCountry[] | null
  ): VisitedCountry[] => {
    const a = Array.isArray(primaryList) ? primaryList.filter(Boolean) : [];
    const b = Array.isArray(secondaryList) ? secondaryList.filter(Boolean) : [];
    if (a.length === 0 && b.length === 0) return [];
    if (a.length === 0) return b;
    if (b.length === 0) return a;

    const map = new Map<string, VisitedCountry>();
    b.forEach(item => {
      if (!item || !item.countryName) return;
      const key = item.id || `${item.countryName.trim().toLowerCase()}-${item.yearVisited || ''}`;
      map.set(key, item);
    });
    a.forEach(item => {
      if (!item || !item.countryName) return;
      const compositeKey = `${item.countryName.trim().toLowerCase()}-${item.yearVisited || ''}`;
      for (const [k, existing] of Array.from(map.entries())) {
        const existingComposite = `${(existing.countryName || '').trim().toLowerCase()}-${existing.yearVisited || ''}`;
        if (k === item.id || existingComposite === compositeKey) {
          map.delete(k);
        }
      }
      map.set(item.id || compositeKey, item);
    });
    return Array.from(map.values());
  };

  // Helper to merge two KnownLanguage[] arrays without losing added languages to a stale 1-language default
  const mergeLanguagesKnownLists = (
    primaryList?: KnownLanguage[] | null,
    secondaryList?: KnownLanguage[] | null,
    fallbackId: string = 'usr'
  ): KnownLanguage[] => {
    const a = Array.isArray(primaryList) ? primaryList.filter(l => l && l.language) : [];
    const b = Array.isArray(secondaryList) ? secondaryList.filter(l => l && l.language) : [];
    if (a.length === 0 && b.length === 0) {
      return [{ id: `lang-${fallbackId}`, language: 'English', proficiency: 'Fluent' }];
    }
    if (a.length === 0) return b;
    if (b.length === 0) return a;

    const map = new Map<string, KnownLanguage>();
    b.forEach(item => {
      map.set(item.language.trim().toLowerCase(), item);
    });
    a.forEach(item => {
      map.set(item.language.trim().toLowerCase(), item);
    });
    return Array.from(map.values());
  };

  // Helper to merge two UserProfile snapshots so richer travelHistory, languagesKnown, bio, and interests are never lost
  const mergeUserProfiles = (
    baseProfile?: Partial<UserProfile> | null,
    incomingProfile?: Partial<UserProfile> | null,
    preferIncomingScalar: boolean = true
  ): UserProfile => {
    const base = (baseProfile || {}) as Partial<UserProfile>;
    const inc = (incomingProfile || {}) as Partial<UserProfile>;
    const primary = preferIncomingScalar ? inc : base;
    const secondary = preferIncomingScalar ? base : inc;

    const resolvedId = primary.id || secondary.id || 'usr-member';

    let cachedLocalAccProfile: Partial<UserProfile> | null = null;
    let customSavedName: string | null = null;
    let isTravelExplicitlyCleared = false;
    try {
      isTravelExplicitlyCleared =
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_travel_cleared_${resolvedId}`) === 'true';
      customSavedName = localStorage.getItem(`${LOCAL_STORAGE_KEY}_custom_name_${resolvedId}`);
      const rawPerAcc = localStorage.getItem(`${LOCAL_STORAGE_KEY}_profile_${resolvedId}`);
      if (rawPerAcc) {
        cachedLocalAccProfile = JSON.parse(rawPerAcc);
      }
    } catch {}

    const mergedTravel = isTravelExplicitlyCleared
      ? Array.isArray(primary.travelHistory)
        ? primary.travelHistory
        : []
      : mergeTravelHistoryLists(
          mergeTravelHistoryLists(primary.travelHistory, secondary.travelHistory),
          cachedLocalAccProfile?.travelHistory
        );

    const mergedLanguages = mergeLanguagesKnownLists(
      mergeLanguagesKnownLists(primary.languagesKnown, secondary.languagesKnown, resolvedId),
      cachedLocalAccProfile?.languagesKnown,
      resolvedId
    );

    const primaryInterests = Array.isArray(primary.interests) ? primary.interests : [];
    const secondaryInterests = Array.isArray(secondary.interests) ? secondary.interests : [];
    const localInterests = Array.isArray(cachedLocalAccProfile?.interests) ? cachedLocalAccProfile!.interests! : [];
    const mergedInterests =
      primaryInterests.length >= secondaryInterests.length && primaryInterests.length >= localInterests.length
        ? primaryInterests
        : secondaryInterests.length >= localInterests.length
          ? secondaryInterests
          : localInterests;

    const isGenericBio = (b?: string) => {
      if (!b) return true;
      const trimmed = b.trim();
      return (
        !trimmed ||
        trimmed.includes('Log in or create a free account') ||
        trimmed.startsWith('Exploring global retirement havens and expat communities')
      );
    };

    const rawResolvedBio = !isGenericBio(primary.bio)
      ? primary.bio!
      : !isGenericBio(secondary.bio)
        ? secondary.bio!
        : !isGenericBio(cachedLocalAccProfile?.bio)
          ? cachedLocalAccProfile!.bio!
          : primary.bio || secondary.bio || cachedLocalAccProfile?.bio || '';

    const resolvedBio = sanitizePublicBio(rawResolvedBio);

    const resolvedAboutMe = sanitizePublicBio(
      primary.aboutMe?.trim() ||
        secondary.aboutMe?.trim() ||
        cachedLocalAccProfile?.aboutMe?.trim() ||
        ''
    );

    const resolvedAvatar =
      (primary.avatarUrl && !isSampleStockAvatar(primary.avatarUrl) ? primary.avatarUrl : '') ||
      (secondary.avatarUrl && !isSampleStockAvatar(secondary.avatarUrl) ? secondary.avatarUrl : '') ||
      (cachedLocalAccProfile?.avatarUrl && !isSampleStockAvatar(cachedLocalAccProfile.avatarUrl)
        ? cachedLocalAccProfile.avatarUrl
        : '') ||
      primary.avatarUrl ||
      secondary.avatarUrl ||
      cachedLocalAccProfile?.avatarUrl ||
      '';

    const mergedFinances = {
      ...DEFAULT_FINANCIAL_PORTFOLIO,
      ...(secondary.finances || {}),
      ...(primary.finances || {}),
      investments: {
        ...DEFAULT_FINANCIAL_PORTFOLIO.investments,
        ...(secondary.finances?.investments || {}),
        ...(primary.finances?.investments || {}),
      },
    };

    const resolvedFreedomMapQuiz = pickNewestFreedomQuizState(
      primary.freedomMapQuiz,
      secondary.freedomMapQuiz,
      cachedLocalAccProfile?.freedomMapQuiz
    );

    const resolvedDigitalPassport =
      primary.digitalPassport ||
      secondary.digitalPassport ||
      cachedLocalAccProfile?.digitalPassport;

    const resolvedCommunityRole =
      primary.communityRole ||
      secondary.communityRole ||
      cachedLocalAccProfile?.communityRole ||
      'explorer';

    const resolvedSocialToggles: UserSocialToggles = {
      inTownThisWeek:
        primary.socialToggles?.inTownThisWeek ??
        secondary.socialToggles?.inTownThisWeek ??
        cachedLocalAccProfile?.socialToggles?.inTownThisWeek ??
        false,
      openToCoffeeCoworking:
        primary.socialToggles?.openToCoffeeCoworking ??
        secondary.socialToggles?.openToCoffeeCoworking ??
        cachedLocalAccProfile?.socialToggles?.openToCoffeeCoworking ??
        false,
      openToDatingPartner:
        primary.socialToggles?.openToDatingPartner ??
        secondary.socialToggles?.openToDatingPartner ??
        cachedLocalAccProfile?.socialToggles?.openToDatingPartner ??
        false,
    };

    return {
      ...DEFAULT_ACCOUNTS[0].profile,
      ...cachedLocalAccProfile,
      ...secondary,
      ...primary,
      ...(resolvedFreedomMapQuiz ? { freedomMapQuiz: resolvedFreedomMapQuiz } : {}),
      ...(resolvedDigitalPassport ? { digitalPassport: resolvedDigitalPassport } : {}),
      communityRole: resolvedCommunityRole,
      socialToggles: resolvedSocialToggles,
      id: resolvedId,
      name:
        (customSavedName && !isGuestPlaceholder(customSavedName) ? customSavedName.trim() : '') ||
        (!isGuestPlaceholder(primary.name) ? primary.name!.trim() : '') ||
        (!isGuestPlaceholder(secondary.name) ? secondary.name!.trim() : '') ||
        (!isGuestPlaceholder(cachedLocalAccProfile?.name) ? cachedLocalAccProfile!.name!.trim() : '') ||
        'Expat Member',
      email:
        (!isGuestPlaceholder(primary.email) ? primary.email : '') ||
        (!isGuestPlaceholder(secondary.email) ? secondary.email : '') ||
        (!isGuestPlaceholder(cachedLocalAccProfile?.email) ? cachedLocalAccProfile?.email : '') ||
        'member@refirely.org',
      avatarUrl: resolvedAvatar,
      bio: resolvedBio,
      aboutMe: resolvedAboutMe,
      travelHistory: mergedTravel,
      languagesKnown: mergedLanguages,
      interests: mergedInterests.length > 0 ? mergedInterests : ['Coastal Living & Beaches', 'Healthcare & Wellness'],
      finances: mergedFinances,
      savedCountryIds:
        Array.isArray(primary.savedCountryIds) && primary.savedCountryIds.length > 0
          ? primary.savedCountryIds
          : Array.isArray(secondary.savedCountryIds) && secondary.savedCountryIds.length > 0
            ? secondary.savedCountryIds
            : cachedLocalAccProfile?.savedCountryIds || ['portugal', 'spain'],
      appliedVisas:
        Array.isArray(primary.appliedVisas) && primary.appliedVisas.length > 0
          ? primary.appliedVisas
          : Array.isArray(secondary.appliedVisas) && secondary.appliedVisas.length > 0
            ? secondary.appliedVisas
            : cachedLocalAccProfile?.appliedVisas || [],
      rsvpMeetupIds:
        Array.isArray(primary.rsvpMeetupIds) && primary.rsvpMeetupIds.length > 0
          ? primary.rsvpMeetupIds
          : Array.isArray(secondary.rsvpMeetupIds) && secondary.rsvpMeetupIds.length > 0
            ? secondary.rsvpMeetupIds
            : cachedLocalAccProfile?.rsvpMeetupIds || [],
    };
  };

  // Helper to merge two UserAccount objects while preserving the richest profile data (travelHistory, languages, etc.)
  const mergeUserAccounts = (existingAcc: UserAccount, incomingAcc: UserAccount): UserAccount => {
    const existingTime = existingAcc.lastSyncedAt || '';
    const incomingTime = incomingAcc.lastSyncedAt || '';
    const preferIncomingScalar = incomingTime >= existingTime || !existingAcc.cloudSynced;
    const mergedProfile = mergeUserProfiles(existingAcc.profile, incomingAcc.profile, preferIncomingScalar);

    const signupNum =
      typeof incomingAcc.signupNumber === 'number'
        ? incomingAcc.signupNumber
        : typeof existingAcc.signupNumber === 'number'
          ? existingAcc.signupNumber
          : mergedProfile.signupNumber;

    return {
      ...existingAcc,
      ...incomingAcc,
      id: existingAcc.id || incomingAcc.id,
      username: incomingAcc.username || existingAcc.username || existingAcc.id,
      name: mergedProfile.name,
      email: mergedProfile.email,
      createdAt:
        existingAcc.createdAt && existingAcc.createdAt !== '2026-01-01'
          ? existingAcc.createdAt
          : incomingAcc.createdAt || existingAcc.createdAt || '2026-01-01',
      signupNumber: signupNum,
      profile: {
        ...mergedProfile,
        signupNumber: signupNum,
      },
      checklist:
        preferIncomingScalar && Array.isArray(incomingAcc.checklist) && incomingAcc.checklist.length > 0
          ? incomingAcc.checklist
          : existingAcc.checklist || incomingAcc.checklist,
      cloudSynced: Boolean(existingAcc.cloudSynced || incomingAcc.cloudSynced),
      lastSyncedAt: incomingTime >= existingTime ? incomingTime : existingTime,
    };
  };

  // Registered accounts in local storage (guarantees deleted personas stay deleted and never resurrect)
  const [registeredAccounts, setRegisteredAccounts] = useState<UserAccount[]>(() => {
    const deletedUserIds = getDeletedUserAccountIds();
    const isAccountsSeeded = safeStorageGet(`${LOCAL_STORAGE_KEY}_accounts_seeded`) === 'true';

    try {
      const savedGooglePhoto =
        safeStorageGet(`${LOCAL_STORAGE_KEY}_google_photo_ganesh.indireddy@gmail.com`) ||
        safeStorageGet(`${LOCAL_STORAGE_KEY}_google_photo_usr-ganesh`) ||
        '';
      const saved = safeStorageGet(`${LOCAL_STORAGE_KEY}_registered_accounts`);
      if (saved) {
        const parsed: UserAccount[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Strictly exclude any accounts marked deleted
          const nonDeleted = parsed.filter(
            acc => acc && typeof acc.id === 'string' && acc.id && !deletedUserIds.has(acc.id)
          );
          const repaired = nonDeleted.map(acc => {
            const matchingDefault = DEFAULT_ACCOUNTS.find(d => d.id === acc.id);
            const healedBase = mergeUserProfiles(acc.profile || null, null, false);
            const healedProfile: UserProfile = matchingDefault
              ? {
                  ...healedBase,
                  communityRole: acc.profile?.communityRole || matchingDefault.profile.communityRole || healedBase.communityRole,
                  socialToggles: acc.profile?.socialToggles
                    ? healedBase.socialToggles
                    : matchingDefault.profile.socialToggles || healedBase.socialToggles,
                }
              : healedBase;
            if (acc.id === 'usr-ganesh' || acc.email?.toLowerCase() === 'ganesh.indireddy@gmail.com') {
              const currentAvatar = healedProfile.avatarUrl || '';
              const cleanedAvatar = isSampleStockAvatar(currentAvatar) ? savedGooglePhoto : currentAvatar;
              return {
                ...acc,
                profile: {
                  ...healedProfile,
                  avatarUrl: cleanedAvatar,
                  role: 'admin' as const,
                },
              };
            }
            return {
              ...acc,
              profile: healedProfile,
            };
          });

          // Always ensure primary admin account usr-ganesh exists
          const hasGanesh = repaired.some(a => a.id === 'usr-ganesh' || a.email?.toLowerCase() === 'ganesh.indireddy@gmail.com');
          let finalAccounts = hasGanesh ? repaired : [DEFAULT_ACCOUNTS[0], ...repaired];

          // One-time seed of new Verified Service Agency demo accounts for existing browsers (unless deleted)
          const agencySeedKey = `${LOCAL_STORAGE_KEY}_agency_demo_seeded_v1`;
          if (safeStorageGet(agencySeedKey) !== 'true') {
            const existingIds = new Set(finalAccounts.map(a => a.id));
            const newAgencies = DEFAULT_ACCOUNTS.filter(
              d => (d.id === 'usr-iberia-haven' || d.id === 'usr-siam-relocate') && !existingIds.has(d.id) && !deletedUserIds.has(d.id)
            );
            if (newAgencies.length > 0) {
              finalAccounts = [...finalAccounts, ...newAgencies];
            }
            safeStorageSet(agencySeedKey, 'true');
          }

          // If accounts have already been seeded or modified, NEVER re-insert missing default test personas!
          if (isAccountsSeeded) {
            return finalAccounts;
          }

          // First run only: add any non-deleted defaults
          const existingIds = new Set(finalAccounts.map(a => a.id));
          const missingDefaults = DEFAULT_ACCOUNTS.filter(d => !existingIds.has(d.id) && !deletedUserIds.has(d.id));
          safeStorageSet(`${LOCAL_STORAGE_KEY}_accounts_seeded`, 'true');
          return [...finalAccounts, ...missingDefaults];
        }
      }
    } catch {}

    // First time initial seed: filter out any tombstoned IDs and mark seeded
    safeStorageSet(`${LOCAL_STORAGE_KEY}_accounts_seeded`, 'true');
    return DEFAULT_ACCOUNTS.filter(d => !deletedUserIds.has(d.id));
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      return explicitAuth === 'true';
    } catch {}
    return false; // Always require explicit login with password or Google Auth
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    try {
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      if (explicitAuth !== 'true') return 'guest';
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_user_id`);
      if (saved) return saved;
    } catch {}
    return 'guest';
  });

  // Auth, Profile, and Firebase Cloud Modals state
  const [isAuthModalOpen, setIsAuthModalOpenRaw] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login');
  const [authModalPrompt, setAuthModalPrompt] = useState<AuthModalPrompt | null>(null);
  const pendingAuthSuccessRef = useRef<((session: AuthSuccessSession) => void) | null>(null);

  const setIsAuthModalOpen = (open: boolean) => {
    setIsAuthModalOpenRaw(open);
    if (!open) {
      setAuthModalPrompt(null);
      pendingAuthSuccessRef.current = null;
    }
  };

  const openAuthModal = (
    tab: 'login' | 'signup' = 'login',
    prompt?: AuthModalPrompt,
    onSuccess?: (session: AuthSuccessSession) => void
  ) => {
    setAuthModalTab(tab);
    setAuthModalPrompt(prompt ?? null);
    pendingAuthSuccessRef.current = onSuccess ?? null;
    setIsAuthModalOpenRaw(true);
  };

  const completeAuthModalSuccess = () => {
    const callback = pendingAuthSuccessRef.current;
    pendingAuthSuccessRef.current = null;
    setAuthModalPrompt(null);
    setIsAuthModalOpenRaw(false);
    if (callback) {
      window.setTimeout(() => {
        const latestUserId = currentUserIdRef.current;
        const latestProfile = userProfileRef.current;
        callback({
          userId: latestUserId,
          userProfile: latestProfile,
          isAuthenticated: isAuthenticatedRef.current && latestUserId !== 'guest',
          journalEntries: journalEntriesRef.current,
        });
      }, 220);
    }
  };

  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState(false);
  const openFirebaseModal = () => setIsFirebaseModalOpen(true);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editProfileInitialTab, setEditProfileInitialTab] = useState<'about' | 'picture' | 'finances' | 'travel' | 'languages' | 'interests'>('about');
  const openEditProfile = (tab: 'about' | 'picture' | 'finances' | 'travel' | 'languages' | 'interests' = 'about') => {
    setEditProfileInitialTab(tab);
    setIsEditProfileOpen(true);
  };

  // Badges & Honors State
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState(false);
  const [badgeModalCategory, setBadgeModalCategory] = useState<BadgeCategory | 'all' | 'user'>('all');
  const [earlyPioneerThreshold, setEarlyPioneerThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_pioneer_threshold`);
      return saved ? Math.max(1, parseInt(saved, 10)) : 100;
    } catch {
      return 100;
    }
  });

  // Global Feature Flag: Founding Thailand Insiders / Expat Mentors (default OFF / On Hold until Admin enables)
  const [thailandMentorsEnabled, setThailandMentorsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_thailand_mentors_enabled`);
      return saved === 'true';
    } catch {
      return false;
    }
  });

  const openBadgeModal = (category: BadgeCategory | 'all' | 'user' = 'all') => {
    setBadgeModalCategory(category);
    setIsBadgeModalOpen(true);
  };

  // Shareable FIRE Badge & Freedom Card Generator Modal State
  const [isShareFireCardModalOpen, setIsShareFireCardModalOpen] = useState(false);
  const [shareFireCardData, setShareFireCardData] = useState<ShareFireCardPayload | null>(null);
  const openShareFireCardModal = (data?: ShareFireCardPayload) => {
    setShareFireCardData(data || null);
    setIsShareFireCardModalOpen(true);
  };
  const closeShareFireCardModal = () => {
    setIsShareFireCardModalOpen(false);
  };

  // Listen to /platformSettings/badges from Firestore
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      const docRef = doc(db, 'platformSettings', 'badges');
      getDoc(docRef).then(snap => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.earlyPioneerThreshold === 'number' && data.earlyPioneerThreshold > 0) {
            setEarlyPioneerThreshold(data.earlyPioneerThreshold);
            try {
              localStorage.setItem(`${LOCAL_STORAGE_KEY}_pioneer_threshold`, String(data.earlyPioneerThreshold));
            } catch {}
          }
        }
      }).catch(() => {});

      unsubscribe = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data.earlyPioneerThreshold === 'number' && data.earlyPioneerThreshold > 0) {
            setEarlyPioneerThreshold(data.earlyPioneerThreshold);
            try {
              localStorage.setItem(`${LOCAL_STORAGE_KEY}_pioneer_threshold`, String(data.earlyPioneerThreshold));
            } catch {}
          }
        }
      }, () => {});
    } catch {}
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Listen to /platformSettings/features from Firestore so Admin can enable/halt Thailand Insiders live
  useEffect(() => {
    let unsubscribeFeatures: (() => void) | undefined;
    try {
      const featuresRef = doc(db, 'platformSettings', 'features');
      const applyFeatureFlag = (enabled: boolean) => {
        setThailandMentorsEnabled(enabled);
        try {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_thailand_mentors_enabled`, String(enabled));
        } catch {}
      };

      getDoc(featuresRef)
        .then(snap => {
          if (snap.exists()) {
            const data = snap.data();
            applyFeatureFlag(data?.thailandMentorsEnabled === true);
          } else {
            applyFeatureFlag(false);
          }
        })
        .catch(() => {});

      unsubscribeFeatures = onSnapshot(
        featuresRef,
        snap => {
          if (snap.exists()) {
            const data = snap.data();
            applyFeatureFlag(data?.thailandMentorsEnabled === true);
          } else {
            applyFeatureFlag(false);
          }
        },
        () => {}
      );
    } catch {}
    return () => {
      if (unsubscribeFeatures) unsubscribeFeatures();
    };
  }, []);

  // Listen to /platformSettings/deletedAccounts for real-time cross-device deletion sync of static demo accounts
  useEffect(() => {
    let unsubscribeDel: (() => void) | undefined;
    const syncRemoteDeletedAccounts = (rawIds: unknown) => {
      if (!Array.isArray(rawIds)) return;
      const validStaticIds = rawIds.filter(
        (id): id is string => typeof id === 'string' && STATIC_DEMO_ACCOUNT_IDS.has(id)
      );
      const current = getDeletedUserAccountIds();
      let changed = false;
      validStaticIds.forEach(id => {
        if (!current.has(id)) {
          current.add(id);
          changed = true;
        }
      });
      const arr = Array.from(current).filter(id => STATIC_DEMO_ACCOUNT_IDS.has(id));
      safeStorageSet(`${LOCAL_STORAGE_KEY}_deleted_user_ids`, JSON.stringify(arr));
      if (changed) {
        setRegisteredAccounts(prev => prev.filter(acc => !current.has(acc.id)));
      }
      // Automatically scrub any stale real-user IDs that were previously stuck in platformSettings/deletedAccounts
      if (validStaticIds.length !== rawIds.length && auth.currentUser) {
        setDoc(doc(db, 'platformSettings', 'deletedAccounts'), {
          id: 'deletedAccounts',
          deletedUserIds: arr,
          updatedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    };
    try {
      const delRef = doc(db, 'platformSettings', 'deletedAccounts');
      getDoc(delRef)
        .then(snap => {
          if (snap.exists()) {
            syncRemoteDeletedAccounts((snap.data() as any)?.deletedUserIds);
          }
        })
        .catch(() => {});

      unsubscribeDel = onSnapshot(
        delRef,
        snap => {
          if (snap.exists()) {
            syncRemoteDeletedAccounts((snap.data() as any)?.deletedUserIds);
          }
        },
        () => {}
      );
    } catch {}
    return () => {
      if (unsubscribeDel) unsubscribeDel();
    };
  }, []);

  // Real-time synchronization of expat profiles from Firestore /savedAccounts AND /users
  // Ensures any expat profile or travelHistory update (e.g. @ganesh-photolife or Tanya Malik)
  // is immediately reflected across all sessions (User & Admin), browsers, and devices!
  useEffect(() => {
    let unsubscribeSavedAccounts: (() => void) | undefined;
    let unsubscribeUsers: (() => void) | undefined;

    try {
      const buildAccountFromRootUserDoc = (uDocId: string, uData: Record<string, any>): UserAccount | null => {
        if (!uData || uDocId === 'guest' || uData.id === 'guest') return null;
        const uEmailRaw = String(uData.email || uData.profile?.email || '').trim();
        const uEmailLower = uEmailRaw.toLowerCase();
        const uNameRaw = String(uData.name || uData.profile?.name || '').trim();
        // Never synthesize an account from an orphaned /users doc without a real non-placeholder email
        if (isGuestPlaceholder(uEmailLower) || !uEmailLower.includes('@')) {
          return null;
        }
        const uActiveAccId = String(uData.activeAccountId || '').trim();
        let resolvedAccId = '';
        if (uEmailLower === 'ganesh.indireddy@gmail.com' || uDocId === 'usr-ganesh' || uActiveAccId === 'usr-ganesh') {
          resolvedAccId = 'usr-ganesh';
        } else if (uActiveAccId && uActiveAccId !== 'guest') {
          resolvedAccId = sanitizeAccountId(uActiveAccId);
        } else if (uDocId.startsWith('usr-')) {
          resolvedAccId = sanitizeAccountId(uDocId);
        } else {
          const prefix = uEmailLower.split('@')[0].replace(/[^a-z0-9]/gi, '-');
          resolvedAccId = sanitizeAccountId(`usr-${prefix || uDocId.slice(0, 8)}`);
        }
        if (!resolvedAccId || resolvedAccId === 'guest') return null;

        const cleanName = !isGuestPlaceholder(uNameRaw)
          ? uNameRaw
          : formatNameFromEmail(uEmailRaw || resolvedAccId);
        const cleanEmail = uEmailRaw;
        const candidateProfile: Partial<UserProfile> = {
          ...(uData.profile || {}),
          ...uData,
          id: resolvedAccId,
          name: cleanName,
          email: cleanEmail,
          role: resolvedAccId === 'usr-ganesh' || uEmailLower === 'ganesh.indireddy@gmail.com' ? 'admin' : 'member',
        };
        const mergedProfile = mergeUserProfiles(null, {
          ...candidateProfile,
          finances: candidateProfile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
          languagesKnown: candidateProfile.languagesKnown || [
            { id: `lang-${resolvedAccId}`, language: 'English', proficiency: 'Native' },
          ],
          travelHistory: candidateProfile.travelHistory || [],
          badges: candidateProfile.badges || [],
        });

        return {
          id: resolvedAccId,
          username: sanitizePublicHandle(uData.username) || resolvedAccId,
          email: cleanEmail,
          password: uData.password || 'password123',
          name: cleanName,
          createdAt: (uData.createdAt || uData.updatedAt || new Date().toISOString()).slice(0, 10),
          signupNumber:
            typeof uData.signupNumber === 'number'
              ? uData.signupNumber
              : uData.profile?.signupNumber,
          profile: mergedProfile,
          checklist: Array.isArray(uData.checklist) ? uData.checklist : INITIAL_CHECKLIST,
          cloudSynced: true,
          lastSyncedAt: uData.updatedAt || uData.createdAt || new Date().toISOString(),
        };
      };

      const savedAccountsColl = collection(db, 'savedAccounts');
      unsubscribeSavedAccounts = onSnapshot(
        savedAccountsColl,
        (snapshot) => {
          const currentDeleted = getDeletedUserAccountIds();
          const removedIds = new Set<string>();
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'removed') {
              const rData = change.doc.data() as any;
              const rId = sanitizeAccountId(rData?.id || change.doc.id);
              if (rId && rId !== 'usr-ganesh') {
                removedIds.add(rId);
                activelyDeletingIdsRef.current.add(rId);
              }
            }
          });

          const incomingAccounts: UserAccount[] = [];
          const legacyEmailBioAccountIds = new Set<string>();

          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as any;
            if (
              !data ||
              !data.id ||
              data.id === 'guest' ||
              String(data.id).startsWith('usr-p-') ||
              currentDeleted.has(data.id)
            ) {
              return;
            }
            if (
              containsEmailAddress(data.profile?.bio) ||
              containsEmailAddress(data.profile?.aboutMe) ||
              containsEmailAddress(data.username)
            ) {
              legacyEmailBioAccountIds.add(data.id);
            }
            const cleanName = !isGuestPlaceholder(data.name)
              ? data.name
              : !isGuestPlaceholder(data.profile?.name)
                ? data.profile.name
                : formatNameFromEmail(data.email);
            const cleanEmail = !isGuestPlaceholder(data.email)
              ? data.email
              : !isGuestPlaceholder(data.profile?.email)
                ? data.profile.email
                : 'member@refirely.org';

            const accountObj: UserAccount = {
              id: data.id,
              username: sanitizePublicHandle(data.username) || data.id,
              email: cleanEmail,
              password: data.password || 'password123',
              name: cleanName,
              createdAt: data.createdAt || '2026-01-01',
              signupNumber: typeof data.signupNumber === 'number' ? data.signupNumber : data.profile?.signupNumber,
              profile: mergeUserProfiles(null, {
                ...data.profile,
                id: data.id,
                name: cleanName,
                email: cleanEmail,
                finances: data.profile?.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                languagesKnown: data.profile?.languagesKnown || [
                  { id: `lang-${data.id}`, language: 'English', proficiency: 'Native' },
                ],
                travelHistory: data.profile?.travelHistory || [],
                badges: data.profile?.badges || [],
              }),
              checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
              cloudSynced: true,
              lastSyncedAt: data.updatedAt || data.createdAt || '2026-01-01',
            };
            incomingAccounts.push(accountObj);
          });

          if (incomingAccounts.length > 0 || removedIds.size > 0) {
            const healedToSyncBack: UserAccount[] = [];
            setRegisteredAccounts((prevAccounts) => {
              const currentDeletedIds = getDeletedUserAccountIds();
              const map = new Map<string, UserAccount>();
              let hasNewOrChanged = false;

              prevAccounts.forEach((acc) => {
                if (acc && acc.id && !currentDeletedIds.has(acc.id) && !removedIds.has(acc.id)) {
                  map.set(acc.id, acc);
                } else if (acc && removedIds.has(acc.id)) {
                  hasNewOrChanged = true;
                }
              });

              incomingAccounts.forEach((remoteAcc) => {
                if (currentDeletedIds.has(remoteAcc.id)) return;
                const existing = map.get(remoteAcc.id);
                if (!existing) {
                  map.set(remoteAcc.id, remoteAcc);
                  hasNewOrChanged = true;
                  if (
                    legacyEmailBioAccountIds.has(remoteAcc.id) &&
                    !scrubbedEmailBioIdsRef.current.has(remoteAcc.id)
                  ) {
                    scrubbedEmailBioIdsRef.current.add(remoteAcc.id);
                    healedToSyncBack.push(remoteAcc);
                  }
                } else {
                  const mergedAcc = mergeUserAccounts(existing, remoteAcc);
                  const prevJson = JSON.stringify(existing.profile);
                  const nextJson = JSON.stringify(mergedAcc.profile);
                  if (
                    prevJson !== nextJson ||
                    existing.name !== mergedAcc.name ||
                    existing.signupNumber !== mergedAcc.signupNumber
                  ) {
                    map.set(remoteAcc.id, mergedAcc);
                    hasNewOrChanged = true;
                  }
                  const needsEmailBioScrub =
                    legacyEmailBioAccountIds.has(remoteAcc.id) &&
                    !scrubbedEmailBioIdsRef.current.has(remoteAcc.id);
                  if (needsEmailBioScrub) {
                    scrubbedEmailBioIdsRef.current.add(remoteAcc.id);
                  }
                  if (
                    needsEmailBioScrub ||
                    (mergedAcc.profile.travelHistory?.length || 0) >
                      (remoteAcc.profile.travelHistory?.length || 0)
                  ) {
                    healedToSyncBack.push(mergedAcc);
                  }
                }
              });

              const merged = Array.from(map.values());
              if (hasNewOrChanged) {
                registeredAccountsRef.current = merged;
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(merged));
                } catch {}
              }

              // Live cross-device Freedom Map Quiz sync for active signed-in user (covers Email/Password & Google sessions)
              const activeId = currentUserIdRef.current;
              if (isAuthenticatedRef.current && activeId && activeId !== 'guest') {
                const activeRemoteAcc = map.get(activeId);
                const remoteQuiz = normalizeFreedomQuizState(activeRemoteAcc?.profile?.freedomMapQuiz);
                const currentQuiz = normalizeFreedomQuizState(userProfileRef.current?.freedomMapQuiz);
                const newest = pickNewestFreedomQuizState(remoteQuiz, currentQuiz);
                if (newest && (!currentQuiz || newest.updatedAt !== currentQuiz.updatedAt)) {
                  setUserProfile(prevProf => {
                    const nextProf = { ...prevProf, freedomMapQuiz: newest };
                    userProfileRef.current = nextProf;
                    return nextProf;
                  });
                  saveFreedomQuizState(newest, { preserveTimestamp: true });
                }
              }

              return hasNewOrChanged ? merged : prevAccounts;
            });

            if (healedToSyncBack.length > 0) {
              setTimeout(() => {
                healedToSyncBack.forEach(acc => {
                  syncSingleAccountToFirestore(acc).catch(() => {});
                });
              }, 300);
            }
          }
        },
        (err) => {
          console.warn('Real-time savedAccounts listener notice:', err);
        }
      );

      // Listen to root /users collection so any profile data OR newly re-registered user
      // saved under /users/{firebaseUid} or /users/{accountId} is automatically discovered, merged into registeredAccounts,
      // and healed into /savedAccounts/{accountId}!
      const usersColl = collection(db, 'users');
      unsubscribeUsers = onSnapshot(
        usersColl,
        (snapshot) => {
          if (snapshot.empty) return;
          const currentDeleted = getDeletedUserAccountIds();
          const rootUserDocs: Array<Record<string, any>> = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as Record<string, any>;
            if (data && (data.id || docSnap.id)) {
              rootUserDocs.push({ ...data, _docId: docSnap.id });
            }
          });

          if (rootUserDocs.length === 0) return;

          const accountsToHealInCloud: UserAccount[] = [];
          setRegisteredAccounts((prevAccounts) => {
            let changed = false;
            const matchedRootDocIds = new Set<string>();

            const nextAccounts = prevAccounts.map((acc) => {
              if (!acc || !acc.id || acc.id === 'guest' || currentDeleted.has(acc.id)) {
                return acc;
              }
              const accEmailLower = (acc.email || '').trim().toLowerCase();
              const matchingUserDocs = rootUserDocs.filter((uDoc) => {
                const uDocId = String(uDoc._docId || uDoc.id || '').trim();
                const uActiveAccId = String(uDoc.activeAccountId || '').trim();
                const uEmailLower = String(uDoc.email || '').trim().toLowerCase();
                const isMatch =
                  uDocId === acc.id ||
                  uActiveAccId === acc.id ||
                  (accEmailLower &&
                    accEmailLower !== 'member@refirely.org' &&
                    uEmailLower === accEmailLower &&
                    (acc.id === 'usr-ganesh' || uEmailLower !== 'ganesh.indireddy@gmail.com'));
                if (isMatch) {
                  matchedRootDocIds.add(uDocId);
                }
                return isMatch;
              });

              if (matchingUserDocs.length === 0) return acc;

              let updatedProfile = acc.profile;
              let updatedChecklist = acc.checklist;
              for (const uDoc of matchingUserDocs) {
                const candidateProfile: Partial<UserProfile> = {
                  ...(uDoc.profile || {}),
                  ...uDoc,
                  id: acc.id,
                  name: !isGuestPlaceholder(acc.profile?.name)
                    ? acc.profile.name
                    : !isGuestPlaceholder(acc.name)
                      ? acc.name
                      : !isGuestPlaceholder(uDoc.name)
                        ? uDoc.name
                        : acc.name,
                  email: !isGuestPlaceholder(uDoc.email) ? uDoc.email : acc.email,
                };
                updatedProfile = mergeUserProfiles(
                  updatedProfile,
                  candidateProfile,
                  false
                );
                if (
                  (!updatedChecklist || updatedChecklist.length === 0) &&
                  Array.isArray(uDoc.checklist) &&
                  uDoc.checklist.length > 0
                ) {
                  updatedChecklist = uDoc.checklist;
                }
              }

              const prevTravelLen = acc.profile.travelHistory?.length || 0;
              const nextTravelLen = updatedProfile.travelHistory?.length || 0;
              const prevLangLen = acc.profile.languagesKnown?.length || 0;
              const nextLangLen = updatedProfile.languagesKnown?.length || 0;

              const prevQuizTs = acc.profile.freedomMapQuiz?.updatedAt || '';
              const nextQuizTs = updatedProfile.freedomMapQuiz?.updatedAt || '';

              if (
                nextTravelLen > prevTravelLen ||
                nextLangLen > prevLangLen ||
                JSON.stringify(acc.profile.travelHistory || []) !==
                  JSON.stringify(updatedProfile.travelHistory || []) ||
                (nextQuizTs && nextQuizTs !== prevQuizTs)
              ) {
                changed = true;
                const healedAcc: UserAccount = {
                  ...acc,
                  profile: updatedProfile,
                  checklist: updatedChecklist,
                };
                try {
                  localStorage.setItem(
                    `${LOCAL_STORAGE_KEY}_profile_${acc.id}`,
                    JSON.stringify(updatedProfile)
                  );
                } catch {}
                if (nextTravelLen > prevTravelLen || nextLangLen > prevLangLen) {
                  accountsToHealInCloud.push(healedAcc);
                }
                return healedAcc;
              }
              return acc;
            });

            // Discover any real user documents in /users that are not yet in nextAccounts (e.g. re-signed-up Gmail user!)
            const existingIds = new Set(nextAccounts.map(a => a.id));
            const existingEmails = new Set(
              nextAccounts
                .map(a => (a.email || '').trim().toLowerCase())
                .filter(e => e && e !== 'member@refirely.org')
            );
            for (const uDoc of rootUserDocs) {
              const uDocId = String(uDoc._docId || uDoc.id || '').trim();
              if (!uDocId || matchedRootDocIds.has(uDocId) || currentDeleted.has(uDocId)) continue;
              const builtAcc = buildAccountFromRootUserDoc(uDocId, uDoc);
              if (
                builtAcc &&
                !currentDeleted.has(builtAcc.id) &&
                !existingIds.has(builtAcc.id) &&
                !(builtAcc.email !== 'member@refirely.org' && existingEmails.has(builtAcc.email.toLowerCase()))
              ) {
                existingIds.add(builtAcc.id);
                existingEmails.add(builtAcc.email.toLowerCase());
                nextAccounts.unshift(builtAcc);
                // Do NOT auto-write discovered /users docs back into /savedAccounts from onSnapshot,
                // which previously caused deleted or orphaned docs to resurrect immediately.
                changed = true;
              }
            }

            if (changed) {
              registeredAccountsRef.current = nextAccounts;
              try {
                localStorage.setItem(
                  `${LOCAL_STORAGE_KEY}_registered_accounts`,
                  JSON.stringify(nextAccounts)
                );
              } catch {}
              const activeId = currentUserIdRef.current;
              if (activeId && activeId !== 'guest') {
                const enrichedActive = nextAccounts.find((a) => a.id === activeId);
                if (enrichedActive) {
                  setUserProfile((prevProf) => {
                    const nextProf = mergeUserProfiles(prevProf, enrichedActive.profile, false);
                    userProfileRef.current = nextProf;
                    if (
                      nextProf.freedomMapQuiz &&
                      nextProf.freedomMapQuiz.updatedAt !== prevProf.freedomMapQuiz?.updatedAt
                    ) {
                      const normalizedRemote = normalizeFreedomQuizState(nextProf.freedomMapQuiz);
                      if (normalizedRemote) {
                        saveFreedomQuizState(normalizedRemote, { preserveTimestamp: true });
                      }
                    }
                    return nextProf;
                  });
                }
              }
              return nextAccounts;
            }
            return prevAccounts;
          });

          if (accountsToHealInCloud.length > 0) {
            setTimeout(() => {
              accountsToHealInCloud.forEach((healedAcc) => {
                syncSingleAccountToFirestore(healedAcc).catch(() => {});
              });
            }, 350);
          }
        },
        (err) => {
          console.warn('Real-time users listener notice:', err);
        }
      );
    } catch (e) {
      console.warn('Real-time savedAccounts/users setup notice:', e);
    }

    return () => {
      if (unsubscribeSavedAccounts) unsubscribeSavedAccounts();
      if (unsubscribeUsers) unsubscribeUsers();
    };
  }, []);

  // Auto-sync routine: pushes any unsynced or enriched locally registered expat accounts up to Firestore server
  useEffect(() => {
    const timer = setTimeout(() => {
      const currentList = registeredAccountsRef.current;
      const deletedIds = getDeletedUserAccountIds();
      currentList.forEach((acc) => {
        if (!acc || !acc.id || acc.id === 'guest' || deletedIds.has(acc.id)) return;
        const emailLower = (acc.email || '').trim().toLowerCase();
        if (isGuestPlaceholder(emailLower)) return;
        if (!acc.cloudSynced || (acc.profile?.travelHistory && acc.profile.travelHistory.length > 0)) {
          syncSingleAccountToFirestore(acc).catch(() => {});
        }
      });
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const updateEarlyPioneerThreshold = async (newThreshold: number): Promise<{ success: boolean; error?: string }> => {
    const val = Math.max(1, Math.min(100000, Math.round(newThreshold)));
    setEarlyPioneerThreshold(val);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_pioneer_threshold`, String(val));
    } catch {}

    try {
      const docRef = doc(db, 'platformSettings', 'badges');
      await setDoc(
        docRef,
        {
          id: 'badges',
          earlyPioneerThreshold: val,
          updatedAt: new Date().toISOString(),
          updatedBy: auth.currentUser?.email || userProfile.email || 'admin',
        },
        { merge: true }
      );
      return { success: true };
    } catch (err: any) {
      console.error('Error saving pioneer threshold:', err);
      return { success: false, error: err.message };
    }
  };

  const updateThailandMentorsEnabled = async (
    enabled: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    setThailandMentorsEnabled(enabled);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_thailand_mentors_enabled`, String(enabled));
    } catch {}

    try {
      const featuresRef = doc(db, 'platformSettings', 'features');
      await setDoc(
        featuresRef,
        {
          id: 'features',
          thailandMentorsEnabled: enabled,
          updatedAt: new Date().toISOString(),
          updatedBy: auth.currentUser?.email || userProfile.email || 'admin',
        },
        { merge: true }
      );
      return { success: true };
    } catch (err: any) {
      console.error('Error saving Thailand Mentors feature flag:', err);
      return { success: false, error: err?.message || 'Failed to save feature setting.' };
    }
  };

  // Role and profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      if (explicitAuth !== 'true') {
        return GUEST_PROFILE;
      }
      const savedAdminGooglePhoto =
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_ganesh.indireddy@gmail.com`) ||
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_usr-ganesh`) ||
        '';

      const savedAccountsRaw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_registered_accounts`);
      const savedUserId = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_user_id`);
      const savedPerUserProfRaw = savedUserId
        ? localStorage.getItem(`${LOCAL_STORAGE_KEY}_profile_${savedUserId}`)
        : null;
      const savedPerUserProf = savedPerUserProfRaw ? JSON.parse(savedPerUserProfRaw) : null;

      if (savedAccountsRaw && savedUserId) {
        const parsedAccounts: UserAccount[] = JSON.parse(savedAccountsRaw);
        const matchedAcc = parsedAccounts.find(a => a.id === savedUserId);
        if (matchedAcc && matchedAcc.profile) {
          const mergedProf = mergeUserProfiles(matchedAcc.profile, savedPerUserProf, true);
          const isAdminAcc =
            matchedAcc.id === 'usr-ganesh' ||
            matchedAcc.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
            mergedProf.role === 'admin';
          const rawAvatar = mergedProf.avatarUrl || '';
          const cleanedAvatar =
            isAdminAcc && isSampleStockAvatar(rawAvatar) ? savedAdminGooglePhoto : rawAvatar;
          return {
            ...mergedProf,
            avatarUrl: cleanedAvatar,
            role: isAdminAcc ? 'admin' : mergedProf.role || 'member',
          };
        }
      }
      const saved =
        savedPerUserProfRaw ||
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_profile`) ||
        localStorage.getItem('havenroute_app_state_v1_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        const isAdminProf =
          parsed.id === 'usr-ganesh' ||
          parsed.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
          parsed.role === 'admin';
        const rawAvatar = parsed.avatarUrl || '';
        const cleanedAvatar =
          isAdminProf && isSampleStockAvatar(rawAvatar) ? savedAdminGooglePhoto : rawAvatar;
        return mergeUserProfiles(null, {
          ...parsed,
          avatarUrl: cleanedAvatar,
        });
      }
    } catch {}
    return GUEST_PROFILE;
  });

  // Public Member Profile full-page state (excludes admin role / admin user)
  const [selectedPublicProfileId, setSelectedPublicProfileId] = useState<string | null>(null);
  const [directFetchedPublicAccount, setDirectFetchedPublicAccount] = useState<UserAccount | null>(null);
  const [isResolvingPublicProfile, setIsResolvingPublicProfile] = useState<boolean>(
    Boolean(initialRoute.profileSlug)
  );

  const publicMemberAccounts = React.useMemo(
    () => {
      const deletedUserIds = getDeletedUserAccountIds();
      return registeredAccounts
        .filter(acc => acc && acc.id && !deletedUserIds.has(acc.id) && isPublicMemberAccount(acc))
        .map(acc =>
          acc.id === currentUserId && currentUserId !== 'guest'
            ? {
                ...acc,
                profile: mergeUserProfiles(acc.profile, userProfile, true),
              }
            : acc
        );
    },
    [registeredAccounts, currentUserId, userProfile]
  );

  const matchAccountBySlug = (accountsList: UserAccount[], rawIdentifier: string): UserAccount | undefined => {
    const decoded = (() => {
      try {
        return decodeURIComponent(rawIdentifier);
      } catch {
        return rawIdentifier;
      }
    })();
    const clean = decoded.trim().toLowerCase().replace(/^@+/, '');
    if (!clean) return undefined;
    const cleanSlug = clean.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    return accountsList.find(acc => {
      const idLower = acc.id.toLowerCase();
      const usernameLower = (acc.username || '').toLowerCase();
      const sanitizedUsername = sanitizePublicHandle(acc.username || '').toLowerCase();
      const sanitizedId = sanitizePublicHandle(acc.id).toLowerCase();
      const nameLower = (acc.profile.name || acc.name || '').trim().toLowerCase();
      const nameSlug = nameLower.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const nameDot = nameLower.replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');

      if (
        idLower === clean ||
        usernameLower === clean ||
        sanitizedUsername === clean ||
        sanitizedId === clean ||
        nameLower === clean ||
        (cleanSlug && (nameSlug === cleanSlug || idLower === cleanSlug || usernameLower === cleanSlug)) ||
        nameDot === clean
      ) {
        return true;
      }
      const parts = nameLower.split(/\s+/).filter(Boolean);
      if (parts.length >= 2 && clean.includes(parts[0]) && clean.includes(parts[parts.length - 1])) {
        return true;
      }
      return false;
    });
  };

  const ownResolvedAccount = React.useMemo<UserAccount | null>(() => {
    if (!currentUserId || currentUserId === 'guest') return null;
    const base = registeredAccounts.find(a => a.id === currentUserId);
    if (base) {
      return {
        ...base,
        profile: mergeUserProfiles(base.profile, userProfile, true),
      };
    }
    return {
      id: currentUserId,
      username: sanitizePublicHandle(userProfile.name) || currentUserId,
      email: userProfile.email || '',
      name: userProfile.name,
      createdAt: new Date().toISOString(),
      profile: userProfile,
    };
  }, [currentUserId, registeredAccounts, userProfile]);

  const directShareablePool = React.useMemo<UserAccount[]>(() => {
    const map = new Map<string, UserAccount>();
    for (const acc of publicMemberAccounts) {
      map.set(acc.id, acc);
    }
    if (ownResolvedAccount) {
      map.set(ownResolvedAccount.id, ownResolvedAccount);
    }
    for (const acc of DEFAULT_ACCOUNTS) {
      if (acc && acc.id !== 'guest' && !map.has(acc.id)) {
        map.set(acc.id, acc);
      }
    }
    return Array.from(map.values());
  }, [publicMemberAccounts, ownResolvedAccount]);

  const selectedPublicProfileAccount = React.useMemo<UserAccount | null>(() => {
    if (selectedPublicProfileId) {
      const fromPool = directShareablePool.find(a => a.id === selectedPublicProfileId);
      if (fromPool) return fromPool;
      if (directFetchedPublicAccount && directFetchedPublicAccount.id === selectedPublicProfileId) {
        return directFetchedPublicAccount;
      }
    }
    if (pendingPublicProfileSlug) {
      const matched = matchAccountBySlug(directShareablePool, pendingPublicProfileSlug);
      if (matched) return matched;
      if (directFetchedPublicAccount) {
        const directMatch = matchAccountBySlug([directFetchedPublicAccount], pendingPublicProfileSlug);
        if (directMatch) return directMatch;
      }
    }
    return null;
  }, [selectedPublicProfileId, pendingPublicProfileSlug, directShareablePool, directFetchedPublicAccount]);

  const openPublicProfile = (identifier: string): boolean => {
    const clean = (identifier || '').trim();
    if (!clean) return false;
    if (currentView !== 'public-profile') {
      setPreviousViewBeforeProfile(currentView);
    }
    setPendingPublicProfileSlug(clean);
    const matched = matchAccountBySlug(directShareablePool, clean);
    if (matched) {
      setSelectedPublicProfileId(matched.id);
      setIsResolvingPublicProfile(false);
    } else {
      setSelectedPublicProfileId(null);
      setIsResolvingPublicProfile(true);
    }
    setCurrentView('public-profile');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return Boolean(matched);
  };

  const closePublicProfile = () => {
    setSelectedPublicProfileId(null);
    setPendingPublicProfileSlug(null);
    setDirectFetchedPublicAccount(null);
    setIsResolvingPublicProfile(false);
    const returnView = previousViewBeforeProfile && previousViewBeforeProfile !== 'public-profile'
      ? previousViewBeforeProfile
      : 'community';
    setCurrentView(returnView);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Resolve pending shared profile links dynamically as publicMemberAccounts load or via direct Firestore lookup
  useEffect(() => {
    if (currentView !== 'public-profile') {
      setIsResolvingPublicProfile(false);
      return;
    }
    const slug = pendingPublicProfileSlug?.trim();
    if (!slug) {
      setIsResolvingPublicProfile(false);
      return;
    }

    const localMatch = matchAccountBySlug(directShareablePool, slug);
    if (localMatch) {
      if (selectedPublicProfileId !== localMatch.id) {
        setSelectedPublicProfileId(localMatch.id);
      }
      setIsResolvingPublicProfile(false);
      return;
    }

    let cancelled = false;
    setIsResolvingPublicProfile(true);

    const resolveFromFirestore = async () => {
      try {
        // Attempt direct doc lookup by ID in /savedAccounts and /users, plus full collection scan for username/handle match
        const cleanDocId = sanitizeAccountId(slug);
        const candidates: UserAccount[] = [];

        try {
          const directSaved = await getDoc(doc(db, 'savedAccounts', cleanDocId));
          if (directSaved.exists()) {
            const raw = directSaved.data() as UserAccount;
            if (raw && raw.profile && isPublicMemberAccount(raw)) {
              candidates.push({ ...raw, id: raw.id || directSaved.id });
            }
          }
        } catch {}

        if (candidates.length === 0) {
          try {
            const savedSnap = await getDocs(collection(db, 'savedAccounts'));
            savedSnap.forEach(d => {
              const raw = d.data() as UserAccount;
              if (raw && raw.profile && isPublicMemberAccount(raw)) {
                candidates.push({ ...raw, id: raw.id || d.id });
              }
            });
          } catch {}
        }

        if (candidates.length === 0) {
          try {
            const directUser = await getDoc(doc(db, 'users', cleanDocId));
            if (directUser.exists()) {
              const raw = directUser.data() as Partial<UserProfile> & { activeAccountId?: string; username?: string };
              const built: UserAccount = {
                id: raw.activeAccountId || directUser.id,
                username: raw.username || raw.activeAccountId || directUser.id,
                email: raw.email || '',
                name: raw.name || 'Expat Member',
                createdAt: '2026-01-01',
                profile: mergeUserProfiles(null, { ...raw, id: raw.activeAccountId || directUser.id }, true),
              };
              if (isPublicMemberAccount(built)) {
                candidates.push(built);
              }
            }
          } catch {}
        }

        if (!cancelled) {
          const cloudMatch = matchAccountBySlug(candidates, slug);
          if (cloudMatch) {
            const healedMatch: UserAccount = {
              ...cloudMatch,
              profile: mergeUserProfiles(cloudMatch.profile, null, false),
            };
            setDirectFetchedPublicAccount(healedMatch);
            setSelectedPublicProfileId(healedMatch.id);
          }
          setIsResolvingPublicProfile(false);
        }
      } catch {
        if (!cancelled) {
          setIsResolvingPublicProfile(false);
        }
      }
    };

    const timer = setTimeout(() => {
      resolveFromFirestore();
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [currentView, pendingPublicProfileSlug, publicMemberAccounts]);

  // Synchronize URL & SEO when viewing a dedicated Public Profile page (never wipes ?profile= on mount!)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (currentView !== 'public-profile') return;

    if (selectedPublicProfileAccount) {
      updatePublicProfileSeo(selectedPublicProfileAccount);
      const preferredSlug =
        sanitizePublicHandle(selectedPublicProfileAccount.username || '') ||
        selectedPublicProfileAccount.id;
      const shareUrl = getPublicProfileUrl(preferredSlug);
      const currentFull = window.location.pathname + window.location.search;
      if (isPopStateNavigationRef.current) {
        isPopStateNavigationRef.current = false;
        return;
      }
      if (currentFull !== shareUrl) {
        try {
          if (window.location.search.includes('profile=') || window.location.pathname.startsWith('/expat/')) {
            window.history.replaceState(
              { view: 'public-profile', profileId: selectedPublicProfileAccount.id },
              '',
              shareUrl
            );
          } else {
            window.history.pushState(
              { view: 'public-profile', profileId: selectedPublicProfileAccount.id },
              '',
              shareUrl
            );
          }
        } catch {}
      }
    } else if (pendingPublicProfileSlug) {
      const shareUrl = getPublicProfileUrl(pendingPublicProfileSlug);
      const currentFull = window.location.pathname + window.location.search;
      if (currentFull !== shareUrl && !window.location.search.includes('profile=') && !window.location.pathname.startsWith('/expat/')) {
        try {
          window.history.pushState({ view: 'public-profile', profileSlug: pendingPublicProfileSlug }, '', shareUrl);
        } catch {}
      }
    }
  }, [currentView, selectedPublicProfileAccount, pendingPublicProfileSlug]);

  // Filters & Persona Lens
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [budgetMax, setBudgetMax] = useState(3500);
  const [selectedClimate, setSelectedClimate] = useState('All');
  const [visaDifficultyMax, setVisaDifficultyMax] = useState(5);
  const [visaIncomeMax, setVisaIncomeMax] = useState(3500);
  const [discreetLifestyleEnabled, setDiscreetLifestyleEnabled] = useState(true);
  const [currentPersona, setCurrentPersonaState] = useState<Persona>(() => {
    try {
      const saved = localStorage.getItem('refirely_persona');
      return saved === 'nomad' || saved === 'retiree' ? saved : 'retiree';
    } catch {
      return 'retiree';
    }
  });

  const setCurrentPersona = (persona: Persona) => {
    setCurrentPersonaState(persona);
    try {
      localStorage.setItem('refirely_persona', persona);
    } catch {}
  };

  const [sortBy, setSortBy] = useState<SortByType>('recommended');

  // Compared countries
  const [comparedCountryIds, setComparedCountryIds] = useState<string[]>(['portugal', 'spain']);

  // Checklist
  const [checklist, setChecklist] = useState<RelocationChecklistTask[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_checklist`) || localStorage.getItem('havenroute_app_state_v1_checklist');
      return saved ? JSON.parse(saved) : INITIAL_CHECKLIST;
    } catch {
      return INITIAL_CHECKLIST;
    }
  });

  // Helper to strip any Admin-authored threads or comments from public community state
  const sanitizePublicThreads = (list: CommunityThread[]): CommunityThread[] => {
    return list
      .filter(t => !(t.authorName || '').toLowerCase().includes('ganesh'))
      .map(t => ({
        ...t,
        comments: (t.comments || []).filter(c => !(c.authorName || '').toLowerCase().includes('ganesh')),
      }));
  };

  // Threads
  const [threads, setThreads] = useState<CommunityThread[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_threads`) || localStorage.getItem('havenroute_app_state_v1_threads');
      return saved ? sanitizePublicThreads(JSON.parse(saved)) : sanitizePublicThreads(INITIAL_THREADS);
    } catch {
      return sanitizePublicThreads(INITIAL_THREADS);
    }
  });

  // Meetups
  const [meetups, setMeetups] = useState<ExpatMeetup[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_meetups`) || localStorage.getItem('havenroute_app_state_v1_meetups');
      return saved ? JSON.parse(saved) : INITIAL_MEETUPS;
    } catch {
      return INITIAL_MEETUPS;
    }
  });

  // Direct Messages
  const [dmThreads, setDmThreads] = useState<DirectMessageThread[]>(() => {
    try {
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      const savedUserId = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_user_id`) || 'guest';
      if (explicitAuth === 'true' && savedUserId !== 'guest') {
        return loadUserDmThreads(savedUserId, DEFAULT_ACCOUNTS);
      }
    } catch {}
    return loadUserDmThreads('usr-ganesh', DEFAULT_ACCOUNTS);
  });
  const [activeDmThreadId, setActiveDmThreadId] = useState<string | null>(() => {
    try {
      const explicitAuth = localStorage.getItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`);
      const savedUserId = localStorage.getItem(`${LOCAL_STORAGE_KEY}_current_user_id`) || 'guest';
      if (explicitAuth === 'true' && savedUserId !== 'guest') {
        const loaded = loadUserDmThreads(savedUserId, DEFAULT_ACCOUNTS);
        return loaded[0]?.id || null;
      }
    } catch {}
    return 'dm-arthur';
  });

  // Notifications & Auto-Reply configuration state
  const [incomingNotification, setIncomingNotification] = useState<InAppMessageNotification | null>(null);
  const [enablePeerAutoReplies, setEnablePeerAutoRepliesState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`${LOCAL_STORAGE_KEY}_enable_peer_auto_replies`) === 'true';
    } catch {
      return false; // Disabled by default for authentic user-to-user messaging!
    }
  });

  const [notificationSoundEnabled, setNotificationSoundEnabledState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`${LOCAL_STORAGE_KEY}_notif_sound`) !== 'false';
    } catch {
      return true;
    }
  });

  const setEnablePeerAutoReplies = (enabled: boolean) => {
    setEnablePeerAutoRepliesState(enabled);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_enable_peer_auto_replies`, String(enabled));
    } catch {}
  };

  const setNotificationSoundEnabled = (enabled: boolean) => {
    setNotificationSoundEnabledState(enabled);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_notif_sound`, String(enabled));
    } catch {}
  };

  const dismissNotification = () => {
    setIncomingNotification(null);
  };

  const totalUnreadDms = React.useMemo(() => {
    if (!isAuthenticated || currentUserId === 'guest') return 0;
    return dmThreads.reduce((sum, t) => sum + (t.unreadCount || 0), 0);
  }, [dmThreads, isAuthenticated, currentUserId]);

  const getDeletedJournalIds = (): Set<string> => {
    try {
      const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_deleted_journal_ids`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {}
    return new Set();
  };

  // Country Journal state with local storage fallback
  const [journalEntries, setJournalEntries] = useState<Record<string, CountryJournalEntry>>(() => {
    const deletedIds = getDeletedJournalIds();
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_journal_entries`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const filtered: Record<string, CountryJournalEntry> = {};
          Object.entries(parsed).forEach(([k, v]) => {
            if (!deletedIds.has(k) && v) {
              filtered[k] = v as CountryJournalEntry;
            }
          });
          return filtered;
        }
      }
    } catch {}
    const seeded: Record<string, CountryJournalEntry> = {};
    Object.entries(INITIAL_JOURNAL_ENTRIES).forEach(([k, v]) => {
      if (!deletedIds.has(k)) seeded[k] = v;
    });
    return seeded;
  });

  // Persistent tombstone set of deleted feedback report IDs so deleted sample/testing tickets never reload
  const getDeletedFeedbackIds = (): Set<string> => {
    try {
      const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_deleted_feedback_ids`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {}
    return new Set();
  };

  const markFeedbackIdsDeleted = (ids: string[]) => {
    try {
      const current = getDeletedFeedbackIds();
      ids.forEach(id => current.add(id));
      const arr = Array.from(current);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_feedback_ids`, JSON.stringify(arr));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_seeded`, 'true');

      if (auth.currentUser) {
        const nowIso = new Date().toISOString();
        setDoc(doc(db, 'users', auth.currentUser.uid, 'workspace', 'deletedFeedbacks'), {
          id: 'deletedFeedbacks',
          userId: auth.currentUser.uid,
          deletedFeedbackIds: arr,
          updatedAt: nowIso,
        }).catch(() => {});
      }
    } catch {}
  };

  // Feedback & Bug Reports state with local storage fallback (strictly respects empty array [] and deleted IDs!)
  const [feedbackReports, setFeedbackReports] = useState<FeedbackReport[]>(() => {
    const deletedIds = getDeletedFeedbackIds();
    const isFeedbackSeeded = safeStorageGet(`${LOCAL_STORAGE_KEY}_feedback_seeded`) === 'true';

    try {
      const saved = safeStorageGet(`${LOCAL_STORAGE_KEY}_feedback_reports`);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(r => r && r.id && !deletedIds.has(r.id));
        }
      }
      // If feedback was already initialized or purged before, NEVER reload sample tickets
      if (isFeedbackSeeded) {
        return [];
      }
      safeStorageSet(`${LOCAL_STORAGE_KEY}_feedback_seeded`, 'true');
      return INITIAL_FEEDBACK_REPORTS.filter(r => !deletedIds.has(r.id));
    } catch {
      if (isFeedbackSeeded) return [];
      safeStorageSet(`${LOCAL_STORAGE_KEY}_feedback_seeded`, 'true');
      return INITIAL_FEEDBACK_REPORTS.filter(r => !deletedIds.has(r.id));
    }
  });

  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackInitialType, setFeedbackInitialType] = useState<FeedbackType>('feedback');

  const openFeedbackModal = (type: FeedbackType = 'feedback') => {
    setFeedbackInitialType(type);
    setIsFeedbackModalOpen(true);
  };

  const closeFeedbackModal = () => {
    setIsFeedbackModalOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_reports`, JSON.stringify(feedbackReports));
    } catch {}
  }, [feedbackReports]);

  // Dossier Downloads Tracking State with localStorage & real-time Firestore persistence
  const [dossierDownloads, setDossierDownloads] = useState<DossierDownloadRecord[]>(() => {
    try {
      const isExplicitlyCleared = localStorage.getItem(`${LOCAL_STORAGE_KEY}_dossier_downloads_cleared_v2`) === 'true';
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_dossier_downloads`);
      const parsedLocal: DossierDownloadRecord[] = saved ? JSON.parse(saved) : [];

      if (isExplicitlyCleared) {
        return Array.isArray(parsedLocal) ? parsedLocal : [];
      }

      // Merge INITIAL_DOSSIER_DOWNLOADS (with updated April 2026 timestamps + Sri Lanka & Brazil)
      // and any custom downloads saved in localStorage
      const mergedMap = new Map<string, DossierDownloadRecord>();
      INITIAL_DOSSIER_DOWNLOADS.forEach(item => {
        mergedMap.set(item.id, item);
      });
      if (Array.isArray(parsedLocal)) {
        parsedLocal.forEach(item => {
          if (!item || !item.id) return;
          // If it's a seed record (dl-1001..dl-1015), prefer the normalized April 2026 seed timestamp
          if (mergedMap.has(item.id) && item.id.startsWith('dl-10')) {
            return;
          }
          mergedMap.set(item.id, item);
        });
      }

      return Array.from(mergedMap.values()).sort(
        (a, b) => new Date(b.downloadedAt).getTime() - new Date(a.downloadedAt).getTime()
      );
    } catch {
      return INITIAL_DOSSIER_DOWNLOADS;
    }
  });

  const dossierDownloadsRef = React.useRef<DossierDownloadRecord[]>(dossierDownloads);
  useEffect(() => {
    dossierDownloadsRef.current = dossierDownloads;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_dossier_downloads`, JSON.stringify(dossierDownloads));
    } catch {}
  }, [dossierDownloads]);

  // Helper to sanitize a DossierDownloadRecord for Firestore (strips undefined values which Firestore rejects)
  const buildCleanFirestoreDownloadDoc = React.useCallback((rec: DossierDownloadRecord): Record<string, any> => {
    const docData: Record<string, any> = {
      id: rec.id,
      countryId: rec.countryId,
      countryName: rec.countryName,
      isRegisteredUser: Boolean(rec.isRegisteredUser),
      userName: rec.userName || 'Guest (Anonymous)',
      exportFormat: rec.exportFormat || 'Comprehensive 35-Page PDF Dossier',
      downloadedAt: rec.downloadedAt || new Date().toISOString(),
    };
    if (rec.countryCode) docData.countryCode = rec.countryCode;
    if (rec.flag) docData.flag = rec.flag;
    if (rec.userId) docData.userId = rec.userId;
    if (rec.userEmail) docData.userEmail = rec.userEmail;
    if (rec.deviceInfo) docData.deviceInfo = rec.deviceInfo;
    return docData;
  }, []);

  // Real-time listener on top-level /dossierDownloads collection so downloads across all devices/browsers sync live
  useEffect(() => {
    if (!db) return;
    let unsubscribe: (() => void) | undefined;
    try {
      const downloadsColl = collection(db, 'dossierDownloads');
      unsubscribe = onSnapshot(
        downloadsColl,
        snapshot => {
          if (snapshot.empty) return;
          const isExplicitlyCleared =
            safeStorageGet(`${LOCAL_STORAGE_KEY}_dossier_downloads_cleared_v2`) === 'true';

          const remoteRecords: DossierDownloadRecord[] = [];
          snapshot.forEach(docSnap => {
            const data = docSnap.data() as DossierDownloadRecord;
            if (data && data.id && data.countryId && data.countryName) {
              // Normalize any legacy seed records that had future 2026-10 timestamps
              const matchingSeed = INITIAL_DOSSIER_DOWNLOADS.find(s => s.id === data.id);
              remoteRecords.push(
                matchingSeed && data.id.startsWith('dl-10') ? matchingSeed : data
              );
            }
          });

          if (remoteRecords.length > 0) {
            setDossierDownloads(prev => {
              const map = new Map<string, DossierDownloadRecord>();
              if (!isExplicitlyCleared) {
                INITIAL_DOSSIER_DOWNLOADS.forEach(seed => map.set(seed.id, seed));
              }
              prev.forEach(item => {
                if (item && item.id) map.set(item.id, item);
              });
              let changed = false;
              remoteRecords.forEach(rem => {
                if (!map.has(rem.id)) {
                  changed = true;
                }
                map.set(rem.id, rem);
              });

              const sorted = Array.from(map.values()).sort(
                (a, b) => new Date(b.downloadedAt).getTime() - new Date(a.downloadedAt).getTime()
              );
              if (changed || sorted.length !== prev.length) {
                try {
                  localStorage.setItem(`${LOCAL_STORAGE_KEY}_dossier_downloads`, JSON.stringify(sorted));
                } catch {}
                return sorted;
              }
              return prev;
            });
          }
        },
        err => {
          console.warn('Real-time dossierDownloads listener notice:', err);
        }
      );
    } catch (e) {
      console.warn('Real-time dossierDownloads setup notice:', e);
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Push local/seed dossier downloads up to Firestore server so all devices share the complete audit trail
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!db) return;
      const currentDownloads = dossierDownloadsRef.current;
      currentDownloads.forEach(rec => {
        if (!rec || !rec.id) return;
        try {
          const docRef = doc(db, 'dossierDownloads', rec.id);
          setDoc(docRef, buildCleanFirestoreDownloadDoc(rec), { merge: true }).catch(() => {});
        } catch {}
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, [buildCleanFirestoreDownloadDoc]);

  const trackDossierDownload = React.useCallback(
    (countryId: string, countryName: string, exportFormat: string = 'Comprehensive 35-Page PDF Dossier') => {
      const isAuth = isAuthenticatedRef.current;
      const currentProfile = userProfileRef.current;
      const currentId = currentUserIdRef.current;
      const targetCountry = countriesRef.current.find(c => c.id === countryId);

      const resolvedUserName =
        isAuth && currentProfile?.name && currentProfile.name !== 'Guest User'
          ? currentProfile.name
          : 'Guest (Anonymous)';

      const resolvedEmail =
        isAuth && currentProfile?.email && !currentProfile.email.includes('guest')
          ? currentProfile.email
          : undefined;

      const newRecord: DossierDownloadRecord = {
        id: `dl-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        countryId,
        countryName: countryName || targetCountry?.name || countryId,
        countryCode: targetCountry?.code,
        flag: targetCountry?.flag,
        isRegisteredUser: Boolean(isAuth && currentId !== 'guest'),
        userId: isAuth && currentId !== 'guest' ? currentId : 'guest',
        userName: resolvedUserName,
        ...(resolvedEmail ? { userEmail: resolvedEmail } : {}),
        exportFormat,
        downloadedAt: new Date().toISOString(),
        deviceInfo:
          typeof navigator !== 'undefined'
            ? `${navigator.platform || 'Desktop'} · ${navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'}`
            : 'Desktop Browser',
      };

      setDossierDownloads(prev => {
        const updated = [newRecord, ...prev];
        dossierDownloadsRef.current = updated;
        try {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_dossier_downloads`, JSON.stringify(updated));
        } catch {}
        return updated;
      });

      // Immediately persist clean undefined-free record to Firestore /dossierDownloads/{id}
      try {
        if (db) {
          const docRef = doc(db, 'dossierDownloads', newRecord.id);
          setDoc(docRef, buildCleanFirestoreDownloadDoc(newRecord)).catch(err => {
            console.warn('Firestore dossierDownload write notice:', err);
          });
        }
      } catch {}

      // Fire Google Analytics 4 event
      try {
        trackAnalyticsEvent('dossier_pdf_download', {
          country_id: countryId,
          country_name: countryName,
          export_format: exportFormat,
          user_type: isAuth ? 'registered' : 'guest',
        });
      } catch {}
    },
    [buildCleanFirestoreDownloadDoc]
  );

  const clearAllDossierDownloads = React.useCallback(() => {
    const existingToClear = [...dossierDownloadsRef.current];
    setDossierDownloads([]);
    dossierDownloadsRef.current = [];
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_dossier_downloads`, JSON.stringify([]));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_dossier_downloads_cleared_v2`, 'true');
    } catch {}
    if (db) {
      existingToClear.forEach(rec => {
        if (rec?.id) {
          deleteDoc(doc(db, 'dossierDownloads', rec.id)).catch(() => {});
        }
      });
    }
  }, []);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(true);
  const [isFirebaseSyncing, setIsFirebaseSyncing] = useState<boolean>(false);
  const [lastCloudSyncTime, setLastCloudSyncTime] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`${LOCAL_STORAGE_KEY}_last_cloud_sync`);
    } catch {
      return null;
    }
  });
  const persistedFirestoreRoleRef = React.useRef<'member' | 'admin'>('member');

  // One-time Admin Firestore cleanup of retired Thailand mentor test accounts & demo mentor cards
  useEffect(() => {
    const emailLower = (auth.currentUser?.email || '').toLowerCase();
    if (!auth.currentUser || emailLower !== 'ganesh.indireddy@gmail.com') return;
    const cleanupKey = `${LOCAL_STORAGE_KEY}_thailand_test_users_purged_v1`;
    try {
      if (localStorage.getItem(cleanupKey) === 'true') return;
    } catch {}

    const runPurge = async () => {
      const testAccountIds = [
        'usr-pimchanok-th',
        'usr-arthit-th',
        'usr-kanya-th',
        'usr-rohan-bkk',
        'usr-ananya-hkt',
        'usr-vikram-cnx',
      ];
      const testMentorDocIds = [
        'mentor-rohan-bangkok',
        'mentor-ananya-phuket',
        'mentor-vikram-chiangmai',
      ];
      try {
        await Promise.all(
          testAccountIds.flatMap(id => [
            deleteDoc(doc(db, 'savedAccounts', id)).catch(() => {}),
            deleteDoc(doc(db, 'users', id)).catch(() => {}),
            auth.currentUser
              ? deleteDoc(doc(db, 'users', auth.currentUser.uid, 'savedAccounts', id)).catch(() => {})
              : Promise.resolve(),
          ])
        );
        await Promise.all(
          testMentorDocIds.map(mId => deleteDoc(doc(db, 'thailandMentors', mId)).catch(() => {}))
        );
        markUserAccountIdsDeleted(testAccountIds);
        localStorage.setItem(cleanupKey, 'true');
      } catch {
        // Non-fatal; will retry next Admin login
      }
    };
    runPurge();
  }, [firebaseUser?.uid]);

  // Live refs to prevent stale closures inside onAuthStateChanged, timers & async Firestore handlers
  const registeredAccountsRef = React.useRef<UserAccount[]>(registeredAccounts);
  const currentUserIdRef = React.useRef<string>(currentUserId);
  const isAuthenticatedRef = React.useRef<boolean>(isAuthenticated);
  const userProfileRef = React.useRef<UserProfile>(userProfile);
  const checklistRef = React.useRef<RelocationChecklistTask[]>(checklist);
  const journalEntriesRef = React.useRef<Record<string, CountryJournalEntry>>(journalEntries);
  const threadsRef = React.useRef<CommunityThread[]>(threads);
  const meetupsRef = React.useRef<ExpatMeetup[]>(meetups);
  const dmThreadsRef = React.useRef<DirectMessageThread[]>(dmThreads);
  const countriesRef = React.useRef<Country[]>(countries);
  const currentViewRef = React.useRef<AppView>(currentView);
  const activeDmThreadIdRef = React.useRef<string | null>(activeDmThreadId);
  const enablePeerAutoRepliesRef = React.useRef<boolean>(enablePeerAutoReplies);
  const notificationSoundEnabledRef = React.useRef<boolean>(notificationSoundEnabled);
  const logoutEpochRef = React.useRef<number>(0);
  const scrubbedEmailBioIdsRef = React.useRef<Set<string>>(new Set());

  useEffect(() => { registeredAccountsRef.current = registeredAccounts; }, [registeredAccounts]);
  useEffect(() => { currentUserIdRef.current = currentUserId; }, [currentUserId]);
  useEffect(() => { isAuthenticatedRef.current = isAuthenticated; }, [isAuthenticated]);
  useEffect(() => { userProfileRef.current = userProfile; }, [userProfile]);
  useEffect(() => { checklistRef.current = checklist; }, [checklist]);
  useEffect(() => { journalEntriesRef.current = journalEntries; }, [journalEntries]);
  useEffect(() => { threadsRef.current = threads; }, [threads]);
  useEffect(() => { meetupsRef.current = meetups; }, [meetups]);
  useEffect(() => { dmThreadsRef.current = dmThreads; }, [dmThreads]);
  useEffect(() => { countriesRef.current = countries; }, [countries]);
  useEffect(() => { currentViewRef.current = currentView; }, [currentView]);
  useEffect(() => { activeDmThreadIdRef.current = activeDmThreadId; }, [activeDmThreadId]);
  useEffect(() => { enablePeerAutoRepliesRef.current = enablePeerAutoReplies; }, [enablePeerAutoReplies]);
  useEffect(() => { notificationSoundEnabledRef.current = notificationSoundEnabled; }, [notificationSoundEnabled]);

  const recordSyncTimestamp = () => {
    const nowIso = new Date().toISOString();
    setLastCloudSyncTime(nowIso);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_last_cloud_sync`, nowIso);
    } catch {}
    return nowIso;
  };

  // Helper to persist a single UserAccount into Firestore (/users/{accountId}, /savedAccounts/{accountId}, /relocationChecklists/{accountId}, and /users/{uid}/savedAccounts/{accountId})
  const syncSingleAccountToFirestore = async (account: UserAccount): Promise<boolean> => {
    const currentUser = auth.currentUser;
    const currentUid = currentUser?.uid || account.id || 'community-member';
    const safeId = sanitizeAccountId(account.id);
    let currentAttemptPath = `savedAccounts/${safeId}`;
    const nowIso = new Date().toISOString();
    const safeName = (account.name?.trim() || account.profile?.name?.trim() || 'Retiree Member').slice(0, 100);
    const safeEmail = (account.email?.trim() || account.profile?.email?.trim() || currentUser?.email || 'member@refirely.org').slice(0, 150);
    const accountChecklist = JSON.parse(JSON.stringify(account.checklist || checklistRef.current || []));
    const cleanProfile = JSON.parse(
      JSON.stringify({
        ...account.profile,
        id: safeId,
        name: safeName,
        email: safeEmail,
        bio: sanitizePublicBio(account.profile?.bio),
        aboutMe: sanitizePublicBio(account.profile?.aboutMe),
      })
    );
    const safeUsername =
      sanitizePublicHandle(String(account.username || safeId)).slice(0, 64) || safeId;
    const safePayload = {
      id: safeId,
      userId: currentUid,
      username: safeUsername,
      name: safeName,
      email: safeEmail,
      signupNumber: typeof account.signupNumber === 'number' ? account.signupNumber : (account.profile?.signupNumber || undefined),
      createdAt: String(account.createdAt || nowIso.split('T')[0]).slice(0, 40),
      updatedAt: nowIso.slice(0, 40),
      profile: cleanProfile,
      checklist: accountChecklist,
    };

    try {
      // 1. Write to top-level /savedAccounts/{safeId} so all computers, browsers, and visitors see it!
      currentAttemptPath = `savedAccounts/${safeId}`;
      await setDoc(doc(db, 'savedAccounts', safeId), safePayload, { merge: true });

      // 2. Write to root /users/{safeId} so all expat profiles appear in /users
      currentAttemptPath = `users/${safeId}`;
      await setDoc(doc(db, 'users', safeId), {
        ...cleanProfile,
        id: safeId,
        userId: currentUid,
        username: String(account.username || safeId).trim().slice(0, 64) || safeId,
        name: safeName,
        email: safeEmail,
        role: account.profile?.role === 'admin' && (persistedFirestoreRoleRef.current === 'admin' || currentUser?.email === 'ganesh.indireddy@gmail.com') ? 'admin' : 'member',
        checklist: accountChecklist,
        updatedAt: nowIso.slice(0, 40),
      }, { merge: true });

      // 3. Write to subcollection /users/{uid}/savedAccounts/{safeId} if signed in
      if (currentUser) {
        currentAttemptPath = `users/${currentUser.uid}/savedAccounts/${safeId}`;
        await setDoc(doc(db, 'users', currentUser.uid, 'savedAccounts', safeId), safePayload, { merge: true });
      }

      // 4. Write to top-level /relocationChecklists/{safeId}
      try {
        currentAttemptPath = `relocationChecklists/${safeId}`;
        await setDoc(doc(db, 'relocationChecklists', safeId), {
          id: safeId,
          userId: currentUid,
          accountName: safeName,
          tasks: accountChecklist,
          updatedAt: nowIso.slice(0, 40),
        }, { merge: true });
      } catch {}

      recordSyncTimestamp();
      setIsFirebaseConnected(true);
      return true;
    } catch (err) {
      console.warn(`Cloud sync notice for ${currentAttemptPath}:`, err);
      return false;
    }
  };

  // Helper to sync root user document (/users/{uid}) + activeAccountId + active savedAccount
  const syncProfileToFirestore = async (
    profileSnapshot: UserProfile,
    checklistSnapshot?: RelocationChecklistTask[],
    explicitActiveAccountId?: string
  ) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const activeAccId = sanitizeAccountId(explicitActiveAccountId || currentUserIdRef.current || profileSnapshot.id || currentUser.uid);
    const docPath = `users/${currentUser.uid}`;
    const safeName = (profileSnapshot.name?.trim() || currentUser.displayName?.trim() || 'Retiree Member').slice(0, 100);
    const safeEmail = (profileSnapshot.email?.trim() || currentUser.email?.trim() || 'member@refirely.org').slice(0, 150);
    const sanitizedBio = sanitizePublicBio(profileSnapshot.bio);
    const sanitizedAboutMe = sanitizePublicBio(profileSnapshot.aboutMe);
    const safePayload = {
      ...profileSnapshot,
      id: currentUser.uid,
      userId: currentUser.uid,
      activeAccountId: activeAccId,
      name: safeName,
      email: safeEmail,
      bio: sanitizedBio,
      aboutMe: sanitizedAboutMe,
      role: persistedFirestoreRoleRef.current || 'member',
      checklist: checklistSnapshot ?? checklistRef.current,
      updatedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'users', currentUser.uid), safePayload);
      // Also persist into /users/{activeAccId}, /savedAccounts/{activeAccId}, and /users/{uid}/savedAccounts/{activeAccId}
      const matchingAcc = registeredAccountsRef.current.find(a => a.id === activeAccId);
      await syncSingleAccountToFirestore({
        id: activeAccId,
        username: matchingAcc?.username || activeAccId,
        email: safeEmail,
        name: safeName,
        createdAt: matchingAcc?.createdAt || new Date().toISOString().split('T')[0],
        profile: { ...profileSnapshot, id: activeAccId, name: safeName, email: safeEmail },
        checklist: checklistSnapshot ?? checklistRef.current,
      });
      recordSyncTimestamp();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  // Helper to sync workspace state (community threads, meetups, direct messages, custom countries, freedomMapQuiz) to /users/{uid}/workspace/{docId} AND top-level collections
  const syncWorkspaceToFirestore = async (
    docId: 'community' | 'countries' | 'freedomMapQuiz',
    payloadData: Record<string, unknown>
  ): Promise<boolean> => {
    const currentUser = auth.currentUser;
    if (!currentUser) return false;
    const docPath = `users/${currentUser.uid}/workspace/${docId}`;
    const nowIso = new Date().toISOString().slice(0, 40);
    try {
      await setDoc(doc(db, 'users', currentUser.uid, 'workspace', docId), {
        ...payloadData,
        id: docId,
        userId: currentUser.uid,
        updatedAt: nowIso,
      });

      if (docId === 'community') {
        const threadsList = (payloadData.threads as CommunityThread[]) || threadsRef.current;
        for (const t of threadsList) {
          const safeThreadId = sanitizeAccountId(t.id);
          await setDoc(doc(db, 'communityThreads', safeThreadId), {
            ...t,
            id: safeThreadId,
            userId: currentUser.uid,
            updatedAt: nowIso,
          });
        }
        const meetupsList = (payloadData.meetups as ExpatMeetup[]) || meetupsRef.current;
        for (const m of meetupsList) {
          const safeMeetupId = sanitizeAccountId(m.id);
          await setDoc(doc(db, 'expatMeetups', safeMeetupId), {
            ...m,
            id: safeMeetupId,
            userId: currentUser.uid,
            updatedAt: nowIso,
          });
        }
      }

      recordSyncTimestamp();
      setIsFirebaseConnected(true);
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, docPath);
      return false;
    }
  };

  // Detect user country via GeoIP (ipapi.co / ipinfo.io) with fallback to 'India'
  const detectUserCountryAsync = async (): Promise<string> => {
    try {
      const cached = localStorage.getItem('refirely_detected_country');
      if (cached) return cached;
    } catch {}
    try {
      const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(2500) });
      if (res.ok) {
        const data = await res.json();
        if (data && data.country_name) {
          try {
            localStorage.setItem('refirely_detected_country', data.country_name);
          } catch {}
          return data.country_name;
        }
      }
    } catch {}
    try {
      const res2 = await fetch('https://ipinfo.io/json', { signal: AbortSignal.timeout(2500) });
      if (res2.ok) {
        const data2 = await res2.json();
        if (data2 && data2.country) {
          const map: Record<string, string> = {
            IN: 'India',
            US: 'United States',
            GB: 'United Kingdom',
            CA: 'Canada',
            AU: 'Australia',
            AE: 'United Arab Emirates',
            DE: 'Germany',
            FR: 'France',
          };
          const resolved = map[data2.country] || data2.country || 'India';
          try {
            localStorage.setItem('refirely_detected_country', resolved);
          } catch {}
          return resolved;
        }
      }
    } catch {}
    return 'India';
  };

  // Build or resolve a complete UserAccount + UserProfile for any Google Auth user (admin or general Gmail user)
  const resolveGoogleAccountForUser = (
    user: FirebaseUser,
    accountsList: UserAccount[],
    firestoreRootData?: (Partial<UserProfile> & { activeAccountId?: string; checklist?: RelocationChecklistTask[] }) | null
  ): UserAccount => {
    const googleEmail = (user.email || '').trim().toLowerCase();
    const isAdminEmail = googleEmail === 'ganesh.indireddy@gmail.com';
    const defaultIds = new Set(DEFAULT_ACCOUNTS.map(d => d.id));

    // 1. Check if there is already a non-guest account matching this Google email
    // Non-admin Google users never match the 3 preloaded default IDs (usr-ganesh, usr-elena, usr-marcus)
    const existingByEmail = accountsList.find(
      a =>
        a.id !== 'guest' &&
        (isAdminEmail || !defaultIds.has(a.id)) &&
        a.email &&
        a.email.trim().toLowerCase() === googleEmail
    );

    // 2. Generate a clean human-readable User ID from the Gmail handle (e.g., usr-ganesh-photolife)
    const emailPrefix = googleEmail ? googleEmail.split('@')[0].replace(/[^a-z0-9]/g, '-') : '';
    let candidateId = existingByEmail?.id
      ? sanitizeAccountId(existingByEmail.id)
      : isAdminEmail
        ? 'usr-ganesh'
        : sanitizeAccountId(emailPrefix ? `usr-${emailPrefix}` : `usr-${user.uid.slice(0, 10)}`);

    // Ensure a non-admin Gmail user NEVER collides with the 3 preloaded default IDs
    if (!isAdminEmail && defaultIds.has(candidateId)) {
      candidateId = sanitizeAccountId(`usr-${emailPrefix || user.uid.slice(0, 8).toLowerCase()}-${user.uid.slice(0, 4).toLowerCase()}`);
    }

    // 3. Resolve display name prioritizing user-edited custom name in localStorage/profile/Firestore over default Google Auth displayName
    const googleDisplayName = !isGuestPlaceholder(user.displayName)
      ? user.displayName!.trim()
      : formatNameFromEmail(user.email);

    let customLocalName: string | null = null;
    try {
      customLocalName =
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_custom_name_${candidateId}`) ||
        (googleEmail ? localStorage.getItem(`${LOCAL_STORAGE_KEY}_custom_name_${googleEmail}`) : null);
      if (!customLocalName) {
        const savedProfRaw = localStorage.getItem(`${LOCAL_STORAGE_KEY}_profile_${candidateId}`);
        if (savedProfRaw) {
          const parsedProf = JSON.parse(savedProfRaw);
          if (parsedProf?.name && !isGuestPlaceholder(parsedProf.name)) {
            customLocalName = parsedProf.name.trim();
          }
        }
      }
    } catch {}

    const resolvedName = (
      (customLocalName && !isGuestPlaceholder(customLocalName) ? customLocalName.trim() : '') ||
      (!isGuestPlaceholder(existingByEmail?.profile?.name) ? existingByEmail!.profile.name.trim() : '') ||
      (!isGuestPlaceholder(existingByEmail?.name) ? existingByEmail!.name.trim() : '') ||
      (!isGuestPlaceholder(firestoreRootData?.name) ? firestoreRootData!.name!.trim() : '') ||
      googleDisplayName
    ).slice(0, 100);

    const resolvedEmail = (
      user.email?.trim() ||
      (!isGuestPlaceholder(existingByEmail?.email) ? existingByEmail!.email.trim() : '') ||
      (!isGuestPlaceholder(firestoreRootData?.email) ? firestoreRootData!.email!.trim() : '')
    ).slice(0, 150);

    // 3b. Resolve avatar prioritizing the user's real Google Auth photoURL over any preloaded sample Unsplash images!
    const googlePhotoUrl = user.photoURL?.trim() || '';
    if (googlePhotoUrl) {
      try {
        if (googleEmail) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_google_photo_${googleEmail}`, googlePhotoUrl);
        }
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_google_photo_${candidateId}`, googlePhotoUrl);
      } catch {}
    }

    let localSavedAvatar: string | null = null;
    let savedGooglePhoto: string | null = googlePhotoUrl || null;
    try {
      if (!savedGooglePhoto) {
        savedGooglePhoto =
          (googleEmail ? localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_${googleEmail}`) : null) ||
          localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_${candidateId}`);
      }

      const candidateLocalAvatar =
        (googleEmail ? localStorage.getItem(`${LOCAL_STORAGE_KEY}_avatar_${googleEmail}`) : null) ||
        localStorage.getItem(`${LOCAL_STORAGE_KEY}_avatar_${candidateId}`) ||
        (user.uid ? localStorage.getItem(`${LOCAL_STORAGE_KEY}_avatar_${user.uid}`) : null);

      if (candidateLocalAvatar && !isSampleStockAvatar(candidateLocalAvatar)) {
        localSavedAvatar = candidateLocalAvatar;
      }

      if (!localSavedAvatar) {
        const savedProfStr = localStorage.getItem(`${LOCAL_STORAGE_KEY}_profile_${candidateId}`);
        if (savedProfStr) {
          const parsed = JSON.parse(savedProfStr);
          if (parsed?.avatarUrl && !isSampleStockAvatar(parsed.avatarUrl)) {
            localSavedAvatar = parsed.avatarUrl;
          }
        }
      }
    } catch {}

    const nonSampleExistingAvatar =
      existingByEmail?.profile?.avatarUrl && !isSampleStockAvatar(existingByEmail.profile.avatarUrl)
        ? existingByEmail.profile.avatarUrl
        : null;

    const nonSampleFirestoreAvatar =
      firestoreRootData?.avatarUrl && !isSampleStockAvatar(firestoreRootData.avatarUrl)
        ? firestoreRootData.avatarUrl
        : null;

    const resolvedAvatar =
      savedGooglePhoto ||
      localSavedAvatar ||
      nonSampleExistingAvatar ||
      nonSampleFirestoreAvatar ||
      existingByEmail?.profile?.avatarUrl ||
      firestoreRootData?.avatarUrl ||
      '';

    // Heal any cached Unsplash sample avatar keys in localStorage with the resolved Gmail photo
    if (resolvedAvatar && !isSampleStockAvatar(resolvedAvatar)) {
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${candidateId}`, resolvedAvatar);
        if (googleEmail) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${googleEmail}`, resolvedAvatar);
        }
        if (user.uid) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${user.uid}`, resolvedAvatar);
        }
      } catch {}
    }

    // Smart-merge existingByEmail.profile, firestoreRootData, and per-account localStorage so travelHistory & languages are never lost!
    const rootProfileCandidate: Partial<UserProfile> | null = firestoreRootData
      ? {
          ...firestoreRootData,
          id: candidateId,
          name: resolvedName,
          email: resolvedEmail,
          avatarUrl: resolvedAvatar,
        }
      : null;

    const mergedBaseProfile = mergeUserProfiles(
      existingByEmail && existingByEmail.id !== 'guest'
        ? { ...existingByEmail.profile, id: candidateId }
        : {
            ...DEFAULT_ACCOUNTS[0].profile,
            id: candidateId,
            name: resolvedName,
            email: resolvedEmail,
            avatarUrl: resolvedAvatar,
            originCountry: localStorage.getItem('refirely_detected_country') || 'India',
            residingCountry: localStorage.getItem('refirely_detected_country') || 'India',
            originCity: '',
            targetCountry: 'Portugal',
            retirementTimelineYear: 2027,
            monthlyBudgetUSD: 2500,
            preferredClimate: 'Mediterranean',
            savedCountryIds: ['portugal', 'spain', 'costa-rica'],
            rsvpMeetupIds: [],
            appliedVisas: [],
            bio: DEFAULT_PUBLIC_MEMBER_BIO,
            aboutMe: '',
            occupationOrBackground: 'Global Expat Member',
            relocationStatus: 'Exploring Options',
            finances: DEFAULT_FINANCIAL_PORTFOLIO,
            role: isAdminEmail ? 'admin' : 'member',
            languagesKnown: [{ id: 'lang-en', language: 'English', proficiency: 'Fluent' }],
            interests: ['Coastal Living & Beaches', 'Healthcare & Wellness', 'Expat Meetups & Socializing'],
            travelHistory: [],
          },
      rootProfileCandidate,
      Boolean(rootProfileCandidate)
    );

    const finalProfile: UserProfile = {
      ...mergedBaseProfile,
      id: candidateId,
      name: resolvedName,
      email: resolvedEmail,
      avatarUrl: resolvedAvatar,
      finances: mergedBaseProfile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
      role: isAdminEmail ? (mergedBaseProfile.role || 'admin') : 'member',
    };

    const nowIso = new Date().toISOString();
    return {
      id: candidateId,
      username: existingByEmail?.username || emailPrefix || candidateId,
      email: resolvedEmail,
      password: existingByEmail?.password || 'password123',
      name: resolvedName,
      createdAt: existingByEmail?.createdAt || nowIso.split('T')[0],
      signupNumber: existingByEmail?.signupNumber ?? finalProfile.signupNumber,
      profile: finalProfile,
      checklist: existingByEmail?.checklist || firestoreRootData?.checklist || INITIAL_CHECKLIST,
      cloudSynced: true,
      lastSyncedAt: nowIso,
    };
  };

  // Force sync all local User IDs, Journal Entries, and Workspace Data to Firestore
  const syncAllAccountsToCloud = async (): Promise<{ success: boolean; syncedCount: number; error?: string }> => {
    setIsFirebaseSyncing(true);
    try {
      const currentUser = auth.currentUser;
      const currentUid = currentUser?.uid || 'community-member';
      let syncedCount = 0;
      const updatedAccounts: UserAccount[] = [];

      for (const acc of registeredAccountsRef.current) {
        if (!acc || !acc.id || acc.id === 'guest') continue;
        const safeId = sanitizeAccountId(acc.id);
        const ok = await syncSingleAccountToFirestore({ ...acc, id: safeId });
        const nowIso = new Date().toISOString();
        updatedAccounts.push({
          ...acc,
          id: safeId,
          cloudSynced: ok || acc.cloudSynced,
          lastSyncedAt: ok ? nowIso : acc.lastSyncedAt,
        });
        if (ok) syncedCount++;
      }

      setRegisteredAccounts(updatedAccounts);
      registeredAccountsRef.current = updatedAccounts;
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(updatedAccounts));
      } catch {}

      if (currentUser) {
        await syncProfileToFirestore(userProfileRef.current, checklistRef.current, currentUserIdRef.current);

        // Sync all Country Journal entries to /countryJournals/{countryId} and /users/{uid}/journalEntries/{countryId}
        const entries = Object.values(journalEntriesRef.current);
        for (const entry of entries) {
          if (!entry || !entry.countryId) continue;
          const safeCountryId = sanitizeAccountId(entry.countryId);
          const journalPayload = {
            ...entry,
            id: safeCountryId,
            countryId: safeCountryId,
            userId: currentUid,
            countryName: (entry.countryName || safeCountryId).slice(0, 100),
            privateNotes: (entry.privateNotes || '').slice(0, 5000),
            tags: Array.isArray(entry.tags) ? entry.tags.slice(0, 20) : [],
            scoutingTimeline: (entry.scoutingTimeline || '').slice(0, 100),
          };
          try {
            await setDoc(doc(db, 'users', currentUser.uid, 'journalEntries', safeCountryId), journalPayload);
            await setDoc(doc(db, 'countryJournals', safeCountryId), journalPayload);
          } catch {}
        }

        // Sync community threads, meetups, and direct messages to /users/{uid}/workspace/community and top-level collections
        try {
          await syncWorkspaceToFirestore('community', {
            threads: threadsRef.current,
            meetups: meetupsRef.current,
            dmThreads: dmThreadsRef.current,
          });
        } catch {}
      }

      setIsFirebaseConnected(true);
      return { success: true, syncedCount };
    } catch (err: any) {
      return { success: false, syncedCount: 0, error: err?.message || 'Failed to sync accounts to Firestore.' };
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  // Cleanly reset local & Firestore user state and re-seed fresh defaults
  const resetCloudAndLocalState = async (): Promise<{ success: boolean; message: string }> => {
    setIsFirebaseSyncing(true);
    try {
      // Clear local storage keys
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith(LOCAL_STORAGE_KEY) || k.startsWith('havenroute_app_state'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => {
        try {
          localStorage.removeItem(k);
        } catch {}
      });

      // Reset React state to fresh defaults
      const freshDefaultAcc = DEFAULT_ACCOUNTS[0];
      const freshProfile: UserProfile = {
        ...freshDefaultAcc.profile,
        finances: freshDefaultAcc.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
      };
      setCountries(INITIAL_COUNTRIES);
      setRegisteredAccounts(DEFAULT_ACCOUNTS);
      registeredAccountsRef.current = DEFAULT_ACCOUNTS;
      setCurrentUserId(freshDefaultAcc.id);
      currentUserIdRef.current = freshDefaultAcc.id;
      setUserProfile(freshProfile);
      userProfileRef.current = freshProfile;
      setChecklist(INITIAL_CHECKLIST);
      checklistRef.current = INITIAL_CHECKLIST;
      setThreads(INITIAL_THREADS);
      setMeetups(INITIAL_MEETUPS);
      setDmThreads(INITIAL_DM_THREADS);
      setJournalEntries(INITIAL_JOURNAL_ENTRIES);
      journalEntriesRef.current = INITIAL_JOURNAL_ENTRIES;
      setIsAuthenticated(true);

      // If signed in to Firebase, clean and re-seed Firestore documents for this user
      const currentUser = auth.currentUser;
      if (currentUser) {
        const savedAccSnap = await getDocs(collection(db, 'users', currentUser.uid, 'savedAccounts'));
        for (const docSnap of savedAccSnap.docs) {
          await deleteDoc(doc(db, 'users', currentUser.uid, 'savedAccounts', docSnap.id));
        }
        const journalSnap = await getDocs(collection(db, 'users', currentUser.uid, 'journalEntries'));
        for (const docSnap of journalSnap.docs) {
          await deleteDoc(doc(db, 'users', currentUser.uid, 'journalEntries', docSnap.id));
        }
        for (const acc of DEFAULT_ACCOUNTS) {
          await syncSingleAccountToFirestore(acc);
        }
        await syncProfileToFirestore(freshProfile, INITIAL_CHECKLIST, freshDefaultAcc.id);
        return {
          success: true,
          message: 'Firestore database & local state have been freshly reset and re-seeded with clean defaults!',
        };
      }

      return {
        success: true,
        message: 'Application state & local storage have been freshly reset to clean defaults!',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Encountered an error while resetting state.',
      };
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  // Live Firestore connection health check
  const testFirestoreConnection = async (): Promise<{ connected: boolean; latencyMs: number; message: string }> => {
    const start = performance.now();
    try {
      if (auth.currentUser) {
        await getDocFromServer(doc(db, 'users', auth.currentUser.uid));
      } else {
        await getDocFromServer(doc(db, 'test', 'connection'));
      }
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      setIsFirebaseConnected(true);
      return {
        connected: true,
        latencyMs,
        message: auth.currentUser
          ? `Connected & authenticated as ${auth.currentUser.email || auth.currentUser.uid} (${latencyMs}ms)`
          : `Firestore database reachable (${latencyMs}ms). Connect Google Auth to enable write sync.`,
      };
    } catch (err: any) {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      const msg = err instanceof Error ? err.message : String(err);
      // Permission-denied on /test/connection when unauthenticated actually proves the Firestore server is online and enforcing rules!
      if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
        setIsFirebaseConnected(true);
        return {
          connected: true,
          latencyMs,
          message: `Firestore security rules active & server reachable (${latencyMs}ms). Sign in with Google to read/write your private User IDs.`,
        };
      }
      setIsFirebaseConnected(false);
      return {
        connected: false,
        latencyMs,
        message: `Connection issue: ${msg}`,
      };
    }
  };

  // Sync journal entries to local storage and active account
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_journal_entries`, JSON.stringify(journalEntries));
      if (currentUserId && currentUserId !== 'guest') {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_journal_${currentUserId}`, JSON.stringify(journalEntries));
      }
    } catch {}
  }, [journalEntries, currentUserId]);

  // Sync with Firebase Authentication & Firestore WITHOUT overwriting custom created User IDs!
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // If user explicitly logged out, do not auto-restore session from cached Firebase IndexedDB state
        try {
          if (localStorage.getItem(`${LOCAL_STORAGE_KEY}_logged_out_explicitly`) === 'true') {
            setFirebaseUser(null);
            setIsAuthenticated(false);
            isAuthenticatedRef.current = false;
            await signOut(auth).catch(() => {});
            return;
          }
        } catch {}

        const syncEpoch = logoutEpochRef.current;
        setFirebaseUser(user);
        setIsFirebaseSyncing(true);

        // Immediately resolve and activate the Google user's account BEFORE any Firestore network calls
        // so the UI immediately shows their real Google Name, Gmail ID, and usr-<gmail> User ID (never "Guest")!
        const googleEmail = (user.email || '').trim().toLowerCase();
        const isAdminUser = googleEmail === 'ganesh.indireddy@gmail.com';
        const immediateGoogleAcc = resolveGoogleAccountForUser(user, registeredAccountsRef.current, null);

        setCurrentUserId(immediateGoogleAcc.id);
        currentUserIdRef.current = immediateGoogleAcc.id;
        setUserProfile(immediateGoogleAcc.profile);
        userProfileRef.current = immediateGoogleAcc.profile;
        setIsAuthenticated(true);
        isAuthenticatedRef.current = true;
        const hasPendingQuiz = hasPendingFreedomQuizHydration();
        if (
          !hasPendingQuiz &&
          (isAdminUser || immediateGoogleAcc.id === 'usr-ganesh' || immediateGoogleAcc.profile.role === 'admin') &&
          (currentViewRef.current === 'landing' || currentViewRef.current === 'dashboard')
        ) {
          setCurrentView('admin');
          currentViewRef.current = 'admin';
        }
        try {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, immediateGoogleAcc.id);
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(immediateGoogleAcc.profile));
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'true');
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
        } catch {}

        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);

          // Load any remote tombstones for deleted users and feedback
          try {
            const delAccDocSnap = await getDoc(doc(db, 'users', user.uid, 'workspace', 'deletedAccounts'));
            if (delAccDocSnap.exists()) {
              const data = delAccDocSnap.data() as any;
              if (Array.isArray(data.deletedUserIds)) {
                const localDeleted = getDeletedUserAccountIds();
                data.deletedUserIds.forEach((id: string) => localDeleted.add(id));
                localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_user_ids`, JSON.stringify(Array.from(localDeleted)));
              }
            }
          } catch {}

          try {
            const delFbDocSnap = await getDoc(doc(db, 'users', user.uid, 'workspace', 'deletedFeedbacks'));
            if (delFbDocSnap.exists()) {
              const data = delFbDocSnap.data() as any;
              if (Array.isArray(data.deletedFeedbackIds)) {
                const localDeleted = getDeletedFeedbackIds();
                data.deletedFeedbackIds.forEach((id: string) => localDeleted.add(id));
                localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_feedback_ids`, JSON.stringify(Array.from(localDeleted)));
              }
            }
          } catch {}

          const currentDeletedUserIds = getDeletedUserAccountIds();
          const currentDeletedFeedbackIds = getDeletedFeedbackIds();

          // 1. Fetch all saved custom User IDs belonging to this Firebase user from /users/{uid}/savedAccounts
          const savedAccCollRef = collection(db, 'users', user.uid, 'savedAccounts');
          const savedAccSnap = await getDocs(savedAccCollRef);
          const defaultIds = new Set(DEFAULT_ACCOUNTS.map(d => d.id));
          const remoteAccountsMap = new Map<string, UserAccount>();
          savedAccSnap.forEach(d => {
            const data = d.data() as any;
            if (data && data.id && data.id !== 'guest' && data.profile) {
              if (currentDeletedUserIds.has(data.id)) {
                return;
              }
              if (!isAdminUser && defaultIds.has(data.id)) {
                return;
              }
              const matchingDefault = DEFAULT_ACCOUNTS.find(def => def.id === data.id);
              const cleanName = !isGuestPlaceholder(data.name)
                ? data.name
                : !isGuestPlaceholder(data.profile?.name)
                  ? data.profile.name
                  : matchingDefault?.name || immediateGoogleAcc.name;
              const cleanEmail = matchingDefault
                ? matchingDefault.email
                : !isGuestPlaceholder(data.email)
                  ? data.email
                  : !isGuestPlaceholder(data.profile?.email)
                    ? data.profile.email
                    : immediateGoogleAcc.email;
              remoteAccountsMap.set(data.id, {
                id: data.id,
                username: data.username || data.id,
                email: cleanEmail,
                password: data.password || matchingDefault?.password || 'password123',
                name: cleanName,
                createdAt: data.createdAt || '2026-01-01',
                signupNumber: typeof data.signupNumber === 'number' ? data.signupNumber : data.profile?.signupNumber,
                profile: mergeUserProfiles(null, {
                  ...data.profile,
                  id: data.id,
                  name: cleanName,
                  email: cleanEmail,
                  finances: data.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                }),
                checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
                cloudSynced: true,
                lastSyncedAt: data.updatedAt || new Date().toISOString(),
              });
            }
          });

          // Fetch top-level /savedAccounts and /users and smart-merge them (NEVER skip if remoteAccountsMap already has a stale subcollection copy!)
          try {
            const topSavedSnap = await getDocs(collection(db, 'savedAccounts'));
            topSavedSnap.forEach(d => {
              const data = d.data() as any;
              if (
                data &&
                data.id &&
                data.id !== 'guest' &&
                !String(data.id).startsWith('usr-p-') &&
                data.profile
              ) {
                if (currentDeletedUserIds.has(data.id)) {
                  return;
                }
                const cleanName = !isGuestPlaceholder(data.name)
                  ? data.name
                  : !isGuestPlaceholder(data.profile?.name)
                    ? data.profile.name
                    : formatNameFromEmail(data.email);
                const cleanEmail = !isGuestPlaceholder(data.email)
                  ? data.email
                  : !isGuestPlaceholder(data.profile?.email)
                    ? data.profile.email
                    : 'member@refirely.org';
                const topAcc: UserAccount = {
                  id: data.id,
                  username: data.username || data.id,
                  email: cleanEmail,
                  password: data.password || 'password123',
                  name: cleanName,
                  createdAt: data.createdAt || '2026-01-01',
                  signupNumber: typeof data.signupNumber === 'number' ? data.signupNumber : data.profile?.signupNumber,
                  profile: mergeUserProfiles(null, {
                    ...data.profile,
                    id: data.id,
                    name: cleanName,
                    email: cleanEmail,
                    finances: data.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                  }),
                  checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
                  cloudSynced: true,
                  lastSyncedAt: data.updatedAt || new Date().toISOString(),
                };
                const existingInRemote = remoteAccountsMap.get(data.id);
                remoteAccountsMap.set(
                  data.id,
                  existingInRemote ? mergeUserAccounts(existingInRemote, topAcc) : topAcc
                );
              }
            });
          } catch (e) {
            console.warn('Top-level savedAccounts fetch notice:', e);
          }

          // Also fetch root /users collection to recover any travelHistory or languages saved under /users/{firebaseUid} or /users/{accountId}
          try {
            const allUsersSnap = await getDocs(collection(db, 'users'));
            allUsersSnap.forEach(uSnap => {
              const uData = uSnap.data() as any;
              if (!uData) return;
              const uDocId = uSnap.id;
              if (currentDeletedUserIds.has(uDocId)) return;
              // Permanently scrub legacy email-in-bio strings on root /users/{uDocId} docs for existing signups
              if (
                (isAdminUser || uDocId === user.uid || uData.userId === user.uid) &&
                (containsEmailAddress(uData.bio) || containsEmailAddress(uData.aboutMe)) &&
                !scrubbedEmailBioIdsRef.current.has(`root-user:${uDocId}`)
              ) {
                scrubbedEmailBioIdsRef.current.add(`root-user:${uDocId}`);
                setDoc(
                  doc(db, 'users', uDocId),
                  {
                    ...uData,
                    id: uDocId,
                    name: String(uData.name || 'Expat Member').slice(0, 100),
                    bio: sanitizePublicBio(uData.bio),
                    aboutMe: sanitizePublicBio(uData.aboutMe),
                  },
                  { merge: true }
                ).catch(() => {});
              }
              const uActiveAccId = String(uData.activeAccountId || '').trim();
              const uEmailLower = String(uData.email || '').trim().toLowerCase();

              let matchedAnyRemote = false;
              for (const [accId, accObj] of Array.from(remoteAccountsMap.entries())) {
                const accEmailLower = (accObj.email || '').trim().toLowerCase();
                const isMatch =
                  uDocId === accId ||
                  uActiveAccId === accId ||
                  (accEmailLower &&
                    accEmailLower !== 'member@refirely.org' &&
                    uEmailLower === accEmailLower &&
                    (accId === 'usr-ganesh' || uEmailLower !== 'ganesh.indireddy@gmail.com'));

                if (isMatch) {
                  matchedAnyRemote = true;
                  const candidateProfile: Partial<UserProfile> = {
                    ...(uData.profile || {}),
                    ...uData,
                    id: accId,
                    name: !isGuestPlaceholder(uData.name) ? uData.name : accObj.name,
                    email: !isGuestPlaceholder(uData.email) ? uData.email : accObj.email,
                  };
                  const mergedProf = mergeUserProfiles(
                    accObj.profile,
                    candidateProfile,
                    Boolean(
                      (Array.isArray(candidateProfile.travelHistory) &&
                        candidateProfile.travelHistory.length > (accObj.profile.travelHistory?.length || 0)) ||
                        (Array.isArray(candidateProfile.languagesKnown) &&
                          candidateProfile.languagesKnown.length > (accObj.profile.languagesKnown?.length || 0))
                    )
                  );
                  remoteAccountsMap.set(accId, {
                    ...accObj,
                    profile: mergedProf,
                    checklist:
                      (!accObj.checklist || accObj.checklist.length === 0) &&
                      Array.isArray(uData.checklist) &&
                      uData.checklist.length > 0
                        ? uData.checklist
                        : accObj.checklist,
                  });
                }
              }

              // If a real user document exists in /users/{uDocId} with a real email but was missing from /savedAccounts, recover it!
              if (!matchedAnyRemote && uDocId !== 'guest' && uData.id !== 'guest') {
                const uNameRaw = String(uData.name || uData.profile?.name || '').trim();
                if (!isGuestPlaceholder(uEmailLower) && uEmailLower.includes('@')) {
                  let recoveredId = '';
                  if (uEmailLower === 'ganesh.indireddy@gmail.com' || uDocId === 'usr-ganesh' || uActiveAccId === 'usr-ganesh') {
                    recoveredId = 'usr-ganesh';
                  } else if (uActiveAccId && uActiveAccId !== 'guest') {
                    recoveredId = sanitizeAccountId(uActiveAccId);
                  } else if (uDocId.startsWith('usr-')) {
                    recoveredId = sanitizeAccountId(uDocId);
                  } else {
                    recoveredId = sanitizeAccountId(`usr-${uEmailLower.split('@')[0].replace(/[^a-z0-9]/gi, '-')}`);
                  }
                  if (recoveredId && recoveredId !== 'guest' && !currentDeletedUserIds.has(recoveredId)) {
                    const cleanName = !isGuestPlaceholder(uNameRaw)
                      ? uNameRaw
                      : formatNameFromEmail(uData.email || recoveredId);
                    const cleanEmail = String(uData.email).trim();
                    const recProfile = mergeUserProfiles(null, {
                      ...(uData.profile || {}),
                      ...uData,
                      id: recoveredId,
                      name: cleanName,
                      email: cleanEmail,
                      role: recoveredId === 'usr-ganesh' || uEmailLower === 'ganesh.indireddy@gmail.com' ? 'admin' : 'member',
                      finances: uData.finances || uData.profile?.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                    });
                    remoteAccountsMap.set(recoveredId, {
                      id: recoveredId,
                      username: sanitizePublicHandle(uData.username) || recoveredId,
                      email: cleanEmail,
                      password: uData.password || 'password123',
                      name: cleanName,
                      createdAt: (uData.createdAt || uData.updatedAt || new Date().toISOString()).slice(0, 10),
                      signupNumber: typeof uData.signupNumber === 'number' ? uData.signupNumber : uData.profile?.signupNumber,
                      profile: recProfile,
                      checklist: Array.isArray(uData.checklist) ? uData.checklist : INITIAL_CHECKLIST,
                      cloudSynced: false,
                      lastSyncedAt: uData.updatedAt || new Date().toISOString(),
                    });
                  }
                }
              }
            });
          } catch (e) {
            console.warn('Top-level users fetch notice:', e);
          }

          // 2. Read root /users/{uid} document if it exists
          let firestoreRootData: (UserProfile & { activeAccountId?: string; checklist?: RelocationChecklistTask[] }) | null = null;
          if (userDocSnap.exists()) {
            firestoreRootData = userDocSnap.data() as UserProfile & { activeAccountId?: string; checklist?: RelocationChecklistTask[] };
            persistedFirestoreRoleRef.current =
              isAdminUser || firestoreRootData.role === 'admin' ? 'admin' : 'member';
          } else {
            persistedFirestoreRoleRef.current = isAdminUser ? 'admin' : 'member';
          }

          // 3. Build merged accounts map (NEVER force-reinject deleted DEFAULT_ACCOUNTS!)
          const localAccounts = registeredAccountsRef.current.filter(
            a => a.id !== 'guest' && !currentDeletedUserIds.has(a.id)
          );
          const mergedMap = new Map<string, UserAccount>();

          // Ensure primary admin account (usr-ganesh) is retained
          const ganeshDefault = DEFAULT_ACCOUNTS[0];
          if (!currentDeletedUserIds.has(ganeshDefault.id)) {
            mergedMap.set(sanitizeAccountId(ganeshDefault.id), ganeshDefault);
          }

          for (const localAcc of localAccounts) {
            const safeLocalId = sanitizeAccountId(localAcc.id);
            if (currentDeletedUserIds.has(safeLocalId)) continue;
            const matchingDefault = DEFAULT_ACCOUNTS.find(d => d.id === safeLocalId);
            if (matchingDefault) {
              mergedMap.set(safeLocalId, {
                ...localAcc,
                email: matchingDefault.email,
                profile: mergeUserProfiles(localAcc.profile, { email: matchingDefault.email }, false),
              });
            } else {
              mergedMap.set(safeLocalId, {
                ...localAcc,
                profile: mergeUserProfiles(localAcc.profile, null, false),
              });
            }
          }
          remoteAccountsMap.forEach((acc, id) => {
            if (!currentDeletedUserIds.has(id)) {
              const existingLocal = mergedMap.get(id);
              mergedMap.set(id, existingLocal ? mergeUserAccounts(existingLocal, acc) : acc);
            }
          });

          // Proactively purge only deleted static demo accounts from Firestore
          for (const deadId of Array.from(currentDeletedUserIds)) {
            if (deadId === 'usr-ganesh' || !STATIC_DEMO_ACCOUNT_IDS.has(deadId)) continue;
            const safeDeadId = sanitizeAccountId(deadId);
            try {
              await deleteDoc(doc(db, 'users', user.uid, 'savedAccounts', safeDeadId));
              await deleteDoc(doc(db, 'savedAccounts', safeDeadId));
              if (safeDeadId !== user.uid) {
                await deleteDoc(doc(db, 'users', safeDeadId));
              }
              await deleteDoc(doc(db, 'relocationChecklists', safeDeadId));
            } catch {}
          }

          // Proactively purge any tombstoned feedback tickets from Firestore and clean up active state
          for (const deadFbId of Array.from(currentDeletedFeedbackIds)) {
            try {
              await deleteDoc(doc(db, 'feedbackReports', deadFbId));
            } catch {}
          }
          setFeedbackReports(prev => {
            const cleaned = prev.filter(r => !currentDeletedFeedbackIds.has(r.id));
            try {
              localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_reports`, JSON.stringify(cleaned));
            } catch {}
            return cleaned;
          });

          // 4. Resolve the signed-in Google user's dedicated UserAccount (e.g. usr-<gmail-handle>) with their Google Name, Gmail ID, and Avatar
          let resolvedGoogleAccount = resolveGoogleAccountForUser(
            user,
            Array.from(mergedMap.values()),
            firestoreRootData
          );

          // Automatically hydrate any pending homepage Freedom Map Quiz answers from localStorage into Firestore
          const quizHydrationResult = hydrateUserProfileFromFreedomQuiz(
            resolvedGoogleAccount.profile,
            countries,
            DEFAULT_FINANCIAL_PORTFOLIO
          );
          if (quizHydrationResult.hydrated) {
            resolvedGoogleAccount = {
              ...resolvedGoogleAccount,
              profile: quizHydrationResult.profile,
              cloudSynced: false,
            };
            setCurrentPersona(quizHydrationResult.persona);
          }
          mergedMap.set(resolvedGoogleAccount.id, resolvedGoogleAccount);

          // 5. Sync accounts to Firestore:
          const nowIso = new Date().toISOString();
          for (const [safeId, acc] of Array.from(mergedMap.entries())) {
            if (currentDeletedUserIds.has(safeId)) continue;
            const belongsToCurrentUser =
              safeId === resolvedGoogleAccount.id ||
              (!defaultIds.has(safeId) && acc.email.trim().toLowerCase() === googleEmail) ||
              (isAdminUser && (!acc.cloudSynced || (acc.profile.travelHistory?.length || 0) > 0));

            if (belongsToCurrentUser) {
              const synced = await syncSingleAccountToFirestore({ ...acc, id: safeId });
              mergedMap.set(safeId, {
                ...acc,
                id: safeId,
                cloudSynced: synced,
                lastSyncedAt: synced ? nowIso : acc.lastSyncedAt,
              });
            }
          }

          if (logoutEpochRef.current !== syncEpoch || !isAuthenticatedRef.current) {
            return;
          }

          const mergedAccountsList = Array.from(mergedMap.values());
          setRegisteredAccounts(mergedAccountsList);
          registeredAccountsRef.current = mergedAccountsList;
          try {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(mergedAccountsList));
          } catch {}

          // 6. Reconcile cross-device Freedom Map Quiz from Firestore workspace, root user doc, saved account, and localStorage
          let activeAccount = mergedMap.get(resolvedGoogleAccount.id) || resolvedGoogleAccount;
          let workspaceFreedomQuiz: FreedomQuizState | null = null;
          try {
            const quizWorkspaceSnap = await getDoc(doc(db, 'users', user.uid, 'workspace', 'freedomMapQuiz'));
            if (quizWorkspaceSnap.exists()) {
              const qData = quizWorkspaceSnap.data() as any;
              workspaceFreedomQuiz = normalizeFreedomQuizState(qData?.quiz || qData);
            }
          } catch {}

          const localSavedQuiz = loadFreedomQuizState();
          const bestSyncedQuiz = quizHydrationResult.hydrated
            ? normalizeFreedomQuizState(activeAccount.profile.freedomMapQuiz) || localSavedQuiz
            : pickNewestFreedomQuizState(
                workspaceFreedomQuiz,
                firestoreRootData?.freedomMapQuiz,
                activeAccount.profile.freedomMapQuiz,
                localSavedQuiz
              );

          if (bestSyncedQuiz) {
            const updatedProfileWithQuiz: UserProfile = {
              ...activeAccount.profile,
              freedomMapQuiz: bestSyncedQuiz,
            };
            activeAccount = {
              ...activeAccount,
              profile: updatedProfileWithQuiz,
            };
            mergedMap.set(activeAccount.id, activeAccount);
            saveFreedomQuizState(bestSyncedQuiz, { preserveTimestamp: true });

            const needsCloudQuizWrite =
              quizHydrationResult.hydrated ||
              !workspaceFreedomQuiz ||
              workspaceFreedomQuiz.updatedAt !== bestSyncedQuiz.updatedAt ||
              firestoreRootData?.freedomMapQuiz?.updatedAt !== bestSyncedQuiz.updatedAt;
            if (needsCloudQuizWrite) {
              syncWorkspaceToFirestore('freedomMapQuiz', { quiz: bestSyncedQuiz }).catch(() => {});
              syncSingleAccountToFirestore(activeAccount).catch(() => {});
            }
          }

          // Activate the signed-in Google user's User ID and profile
          setCurrentUserId(activeAccount.id);
          currentUserIdRef.current = activeAccount.id;
          setUserProfile({
            ...activeAccount.profile,
            id: activeAccount.id,
            name: activeAccount.name,
            email: activeAccount.email,
            finances: activeAccount.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
          });
          userProfileRef.current = activeAccount.profile;
          if (Array.isArray(activeAccount.checklist) && activeAccount.checklist.length > 0) {
            setChecklist(activeAccount.checklist);
          }

          try {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, activeAccount.id);
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(activeAccount.profile));
          } catch {}

          // 7. Always write/repair root /users/{uid} document with the real Google Name, Email, and activeAccountId (healing any old "Guest" record)
          await setDoc(userDocRef, {
            ...activeAccount.profile,
            id: user.uid,
            userId: user.uid,
            activeAccountId: activeAccount.id,
            name: activeAccount.name.slice(0, 100),
            email: activeAccount.email.slice(0, 150),
            role: persistedFirestoreRoleRef.current,
            checklist: activeAccount.checklist || checklistRef.current,
            updatedAt: nowIso,
          });

          if (quizHydrationResult.hydrated) {
            // Quiz inputs are now saved to Firestore; stay on the homepage so the user sees their unlocked results right away
            // and navigates to Dashboard only when clicking "Open My Dashboard".
            clearPendingFreedomQuizHydration();
          }

          // 4. Fetch user's journal entries from Firestore and sync all entries to top-level /countryJournals
          const journalCollRef = collection(db, 'users', user.uid, 'journalEntries');
          const journalSnap = await getDocs(journalCollRef);
          const deletedJournalIds = getDeletedJournalIds();
          const mergedJournal: Record<string, CountryJournalEntry> = {};
          Object.entries({
            ...INITIAL_JOURNAL_ENTRIES,
            ...journalEntriesRef.current,
          }).forEach(([k, v]) => {
            if (!deletedJournalIds.has(k) && v) {
              mergedJournal[k] = v;
            }
          });
          if (!journalSnap.empty) {
            journalSnap.forEach(d => {
              if (!deletedJournalIds.has(d.id)) {
                mergedJournal[d.id] = d.data() as CountryJournalEntry;
              }
            });
          }
          setJournalEntries(mergedJournal);
          for (const entry of Object.values(mergedJournal)) {
            if (!entry?.countryId) continue;
            const safeCountryId = sanitizeAccountId(entry.countryId);
            const journalPayload = {
              ...entry,
              id: safeCountryId,
              countryId: safeCountryId,
              userId: user.uid,
              countryName: (entry.countryName || safeCountryId).slice(0, 100),
              privateNotes: (entry.privateNotes || '').slice(0, 5000),
              tags: Array.isArray(entry.tags) ? entry.tags.slice(0, 20) : [],
              scoutingTimeline: (entry.scoutingTimeline || '').slice(0, 100),
            };
            await setDoc(doc(db, 'users', user.uid, 'journalEntries', safeCountryId), journalPayload);
            await setDoc(doc(db, 'countryJournals', safeCountryId), journalPayload);
          }

          // 5. Fetch or seed workspace community data (/users/{uid}/workspace/community, /communityThreads, /expatMeetups)
          const commDocRef = doc(db, 'users', user.uid, 'workspace', 'community');
          const commSnap = await getDoc(commDocRef);
          let nextThreads = threadsRef.current;
          let nextMeetups = meetupsRef.current;
          let nextDmThreads = dmThreadsRef.current;
          if (commSnap.exists()) {
            const commData = commSnap.data() as any;
            if (Array.isArray(commData.threads) && commData.threads.length > 0) {
              nextThreads = sanitizePublicThreads(commData.threads);
              setThreads(nextThreads);
            }
            if (Array.isArray(commData.meetups) && commData.meetups.length > 0) {
              nextMeetups = commData.meetups;
              setMeetups(nextMeetups);
            }
            // Load user-specific authentic DM threads, never overwrite with generic workspace community data
            const userDmThreads = loadUserDmThreads(activeAccount.id, mergedAccountsList);
            nextDmThreads = userDmThreads;
            setDmThreads(userDmThreads);
          } else {
            const userDmThreads = loadUserDmThreads(activeAccount.id, mergedAccountsList);
            nextDmThreads = userDmThreads;
            setDmThreads(userDmThreads);
          }
          await syncWorkspaceToFirestore('community', {
            threads: nextThreads,
            meetups: nextMeetups,
            dmThreads: nextDmThreads,
          });

          if (logoutEpochRef.current !== syncEpoch || !isAuthenticatedRef.current) {
            return;
          }

          recordSyncTimestamp();
          setIsFirebaseConnected(true);
          setIsAuthenticated(true);
          try {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
          } catch {}
        } catch (error) {
          console.warn('Firestore initial sync notice:', error);
        } finally {
          setIsFirebaseSyncing(false);
        }
      } else {
        setFirebaseUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time cross-device listener for Freedom Map Quiz stored in /users/{uid}/workspace/freedomMapQuiz
  useEffect(() => {
    if (!firebaseUser) return;
    const quizDocRef = doc(db, 'users', firebaseUser.uid, 'workspace', 'freedomMapQuiz');
    const unsubscribe = onSnapshot(
      quizDocRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as any;
        const remoteQuiz = normalizeFreedomQuizState(data?.quiz || data);
        if (!remoteQuiz) return;
        const localQuiz = normalizeFreedomQuizState(userProfileRef.current?.freedomMapQuiz) || loadFreedomQuizState();
        const newest = pickNewestFreedomQuizState(remoteQuiz, localQuiz);
        if (newest && (!localQuiz || newest.updatedAt !== localQuiz.updatedAt)) {
          setUserProfile(prev => {
            const next = { ...prev, freedomMapQuiz: newest };
            userProfileRef.current = next;
            try {
              localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(next));
              if (currentUserIdRef.current && currentUserIdRef.current !== 'guest') {
                localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile_${currentUserIdRef.current}`, JSON.stringify(next));
              }
            } catch {}
            return next;
          });
          saveFreedomQuizState(newest, { preserveTimestamp: true });
        }
      },
      (err) => {
        console.warn('Real-time freedomMapQuiz listener notice:', err);
      }
    );
    return () => unsubscribe();
  }, [firebaseUser]);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(registeredAccounts));
    } catch {}
  }, [registeredAccounts]);

  // Live listener for real-time in-app direct message dispatching across active sessions
  useEffect(() => {
    const handleDmDispatched = (e: Event) => {
      const customEvent = e as CustomEvent;
      const detail = customEvent.detail;
      if (!detail) return;
      if (detail.recipientId === currentUserIdRef.current && isAuthenticatedRef.current) {
        const reloaded = loadUserDmThreads(currentUserIdRef.current, registeredAccountsRef.current);
        const sorted = sortDmThreadsByLatest(reloaded);
        setDmThreads(sorted);

        const isActivelyViewingThisThread =
          currentViewRef.current === 'messages' && activeDmThreadIdRef.current === detail.threadId;

        if (isActivelyViewingThisThread) {
          markThreadAsRead(detail.threadId);
        } else {
          setIncomingNotification(detail.notification);
          if (notificationSoundEnabledRef.current) {
            playNotificationChime();
          }
        }
      }
    };

    window.addEventListener('refirely:dm_dispatched', handleDmDispatched);
    return () => {
      window.removeEventListener('refirely:dm_dispatched', handleDmDispatched);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, currentUserId);
    } catch {}
  }, [currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, JSON.stringify(isAuthenticated));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, isAuthenticated ? 'true' : 'false');
    } catch {}
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_countries`, JSON.stringify(countries));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_countries_rev`, COUNTRIES_DATA_REVISION);
    } catch {}
  }, [countries]);

  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(userProfile));
    } catch {}
  }, [userProfile, isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_checklist`, JSON.stringify(checklist));
      if (currentUserId && currentUserId !== 'guest') {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_checklist_${currentUserId}`, JSON.stringify(checklist));
      }
    } catch {}
  }, [checklist, currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_threads`, JSON.stringify(threads));
    } catch {}
  }, [threads]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_meetups`, JSON.stringify(meetups));
    } catch {}
  }, [meetups]);

  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_dmThreads`, JSON.stringify(dmThreads));
    } catch {}
  }, [dmThreads]);

  // Handlers
  const navigateToCountry = (id: string) => {
    setActiveCountryId(id);
    setCurrentView('country-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedCountry = countries.find(c => c.id === activeCountryId) || countries[0];

  const updateCountry = (updated: Country) => {
    setCountries(prev => prev.map(c => c.id === updated.id ? updated : c));
  };

  const addCountry = (newCountry: Country) => {
    setCountries(prev => [newCountry, ...prev]);
  };

  const deleteCountry = (id: string) => {
    setCountries(prev => prev.filter(c => c.id !== id));
  };

  // Auth operations: supports login by User ID (id), Username, OR Email Address with strict password verification
  const login = (identifier: string, password?: string) => {
    const cleanInput = identifier.trim().toLowerCase();
    if (!password || !password.trim()) {
      return {
        success: false,
        error: 'Please enter your password to sign in.',
      };
    }

    const account = registeredAccounts.find(
      a =>
        a.email.toLowerCase() === cleanInput ||
        a.id.toLowerCase() === cleanInput ||
        (a.username && a.username.toLowerCase() === cleanInput)
    );

    if (!account) {
      // Also attempt Firebase Email/Password sign-in in the background if it looks like an email
      if (cleanInput.includes('@') && password) {
        signInWithEmailAndPassword(auth, cleanInput, password).catch(() => {});
      }
      return {
        success: false,
        error: `No User ID or email matching "${identifier.trim()}" was found. Please check your User ID or create a new account.`,
      };
    }

    const expectedPassword = account.password || 'password123';
    if (password !== expectedPassword) {
      return {
        success: false,
        error: 'Incorrect password. Please enter the valid password for this account.',
      };
    }

    const isAccountOwnerAdmin =
      account.id === 'usr-ganesh' ||
      account.email.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
      account.profile.role === 'admin';

    // If logging in as Admin or a Google-linked account, prefer any saved Google photo or live auth.currentUser.photoURL over sample Unsplash photos
    let effectiveAvatar = account.profile.avatarUrl || '';
    if (isSampleStockAvatar(effectiveAvatar)) {
      try {
        const storedGooglePhoto =
          localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_${account.email.toLowerCase()}`) ||
          localStorage.getItem(`${LOCAL_STORAGE_KEY}_google_photo_${account.id}`) ||
          (auth.currentUser?.email?.toLowerCase() === account.email.toLowerCase() ? auth.currentUser?.photoURL : '') ||
          '';
        if (storedGooglePhoto) {
          effectiveAvatar = storedGooglePhoto;
        } else if (isAccountOwnerAdmin) {
          effectiveAvatar = '';
        }
      } catch {}
    }

    const mergedAccountProfile = mergeUserProfiles(account.profile, null, false);
    const restoredProfile: UserProfile = {
      ...mergedAccountProfile,
      id: account.id,
      avatarUrl: effectiveAvatar || mergedAccountProfile.avatarUrl,
      role: isAccountOwnerAdmin ? 'admin' : mergedAccountProfile.role || 'member',
      finances: mergedAccountProfile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
    };

    const updatedAccountForLogin: UserAccount = {
      ...account,
      profile: restoredProfile,
      name: restoredProfile.name,
      email: restoredProfile.email,
    };
    const nextAccountsOnLogin = registeredAccountsRef.current.map(a =>
      a.id === account.id ? updatedAccountForLogin : a
    );
    registeredAccountsRef.current = nextAccountsOnLogin;
    setRegisteredAccounts(nextAccountsOnLogin);

    setCurrentUserId(account.id);
    currentUserIdRef.current = account.id;
    setUserProfile(restoredProfile);
    userProfileRef.current = restoredProfile;
    if (restoredProfile.freedomMapQuiz) {
      const normalizedQuiz = normalizeFreedomQuizState(restoredProfile.freedomMapQuiz);
      if (normalizedQuiz) {
        saveFreedomQuizState(normalizedQuiz, { preserveTimestamp: true });
      }
    }
    setIsAuthenticated(true);
    isAuthenticatedRef.current = true;
    if (
      currentViewRef.current === 'visa-check' ||
      currentViewRef.current === 'explore' ||
      currentViewRef.current === 'compare' ||
      currentViewRef.current === 'fire-calculator' ||
      currentViewRef.current === 'iq-quiz'
    ) {
      // Keep user right on Visa Check, Explore Havens, Compare Studio, or FIRE Calculator so gated features unlock in place
    } else if (isAccountOwnerAdmin) {
      setCurrentView('admin');
      currentViewRef.current = 'admin';
    } else if (currentViewRef.current === 'admin') {
      setCurrentView('dashboard');
      currentViewRef.current = 'dashboard';
    }

    // Restore per-account checklist & journal if stored
    try {
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_logged_out_explicitly`);
      const savedChecklist = localStorage.getItem(`${LOCAL_STORAGE_KEY}_checklist_${account.id}`);
      if (savedChecklist) {
        setChecklist(JSON.parse(savedChecklist));
      } else if (account.checklist) {
        setChecklist(account.checklist);
      }
      const savedJournal = localStorage.getItem(`${LOCAL_STORAGE_KEY}_journal_${account.id}`);
      if (savedJournal) {
        setJournalEntries(JSON.parse(savedJournal));
      } else if (account.journalEntries) {
        setJournalEntries(account.journalEntries);
      }
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextAccountsOnLogin));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, account.id);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(restoredProfile));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile_${account.id}`, JSON.stringify(restoredProfile));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'true');
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
    } catch {}

    // Load account-specific DM threads and check for pending notification alerts
    try {
      if (currentUserIdRef.current && currentUserIdRef.current !== 'guest' && currentUserIdRef.current !== account.id) {
        saveUserDmThreads(currentUserIdRef.current, dmThreadsRef.current);
      }
      const userThreads = loadUserDmThreads(account.id, nextAccountsOnLogin);
      setDmThreads(userThreads);
      setActiveDmThreadId(userThreads[0]?.id || null);

      const pendingNotif = popPendingNotificationForUser(account.id);
      if (pendingNotif) {
        setIncomingNotification(pendingNotif);
        if (notificationSoundEnabledRef.current) {
          playNotificationChime();
        }
      }
    } catch (e) {
      console.warn('Notice loading user inbox on signin:', e);
    }

    // Always sync the logged-in account (including travelHistory) to /savedAccounts/{account.id}
    syncSingleAccountToFirestore(updatedAccountForLogin).catch(() => {});

    // If connected to Firebase, persist activeAccountId to Firestore so page refresh keeps this User ID active
    if (auth.currentUser) {
      syncProfileToFirestore(restoredProfile, account.checklist || checklist, account.id);
    }

    return { success: true };
  };

  const signup = (data: {
    customUserId?: string;
    name: string;
    email: string;
    password?: string;
    originCountry?: string;
    residingCountry?: string;
    originCity?: string;
    targetCountry?: string;
    retirementTimelineYear?: number;
    monthlyBudgetUSD?: number;
    preferredClimate?: ClimateCategory | 'Any';
    relocationStatus?: 'Exploring Options' | 'Scouting In-Person' | 'Visa In-Progress' | 'Relocated & Settled' | 'Early Retired (FIRE)';
    occupationOrBackground?: string;
    communityRole?: CommunityMemberRole;
    socialToggles?: UserSocialToggles;
    bio?: string;
    aboutMe?: string;
    avatarUrl?: string;
    interests?: string[];
    languagesKnown?: KnownLanguage[];
    travelHistory?: VisitedCountry[];
    skipAnalytics?: boolean;
  }) => {
    const cleanEmail = data.email.trim().toLowerCase();
    const desiredIdRaw = data.customUserId?.trim()
      ? sanitizeAccountId(data.customUserId.trim())
      : sanitizeAccountId(`usr-${data.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`);

    const existing = registeredAccounts.find(
      a =>
        a.email.toLowerCase() === cleanEmail ||
        a.id.toLowerCase() === desiredIdRaw.toLowerCase() ||
        (a.username && a.username.toLowerCase() === desiredIdRaw.toLowerCase())
    );
    if (existing) {
      return {
        success: false,
        error: `An account with this User ID ("${existing.id}") or email ("${existing.email}") already exists. Please sign in or pick a different User ID.`,
      };
    }

    const newId = desiredIdRaw;
    const resolvedSignupRole: CommunityMemberRole = data.communityRole || 'explorer';
    const baseNewProfile: UserProfile = {
      id: newId,
      name: data.name.trim(),
      email: cleanEmail,
      avatarUrl: data.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
      originCountry: data.originCountry || localStorage.getItem('refirely_detected_country') || 'India',
      residingCountry: data.residingCountry || data.originCountry || localStorage.getItem('refirely_detected_country') || 'India',
      originCity: data.originCity || '',
      targetCountry: data.targetCountry || 'Portugal',
      retirementTimelineYear: data.retirementTimelineYear || 2027,
      monthlyBudgetUSD: data.monthlyBudgetUSD || 2500,
      preferredClimate: data.preferredClimate || 'Mediterranean',
      savedCountryIds: [data.targetCountry?.toLowerCase().replace(/\s+/g, '-') || 'portugal'],
      rsvpMeetupIds: [],
      appliedVisas: [],
      bio: data.bio || (
        resolvedSignupRole === 'agency'
          ? `Verified relocation & visa service agency helping FIRE movers settle in ${data.residingCountry || data.targetCountry || 'abroad'}.`
          : resolvedSignupRole === 'mentor'
          ? `Local expat mentor in ${data.residingCountry || data.originCountry || 'abroad'} helping FIRE explorers plan their move.`
          : `Aspiring FIRE explorer heading to ${data.targetCountry || 'abroad'}.`
      ),
      aboutMe: data.aboutMe || '',
      occupationOrBackground:
        data.occupationOrBackground ||
        (resolvedSignupRole === 'agency'
          ? 'Relocation & Visa Advisory Agency'
          : resolvedSignupRole === 'mentor'
          ? 'Expat Mentor & Local Scout'
          : 'FIRE Explorer'),
      relocationStatus:
        data.relocationStatus ||
        (resolvedSignupRole === 'explorer' ? 'Exploring Options' : 'Relocated & Settled'),
      communityRole: resolvedSignupRole,
      socialToggles: {
        inTownThisWeek: Boolean(data.socialToggles?.inTownThisWeek),
        openToCoffeeCoworking: Boolean(data.socialToggles?.openToCoffeeCoworking),
        openToDatingPartner: Boolean(data.socialToggles?.openToDatingPartner),
      },
      finances: {
        ...DEFAULT_FINANCIAL_PORTFOLIO,
        updatedAt: new Date().toISOString().split('T')[0],
      },
      role: 'member',
      languagesKnown: data.languagesKnown || [
        { id: `lang-${Date.now()}`, language: 'English', proficiency: 'Native' },
      ],
      interests: data.interests || [
        'Coastal Living & Beaches',
        'Healthcare & Wellness',
        'Expat Meetups & Socializing',
      ],
      travelHistory: data.travelHistory || [],
    };

    const signupQuizHydration = hydrateUserProfileFromFreedomQuiz(
      baseNewProfile,
      countries,
      DEFAULT_FINANCIAL_PORTFOLIO
    );
    const newProfile: UserProfile = signupQuizHydration.hydrated
      ? signupQuizHydration.profile
      : baseNewProfile;
    if (signupQuizHydration.hydrated) {
      setCurrentPersona(signupQuizHydration.persona);
      clearPendingFreedomQuizHydration();
    }

    const isCloudReady = Boolean(auth.currentUser);
    const nowIso = new Date().toISOString();

    const newAccount: UserAccount = {
      id: newId,
      username: data.customUserId?.trim() || newId,
      email: cleanEmail,
      password: data.password || 'password123',
      name: data.name.trim(),
      createdAt: nowIso.split('T')[0],
      profile: newProfile,
      checklist: INITIAL_CHECKLIST,
      journalEntries: INITIAL_JOURNAL_ENTRIES,
      cloudSynced: isCloudReady,
      lastSyncedAt: isCloudReady ? nowIso : undefined,
    };

    const nextAccounts = [newAccount, ...registeredAccounts];
    setRegisteredAccounts(nextAccounts);
    registeredAccountsRef.current = nextAccounts;
    setCurrentUserId(newId);
    currentUserIdRef.current = newId;
    setUserProfile(newProfile);
    userProfileRef.current = newProfile;
    setChecklist(INITIAL_CHECKLIST);
    setIsAuthenticated(true);
    isAuthenticatedRef.current = true;
    if (currentViewRef.current === 'admin') {
      setCurrentView('dashboard');
      currentViewRef.current = 'dashboard';
    }

    try {
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_logged_out_explicitly`);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextAccounts));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, newId);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(newProfile));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_checklist_${newId}`, JSON.stringify(INITIAL_CHECKLIST));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'true');
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
    } catch {}

    unmarkUserAccountIdsDeleted([newId]);

    // Immediately persist the newly created User ID to Firestore server so all devices & browsers see it!
    syncSingleAccountToFirestore(newAccount).catch(err => {
      console.warn('Initial cloud sync notice for new account:', err);
    });

    const fireEmailSignUpAndAdsConversion = (userIdOverride?: string) => {
      if (data.skipAnalytics) return;
      trackSignupConversion({
        method: 'Email',
        userId: userIdOverride || newId,
        source: currentViewRef.current || 'email_form',
      });
    };

    if (auth.currentUser) {
      fireEmailSignUpAndAdsConversion(newId);
      syncProfileToFirestore(newProfile, INITIAL_CHECKLIST, newId);
    } else if (data.password && data.password.length >= 6) {
      // Fire conversion immediately for this newly created account (deduplicated by newId)
      fireEmailSignUpAndAdsConversion(newId);
      // Attempt Firebase Email/Password creation if enabled in Firebase Console
      createUserWithEmailAndPassword(auth, cleanEmail, data.password)
        .then(async () => {
          await syncProfileToFirestore(newProfile, INITIAL_CHECKLIST, newId);
        })
        .catch(() => {
          // Email/password provider not enabled in Firebase Console; new account is stored in Firestore /savedAccounts
        });
    } else {
      fireEmailSignUpAndAdsConversion(newId);
    }

    return { success: true, createdUserId: newId };
  };

  const logout = async () => {
    // Save current account snapshot into registeredAccounts before logging out so zero work is ever lost
    if (currentUserId && currentUserId !== 'guest') {
      const activeId = currentUserIdRef.current;
      const latestProfile = userProfileRef.current;
      saveUserDmThreads(activeId, dmThreadsRef.current);
      const updatedAccounts = registeredAccountsRef.current.map(acc =>
        acc.id === activeId
          ? {
              ...acc,
              profile: latestProfile,
              name: latestProfile.name,
              email: latestProfile.email,
              checklist: checklistRef.current,
              journalEntries: journalEntriesRef.current,
              lastSyncedAt: new Date().toISOString(),
            }
          : acc
      );
      registeredAccountsRef.current = updatedAccounts;
      setRegisteredAccounts(updatedAccounts);
      const activeAccToSync = updatedAccounts.find(a => a.id === activeId);
      if (activeAccToSync) {
        await syncSingleAccountToFirestore(activeAccToSync).catch(() => {});
      }
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(updatedAccounts));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile_${activeId}`, JSON.stringify(latestProfile));
        if (latestProfile.avatarUrl) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${activeId}`, latestProfile.avatarUrl);
          if (latestProfile.email) {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${latestProfile.email.trim().toLowerCase()}`, latestProfile.avatarUrl);
          }
          if (auth.currentUser?.uid) {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${auth.currentUser.uid}`, latestProfile.avatarUrl);
          }
        }
      } catch {}
    }
    // Increment logout epoch so any in-flight Firestore sync immediately aborts
    logoutEpochRef.current += 1;

    // Immediately clear local storage auth state & active session refs before async Firebase signOut
    setIsAuthenticated(false);
    isAuthenticatedRef.current = false;
    setFirebaseUser(null);
    setCurrentUserId('guest');
    currentUserIdRef.current = 'guest';
    setUserProfile(GUEST_PROFILE);
    userProfileRef.current = GUEST_PROFILE;
    setDmThreads([]);
    dmThreadsRef.current = [];
    setActiveDmThreadId(null);
    activeDmThreadIdRef.current = null;
    setIncomingNotification(null);
    setCurrentView('landing');
    currentViewRef.current = 'landing';
    setAuthModalTab('login');
    setIsAuthModalOpen(true);

    try {
      window.history.pushState({ view: 'landing' }, '', '/');
    } catch {}

    if (freedomQuizSyncTimerRef.current) {
      window.clearTimeout(freedomQuizSyncTimerRef.current);
      freedomQuizSyncTimerRef.current = null;
    }
    clearFreedomQuizState();

    try {
      // IMPORTANT: Never delete _registered_accounts or per-user snapshots on logout!
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_logged_out_explicitly`, 'true');
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, 'guest');
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(GUEST_PROFILE));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'false');
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'false');
    } catch {}

    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch (e) {
      console.warn('Firebase sign-out notice:', e);
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      try {
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}_logged_out_explicitly`);
      } catch {}
      setIsFirebaseSyncing(true);
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const additionalUserInfo = getAdditionalUserInfo(result);

      // Detect user country via GeoIP for new Google/Gmail signup
      const detectedCountry = await detectUserCountryAsync();
      try {
        localStorage.setItem('refirely_detected_country', detectedCountry);
      } catch {}

      const googleEmail = (user.email || '').trim().toLowerCase();
      const hadExistingLocalAccount = registeredAccountsRef.current.some(
        a => a.id !== 'guest' && a.email && a.email.trim().toLowerCase() === googleEmail
      );

      // Pre-fetch user document from Firestore if it exists so custom avatar & profile are instantly resolved
      let firestoreRootData: (UserProfile & { activeAccountId?: string; checklist?: RelocationChecklistTask[] }) | null = null;
      try {
        const docSnap = await getDoc(doc(db, 'users', user.uid));
        if (docSnap.exists()) {
          firestoreRootData = docSnap.data() as any;
        }
      } catch {}

      const isBrandNewGoogleSignup =
        Boolean(additionalUserInfo?.isNewUser) || (!firestoreRootData && !hadExistingLocalAccount);

      // Immediately create/resolve the Google user's dedicated User ID (e.g., usr-<gmail-handle>) and profile
      let googleAcc = resolveGoogleAccountForUser(user, registeredAccountsRef.current, firestoreRootData);
      const googleQuizHydration = hydrateUserProfileFromFreedomQuiz(
        googleAcc.profile,
        countries,
        DEFAULT_FINANCIAL_PORTFOLIO
      );
      if (googleQuizHydration.hydrated) {
        googleAcc = {
          ...googleAcc,
          profile: googleQuizHydration.profile,
        };
        setCurrentPersona(googleQuizHydration.persona);
      }

      const nextAccounts = [
        googleAcc,
        ...registeredAccountsRef.current.filter(a => a.id !== googleAcc.id && a.id !== 'guest'),
      ];

      setFirebaseUser(user);
      setRegisteredAccounts(nextAccounts);
      registeredAccountsRef.current = nextAccounts;
      setCurrentUserId(googleAcc.id);
      currentUserIdRef.current = googleAcc.id;
      setUserProfile(googleAcc.profile);
      userProfileRef.current = googleAcc.profile;
      const syncedGoogleQuiz = pickNewestFreedomQuizState(
        googleAcc.profile.freedomMapQuiz,
        firestoreRootData?.freedomMapQuiz
      );
      if (syncedGoogleQuiz) {
        saveFreedomQuizState(syncedGoogleQuiz, { preserveTimestamp: true });
      }
      setIsAuthenticated(true);
      isAuthenticatedRef.current = true;
      if (
        googleQuizHydration.hydrated ||
        currentViewRef.current === 'visa-check' ||
        currentViewRef.current === 'explore' ||
        currentViewRef.current === 'compare' ||
        currentViewRef.current === 'fire-calculator' ||
        currentViewRef.current === 'iq-quiz'
      ) {
        // Stay right on the Freedom Map Reveal screen, Visa Check, Explore Havens, Compare Studio, or FIRE Calculator
        // so both new signups and returning members immediately view unlocked results in place.
      } else if (googleAcc.id === 'usr-ganesh' || googleAcc.profile.role === 'admin') {
        setCurrentView('admin');
        currentViewRef.current = 'admin';
      } else if (currentViewRef.current === 'admin') {
        setCurrentView('dashboard');
        currentViewRef.current = 'dashboard';
      }

      if (isBrandNewGoogleSignup) {
        trackSignupConversion({
          method: 'Google',
          userId: user.uid,
          source: currentViewRef.current || 'google_oauth',
        });
      }

      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextAccounts));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, googleAcc.id);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(googleAcc.profile));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile_${googleAcc.id}`, JSON.stringify(googleAcc.profile));
        if (googleAcc.profile.avatarUrl) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${googleAcc.id}`, googleAcc.profile.avatarUrl);
          if (googleAcc.email) {
            localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${googleAcc.email.trim().toLowerCase()}`, googleAcc.profile.avatarUrl);
          }
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${user.uid}`, googleAcc.profile.avatarUrl);
        }
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'true');
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
      } catch {}

      // Clear any previous deletion tombstone for this re-registering/signing-in Google user and sync immediately to Firestore
      unmarkUserAccountIdsDeleted([googleAcc.id, user.uid]);
      syncSingleAccountToFirestore(googleAcc).catch(() => {});
      syncProfileToFirestore(googleAcc.profile, googleAcc.checklist || checklistRef.current, googleAcc.id).catch(() => {});
      if (googleQuizHydration.hydrated && googleAcc.profile.freedomMapQuiz) {
        syncWorkspaceToFirestore('freedomMapQuiz', { quiz: googleAcc.profile.freedomMapQuiz }).catch(() => {});
      }

      // Load Google user's DM inbox and pop pending notifications
      try {
        const userThreads = loadUserDmThreads(googleAcc.id, nextAccounts);
        setDmThreads(userThreads);
        setActiveDmThreadId(userThreads[0]?.id || null);

        const pendingNotif = popPendingNotificationForUser(googleAcc.id);
        if (pendingNotif) {
          setIncomingNotification(pendingNotif);
          if (notificationSoundEnabledRef.current) {
            playNotificationChime();
          }
        }
      } catch {}

      return { success: true };
    } catch (err: any) {
      console.error('Google Sign-in error:', err);
      const code = err?.code || '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        return {
          success: false,
          error: `This domain (${host}) is not authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`,
        };
      }
      if (code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Google sign-in popup was closed before completing.' };
      }
      return { success: false, error: err?.message || 'Google sign-in was not completed.' };
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  // Country Journal operations
  const getJournalEntry = (countryId: string): CountryJournalEntry | undefined => {
    return journalEntries[countryId];
  };

  const saveJournalEntry = async (entry: {
    countryId: string;
    countryName: string;
    countryFlag: string;
    interestLevel: InterestLevel;
    privateNotes: string;
    tags?: string[];
    scoutingTimeline?: string;
    personalBudgetEstimateUSD?: number;
    visitedBefore?: boolean;
    isFavorited?: boolean;
  }): Promise<{ success: boolean; error?: string }> => {
    const existing = journalEntries[entry.countryId];
    const now = new Date().toISOString();
    const resolvedBudget = entry.personalBudgetEstimateUSD ?? existing?.personalBudgetEstimateUSD;
    const updatedEntry: CountryJournalEntry = {
      id: entry.countryId,
      userId: auth.currentUser?.uid || userProfile.id,
      countryId: entry.countryId,
      countryName: entry.countryName.slice(0, 100),
      countryFlag: entry.countryFlag,
      interestLevel: entry.interestLevel,
      privateNotes: (entry.privateNotes || '').slice(0, 5000),
      tags: (entry.tags || existing?.tags || []).slice(0, 20),
      scoutingTimeline: (entry.scoutingTimeline || existing?.scoutingTimeline || '').slice(0, 100),
      ...(resolvedBudget !== undefined ? { personalBudgetEstimateUSD: resolvedBudget } : {}),
      visitedBefore: entry.visitedBefore ?? (userProfile.travelHistory?.some(t => t.countryName.toLowerCase() === entry.countryName.toLowerCase()) || false),
      isFavorited: entry.isFavorited ?? userProfile.savedCountryIds.includes(entry.countryId),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    // Un-tombstone if previously deleted
    try {
      const deletedIds = getDeletedJournalIds();
      if (deletedIds.has(entry.countryId)) {
        deletedIds.delete(entry.countryId);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_journal_ids`, JSON.stringify(Array.from(deletedIds)));
      }
    } catch {}

    // Immediate local update
    setJournalEntries(prev => {
      const next = {
        ...prev,
        [entry.countryId]: updatedEntry,
      };
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_journal_entries`, JSON.stringify(next));
      } catch {}
      // Also attach to active account in registeredAccounts
      setRegisteredAccounts(accs =>
        accs.map(a => (a.id === currentUserId ? { ...a, journalEntries: next } : a))
      );
      return next;
    });

    // Firestore persistence
    if (auth.currentUser) {
      const safeCountryId = sanitizeAccountId(entry.countryId);
      const docPath = `users/${auth.currentUser.uid}/journalEntries/${safeCountryId}`;
      const journalPayload = {
        ...updatedEntry,
        id: safeCountryId,
        countryId: safeCountryId,
        userId: auth.currentUser.uid,
      };
      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid, 'journalEntries', safeCountryId), journalPayload);
        await setDoc(doc(db, 'countryJournals', safeCountryId), journalPayload);
        recordSyncTimestamp();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
        return { success: false, error: 'Could not sync journal entry to Firestore' };
      }
    }

    return { success: true };
  };

  const deleteJournalEntry = async (countryId: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const deletedIds = getDeletedJournalIds();
      deletedIds.add(countryId);
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_deleted_journal_ids`, JSON.stringify(Array.from(deletedIds)));
    } catch {}

    setJournalEntries(prev => {
      const copy = { ...prev };
      delete copy[countryId];
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_journal_entries`, JSON.stringify(copy));
      } catch {}
      setRegisteredAccounts(accs =>
        accs.map(a => (a.id === currentUserId ? { ...a, journalEntries: copy } : a))
      );
      return copy;
    });

    if (auth.currentUser) {
      const safeCountryId = sanitizeAccountId(countryId);
      const docPath = `users/${auth.currentUser.uid}/journalEntries/${safeCountryId}`;
      try {
        await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'journalEntries', safeCountryId));
        await deleteDoc(doc(db, 'countryJournals', safeCountryId));
        recordSyncTimestamp();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
        return { success: false, error: 'Could not delete journal entry from Firestore' };
      }
    }

    return { success: true };
  };

  const submitFeedbackReport = async (
    data: Omit<FeedbackReport, 'id' | 'createdAt' | 'status'>
  ): Promise<{ success: boolean; id?: string; error?: string }> => {
    try {
      const newId = `fb-${Date.now()}`;
      const now = new Date().toISOString();
      const newReport: FeedbackReport = {
        ...data,
        id: newId,
        status: 'new',
        createdAt: now,
      };

      setFeedbackReports(prev => [newReport, ...prev]);

      try {
        if (db) {
          const docRef = doc(db, 'feedbackReports', newId);
          await setDoc(docRef, newReport);
        }
      } catch (firestoreErr) {
        console.warn('Firestore feedback submission write failed, kept in local state:', firestoreErr);
      }

      return { success: true, id: newId };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to submit report' };
    }
  };

  const updateFeedbackStatus = async (
    id: string,
    status: FeedbackStatus,
    adminNotes?: string,
    priority?: FeedbackPriority
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const now = new Date().toISOString();
      setFeedbackReports(prev =>
        prev.map(r => {
          if (r.id !== id) return r;
          const updated: FeedbackReport = {
            ...r,
            status,
            updatedAt: now,
            ...(status === 'resolved' && !r.resolvedAt ? { resolvedAt: now } : {}),
            ...(adminNotes !== undefined ? { adminNotes } : {}),
            ...(priority !== undefined ? { priority } : {}),
          };
          return updated;
        })
      );

      try {
        if (db) {
          const docRef = doc(db, 'feedbackReports', id);
          const updatePayload: Record<string, any> = {
            status,
            updatedAt: now,
          };
          if (status === 'resolved') updatePayload.resolvedAt = now;
          if (adminNotes !== undefined) updatePayload.adminNotes = adminNotes;
          if (priority !== undefined) updatePayload.priority = priority;
          await updateDoc(docRef, updatePayload);
        }
      } catch (firestoreErr) {
        console.warn('Firestore updateFeedbackStatus failed:', firestoreErr);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to update feedback status' };
    }
  };

  const deleteFeedbackReport = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      markFeedbackIdsDeleted([id]);
      setFeedbackReports(prev => {
        const next = prev.filter(r => r.id !== id);
        try {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_reports`, JSON.stringify(next));
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_seeded`, 'true');
        } catch {}
        return next;
      });
      try {
        if (db) {
          const docRef = doc(db, 'feedbackReports', id);
          await deleteDoc(docRef);
        }
      } catch (firestoreErr) {
        console.warn('Firestore deleteFeedbackReport failed:', firestoreErr);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to delete feedback report' };
    }
  };

  const deleteAllTestFeedbacks = async (): Promise<{ success: boolean; deletedCount: number }> => {
    const sampleIds = new Set(['fb-101', 'fb-102', 'fb-103', 'fb-104', 'fb-105']);
    const testTickets = feedbackReports.filter(
      r => sampleIds.has(r.id) || r.id.startsWith('fb-10') || INITIAL_FEEDBACK_REPORTS.some(i => i.id === r.id)
    );

    if (testTickets.length === 0) {
      return { success: true, deletedCount: 0 };
    }

    const testTicketIds = testTickets.map(r => r.id);
    markFeedbackIdsDeleted(testTicketIds);

    const remainingReports = feedbackReports.filter(r => !testTicketIds.includes(r.id));
    setFeedbackReports(remainingReports);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_reports`, JSON.stringify(remainingReports));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_feedback_seeded`, 'true');
    } catch {}

    if (db) {
      for (const id of testTicketIds) {
        try {
          await deleteDoc(doc(db, 'feedbackReports', id));
        } catch {}
      }
    }

    return { success: true, deletedCount: testTicketIds.length };
  };

  const switchAccount = (userId: string) => {
    // Admin user cannot switch into a normal/retiree user view
    const isCurrentlyAdmin =
      currentUserIdRef.current === 'usr-ganesh' ||
      userProfileRef.current.role === 'admin' ||
      userProfileRef.current.email?.toLowerCase() === 'ganesh.indireddy@gmail.com';
    if (isCurrentlyAdmin && userId !== 'usr-ganesh') {
      return;
    }

    const acc = registeredAccounts.find(a => a.id === userId);
    if (acc) {
      const isAccAdmin =
        acc.id === 'usr-ganesh' ||
        acc.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
        acc.profile.role === 'admin';
      const restoredProfile: UserProfile = {
        ...acc.profile,
        id: acc.id,
        role: isAccAdmin ? 'admin' : acc.profile.role || 'member',
        finances: acc.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
      };
      setCurrentUserId(acc.id);
      currentUserIdRef.current = acc.id;
      setUserProfile(restoredProfile);
      userProfileRef.current = restoredProfile;
      if (restoredProfile.freedomMapQuiz) {
        const normalizedQuiz = normalizeFreedomQuizState(restoredProfile.freedomMapQuiz);
        if (normalizedQuiz) {
          saveFreedomQuizState(normalizedQuiz, { preserveTimestamp: true });
        }
      } else {
        clearFreedomQuizState();
      }
      setIsAuthenticated(true);
      if (isAccAdmin) {
        setCurrentView('admin');
      }

      try {
        const savedChecklist = localStorage.getItem(`${LOCAL_STORAGE_KEY}_checklist_${acc.id}`);
        if (savedChecklist) {
          setChecklist(JSON.parse(savedChecklist));
        } else if (acc.checklist) {
          setChecklist(acc.checklist);
        }
        const savedJournal = localStorage.getItem(`${LOCAL_STORAGE_KEY}_journal_${acc.id}`);
        if (savedJournal) {
          setJournalEntries(JSON.parse(savedJournal));
        } else if (acc.journalEntries) {
          setJournalEntries(acc.journalEntries);
        }
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_current_user_id`, acc.id);
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(restoredProfile));
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_is_authenticated`, 'true');
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_explicit_auth_v2`, 'true');
      } catch {}

      // Load user-scoped direct message inbox & pop any pending cross-account notifications
      try {
        if (currentUserIdRef.current && currentUserIdRef.current !== 'guest' && currentUserIdRef.current !== acc.id) {
          saveUserDmThreads(currentUserIdRef.current, dmThreadsRef.current);
        }
        const userThreads = loadUserDmThreads(acc.id, registeredAccountsRef.current);
        setDmThreads(userThreads);
        setActiveDmThreadId(userThreads[0]?.id || null);

        const pendingNotif = popPendingNotificationForUser(acc.id);
        if (pendingNotif) {
          setIncomingNotification(pendingNotif);
          if (notificationSoundEnabledRef.current) {
            playNotificationChime();
          }
        }
      } catch (e) {
        console.warn('Notice switching user inbox:', e);
      }

      if (auth.currentUser) {
        syncProfileToFirestore(restoredProfile, acc.checklist || checklist, acc.id);
      }
    }
  };

  const deleteUserAccount = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    if (userId === 'usr-ganesh' || userId === 'ganesh.reddy') {
      return { success: false, error: 'Cannot delete the primary Administrator account (Ganesh Reddy).' };
    }
    const targetAccount = registeredAccounts.find(a => a.id === userId);
    if (targetAccount?.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' || targetAccount?.profile?.role === 'admin') {
      return { success: false, error: 'Cannot delete an Administrator account.' };
    }
    if (registeredAccounts.length <= 1) {
      return { success: false, error: 'Cannot delete the only remaining user account.' };
    }

    markUserAccountIdsDeleted([userId]);

    const nextAccounts = registeredAccounts.filter(a => a.id !== userId);
    setRegisteredAccounts(nextAccounts);
    registeredAccountsRef.current = nextAccounts;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextAccounts));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_accounts_seeded`, 'true');
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_checklist_${userId}`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_journal_${userId}`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_profile_${userId}`);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_avatar_${userId}`);
    } catch {}

    if (currentUserId === userId) {
      const fallback = nextAccounts.find(a => a.id === 'usr-ganesh') || nextAccounts[0];
      switchAccount(fallback.id);
    }

    const safeId = sanitizeAccountId(userId);
    const targetEmailLower = (targetAccount?.email || targetAccount?.profile?.email || '').trim().toLowerCase();
    try {
      await deleteDoc(doc(db, 'savedAccounts', safeId));
      if (auth.currentUser) {
        await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'savedAccounts', safeId)).catch(() => {});
      }
      if (safeId !== auth.currentUser?.uid) {
        await deleteDoc(doc(db, 'users', safeId)).catch(() => {});
      }
      await deleteDoc(doc(db, 'relocationChecklists', safeId)).catch(() => {});

      // Also delete any root /users/{firebaseAuthUid} documents matching this deleted user's activeAccountId or email
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const userDeletePromises: Promise<void>[] = [];
        usersSnap.forEach(uDoc => {
          const uData = uDoc.data() as any;
          const uDocId = uDoc.id;
          if (uDocId === 'usr-ganesh' || uDocId === auth.currentUser?.uid) return;
          const uActiveId = String(uData?.activeAccountId || '').trim();
          const uEmail = String(uData?.email || uData?.profile?.email || '').trim().toLowerCase();
          if (uEmail === 'ganesh.indireddy@gmail.com') return;
          if (
            uDocId === safeId ||
            uActiveId === safeId ||
            (targetEmailLower && targetEmailLower !== 'member@refirely.org' && uEmail === targetEmailLower)
          ) {
            activelyDeletingIdsRef.current.add(uDocId);
            userDeletePromises.push(deleteDoc(doc(db, 'users', uDocId)).catch(() => {}));
          }
        });
        await Promise.all(userDeletePromises);
      } catch {}

      recordSyncTimestamp();
      // Keep safeId in activelyDeletingIdsRef for the entire session so real-time listeners
      // cannot resurrect the deleted account from a lagging snapshot; re-signup calls unmarkUserAccountIdsDeleted.
      return { success: true };
    } catch (err: any) {
      console.warn('Cloud delete notice:', err);
      return {
        success: false,
        error: `Removed locally, but failed to delete from Firestore (${err?.message || 'permission or network error'}).`,
      };
    }
  };

  const deleteAllTestAccounts = async (): Promise<{ success: boolean; deletedCount: number }> => {
    const testAccounts = registeredAccounts.filter(
      acc =>
        acc.id !== 'guest' &&
        acc.id !== 'usr-ganesh' &&
        acc.id !== currentUserId &&
        acc.profile?.role !== 'admin' &&
        acc.email?.toLowerCase() !== 'ganesh.indireddy@gmail.com'
    );

    if (testAccounts.length === 0) {
      return { success: true, deletedCount: 0 };
    }

    const testIds = testAccounts.map(a => a.id);
    const testEmails = new Set(
      testAccounts
        .map(a => (a.email || a.profile?.email || '').trim().toLowerCase())
        .filter(e => e && e !== 'member@refirely.org' && e !== 'ganesh.indireddy@gmail.com')
    );
    markUserAccountIdsDeleted(testIds);

    const remainingAccounts = registeredAccounts.filter(acc => !testIds.includes(acc.id));
    setRegisteredAccounts(remainingAccounts);
    registeredAccountsRef.current = remainingAccounts;
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(remainingAccounts));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_accounts_seeded`, 'true');
      for (const id of testIds) {
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}_checklist_${id}`);
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}_journal_${id}`);
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}_profile_${id}`);
        localStorage.removeItem(`${LOCAL_STORAGE_KEY}_avatar_${id}`);
      }
    } catch {}

    for (const id of testIds) {
      const safeId = sanitizeAccountId(id);
      try {
        await deleteDoc(doc(db, 'savedAccounts', safeId));
        if (auth.currentUser) {
          await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'savedAccounts', safeId));
        }
        if (safeId !== auth.currentUser?.uid) {
          await deleteDoc(doc(db, 'users', safeId));
        }
        await deleteDoc(doc(db, 'relocationChecklists', safeId));
      } catch {}
    }

    try {
      const safeIdSet = new Set(testIds.map(id => sanitizeAccountId(id)));
      const usersSnap = await getDocs(collection(db, 'users'));
      const userDeletePromises: Promise<void>[] = [];
      usersSnap.forEach(uDoc => {
        const uData = uDoc.data() as any;
        const uDocId = uDoc.id;
        if (uDocId === 'usr-ganesh' || uDocId === auth.currentUser?.uid) return;
        const uActiveId = String(uData?.activeAccountId || '').trim();
        const uEmail = String(uData?.email || uData?.profile?.email || '').trim().toLowerCase();
        if (uEmail === 'ganesh.indireddy@gmail.com') return;
        if (safeIdSet.has(uDocId) || safeIdSet.has(uActiveId) || (uEmail && testEmails.has(uEmail))) {
          userDeletePromises.push(deleteDoc(doc(db, 'users', uDocId)).catch(() => {}));
        }
      });
      await Promise.all(userDeletePromises);
    } catch {}

    recordSyncTimestamp();

    return { success: true, deletedCount: testIds.length };
  };

  const adminUpdateUserAccount = async (updatedAccount: UserAccount): Promise<void> => {
    const safeId = sanitizeAccountId(updatedAccount.id);
    const nowIso = new Date().toISOString();
    const normalizedAcc: UserAccount = {
      ...updatedAccount,
      id: safeId,
      name: updatedAccount.name || updatedAccount.profile.name,
      email: updatedAccount.email || updatedAccount.profile.email,
      profile: {
        ...updatedAccount.profile,
        id: safeId,
        name: updatedAccount.name || updatedAccount.profile.name,
        email: updatedAccount.email || updatedAccount.profile.email,
        finances: updatedAccount.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
      },
      cloudSynced: true,
      lastSyncedAt: nowIso,
    };

    setRegisteredAccounts(prev => {
      const exists = prev.some(a => a.id === safeId);
      const next = exists
        ? prev.map(a => (a.id === safeId ? normalizedAcc : a))
        : [normalizedAcc, ...prev];
      registeredAccountsRef.current = next;
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(next));
      } catch {}
      return next;
    });

    if (currentUserIdRef.current === safeId) {
      setUserProfile(normalizedAcc.profile);
      userProfileRef.current = normalizedAcc.profile;
    }

    await syncSingleAccountToFirestore(normalizedAcc);
  };

  const refreshRegisteredUsersFromCloud = async (): Promise<{ success: boolean; count: number; error?: string }> => {
    setIsFirebaseSyncing(true);
    try {
      const currentUser = auth.currentUser;
      const deletedUserIds = getDeletedUserAccountIds();
      const mergedMap = new Map<string, UserAccount>();

      for (const acc of registeredAccountsRef.current) {
        if (acc.id !== 'guest' && !deletedUserIds.has(acc.id)) {
          mergedMap.set(sanitizeAccountId(acc.id), acc);
        }
      }

      // 1. Fetch top-level /savedAccounts (readable on all devices)
      try {
        const topSnap = await getDocs(collection(db, 'savedAccounts'));
        topSnap.forEach(d => {
          const data = d.data() as any;
          if (data && data.id && data.id !== 'guest' && data.profile) {
            const safeId = sanitizeAccountId(data.id);
            if (deletedUserIds.has(safeId)) {
              return;
            }
            const cleanName = !isGuestPlaceholder(data.name)
              ? data.name
              : !isGuestPlaceholder(data.profile?.name)
                ? data.profile.name
                : formatNameFromEmail(data.email);
            const cleanEmail = !isGuestPlaceholder(data.email)
              ? data.email
              : !isGuestPlaceholder(data.profile?.email)
                ? data.profile.email
                : 'member@refirely.org';

            const remoteAcc: UserAccount = {
              id: safeId,
              username: data.username || safeId,
              email: cleanEmail,
              password: data.password || 'password123',
              name: cleanName,
              createdAt: data.createdAt || '2026-01-01',
              signupNumber: typeof data.signupNumber === 'number' ? data.signupNumber : data.profile?.signupNumber,
              profile: mergeUserProfiles(null, {
                ...data.profile,
                id: safeId,
                name: cleanName,
                email: cleanEmail,
                finances: data.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                languagesKnown: data.profile.languagesKnown || [{ id: `lang-${safeId}`, language: 'English', proficiency: 'Native' }],
                travelHistory: data.profile.travelHistory || [],
                badges: data.profile.badges || [],
              }),
              checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
              cloudSynced: true,
              lastSyncedAt: data.updatedAt || new Date().toISOString(),
            };
            const existing = mergedMap.get(safeId);
            mergedMap.set(safeId, existing ? mergeUserAccounts(existing, remoteAcc) : remoteAcc);
          }
        });
      } catch (e) {
        console.warn('top-level savedAccounts fetch notice:', e);
      }

      // 2. Also fetch top-level /users collection so any travelHistory/profile OR re-registered user stored under /users/{uid} is discovered and merged
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        usersSnap.forEach(uDocSnap => {
          const uData = uDocSnap.data() as any;
          if (!uData) return;
          const uDocId = uDocSnap.id;
          if (deletedUserIds.has(uDocId)) return;
          const uActiveAccId = String(uData.activeAccountId || '').trim();
          const uEmailLower = String(uData.email || '').trim().toLowerCase();

          let matchedExisting = false;
          for (const [accId, accObj] of Array.from(mergedMap.entries())) {
            const accEmailLower = (accObj.email || '').trim().toLowerCase();
            const isMatch =
              uDocId === accId ||
              uActiveAccId === accId ||
              (accEmailLower &&
                accEmailLower !== 'member@refirely.org' &&
                uEmailLower === accEmailLower &&
                (accId === 'usr-ganesh' || uEmailLower !== 'ganesh.indireddy@gmail.com'));

            if (isMatch) {
              matchedExisting = true;
              const candidateProfile: Partial<UserProfile> = {
                ...(uData.profile || {}),
                ...uData,
                id: accId,
                name: !isGuestPlaceholder(uData.name) ? uData.name : accObj.name,
                email: !isGuestPlaceholder(uData.email) ? uData.email : accObj.email,
              };
              const mergedProf = mergeUserProfiles(
                accObj.profile,
                candidateProfile,
                Boolean(
                  (Array.isArray(candidateProfile.travelHistory) &&
                    candidateProfile.travelHistory.length > (accObj.profile.travelHistory?.length || 0)) ||
                    (Array.isArray(candidateProfile.languagesKnown) &&
                      candidateProfile.languagesKnown.length > (accObj.profile.languagesKnown?.length || 0))
                )
              );
              mergedMap.set(accId, {
                ...accObj,
                profile: mergedProf,
              });
            }
          }

          if (!matchedExisting && uDocId !== 'guest' && uData.id !== 'guest') {
            const uNameRaw = String(uData.name || uData.profile?.name || '').trim();
            if (!isGuestPlaceholder(uEmailLower) && uEmailLower.includes('@')) {
              let recoveredId = '';
              if (uEmailLower === 'ganesh.indireddy@gmail.com' || uDocId === 'usr-ganesh' || uActiveAccId === 'usr-ganesh') {
                recoveredId = 'usr-ganesh';
              } else if (uActiveAccId && uActiveAccId !== 'guest') {
                recoveredId = sanitizeAccountId(uActiveAccId);
              } else if (uDocId.startsWith('usr-')) {
                recoveredId = sanitizeAccountId(uDocId);
              } else {
                recoveredId = sanitizeAccountId(`usr-${uEmailLower.split('@')[0].replace(/[^a-z0-9]/gi, '-')}`);
              }
              if (recoveredId && recoveredId !== 'guest' && !deletedUserIds.has(recoveredId) && !mergedMap.has(recoveredId)) {
                const cleanName = !isGuestPlaceholder(uNameRaw)
                  ? uNameRaw
                  : formatNameFromEmail(uData.email || recoveredId);
                const cleanEmail = String(uData.email).trim();
                const recProfile = mergeUserProfiles(null, {
                  ...(uData.profile || {}),
                  ...uData,
                  id: recoveredId,
                  name: cleanName,
                  email: cleanEmail,
                  role: recoveredId === 'usr-ganesh' || uEmailLower === 'ganesh.indireddy@gmail.com' ? 'admin' : 'member',
                  finances: uData.finances || uData.profile?.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                });
                const recoveredAcc: UserAccount = {
                  id: recoveredId,
                  username: sanitizePublicHandle(uData.username) || recoveredId,
                  email: cleanEmail,
                  password: uData.password || 'password123',
                  name: cleanName,
                  createdAt: (uData.createdAt || uData.updatedAt || new Date().toISOString()).slice(0, 10),
                  signupNumber: typeof uData.signupNumber === 'number' ? uData.signupNumber : uData.profile?.signupNumber,
                  profile: recProfile,
                  checklist: Array.isArray(uData.checklist) ? uData.checklist : INITIAL_CHECKLIST,
                  cloudSynced: true,
                  lastSyncedAt: uData.updatedAt || new Date().toISOString(),
                };
                mergedMap.set(recoveredId, recoveredAcc);
              }
            }
          }
        });
      } catch {}

      // 3. If signed in to Firebase, also fetch user subcollection
      if (currentUser) {
        try {
          const subSnap = await getDocs(collection(db, 'users', currentUser.uid, 'savedAccounts'));
          subSnap.forEach(d => {
            const data = d.data() as any;
            if (data && data.id && data.id !== 'guest' && data.profile) {
              const safeId = sanitizeAccountId(data.id);
              if (deletedUserIds.has(safeId)) return;
              const subAcc: UserAccount = {
                id: safeId,
                username: data.username || safeId,
                email: data.email || 'member@refirely.org',
                password: data.password || 'password123',
                name: data.name || data.profile.name || 'Retiree Member',
                createdAt: data.createdAt || '2026-01-01',
                signupNumber: typeof data.signupNumber === 'number' ? data.signupNumber : data.profile?.signupNumber,
                profile: mergeUserProfiles(null, {
                  ...data.profile,
                  id: safeId,
                  finances: data.profile.finances || DEFAULT_FINANCIAL_PORTFOLIO,
                }),
                checklist: Array.isArray(data.checklist) ? data.checklist : undefined,
                cloudSynced: true,
                lastSyncedAt: data.updatedAt || new Date().toISOString(),
              };
              const existing = mergedMap.get(safeId);
              mergedMap.set(safeId, existing ? mergeUserAccounts(existing, subAcc) : subAcc);
            }
          });
        } catch {}
      }

      const nextList = Array.from(mergedMap.values()).filter(a => !deletedUserIds.has(a.id));
      setRegisteredAccounts(nextList);
      registeredAccountsRef.current = nextList;
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextList));
      } catch {}
      recordSyncTimestamp();
      return { success: true, count: nextList.length };
    } catch (err: any) {
      return {
        success: false,
        count: registeredAccountsRef.current.length,
        error: err?.message || 'Unable to fetch cloud accounts.',
      };
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  const toggleRole = () => {
    // Admin user is permanently locked to Admin modules and cannot switch to normal/retiree user
    return;
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    // Preserve the active account's custom User ID! Do NOT overwrite it with auth.currentUser.uid
    const prev = userProfileRef.current;
    const activeAccId =
      currentUserIdRef.current && currentUserIdRef.current !== 'guest'
        ? currentUserIdRef.current
        : prev.id || auth.currentUser?.uid || DEFAULT_ACCOUNTS[0].id;

    const cleanUpdatedName =
      updates.name !== undefined && updates.name.trim().length > 0
        ? updates.name.trim()
        : prev.name;

    const updated: UserProfile = {
      ...prev,
      ...updates,
      id: activeAccId,
      name: cleanUpdatedName,
    };

    const clearingThailandInsider =
      'thailandInsiderProfile' in updates && updates.thailandInsiderProfile === undefined;
    if (clearingThailandInsider) {
      delete updated.thailandInsiderProfile;
    }

    userProfileRef.current = updated;
    setUserProfile(updated);

    // Track if the user explicitly edited their display name or cleared travelHistory
    try {
      if (updates.name !== undefined && cleanUpdatedName && !isGuestPlaceholder(cleanUpdatedName)) {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_custom_name_${activeAccId}`, cleanUpdatedName);
        if (updated.email) {
          localStorage.setItem(
            `${LOCAL_STORAGE_KEY}_custom_name_${updated.email.trim().toLowerCase()}`,
            cleanUpdatedName
          );
        }
        if (auth.currentUser && auth.currentUser.displayName !== cleanUpdatedName) {
          updateProfile(auth.currentUser, { displayName: cleanUpdatedName }).catch(() => {});
        }
      }
      if ('travelHistory' in updates && Array.isArray(updates.travelHistory)) {
        if (updates.travelHistory.length === 0) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_travel_cleared_${activeAccId}`, 'true');
        } else {
          localStorage.removeItem(`${LOCAL_STORAGE_KEY}_travel_cleared_${activeAccId}`);
        }
      }
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile`, JSON.stringify(updated));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_profile_${activeAccId}`, JSON.stringify(updated));
      if (updated.avatarUrl) {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${activeAccId}`, updated.avatarUrl);
        if (updated.email) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${updated.email.trim().toLowerCase()}`, updated.avatarUrl);
        }
        if (auth.currentUser?.uid) {
          localStorage.setItem(`${LOCAL_STORAGE_KEY}_avatar_${auth.currentUser.uid}`, updated.avatarUrl);
        }
      }
    } catch {}

    const nowIso = new Date().toISOString();
    const currentAccountsList = registeredAccountsRef.current;
    const existingAcc = currentAccountsList.find(acc => acc.id === activeAccId);

    const updatedAccountObj: UserAccount = existingAcc
      ? {
          ...existingAcc,
          id: activeAccId,
          profile: updated,
          name: updated.name,
          email: updated.email,
          cloudSynced: true,
          lastSyncedAt: nowIso,
        }
      : {
          id: activeAccId,
          username: activeAccId,
          email: updated.email,
          name: updated.name,
          createdAt: nowIso.split('T')[0],
          profile: updated,
          checklist: checklistRef.current,
          cloudSynced: true,
          lastSyncedAt: nowIso,
        };

    const nextAccounts = existingAcc
      ? currentAccountsList.map(acc => (acc.id === activeAccId ? updatedAccountObj : acc))
      : [updatedAccountObj, ...currentAccountsList];

    registeredAccountsRef.current = nextAccounts;
    setRegisteredAccounts(nextAccounts);
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_registered_accounts`, JSON.stringify(nextAccounts));
    } catch {}

    // Synchronously pass the freshly updated updatedAccountObj (with the new travelHistory!) to Firestore
    syncSingleAccountToFirestore(updatedAccountObj).catch(() => {});

    if (clearingThailandInsider) {
      const safeAccId = sanitizeAccountId(activeAccId);
      updateDoc(doc(db, 'savedAccounts', safeAccId), {
        'profile.thailandInsiderProfile': deleteField(),
        updatedAt: nowIso.slice(0, 40),
      }).catch(() => {});
      updateDoc(doc(db, 'users', safeAccId), {
        thailandInsiderProfile: deleteField(),
        updatedAt: nowIso.slice(0, 40),
      }).catch(() => {});
      if (auth.currentUser) {
        updateDoc(doc(db, 'users', auth.currentUser.uid), {
          thailandInsiderProfile: deleteField(),
          updatedAt: nowIso.slice(0, 40),
        }).catch(() => {});
        updateDoc(doc(db, 'users', auth.currentUser.uid, 'savedAccounts', safeAccId), {
          'profile.thailandInsiderProfile': deleteField(),
          updatedAt: nowIso.slice(0, 40),
        }).catch(() => {});
      }
    }

    if (auth.currentUser) {
      syncProfileToFirestore(updated, checklistRef.current, activeAccId);
    }
  };

  const freedomQuizSyncTimerRef = React.useRef<number | null>(null);

  const saveFreedomMapQuiz = (
    quizState: FreedomQuizState,
    options?: { immediate?: boolean }
  ) => {
    const saved = saveFreedomQuizState(quizState);

    if (!isAuthenticatedRef.current || !currentUserIdRef.current || currentUserIdRef.current === 'guest') {
      return;
    }

    // Immediately mirror into in-memory userProfile so Homepage & Dashboard stay in sync without flicker
    const nextProfile: UserProfile = {
      ...userProfileRef.current,
      freedomMapQuiz: saved,
    };
    userProfileRef.current = nextProfile;
    setUserProfile(nextProfile);

    const flushToCloud = () => {
      if (!isAuthenticatedRef.current || !currentUserIdRef.current || currentUserIdRef.current === 'guest') {
        return;
      }
      updateUserProfile({ freedomMapQuiz: saved });
      if (auth.currentUser) {
        syncWorkspaceToFirestore('freedomMapQuiz', { quiz: saved }).catch(() => {});
      }
    };

    if (freedomQuizSyncTimerRef.current) {
      window.clearTimeout(freedomQuizSyncTimerRef.current);
      freedomQuizSyncTimerRef.current = null;
    }

    if (options?.immediate) {
      flushToCloud();
    } else {
      freedomQuizSyncTimerRef.current = window.setTimeout(() => {
        freedomQuizSyncTimerRef.current = null;
        flushToCloud();
      }, 450);
    }
  };

  const updateFinances = (financesUpdate: Partial<UserFinancialPortfolio>) => {
    const prev = userProfileRef.current;
    const existingFinances = prev.finances || DEFAULT_FINANCIAL_PORTFOLIO;
    const updatedSalary =
      financesUpdate.currentSalaryUSD !== undefined
        ? financesUpdate.currentSalaryUSD
        : existingFinances.currentSalaryUSD;

    const updatedMonthly =
      financesUpdate.monthlySalaryUSD !== undefined
        ? financesUpdate.monthlySalaryUSD
        : financesUpdate.currentSalaryUSD !== undefined
          ? Math.round(financesUpdate.currentSalaryUSD / 12)
          : existingFinances.monthlySalaryUSD;

    const updatedFinances: UserFinancialPortfolio = {
      ...existingFinances,
      ...financesUpdate,
      currentSalaryUSD: updatedSalary,
      monthlySalaryUSD: updatedMonthly,
      investments: {
        ...existingFinances.investments,
        ...(financesUpdate.investments || {}),
      },
      updatedAt: new Date().toISOString().split('T')[0],
    };

    updateUserProfile({
      finances: updatedFinances,
    });
  };

  // Travel History Actions (Always read from userProfileRef.current so rapid additions never overwrite each other)
  const addVisitedCountry = (entry: Omit<VisitedCountry, 'id'>) => {
    const currentTravel = userProfileRef.current.travelHistory || [];
    const newEntry: VisitedCountry = {
      ...entry,
      id: `travel-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    updateUserProfile({
      travelHistory: [newEntry, ...currentTravel],
    });
  };

  const updateVisitedCountry = (id: string, entry: Partial<VisitedCountry>) => {
    const currentTravel = userProfileRef.current.travelHistory || [];
    const updated = currentTravel.map(item =>
      item.id === id ? { ...item, ...entry } : item
    );
    updateUserProfile({ travelHistory: updated });
  };

  const removeVisitedCountry = (id: string) => {
    const currentTravel = userProfileRef.current.travelHistory || [];
    const updated = currentTravel.filter(item => item.id !== id);
    updateUserProfile({ travelHistory: updated });
  };

  // Language Actions
  const addLanguage = (entry: Omit<KnownLanguage, 'id'>) => {
    const currentLangs = userProfileRef.current.languagesKnown || [];
    const existing = currentLangs.find(
      l => l.language.toLowerCase() === entry.language.toLowerCase()
    );
    if (existing) {
      const updated = currentLangs.map(l =>
        l.id === existing.id ? { ...l, proficiency: entry.proficiency } : l
      );
      updateUserProfile({ languagesKnown: updated });
      return;
    }

    const newLang: KnownLanguage = {
      ...entry,
      id: `lang-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };
    updateUserProfile({
      languagesKnown: [...currentLangs, newLang],
    });
  };

  const removeLanguage = (id: string) => {
    const currentLangs = userProfileRef.current.languagesKnown || [];
    const updated = currentLangs.filter(l => l.id !== id);
    updateUserProfile({ languagesKnown: updated });
  };

  // Interest Actions
  const toggleInterest = (interest: string) => {
    const current = userProfileRef.current.interests || [];
    const exists = current.includes(interest);
    const updated = exists ? current.filter(i => i !== interest) : [...current, interest];
    updateUserProfile({ interests: updated });
  };

  const toggleSaveCountry = (id: string) => {
    const currentSaved = userProfileRef.current.savedCountryIds || [];
    const exists = currentSaved.includes(id);
    const nextSaved = exists
      ? currentSaved.filter(cid => cid !== id)
      : [...currentSaved, id];
    updateUserProfile({ savedCountryIds: nextSaved });
  };

  const isCountrySaved = (id: string) => userProfile.savedCountryIds.includes(id);

  const ignoredCountryIds = userProfile.ignoredCountryIds || [];

  const toggleIgnoreCountry = (id: string) => {
    const current = userProfileRef.current.ignoredCountryIds || [];
    const exists = current.includes(id);
    const nextIgnored = exists
      ? current.filter(cid => cid !== id)
      : [...current, id];
    updateUserProfile({ ignoredCountryIds: nextIgnored });
  };

  const isCountryIgnored = (id: string) => (userProfile.ignoredCountryIds || []).includes(id);

  const restoreCountry = (id: string) => {
    const current = userProfileRef.current.ignoredCountryIds || [];
    const nextIgnored = current.filter(cid => cid !== id);
    updateUserProfile({ ignoredCountryIds: nextIgnored });
  };

  const toggleCompareCountry = (id: string) => {
    setComparedCountryIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(cid => cid !== id);
      }
      if (prev.length >= 4) {
        // limit to 4 countries max for clean layout
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const replaceCompareCountry = (oldId: string, newId: string) => {
    setComparedCountryIds(prev => {
      if (oldId === newId) return prev;
      // If newId is already in the list, swap their positions
      const oldIdx = prev.indexOf(oldId);
      const newIdx = prev.indexOf(newId);
      if (oldIdx === -1) return prev;
      const next = [...prev];
      if (newIdx !== -1) {
        next[oldIdx] = newId;
        next[newIdx] = oldId;
        return next;
      }
      next[oldIdx] = newId;
      return next;
    });
  };

  const isCountryCompared = (id: string) => comparedCountryIds.includes(id);

  const clearComparedCountries = () => setComparedCountryIds([]);

  const toggleChecklistTask = (id: string) => {
    setChecklist(prev => {
      const nextChecklist = prev.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      );
      setRegisteredAccounts(accs =>
        accs.map(a => (a.id === currentUserId ? { ...a, checklist: nextChecklist } : a))
      );
      if (auth.currentUser) {
        syncProfileToFirestore(userProfile, nextChecklist, currentUserId);
      }
      return nextChecklist;
    });
  };

  const addChecklistTask = (task: Omit<RelocationChecklistTask, 'id' | 'completed'>) => {
    const newTask: RelocationChecklistTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setChecklist(prev => {
      const nextChecklist = [newTask, ...prev];
      setRegisteredAccounts(accs =>
        accs.map(a => (a.id === currentUserId ? { ...a, checklist: nextChecklist } : a))
      );
      if (auth.currentUser) {
        syncProfileToFirestore(userProfile, nextChecklist, currentUserId);
      }
      return nextChecklist;
    });
  };

  const toggleRsvpMeetup = (meetupId: string) => {
    setMeetups(prev => prev.map(m => {
      if (m.id === meetupId) {
        const nextRsvped = !m.isRsvped;
        return {
          ...m,
          isRsvped: nextRsvped,
          attendeesCount: nextRsvped ? m.attendeesCount + 1 : Math.max(0, m.attendeesCount - 1),
        };
      }
      return m;
    }));

    const exists = userProfile.rsvpMeetupIds.includes(meetupId);
    const nextRsvps = exists
      ? userProfile.rsvpMeetupIds.filter(id => id !== meetupId)
      : [...userProfile.rsvpMeetupIds, meetupId];
    updateUserProfile({ rsvpMeetupIds: nextRsvps });
    if (auth.currentUser) {
      setTimeout(() => {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }, 50);
    }
  };

  const addMeetup = (meetupData: Omit<ExpatMeetup, 'id' | 'attendeesCount' | 'isRsvped'>) => {
    const newMeetup: ExpatMeetup = {
      ...meetupData,
      id: `meetup-${Date.now()}`,
      attendeesCount: 1,
      isRsvped: true,
    };
    setMeetups(prev => {
      const next = [newMeetup, ...prev];
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: next,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
    updateUserProfile({
      rsvpMeetupIds: [...userProfile.rsvpMeetupIds, newMeetup.id],
    });
  };

  const addThread = (threadData: Omit<CommunityThread, 'id' | 'createdAt' | 'upvotes' | 'comments'>) => {
    const newThread: CommunityThread = {
      ...threadData,
      id: `thread-${Date.now()}`,
      createdAt: 'Just now',
      upvotes: 1,
      hasUpvoted: true,
      comments: [],
    };
    setThreads(prev => {
      const next = [newThread, ...prev];
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: next,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const addComment = (threadId: string, text: string) => {
    if (!text.trim()) return;
    const newComment = {
      id: `c-${Date.now()}`,
      authorName: userProfile.name,
      authorLocation: `Prospective expat (${userProfile.targetCountry})`,
      authorAvatar: userProfile.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
      text: text.trim(),
      createdAt: 'Just now',
    };
    setThreads(prev => {
      const next = prev.map(t => {
        if (t.id === threadId) {
          return {
            ...t,
            comments: [...t.comments, newComment],
          };
        }
        return t;
      });
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: next,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const toggleUpvoteThread = (threadId: string) => {
    setThreads(prev => {
      const next = prev.map(t => {
        if (t.id === threadId) {
          const hasUpvoted = t.hasUpvoted;
          return {
            ...t,
            hasUpvoted: !hasUpvoted,
            upvotes: hasUpvoted ? t.upvotes - 1 : t.upvotes + 1,
          };
        }
        return t;
      });
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: next,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const deleteThread = (threadId: string) => {
    setThreads(prev => {
      const next = prev.filter(t => t.id !== threadId);
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: next,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const togglePinThread = (threadId: string) => {
    setThreads(prev => {
      const next = prev.map(t => (t.id === threadId ? { ...t, isPinned: !t.isPinned } : t));
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: next,
          meetups: meetupsRef.current,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const deleteMeetup = (meetupId: string) => {
    setMeetups(prev => {
      const next = prev.filter(m => m.id !== meetupId);
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: next,
          dmThreads: dmThreadsRef.current,
        });
      }
      return next;
    });
  };

  const markThreadAsRead = (threadId: string) => {
    setDmThreads(prev => {
      const hasUnread = prev.some(t => t.id === threadId && (t.unreadCount || 0) > 0);
      if (!hasUnread) return prev;
      const next = prev.map(t => (t.id === threadId ? { ...t, unreadCount: 0 } : t));
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_dmThreads`, JSON.stringify(next));
      } catch {}
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: meetupsRef.current,
          dmThreads: next,
        });
      }
      return next;
    });
    setIncomingNotification(prev => (prev?.threadId === threadId ? null : prev));
  };

  const markAllThreadsAsRead = () => {
    setDmThreads(prev => {
      const next = prev.map(t => ({ ...t, unreadCount: 0 }));
      try {
        localStorage.setItem(`${LOCAL_STORAGE_KEY}_dmThreads`, JSON.stringify(next));
      } catch {}
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: meetupsRef.current,
          dmThreads: next,
        });
      }
      return next;
    });
    setIncomingNotification(null);
  };

  const triggerSimulatedPeerReply = (threadId: string, customText?: string) => {
    if (!isAuthenticatedRef.current || currentUserIdRef.current === 'guest') {
      return;
    }
    const thread = dmThreadsRef.current.find(t => t.id === threadId);
    if (!thread) return;

    const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const defaultReplies = [
      `Thanks for reaching out! Living in ${thread.peerCountry} has been wonderful for our retirement lifestyle. Happy to share what daily living expenses and healthcare look like!`,
      `That's a great question. You will definitely want to double-check local municipality requirements as they can vary slightly by region in ${thread.peerCountry}.`,
      `Yes, absolutely! The healthcare here in ${thread.peerCity} has been prompt and very affordable. I can share some tips on finding English-speaking clinics.`,
      `Feel free to ask anytime! If you're attending any of the upcoming expat meetups, we can also chat in person over coffee.`,
      `If you plan a scouting trip to ${thread.peerCity}, I'd be glad to recommend some safe, walkable neighborhoods with great transit access.`
    ];
    const text = customText || defaultReplies[Math.floor(Math.random() * defaultReplies.length)];

    const isActivelyViewingThisThread =
      currentViewRef.current === 'messages' && activeDmThreadIdRef.current === threadId;

    const peerMsg = {
      id: `m-${Date.now() + Math.floor(Math.random() * 100)}`,
      sender: 'peer' as const,
      text,
      timestamp: replyTime,
    };

    setDmThreads(prev => {
      const activeIdx = prev.findIndex(t => t.id === threadId);
      let targetThread = activeIdx >= 0 ? prev[activeIdx] : null;
      if (!targetThread) return prev;

      targetThread = {
        ...targetThread,
        lastMessage: text,
        lastMessageTime: replyTime,
        lastActivityAt: new Date().toISOString(),
        unreadCount: isActivelyViewingThisThread ? 0 : (targetThread.unreadCount || 0) + 1,
        messages: [...targetThread.messages, peerMsg],
      };

      const otherThreads = prev.filter(t => t.id !== threadId);
      const next = sortDmThreadsByLatest([targetThread, ...otherThreads]);
      saveUserDmThreads(currentUserIdRef.current, next);
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: meetupsRef.current,
          dmThreads: next,
        });
      }
      return next;
    });

    // Notify user with chime & floating toast banner if not actively looking at this thread on the messages view
    if (!isActivelyViewingThisThread) {
      if (notificationSoundEnabledRef.current) {
        playNotificationChime();
      }
      setIncomingNotification({
        id: `notif-${Date.now()}`,
        threadId,
        peerName: thread.peerName,
        peerAvatar: thread.peerAvatar,
        peerCountry: thread.peerCountry,
        peerCity: thread.peerCity,
        text,
        timestamp: replyTime,
      });
    }
  };

  const simulateIncomingPeerMessage = (targetThreadId?: string, customText?: string) => {
    const thread = targetThreadId
      ? dmThreadsRef.current.find(t => t.id === targetThreadId)
      : (activeDmThreadIdRef.current ? dmThreadsRef.current.find(t => t.id === activeDmThreadIdRef.current) : dmThreadsRef.current[0]);
    if (!thread) return;
    triggerSimulatedPeerReply(thread.id, customText);
  };

  const openChatThread = (threadId: string) => {
    if (!isAuthenticatedRef.current || currentUserIdRef.current === 'guest') {
      openAuthModal('login');
      return;
    }
    const reloaded = loadUserDmThreads(currentUserIdRef.current, registeredAccountsRef.current);
    const sorted = sortDmThreadsByLatest(reloaded);
    setDmThreads(sorted);
    setActiveDmThreadId(threadId);
    markThreadAsRead(threadId);
    setCurrentView('messages');
    setIncomingNotification(null);
  };

  const sendMessage = (threadId: string, text: string) => {
    if (!isAuthenticatedRef.current || currentUserIdRef.current === 'guest') {
      console.warn('Blocked: Cannot send direct message when unauthenticated.');
      openAuthModal('login');
      return;
    }
    if (!text.trim()) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const activeThread = dmThreadsRef.current.find(t => t.id === threadId);
    const recipientUserId = activeThread?.peerUserId;
    const recipientName = activeThread?.peerName || 'Expat Member';

    const userMsg = {
      id: `m-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      sender: 'user' as const,
      senderUserId: currentUserIdRef.current,
      senderName: userProfileRef.current.name,
      recipientUserId: recipientUserId,
      recipientName: recipientName,
      text: text.trim(),
      timestamp: timeStr,
      createdAt: now.toISOString(),
      read: true,
    };

    setDmThreads(prev => {
      const activeIdx = prev.findIndex(t => t.id === threadId);
      let targetThread = activeIdx >= 0 ? prev[activeIdx] : null;
      if (!targetThread) return prev;

      targetThread = {
        ...targetThread,
        lastMessage: userMsg.text,
        lastMessageTime: timeStr,
        lastActivityAt: now.toISOString(),
        messages: [...targetThread.messages, userMsg],
      };

      const otherThreads = prev.filter(t => t.id !== threadId);
      const next = sortDmThreadsByLatest([targetThread, ...otherThreads]);
      saveUserDmThreads(currentUserIdRef.current, next);
      if (auth.currentUser) {
        syncWorkspaceToFirestore('community', {
          threads: threadsRef.current,
          meetups: meetupsRef.current,
          dmThreads: next,
        });
      }
      return next;
    });

    // Cross-user dispatch to recipient's inbox and pending alert queue:
    if (recipientUserId && recipientUserId !== currentUserIdRef.current && recipientUserId !== 'guest') {
      dispatchMessageToRecipient(
        currentUserIdRef.current,
        userProfileRef.current.name,
        userProfileRef.current.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
        userProfileRef.current.residingCountry || userProfileRef.current.targetCountry || userProfileRef.current.originCountry || 'Portugal',
        userProfileRef.current.originCity || 'Expat Hub',
        recipientUserId,
        text.trim(),
        registeredAccountsRef.current
      );
    }

    // NOTE: Simulated peer auto-replies are OFF by default to keep real messaging authentic!
    // They only fire if the user has explicitly enabled "Simulated Peer Auto-Replies" in the messenger testing controls:
    if (enablePeerAutoRepliesRef.current) {
      setTimeout(() => {
        triggerSimulatedPeerReply(threadId);
      }, 1200);
    }
  };

  const startDmWithPeer = (
    peerName: string,
    peerCountry: string,
    peerCity: string,
    initialNote?: string,
    peerOptions?: {
      peerAvatar?: string;
      peerStatus?: string;
      peerUserId?: string;
      stayOnCurrentView?: boolean;
    }
  ): string => {
    if (!isAuthenticatedRef.current || currentUserIdRef.current === 'guest') {
      openAuthModal('login');
      return '';
    }
    const cleanPeerName = peerName.trim();
    const matchedMember = registeredAccountsRef.current.find(
      acc =>
        (peerOptions?.peerUserId && acc.id === peerOptions.peerUserId) ||
        acc.profile.name.toLowerCase() === cleanPeerName.toLowerCase() ||
        acc.name.toLowerCase() === cleanPeerName.toLowerCase()
    );

    const targetPeerId = peerOptions?.peerUserId || matchedMember?.id;

    // Enforce DM initiation rule: Only Admin can initiate a direct message with a normal user, and NOT vice versa.
    const isCurrentUserAdmin =
      currentUserIdRef.current === 'usr-ganesh' ||
      userProfileRef.current.role === 'admin' ||
      userProfileRef.current.email?.toLowerCase() === 'ganesh.indireddy@gmail.com';
    const isTargetPeerAdmin =
      targetPeerId === 'usr-ganesh' ||
      matchedMember?.id === 'usr-ganesh' ||
      matchedMember?.profile.role === 'admin' ||
      matchedMember?.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
      cleanPeerName.toLowerCase().includes('ganesh');

    if (!isCurrentUserAdmin && isTargetPeerAdmin) {
      console.warn('Blocked: Normal users cannot initiate a direct message with an Administrator.');
      return '';
    }

    const resolvedPeerName = matchedMember?.profile.name || matchedMember?.name || cleanPeerName;
    const resolvedAvatar =
      peerOptions?.peerAvatar ||
      matchedMember?.profile.avatarUrl ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80';
    const resolvedCountry =
      peerCountry ||
      matchedMember?.profile.residingCountry ||
      matchedMember?.profile.targetCountry ||
      matchedMember?.profile.originCountry ||
      'Portugal';
    const resolvedCity =
      peerCity ||
      matchedMember?.profile.originCity ||
      matchedMember?.profile.residingCountry ||
      resolvedCountry;
    const resolvedStatus =
      peerOptions?.peerStatus ||
      matchedMember?.profile.relocationStatus ||
      'Expat Community Member';

    // Check if thread already exists by peerUserId or exact peerName
    const existingIndex = dmThreadsRef.current.findIndex(
      t =>
        (targetPeerId && t.peerUserId === targetPeerId) ||
        t.peerName.toLowerCase() === cleanPeerName.toLowerCase()
    );

    if (existingIndex >= 0) {
      const existing = dmThreadsRef.current[existingIndex];
      // Update existing thread with latest authentic peer details
      const updatedExisting: DirectMessageThread = {
        ...existing,
        peerUserId: targetPeerId || existing.peerUserId,
        peerName: resolvedPeerName,
        peerAvatar: resolvedAvatar,
        peerCountry: resolvedCountry,
        peerCity: resolvedCity,
        peerStatus: resolvedStatus,
      };

      const nextThreads = [
        updatedExisting,
        ...dmThreadsRef.current.filter((_, idx) => idx !== existingIndex),
      ];

      setDmThreads(nextThreads);
      saveUserDmThreads(currentUserIdRef.current, nextThreads);
      setActiveDmThreadId(updatedExisting.id);

      if (initialNote && initialNote.trim()) {
        sendMessage(updatedExisting.id, initialNote.trim());
      }
      if (!peerOptions?.stayOnCurrentView) {
        setSelectedPublicProfileId(null);
        setCurrentView('messages');
      }
      return updatedExisting.id;
    }

    const newId = targetPeerId ? `dm-${targetPeerId}` : `dm-${Date.now()}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newThread: DirectMessageThread = {
      id: newId,
      peerUserId: targetPeerId,
      peerName: resolvedPeerName,
      peerAvatar: resolvedAvatar,
      peerCountry: resolvedCountry,
      peerCity: resolvedCity,
      peerStatus: resolvedStatus,
      lastMessage: initialNote?.trim() || 'Connected via Expat Member Profile',
      lastMessageTime: initialNote?.trim() ? nowTime : 'Just now',
      unreadCount: 0,
      messages: initialNote?.trim()
        ? [
            {
              id: `m-${Date.now()}`,
              sender: 'user',
              senderUserId: currentUserIdRef.current,
              senderName: userProfileRef.current.name,
              recipientUserId: targetPeerId,
              recipientName: resolvedPeerName,
              text: initialNote.trim(),
              timestamp: nowTime,
              createdAt: new Date().toISOString(),
              read: true,
            },
          ]
        : [],
    };

    const nextThreads = [newThread, ...dmThreadsRef.current];
    setDmThreads(nextThreads);
    saveUserDmThreads(currentUserIdRef.current, nextThreads);
    setActiveDmThreadId(newId);

    // If initial note, dispatch to recipient
    if (initialNote?.trim() && targetPeerId && targetPeerId !== currentUserIdRef.current) {
      dispatchMessageToRecipient(
        currentUserIdRef.current,
        userProfileRef.current.name,
        userProfileRef.current.avatarUrl || resolvedAvatar,
        userProfileRef.current.residingCountry || 'Portugal',
        userProfileRef.current.originCity || 'Expat Hub',
        targetPeerId,
        initialNote.trim(),
        registeredAccountsRef.current
      );
    }

    if (initialNote?.trim() && enablePeerAutoRepliesRef.current) {
      setTimeout(() => {
        const welcomeReply = `Hi ${userProfileRef.current.name.split(' ')[0] || 'there'}! Great to connect with you on ReFIREly. Happy to chat about ${resolvedCountry} or share tips from my travels!`;
        triggerSimulatedPeerReply(newId, welcomeReply);
      }, 1100);
    }

    if (!peerOptions?.stayOnCurrentView) {
      setSelectedPublicProfileId(null);
      setCurrentView('messages');
    }
    return newId;
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRegion('All');
    setBudgetMax(3500);
    setSelectedClimate('All');
    setVisaDifficultyMax(5);
    setVisaIncomeMax(3500);
    setSortBy('recommended');
  };

  // Filter and sort countries
  const filteredCountries = countries.filter(c => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const nomadProf = getCountryNomadProfile(c);
      const match =
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.overview.toLowerCase().includes(q) ||
        c.climate.category.toLowerCase().includes(q) ||
        c.climate.bestMonths.toLowerCase().includes(q) ||
        c.visa.retirementVisaName.toLowerCase().includes(q) ||
        c.visa.pathwayToPR.toLowerCase().includes(q) ||
        c.visa.taxStatus.toLowerCase().includes(q) ||
        c.visa.keyRequirements.some(req => req.toLowerCase().includes(q)) ||
        c.topCities.some(tc => tc.name.toLowerCase().includes(q) || tc.vibe.toLowerCase().includes(q)) ||
        nomadProf.remoteWorkVisaName.toLowerCase().includes(q) ||
        nomadProf.remoteWorkVisaDetails.toLowerCase().includes(q) ||
        nomadProf.creatorVibe.toLowerCase().includes(q) ||
        nomadProf.coworkingDensity.toLowerCase().includes(q) ||
        nomadProf.cafeWorkCulture.toLowerCase().includes(q) ||
        nomadProf.topNomadCities.some(nc => nc.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (!matchesContinentFilter(c, selectedRegion)) {
      return false;
    }

    if (budgetMax < 3500 && c.costOfLiving.monthlyBudgetSingleUSD > budgetMax) {
      return false;
    }

    if (selectedClimate !== 'All' && c.climate.category !== selectedClimate) {
      return false;
    }

    if (c.visa.difficultyRating > visaDifficultyMax) {
      return false;
    }

    if (visaIncomeMax < 3500 && c.visa.minimumIncomeUSD > visaIncomeMax) {
      return false;
    }

    return true;
  }).sort((a, b) => {
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const getRelevance = (country: Country): number => {
        const nameLower = country.name.toLowerCase();
        if (nameLower === q) return 5;
        if (nameLower.startsWith(q)) return 4;
        if (nameLower.includes(q)) return 3;
        const nomadProf = getCountryNomadProfile(country);
        if (
          country.capital.toLowerCase().includes(q) ||
          country.topCities.some(tc => tc.name.toLowerCase().includes(q)) ||
          nomadProf.topNomadCities.some(nc => nc.toLowerCase().includes(q))
        ) {
          return 2;
        }
        return 1;
      };
      const relDiff = getRelevance(b) - getRelevance(a);
      if (relDiff !== 0) return relDiff;
    }

    if (sortBy === 'alpha-asc') {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === 'alpha-desc') {
      return b.name.localeCompare(a.name);
    }
    if (sortBy === 'budget-asc') {
      return a.costOfLiving.monthlyBudgetSingleUSD - b.costOfLiving.monthlyBudgetSingleUSD;
    }
    if (sortBy === 'healthcare-desc') {
      return b.lifestyle.healthcareScore - a.lifestyle.healthcareScore;
    }
    if (sortBy === 'travel-leisure-desc') {
      const scoreA = getCountryTravelLeisureScore(a);
      const scoreB = getCountryTravelLeisureScore(b);
      if (scoreB !== scoreA) return scoreB - scoreA;
      // Tie-breaker: safety score + walkability
      return (b.lifestyle.safetyScore + b.lifestyle.walkabilityScore) - (a.lifestyle.safetyScore + a.lifestyle.walkabilityScore);
    }
    if (sortBy === 'sunny-desc') {
      return b.climate.annualSunnyDays - a.climate.annualSunnyDays;
    }
    if (sortBy === 'safety-desc') {
      return b.lifestyle.safetyScore - a.lifestyle.safetyScore;
    }
    if (sortBy === 'visa-difficulty-asc') {
      return a.visa.difficultyRating - b.visa.difficultyRating;
    }
    if (sortBy === 'visa-income-asc') {
      return a.visa.minimumIncomeUSD - b.visa.minimumIncomeUSD;
    }
    if (sortBy === 'female-ratio-desc') {
      return (b.demographics.femalesPer100Males || 100) - (a.demographics.femalesPer100Males || 100);
    }
    if (sortBy === 'dating-nightlife-desc') {
      const scoreA = (a.demographics.datingRating || 0) + (a.adultEntertainment.nightlifeScore || 0);
      const scoreB = (b.demographics.datingRating || 0) + (b.adultEntertainment.nightlifeScore || 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      const adultDiff = (b.adultEntertainment.adultEntertainmentScore || 0) - (a.adultEntertainment.adultEntertainmentScore || 0);
      if (adultDiff !== 0) return adultDiff;
      return (b.demographics.youngPopulationPercent || 0) - (a.demographics.youngPopulationPercent || 0);
    }
    if (sortBy === 'dnv-friendly') {
      const pA = getCountryNomadProfile(a);
      const pB = getCountryNomadProfile(b);
      // Prioritize destinations with curated remote visas / DTV / DNV
      if (pB.hasCuratedData !== pA.hasCuratedData) {
        return pB.hasCuratedData ? 1 : -1;
      }
      // Then lowest required monthly income threshold
      return (pA.remoteWorkVisaIncomeUSD || 0) - (pB.remoteWorkVisaIncomeUSD || 0);
    }
    if (sortBy === 'internet-speed-desc') {
      const pA = getCountryNomadProfile(a);
      const pB = getCountryNomadProfile(b);
      return pB.verifiedInternetMbps - pA.verifiedInternetMbps;
    }
    if (sortBy === 'coworking-friendly') {
      const pA = getCountryNomadProfile(a);
      const pB = getCountryNomadProfile(b);
      const densityRank = (d: string) =>
        d === 'World-Class Nomad Hub' ? 3 : d === 'Abundant & Vibrant' ? 2 : d === 'Growing Network' ? 1 : 0;
      const cafeRank = (c: string) =>
        c === 'Legendary Laptop Friendly' ? 3 : c === 'Widely Welcomed' ? 2 : 1;
      const scoreA = densityRank(pA.coworkingDensity) * 15 + cafeRank(pA.cafeWorkCulture) * 10 + (pA.hasCuratedData ? 12 : 0) + pA.verifiedInternetMbps / 20;
      const scoreB = densityRank(pB.coworkingDensity) * 15 + cafeRank(pB.cafeWorkCulture) * 10 + (pB.hasCuratedData ? 12 : 0) + pB.verifiedInternetMbps / 20;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.costOfLiving.monthlyBudgetSingleUSD - b.costOfLiving.monthlyBudgetSingleUSD;
    }
    if (sortBy === 'nomad-burn-asc') {
      const pA = getCountryNomadProfile(a);
      const pB = getCountryNomadProfile(b);
      return pA.monthlyNomadBurnUSD - pB.monthlyNomadBurnUSD;
    }
    return 0; // Default recommended
  });

  const isOwnerAdmin = Boolean(
    isAuthenticated &&
      (userProfile.role === 'admin' ||
        currentUserId === 'usr-ganesh' ||
        userProfile.email?.toLowerCase() === 'ganesh.indireddy@gmail.com' ||
        firebaseUser?.email?.toLowerCase() === 'ganesh.indireddy@gmail.com')
  );

  // Enforce role-based view guards:
  // 1. If not Admin (or after logout), never stay on 'admin' view.
  // 2. If Admin tries to open normal user's 'dashboard', route to 'admin' instead.
  useEffect(() => {
    if (!isOwnerAdmin && currentView === 'admin') {
      setCurrentView('landing');
    } else if (isOwnerAdmin && currentView === 'dashboard') {
      setCurrentView('admin');
    }
  }, [isOwnerAdmin, currentView]);

  return (
    <AppContext.Provider
      value={{
        isAndroidApp,
        enterAndroidAppPreview,
        exitAndroidAppPreview,
        currentView,
        setCurrentView,
        activeCountryId,
        setActiveCountryId,
        navigateToCountry,
        countries,
        selectedCountry,
        updateCountry,
        addCountry,
        deleteCountry,
        isAuthenticated,
        currentUserId,
        registeredAccounts,
        login,
        signup,
        logout,
        switchAccount,
        deleteUserAccount,
        deleteAllTestAccounts,
        adminUpdateUserAccount,
        refreshRegisteredUsersFromCloud,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        authModalPrompt,
        openAuthModal,
        completeAuthModalSuccess,
        isFirebaseModalOpen,
        setIsFirebaseModalOpen,
        openFirebaseModal,
        isEditProfileOpen,
        setIsEditProfileOpen,
        editProfileInitialTab,
        setEditProfileInitialTab,
        openEditProfile,
        isBadgeModalOpen,
        setIsBadgeModalOpen,
        openBadgeModal,
        badgeModalCategory,
        setBadgeModalCategory,
        earlyPioneerThreshold,
        updateEarlyPioneerThreshold,
        thailandMentorsEnabled,
        updateThailandMentorsEnabled,
        isShareFireCardModalOpen,
        shareFireCardData,
        openShareFireCardModal,
        closeShareFireCardModal,
        publicMemberAccounts,
        selectedPublicProfileId,
        selectedPublicProfileAccount,
        pendingPublicProfileSlug,
        isResolvingPublicProfile,
        previousViewBeforeProfile,
        openPublicProfile,
        closePublicProfile,
        userProfile,
        setUserProfile,
        isOwnerAdmin,
        toggleRole,
        updateUserProfile,
        updateFinances,
        saveFreedomMapQuiz,
        addVisitedCountry,
        updateVisitedCountry,
        removeVisitedCountry,
        addLanguage,
        removeLanguage,
        toggleInterest,
        searchQuery,
        setSearchQuery,
        selectedRegion,
        setSelectedRegion,
        budgetMax,
        setBudgetMax,
        selectedClimate,
        setSelectedClimate,
        visaDifficultyMax,
        setVisaDifficultyMax,
        visaIncomeMax,
        setVisaIncomeMax,
        discreetLifestyleEnabled,
        setDiscreetLifestyleEnabled,
        currentPersona,
        setCurrentPersona,
        sortBy,
        setSortBy,
        resetFilters,
        filteredCountries,
        savedCountryIds: userProfile.savedCountryIds,
        toggleSaveCountry,
        isCountrySaved,
        ignoredCountryIds,
        toggleIgnoreCountry,
        isCountryIgnored,
        restoreCountry,
        comparedCountryIds,
        toggleCompareCountry,
        replaceCompareCountry,
        isCountryCompared,
        clearComparedCountries,
        checklist,
        toggleChecklistTask,
        addChecklistTask,
        threads,
        addThread,
        addComment,
        toggleUpvoteThread,
        deleteThread,
        togglePinThread,
        meetups,
        toggleRsvpMeetup,
        addMeetup,
        deleteMeetup,
        dmThreads,
        activeDmThreadId,
        setActiveDmThreadId,
        sendMessage,
        startDmWithPeer,
        totalUnreadDms,
        markThreadAsRead,
        markAllThreadsAsRead,
        incomingNotification,
        dismissNotification,
        enablePeerAutoReplies,
        setEnablePeerAutoReplies,
        notificationSoundEnabled,
        setNotificationSoundEnabled,
        openChatThread,
        simulateIncomingPeerMessage,
        journalEntries,
        getJournalEntry,
        saveJournalEntry,
        deleteJournalEntry,
        feedbackReports,
        submitFeedbackReport,
        updateFeedbackStatus,
        deleteFeedbackReport,
        deleteAllTestFeedbacks,
        isFeedbackModalOpen,
        setIsFeedbackModalOpen,
        feedbackInitialType,
        openFeedbackModal,
        closeFeedbackModal,
        dossierDownloads,
        trackDossierDownload,
        clearAllDossierDownloads,
        firebaseUser,
        isFirebaseConnected,
        isFirebaseSyncing,
        lastCloudSyncTime,
        loginWithGoogle,
        syncAllAccountsToCloud,
        resetCloudAndLocalState,
        testFirestoreConnection,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
