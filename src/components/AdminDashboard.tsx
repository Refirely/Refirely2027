import {ReleaseManager} from './ReleaseManager';
import {ResearchEditor} from './ResearchEditor';

import {accountEnabled,accountOrigin} from './AccountLibrary';
import { CommerceManagement } from './CommerceManagement';
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Country, Region, UserAccount, ClimateCategory, CloudOrphanRecord } from '../types';
import { CountryFlag } from './CountryFlag';
import { getWorldCountryFlag } from '../data/userAccounts';
import {
  Shield, Globe, Edit, Trash2, Plus, Users, MessageSquare,
  Calendar, CheckCircle, X, Search, LayoutDashboard,
  Database, Download, RefreshCw, Eye, UserCheck, Mail,
  MapPin, DollarSign, Briefcase, Award, Pin, Sparkles,
  ArrowUpRight, Clock, BookOpen, Plane, UserPlus, MessageSquarePlus,
  IndianRupee, MessageCircle, LogOut, Copy, Check, FlaskConical, Languages,
  Crown, Star, CheckSquare, Menu, ShoppingBag, ChevronDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { AdminFeedbackManagement } from './AdminFeedbackManagement';
import { AdminSocialPromoStudio } from './AdminSocialPromoStudio';
import { AdminAccountingModule } from './AdminAccountingModule';
import { AdminDossierDownloadsModule } from './AdminDossierDownloadsModule';
import { AdminDossierManagerModule } from './AdminDossierManagerModule';
import { CountryDossierPdfModal } from './CountryDossierPdfModal';
import {
  AdminTasksRoadmapModule,
  loadStoredAdminTasks,
  TASK_STATUS_META,
  TASK_PRIORITY_META,
} from './AdminTasksRoadmapModule';
import {
  getUserEarnedBadges,
  BADGE_DEFINITIONS,
  calculateUserCountryCount,
  resolveUserSignupNumber,
  getPioneerCohortLabel,
  isSystemTestAccount,
} from '../data/badgeDefinitions';
import { BadgePill } from './BadgePill';
import { BadgeShowcaseCard } from './BadgeShowcase';
import { AdminThailandMentorsModule } from './AdminThailandMentorsModule';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';

type AdminTab = 'overview' | 'tasks' | 'users' | 'badges' | 'thailand-mentors' | 'countries' | 'commerce' | 'dossiers' | 'community' | 'feedback' | 'accounting' | 'social-promo' | 'downloads' | 'cloud';

interface AdminDashboardProps {
  onOpenBrandKit?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onOpenBrandKit }) => {
  const {
    countries,
    updateCountry,
    addCountry,
    deleteCountry,
    threads,
    deleteThread,
    togglePinThread,
    meetups,
    deleteMeetup,
    userProfile,
    navigateToCountry,
    registeredAccounts,
    currentUserId,
    deleteUserAccount,
    deleteAllTestAccounts,
    adminUpdateUserAccount,
    refreshRegisteredUsersFromCloud,
    auditCloudUserRecords,
    purgeCloudOrphanRecords,
    syncAllAccountsToCloud,
    signup,
    firebaseUser,
    isFirebaseSyncing,
    lastCloudSyncTime,
    openFirebaseModal,
    feedbackReports,
    startDmWithPeer,
    setCurrentView,
    dmThreads,
    totalUnreadDms,
    setActiveDmThreadId,
    switchAccount,
    dossierDownloads,
    earlyPioneerThreshold,
    updateEarlyPioneerThreshold,
    thailandMentorsEnabled,
    openBadgeModal,
    openPublicProfile,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [modulesOpen, showModules] = useState(false);
  const [pioneerInput, setPioneerInput] = useState<string>(String(earlyPioneerThreshold));
  const [isSavingThreshold, setIsSavingThreshold] = useState(false);
  const [pendingMentorAppsCount, setPendingMentorAppsCount] = useState<number>(0);
  const [cloudAccounting, setCloudAccounting] = useState<{
    fxRate: number;
    transactions: {
      id: string;
      date: string;
      type: 'expense' | 'revenue';
      currency: 'INR' | 'USD';
      amount: number;
      amountINR: number;
      amountUSD: number;
      vendor: string;
      category: string;
      description: string;
    }[];
  } | null>(null);
  const [cloudTasks, setCloudTasks] = useState<ReturnType<typeof loadStoredAdminTasks> | null>(null);
  const [cloudPromo, setCloudPromo] = useState<{
    discardedIds: string[];
    customCountryIds: string[];
    removedCustomCardIds: string[];
  } | null>(null);
  const [pdfExportCountry, setPdfExportCountry] = useState<Country | null>(null);

  React.useEffect(() => {
    setPioneerInput(String(earlyPioneerThreshold));
  }, [earlyPioneerThreshold]);

  // Live count of pending Thailand Mentor applications for the sidebar badge
  React.useEffect(() => {
    if (!firebaseUser?.uid) return;
    const pendingQuery = query(
      collection(db, 'mentorApplications'),
      where('status', '==', 'pending')
    );
    const unsubscribe = onSnapshot(
      pendingQuery,
      snapshot => {
        setPendingMentorAppsCount(snapshot.size);
      },
      () => {
        // Non-fatal if admin auth session is still hydrating
      }
    );
    return () => unsubscribe();
  }, [firebaseUser?.uid]);

  // Live cross-device listeners for Admin Overview KPI cards (/adminData/*)
  React.useEffect(() => {
    if (!firebaseUser?.uid) {
      setCloudAccounting(null);
      setCloudTasks(null);
      setCloudPromo(null);
      return;
    }
    const unsubAcc = onSnapshot(
      doc(db, 'adminData', 'accounting'),
      snap => {
        if (!snap.exists()) return;
        const d = snap.data();
        const deletedSet = new Set<string>(Array.isArray(d.deletedTxIds) ? d.deletedTxIds : []);
        const txs = Array.isArray(d.transactions)
          ? d.transactions.filter((t: { id?: string }) => t && t.id && !deletedSet.has(t.id))
          : [];
        const fx =
          typeof d.usdToInrRate === 'number' && d.usdToInrRate >= 1 ? d.usdToInrRate : 94.5;
        setCloudAccounting({ fxRate: fx, transactions: txs });
      },
      () => {}
    );
    const unsubTasks = onSnapshot(
      doc(db, 'adminData', 'adminTasks'),
      snap => {
        if (!snap.exists()) return;
        const d = snap.data();
        const deletedSet = new Set<string>(Array.isArray(d.deletedTaskIds) ? d.deletedTaskIds : []);
        const list = Array.isArray(d.tasks)
          ? d.tasks.filter((t: { id?: string }) => t && t.id && !deletedSet.has(t.id))
          : [];
        setCloudTasks(list);
      },
      () => {}
    );
    const unsubPromo = onSnapshot(
      doc(db, 'adminData', 'promoStudio'),
      snap => {
        if (!snap.exists()) return;
        const d = snap.data();
        setCloudPromo({
          discardedIds: Array.isArray(d.discardedIds) ? d.discardedIds : [],
          customCountryIds: Array.isArray(d.customCountryIds) ? d.customCountryIds : [],
          removedCustomCardIds: Array.isArray(d.removedCustomCardIds) ? d.removedCustomCardIds : [],
        });
      },
      () => {}
    );
    return () => {
      unsubAcc();
      unsubTasks();
      unsubPromo();
    };
  }, [firebaseUser?.uid]);

  const handleSavePioneerThreshold = async (valToSave?: number | string) => {
    const rawVal = valToSave !== undefined ? valToSave : pioneerInput;
    const parsed = typeof rawVal === 'number' ? rawVal : parseInt(String(rawVal).trim(), 10);
    const targetVal = isNaN(parsed) || parsed < 1 ? 100 : parsed;

    setIsSavingThreshold(true);
    const res = await updateEarlyPioneerThreshold(targetVal);
    setIsSavingThreshold(false);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: `Updated Early Pioneer threshold to ${targetVal}. The first ${targetVal} registered accounts now qualify for the Early Pioneer badge!`,
      });
    } else {
      setStatusBanner({
        type: 'error',
        message: res.error || 'Failed to update pioneer threshold in Firestore.',
      });
    }
  };

  // Country CMS filter state
  const [adminSearch, setAdminSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Registered Users filter & modal state
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'admin' | 'member'>('all');
  const [userStageFilter, setUserStageFilter] = useState<string>('all');
  const [selectedUserAccount, setSelectedUserAccount] = useState<UserAccount | null>(null);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editUserDraft, setEditUserDraft] = useState<UserAccount | null>(null);
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);
  const [copiedCredentialId, setCopiedCredentialId] = useState<string | null>(null);
  const [isOrphanAuditModalOpen, setIsOrphanAuditModalOpen] = useState(false);
  const [isAuditingOrphans, setIsAuditingOrphans] = useState(false);
  const [isPurgingOrphans, setIsPurgingOrphans] = useState(false);
  const [orphanRecords, setOrphanRecords] = useState<CloudOrphanRecord[]>([]);
  const [selectedOrphanPaths, setSelectedOrphanPaths] = useState<Set<string>>(new Set());

  // Keep selectedUserAccount live-synced whenever registeredAccounts updates from Firestore (/savedAccounts or /users)
  React.useEffect(() => {
    if (!selectedUserAccount) return;
    const liveMatch = registeredAccounts.find(a => a.id === selectedUserAccount.id);
    if (
      liveMatch &&
      JSON.stringify(liveMatch.profile) !== JSON.stringify(selectedUserAccount.profile)
    ) {
      setSelectedUserAccount(liveMatch);
    }
  }, [registeredAccounts, selectedUserAccount]);

  // Demo Member Accounts for Admin Sandbox Testing & Verification
  const demoTestAccounts = useMemo(() => {
    const demoIds = new Set(['usr-elena', 'usr-marcus', 'usr-arthur', 'usr-margaret', 'usr-david', 'usr-carlos']);
    return registeredAccounts.filter(acc => demoIds.has(acc.id));
  }, [registeredAccounts]);

  const handleCopyCredentials = (acc: UserAccount) => {
    const text = `User ID: ${acc.id}\nEmail: ${acc.email}\nPassword: ${acc.password || 'password123'}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedCredentialId(acc.id);
      setTimeout(() => setCopiedCredentialId(null), 2500);
    }
  };

  // Create New User Form State
  const [newUserForm, setNewUserForm] = useState({
    customUserId: '',
    name: '',
    email: '',
    password: 'password123',
    originCountry: 'United States',
    residingCountry: 'United States',
    originCity: '',
    targetCountry: 'Portugal',
    retirementTimelineYear: 2027,
    monthlyBudgetUSD: 2500,
    preferredClimate: 'Mediterranean' as ClimateCategory | 'Any',
    relocationStatus: 'Exploring Options' as
      | 'Exploring Options'
      | 'Scouting In-Person'
      | 'Visa In-Progress'
      | 'Relocated & Settled'
      | 'Early Retired (FIRE)',
    occupationOrBackground: '',
    bio: '',
  });

  // New Country Form State
  const [newCountryForm, setNewCountryForm] = useState<Partial<Country>>({
    name: '',
    code: '',
    flag: '🌍',
    region: 'Europe',
    capital: '',
    currency: 'Euro (EUR)',
    currencySymbol: '€',
    language: 'English',
    tagline: '',
    overview: '',
    costOfLiving: {
      monthlyBudgetSingleUSD: 1800,
      monthlyBudgetCoupleUSD: 2600,
      rent1BedCenterUSD: 700,
      rent1BedOutsideUSD: 500,
      mealInexpensiveUSD: 10,
      utilitiesMonthlyUSD: 100,
      groceriesIndex: 45,
      healthcareMonthlyUSD: 80,
    },
    visa: {
      retirementVisaName: 'Retirement Residence Permit',
      minimumIncomeUSD: 1500,
      processingMonths: 3,
      pathwayToPR: 'Eligible for Permanent Residency after 5 years',
      difficultyRating: 2,
      keyRequirements: ['Proof of passive monthly income', 'Clean criminal background check', 'Private healthcare policy'],
      taxStatus: 'Bilateral tax treaties prevent double taxation on foreign pensions.',
      allowedToWork: false,
    },
    climate: {
      category: 'Mediterranean',
      averageTempC: 20,
      annualSunnyDays: 300,
      humidityPercent: 60,
      rainyMonths: 'November to February',
      bestMonths: 'April to October',
    },
    lifestyle: {
      healthcareScore: 88,
      healthcareSummary: 'Modern hospital care with English-speaking specialists.',
      publicHealthcareAccess: 'Full access after residency approval.',
      safetyScore: 89,
      englishProficiency: 'High',
      expatCommunitySize: '100,000+ Expats',
      walkabilityScore: 85,
    },
    demographics: {
      medianAge: 42,
      youngPopulationPercent: 32,
      femalesPer100Males: 103.5,
      datingRating: 4,
      datingCultureSummary: 'Warm and social cafe culture.',
      socialAtmosphere: 'Relaxed and family-friendly outdoor lifestyle.',
    },
    adultEntertainment: {
      nightlifeScore: 4,
      nightlifeVibrancy: 'Balanced Coastal Social',
      adultEntertainmentScore: 3,
      legalStatus: 'Regulated commercial entertainment venues operate under municipal licenses.',
      overview: 'Vibrant local restaurants, beach bars, and regulated lounges.',
      topVenuesOrDistricts: ['Central Marina lounges', 'Historic district bars'],
      safetyGuidance: 'High safety standards across all key districts.',
    },
    topCities: [
      { name: 'Capital City', vibe: 'Urban cosmopolitan hub', monthlyCostUSD: 2000, highlight: 'Central airport and hospitals' },
      { name: 'Coastal Haven', vibe: 'Sunny beach resort', monthlyCostUSD: 1600, highlight: 'Warm climate and expat clubs' },
    ],
    pros: ['Favorable climate and high safety', 'Accessible cost of living'],
    cons: ['Bureaucracy requires patience'],
  });

  // Helper to calculate a user's net worth from their financial portfolio
  const getUserNetWorth = (acc: UserAccount): number => {
    const inv = acc.profile?.finances?.investments;
    if (!inv) return 0;
    const assets =
      (inv.savingsUSD || 0) +
      (inv.stocksMutualFundsUSD || 0) +
      (inv.realEstateUSD || 0) +
      (inv.goldUSD || 0) +
      (inv.othersUSD || 0);
    const liabilities = acc.profile?.finances?.totalLiabilitiesUSD || 0;
    return Math.max(0, assets - liabilities);
  };

  // Filtered registered users
  const filteredUsers = useMemo(() => {
    return registeredAccounts.filter(acc => {
      if (userRoleFilter !== 'all' && acc.profile?.role !== userRoleFilter) {
        return false;
      }
      if (userStageFilter !== 'all' && acc.profile?.relocationStatus !== userStageFilter) {
        return false;
      }
      if (!userSearch.trim()) return true;
      const q = userSearch.toLowerCase();
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.id.toLowerCase().includes(q) ||
        (acc.username && acc.username.toLowerCase().includes(q)) ||
        acc.email.toLowerCase().includes(q) ||
        (acc.profile?.originCountry && acc.profile.originCountry.toLowerCase().includes(q)) ||
        (acc.profile?.residingCountry && acc.profile.residingCountry.toLowerCase().includes(q)) ||
        (acc.profile?.targetCountry && acc.profile.targetCountry.toLowerCase().includes(q)) ||
        (acc.profile?.occupationOrBackground && acc.profile.occupationOrBackground.toLowerCase().includes(q))
      );
    });
  }, [registeredAccounts, userSearch, userRoleFilter, userStageFilter]);

  // Filtered countries
  const filteredCountries = useMemo(() => {
    return countries.filter(c => {
      if (regionFilter !== 'All' && c.region !== regionFilter) return false;
      if (!adminSearch.trim()) return true;
      const q = adminSearch.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.visa.retirementVisaName.toLowerCase().includes(q)
      );
    });
  }, [countries, adminSearch, regionFilter]);

  // Aggregate user analytics
  const userStats = useMemo(() => {
    const total = registeredAccounts.length;
    const adminsCount = registeredAccounts.filter(a => a.profile?.role === 'admin').length;
    const syncedCount = registeredAccounts.filter(a => a.cloudSynced).length;
    const avgBudget =
      total > 0
        ? Math.round(
            registeredAccounts.reduce((sum, a) => sum + (a.profile?.monthlyBudgetUSD || 2200), 0) / total
          )
        : 0;
    const avgNetWorth =
      total > 0
        ? Math.round(registeredAccounts.reduce((sum, a) => sum + getUserNetWorth(a), 0) / total)
        : 0;

    // Target country counts
    const targetCounts: Record<string, number> = {};
    const stageCounts: Record<string, number> = {};
    registeredAccounts.forEach(a => {
      const target = a.profile?.targetCountry || 'Portugal';
      targetCounts[target] = (targetCounts[target] || 0) + 1;
      const stage = a.profile?.relocationStatus || 'Exploring Options';
      stageCounts[stage] = (stageCounts[stage] || 0) + 1;
    });

    const topTargets = Object.entries(targetCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      total,
      adminsCount,
      membersCount: total - adminsCount,
      syncedCount,
      avgBudget,
      avgNetWorth,
      topTargets,
      stageCounts,
    };
  }, [registeredAccounts]);

  // Live Accounting Snapshot (reads authoritatively from Firestore /adminData/accounting with local fallback)
  const accountingSnapshot = useMemo(() => {
    let fxRate = 94.5;
    let txs: {
      id: string;
      date: string;
      type: 'expense' | 'revenue';
      currency: 'INR' | 'USD';
      amount: number;
      amountINR: number;
      amountUSD: number;
      vendor: string;
      category: string;
      description: string;
    }[] = [];
    if (cloudAccounting) {
      fxRate = cloudAccounting.fxRate;
      txs = cloudAccounting.transactions;
    } else {
      try {
        const savedRate = localStorage.getItem('refirely_admin_accounting_usd_inr_rate_v1');
        if (savedRate && !isNaN(parseFloat(savedRate)) && parseFloat(savedRate) > 0) {
          fxRate = parseFloat(savedRate);
        }
        const savedTxs = localStorage.getItem('refirely_admin_accounting_transactions_v1');
        if (savedTxs) {
          const parsed = JSON.parse(savedTxs);
          if (Array.isArray(parsed)) txs = parsed;
        }
      } catch {}
    }

    const expenses = txs.filter(t => t.type === 'expense');
    const revenues = txs.filter(t => t.type === 'revenue');
    const totalExpenseINR = expenses.reduce((sum, t) => sum + (t.amountINR || 0), 0);
    const totalExpenseUSD = expenses.reduce((sum, t) => sum + (t.amountUSD || 0), 0);
    const totalRevenueINR = revenues.reduce((sum, t) => sum + (t.amountINR || 0), 0);
    const totalRevenueUSD = revenues.reduce((sum, t) => sum + (t.amountUSD || 0), 0);

    return {
      fxRate,
      totalTransactions: txs.length,
      expenseCount: expenses.length,
      revenueCount: revenues.length,
      totalExpenseINR,
      totalExpenseUSD,
      totalRevenueINR,
      totalRevenueUSD,
      netBalanceINR: totalRevenueINR - totalExpenseINR,
      recentTransactions: txs.slice(0, 3),
    };
  }, [activeTab, cloudAccounting]);

  // Live Social Promo Studio Snapshot (reads authoritatively from Firestore /adminData/promoStudio)
  const promoSnapshot = useMemo(() => {
    let discardedIds: string[] = [];
    let customPackCount = 0;
    if (cloudPromo) {
      discardedIds = cloudPromo.discardedIds;
      customPackCount = Math.max(
        0,
        cloudPromo.customCountryIds.length * 8 - cloudPromo.removedCustomCardIds.length
      );
    } else {
      try {
        const savedDiscarded = localStorage.getItem('refirely_admin_discarded_snapshots_v2');
        if (savedDiscarded) {
          const parsed = JSON.parse(savedDiscarded);
          if (Array.isArray(parsed)) discardedIds = parsed;
        }
        const savedCustom = localStorage.getItem('refirely_admin_custom_country_packs_v3');
        if (savedCustom) {
          const parsed = JSON.parse(savedCustom);
          if (Array.isArray(parsed)) customPackCount = parsed.length;
        }
      } catch {}
    }
    const coreModulesCount = 8;
    const totalGenerated = coreModulesCount + customPackCount;
    const activeCount = Math.max(0, totalGenerated - discardedIds.length);
    return {
      activeCount,
      discardedCount: discardedIds.length,
      coreModulesCount,
      countryCoversCount: customPackCount,
    };
  }, [activeTab, cloudPromo]);

  // Live Admin Tasks & Roadmap Snapshot (reads authoritatively from Firestore /adminData/adminTasks)
  const tasksSnapshot = useMemo(() => {
    const list = cloudTasks !== null ? cloudTasks : loadStoredAdminTasks();
    const total = list.length;
    const finishedCount = list.filter(t => t.status === 'finished').length;
    const inProgressCount = list.filter(t => t.status === 'in_progress' || t.status === 'testing').length;
    const plannedCount = list.filter(t => t.status === 'planned').length;
    const ideationCount = list.filter(t => t.status === 'ideation').length;
    const activeCount = total - finishedCount;
    const completionRate = total > 0 ? Math.round((finishedCount / total) * 100) : 0;
    const avgProgress =
      total > 0
        ? Math.round(
            list.reduce((s, t) => s + (t.status === 'finished' ? 100 : t.progressPercent || 0), 0) / total
          )
        : 0;
    return {
      total,
      finishedCount,
      activeCount,
      inProgressCount,
      plannedCount,
      ideationCount,
      completionRate,
      avgProgress,
      recentTasks: list.slice(0, 4),
    };
  }, [activeTab, cloudTasks]);

  // Live Dossier Downloads Snapshot
  const downloadStats = useMemo(() => {
    const total = dossierDownloads.length;
    const memberCount = dossierDownloads.filter(d => d.isRegisteredUser).length;
    const guestCount = total - memberCount;
    const map = new Map<string, { countryId: string; name: string; count: number; flag: string }>();
    dossierDownloads.forEach(d => {
      const existing = map.get(d.countryId) || {
        countryId: d.countryId,
        name: d.countryName,
        count: 0,
        flag: countries.find(c => c.id === d.countryId)?.flag || '🌍',
      };
      existing.count += 1;
      map.set(d.countryId, existing);
    });
    const sorted = Array.from(map.values()).sort((a, b) => b.count - a.count);
    const topCountry = sorted[0]?.name || 'N/A';
    const topCountryCount = sorted[0]?.count || 0;
    return {
      total,
      memberCount,
      guestCount,
      topCountry,
      topCountryCount,
      topHavens: sorted.slice(0, 4),
    };
  }, [dossierDownloads, countries]);

  // Regional Catalog Breakdown
  const regionBreakdown = useMemo(() => {
    const map: Record<string, { count: number; totalBudget: number }> = {};
    countries.forEach(c => {
      const reg = c.region || 'Other';
      if (!map[reg]) map[reg] = { count: 0, totalBudget: 0 };
      map[reg].count += 1;
      map[reg].totalBudget += c.costOfLiving.monthlyBudgetSingleUSD || 1800;
    });
    return Object.entries(map)
      .map(([region, data]) => ({
        region,
        count: data.count,
        avgBudget: Math.round(data.totalBudget / Math.max(1, data.count)),
      }))
      .sort((a, b) => b.count - a.count);
  }, [countries]);

  // Export registered users to CSV
  const handleExportUsersCsv = () => {
    const headers = [
      'User ID',
      'Username',
      'Full Name',
      'Email',
      'Role',
      'Created Date',
      'Origin Country',
      'Origin City',
      'Residing Country',
      'Target Country',
      'Target Year',
      'Relocation Status',
      'Monthly Budget (USD)',
      'Net Worth (USD)',
      'Occupation / Background',
      'Saved Havens Count',
      'Languages Spoken',
      'Travel History Count',
      'Cloud Synced',
    ];

    const rows = registeredAccounts.map(acc => {
      const p = acc.profile;
      const langs = (p?.languagesKnown || []).map(l => `${l.language} (${l.proficiency})`).join('; ');
      return [
        acc.id,
        acc.username || acc.id,
        acc.name,
        acc.email,
        p?.role || 'member',
        acc.createdAt || '2026-01-01',
        p?.originCountry || '',
        p?.originCity || '',
        p?.residingCountry || p?.originCountry || '',
        p?.targetCountry || '',
        String(p?.retirementTimelineYear || ''),
        p?.relocationStatus || 'Exploring Options',
        String(p?.monthlyBudgetUSD || 0),
        String(getUserNetWorth(acc)),
        p?.occupationOrBackground || '',
        String(p?.savedCountryIds?.length || 0),
        langs,
        String(p?.travelHistory?.length || 0),
        acc.cloudSynced ? 'Yes' : 'No',
      ].map(val => `"${String(val).replace(/"/g, '""')}"`);
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `refirely-registered-users-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusBanner({
      type: 'success',
      message: `Exported ${registeredAccounts.length} registered user profiles to CSV.`,
    });
  };

  const handleRefreshCloudUsers = async () => {
    const res = await refreshRegisteredUsersFromCloud();
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: `Synchronized ${res.count} registered user accounts from Firestore Cloud Database.`,
      });
    } else {
      setStatusBanner({
        type: 'info',
        message: res.error || 'Displaying all local & preloaded registered user accounts.',
      });
    }
  };

  const handleOpenOrphanAudit = async () => {
    setIsOrphanAuditModalOpen(true);
    setIsAuditingOrphans(true);
    const res = await auditCloudUserRecords();
    setIsAuditingOrphans(false);
    if (res.success) {
      setOrphanRecords(res.orphans);
      setSelectedOrphanPaths(new Set(res.orphans.map(o => o.path)));
    } else {
      setOrphanRecords([]);
      setSelectedOrphanPaths(new Set());
      setStatusBanner({
        type: 'error',
        message: res.error || 'Unable to audit Firestore records.',
      });
    }
  };

  const handlePurgeSelectedOrphans = async () => {
    const targets = orphanRecords.filter(o => selectedOrphanPaths.has(o.path));
    if (targets.length === 0) return;
    if (!confirm(`Permanently delete ${targets.length} selected orphan/legacy document(s) directly from Firestore? This cannot be undone.`)) {
      return;
    }
    setIsPurgingOrphans(true);
    const res = await purgeCloudOrphanRecords(targets);
    setIsPurgingOrphans(false);
    if (res.success) {
      setStatusBanner({
        type: 'success',
        message: `Permanently purged ${res.deletedCount} orphan/legacy Firestore document(s) and refreshed users from cloud.`,
      });
      setIsOrphanAuditModalOpen(false);
      setOrphanRecords([]);
      setSelectedOrphanPaths(new Set());
    } else {
      setStatusBanner({
        type: 'error',
        message: `Purged ${res.deletedCount}, failed ${res.failedCount}: ${res.errors.join(' | ')}`,
      });
    }
  };

  const handleSyncAllCloud = async () => {
    const res = await syncAllAccountsToCloud();
    setStatusBanner({
      type: res.success ? 'success' : 'error',
      message: res.success
        ? `Successfully synced ${res.syncedCount} registered user accounts and workspace collections to Firestore.`
        : res.error || 'Sync failed.',
    });
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserDraft) return;
    await adminUpdateUserAccount(editUserDraft);
    setSelectedUserAccount(editUserDraft);
    setIsEditingUser(false);
    setStatusBanner({
      type: 'success',
      message: `Updated user profile for ${editUserDraft.name} (${editUserDraft.id}).`,
    });
  };

  const handleCreateNewUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    const res = signup({
      customUserId: newUserForm.customUserId.trim() || undefined,
      name: newUserForm.name.trim(),
      email: newUserForm.email.trim(),
      password: newUserForm.password || 'password123',
      originCountry: newUserForm.originCountry,
      residingCountry: newUserForm.residingCountry,
      originCity: newUserForm.originCity,
      targetCountry: newUserForm.targetCountry,
      retirementTimelineYear: Number(newUserForm.retirementTimelineYear) || 2027,
      monthlyBudgetUSD: Number(newUserForm.monthlyBudgetUSD) || 2500,
      preferredClimate: newUserForm.preferredClimate,
      relocationStatus: newUserForm.relocationStatus,
      occupationOrBackground: newUserForm.occupationOrBackground,
      bio: newUserForm.bio,
      skipAnalytics: true,
    });

    if (!res.success) {
      setStatusBanner({ type: 'error', message: res.error || 'Could not create user.' });
      return;
    }

    // Switch back to the admin account if signup switched active session
    if (currentUserId && currentUserId !== res.createdUserId) {
      switchAccount(currentUserId);
    }

    // Immediately push all registered accounts to Firestore so new expat reflects across all devices
    await syncAllAccountsToCloud();

    setIsCreateUserModalOpen(false);
    setNewUserForm({
      customUserId: '',
      name: '',
      email: '',
      password: 'password123',
      originCountry: 'United States',
      residingCountry: 'United States',
      originCity: '',
      targetCountry: 'Portugal',
      retirementTimelineYear: 2027,
      monthlyBudgetUSD: 2500,
      preferredClimate: 'Mediterranean',
      relocationStatus: 'Exploring Options',
      occupationOrBackground: '',
      bio: '',
    });
    setStatusBanner({
      type: 'success',
      message: `Registered new expat "${newUserForm.name.trim()}" (${res.createdUserId}) and synced to Firestore server across all devices.`,
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCountryForm.name || !newCountryForm.capital) return;

    const id = newCountryForm.name.toLowerCase().replace(/\s+/g, '-');
    const created: Country = {
      ...(newCountryForm as Country),
      id,
    };
    addCountry(created);
    setIsAddModalOpen(false);
    setStatusBanner({
      type: 'success',
      message: `Published new destination haven: ${created.name}.`,
    });
  };

  const openUserInspector = (acc: UserAccount, startInEditMode = false) => {
    const clone = JSON.parse(JSON.stringify(acc)) as UserAccount;
    setSelectedUserAccount(clone);
    setEditUserDraft(clone);
    setIsEditingUser(startInEditMode);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-linear-to-b from-indigo-50/50 via-slate-50 to-slate-50">
      {/* Clean Contextual Governance Header (Zero Redundant Module Buttons) */}
      <div className="bg-linear-to-r from-white via-indigo-50/70 to-teal-50/60 border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-indigo-700 shrink-0">Admin Console</span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900 font-semibold">
                {activeTab === 'overview' && 'All-Modules Executive Snapshot'}
                {activeTab === 'tasks' && `Tasks, Feature Roadmap & Milestones (${tasksSnapshot.total})`}
                {activeTab === 'users' && `Registered Users & Expats (${registeredAccounts.length})`}
                {activeTab === 'badges' && `Expat Honors & Profile Badges Hub`}
                {activeTab === 'thailand-mentors' && 'Thailand Mentor Applications (India → Thailand)'}
                {activeTab === 'countries' && `Country Catalog CMS (${countries.length})`}
                {activeTab === 'commerce' && 'Store operations'}
                {activeTab === 'dossiers' && `Dossier Store & Pricing (${countries.length})`}
                {activeTab === 'community' && 'Expats Forum & Meetups Moderation'}
                {activeTab === 'feedback' && `User Feedback & Bug Reports (${feedbackReports.length})`}
                {activeTab === 'accounting' && 'Accounting, Expenses & Revenue Ledger (₹ / $)'}
                {activeTab === 'social-promo' && 'Portrait Social Promo Studio'}
                {activeTab === 'downloads' && `Country Dossier Downloads (${dossierDownloads.length})`}
                {activeTab === 'cloud' && 'Cloud Database & Sync Center'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tracking-tight">
              {activeTab === 'overview' && 'Platform Governance & All-Modules Snapshot'}
              {activeTab === 'tasks' && 'Admin Tasks, Feature Ideation & Milestone Tracker'}
              {activeTab === 'users' && 'Registered Users & Expat Profiles'}
              {activeTab === 'badges' && 'Expat Honors, Identity Badges & Retention Governance'}
              {activeTab === 'thailand-mentors' && 'Thailand Mentor Applications & 1-Click Verification'}
              {activeTab === 'countries' && 'Global Country Dossier Catalog CMS'}
              {activeTab === 'commerce' && 'Commerce Management'}
                {activeTab === 'dossiers' && 'Dossier Store, Pricing & Access Manager'}
              {activeTab === 'community' && 'Expats Discussion Forum & Meetups'}
              {activeTab === 'feedback' && 'User Feedback, Ideas & Bug Triage'}
              {activeTab === 'accounting' && 'Accounting, Expenses & Revenue Ledger'}
              {activeTab === 'social-promo' && 'Portrait Social Promo Snapshots Studio'}
              {activeTab === 'downloads' && 'Country Dossier Downloads & Expat Demand Tracker'}
              {activeTab === 'cloud' && 'Firebase Cloud Database & Sync Center'}
            </h1>
          </div>

          {/* Primary Creation & Asset Actions Only */}
          <div className="flex items-center flex-wrap gap-2 min-w-0">
            {activeTab !== 'overview' && (
              <button
                onClick={() => setActiveTab('overview')}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-slate-600" />
                <span>All-Modules Overview</span>
              </button>
            )}
            <button
              onClick={() => setIsCreateUserModalOpen(true)}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-400" />
              <span>Register User</span>
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Country</span>
            </button>
            {onOpenBrandKit && (
              <button
                onClick={onOpenBrandKit}
                className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Open 4K High-Resolution Brand & Logo Kit"
              >
                <Download className="w-3.5 h-3.5 text-indigo-600" />
                <span>4K Brand Kit</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Workspace Layout: Left Module Sidebar + Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {statusBanner && (
          <div
            className={`mb-6 px-4 py-3 rounded-xl border flex items-center justify-between text-xs font-medium ${
              statusBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : statusBanner.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{statusBanner.message}</span>
            </div>
            <button onClick={() => setStatusBanner(null)} className="text-slate-500 hover:text-slate-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Navigation Sidebar — Single Canonical Module Rail */}
          <aside className="w-full lg:w-60 shrink-0 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm shadow-indigo-100/40">
            <button type="button" aria-controls="admin-modules" aria-expanded={modulesOpen} onClick={()=>showModules(v=>!v)}
              className="lg:hidden flex items-center w-full px-3 py-2 gap-2 text-sm font-bold text-indigo-900">
              <Menu size={17}/> Admin modules <ChevronDown size={16} className={'ml-auto transition-transform '+(modulesOpen?'rotate-180':'')}/>
            </button>
            <nav id="admin-modules" aria-label="Admin modules" className={'lg:block space-y-1 '+(modulesOpen?'block':'hidden')}
              onClick={event=>{if((event.target as HTMLElement).closest('button'))showModules(false)}}>

            <div className="hidden lg:block px-3 py-2 border-b border-slate-100 mb-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Admin Modules
              </p>
            </div>

            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4 text-amber-400" />
                <span>All-Modules Overview</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded ${
                  activeTab === 'overview' ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                10
              </span>
            </button>

            <button
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'tasks'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CheckSquare className="w-4 h-4 text-emerald-500" />
                <span>Tasks &amp; Roadmap</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  activeTab === 'tasks' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                {tasksSnapshot.finishedCount}/{tasksSnapshot.total}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-indigo-500" />
                <span>Registered Users</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                  activeTab === 'users' ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {registeredAccounts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('badges')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'badges'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Honors &amp; Badges</span>
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  activeTab === 'badges' ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-800'
                }`}
              >
                ≤{earlyPioneerThreshold}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('thailand-mentors')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'thailand-mentors'
                  ? 'bg-emerald-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-950'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <UserCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="truncate">Thailand Mentor Apps</span>
              </span>
              <span className="flex items-center gap-1 shrink-0">
                <span
                  title={
                    thailandMentorsEnabled
                      ? 'Feature is LIVE on Refirely.com'
                      : 'Feature is ON HOLD (hidden from live visitors)'
                  }
                  className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    thailandMentorsEnabled
                      ? activeTab === 'thailand-mentors'
                        ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-400/40'
                        : 'bg-emerald-100 text-emerald-800'
                      : activeTab === 'thailand-mentors'
                        ? 'bg-white/15 text-amber-200 border border-white/20'
                        : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {thailandMentorsEnabled ? 'LIVE' : 'HOLD'}
                </span>
                {pendingMentorAppsCount > 0 && (
                  <span
                    title={`${pendingMentorAppsCount} pending Thailand Mentor application${pendingMentorAppsCount === 1 ? '' : 's'}`}
                    className={`font-mono tabular-nums text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                      activeTab === 'thailand-mentors'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-500 text-white shadow-2xs'
                    }`}
                  >
                    {pendingMentorAppsCount}
                  </span>
                )}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('countries')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'countries'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-teal-500" />
                <span>Country CMS Catalog</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                  activeTab === 'countries' ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {countries.length}
              </span>
            </button>

            <button onClick={() => setActiveTab('commerce')} aria-pressed={activeTab === 'commerce'}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold text-slate-700 hover:bg-slate-100 aria-pressed:bg-slate-900 aria-pressed:text-white transition-colors">
              <ShoppingBag className="w-4 h-4 shrink-0 text-teal-500"/> Commerce Management
            </button>
            <button
              onClick={() => setActiveTab('dossiers')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dossiers'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                <span>Dossier Manager</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                  activeTab === 'dossiers' ? 'bg-white/15 text-white' : 'bg-indigo-50 text-indigo-800'
                }`}
              >
                {countries.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('accounting')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'accounting'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <IndianRupee className="w-4 h-4 text-emerald-500" />
                <span>Accounting &amp; Ledger</span>
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  activeTab === 'accounting' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-800'
                }`}
              >
                ₹ / $
              </span>
            </button>

            <button
              onClick={() => setActiveTab('social-promo')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'social-promo'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Social Promo Studio</span>
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  activeTab === 'social-promo' ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-800'
                }`}
              >
                9:16
              </span>
            </button>

            <button
              onClick={() => setActiveTab('downloads')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'downloads'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Download className="w-4 h-4 text-teal-600" />
                <span>Dossier Downloads</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                  activeTab === 'downloads' ? 'bg-white/15 text-white' : 'bg-teal-50 text-teal-800'
                }`}
              >
                {dossierDownloads.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('community')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'community'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-violet-500" />
                <span>Forum &amp; Meetups</span>
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                  activeTab === 'community' ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {threads.length + meetups.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('feedback')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'feedback'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <MessageSquarePlus className="w-4 h-4 text-rose-500" />
                <span>Feedback &amp; Bugs</span>
              </span>
              <div className="flex items-center gap-1">
                {feedbackReports.filter(r => r.status === 'new').length > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-600 text-white">
                    {feedbackReports.filter(r => r.status === 'new').length}
                  </span>
                )}
                <span
                  className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                    activeTab === 'feedback' ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {feedbackReports.length}
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('cloud')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'cloud'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-sky-500" />
                <span>Cloud DB &amp; Sync</span>
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  firebaseUser
                    ? activeTab === 'cloud'
                      ? 'bg-emerald-500/30 text-emerald-200'
                      : 'bg-emerald-50 text-emerald-700'
                    : activeTab === 'cloud'
                      ? 'bg-amber-500/30 text-amber-200'
                      : 'bg-amber-50 text-amber-700'
                }`}
              >
                {firebaseUser ? 'Online' : 'Local'}
              </span>
            </button>

            <div className="pt-2 mt-2 border-t border-slate-100">
              <button
                onClick={() => setCurrentView('messages')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-teal-900 bg-teal-50/70 hover:bg-teal-100/80 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="w-4 h-4 text-teal-700" />
                  <span>Direct Messages</span>
                </span>
                <span className="font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded bg-white text-teal-900">
                  {totalUnreadDms > 0 ? `${totalUnreadDms} new` : dmThreads.length}
                </span>
              </button>
            </div>
            </nav>
          </aside>

          {/* Main Content Viewport */}
          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* =========================================================
                TAB 1: ALL-MODULES EXECUTIVE SNAPSHOT OVERVIEW
            ========================================================= */}
            {activeTab === 'overview' && (
              <>
                <button onClick={() => setActiveTab('commerce')} className="w-full rounded-2xl bg-linear-to-r from-indigo-50 via-white to-teal-50 border border-indigo-100 text-indigo-950 p-4 flex flex-wrap justify-between gap-2 text-sm font-bold hover:bg-indigo-100 transition-colors">
                  Commerce Management → <span className="font-medium">Orders, sales, delivery and publishing</span>
                </button>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  <div
                    onClick={() => setActiveTab('users')}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>01 · Users</span>
                      <Users className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1.5">
                      {userStats.total} Accounts
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {userStats.membersCount} Members · ${userStats.avgBudget.toLocaleString()}/mo
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('countries')}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>02 · Catalog</span>
                      <Globe className="w-4 h-4 text-teal-600" />
                    </div>
                    <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1.5">
                      {countries.length} Havens
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {regionBreakdown.length} global regions · Full visa data
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('downloads')}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>03 · Downloads</span>
                      <Download className="w-4 h-4 text-teal-600" />
                    </div>
                    <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1.5">
                      {downloadStats.total} Dossiers
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 truncate">
                      Top: {downloadStats.topCountry} ({downloadStats.topCountryCount}) · {downloadStats.memberCount} M / {downloadStats.guestCount} G
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('accounting')}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-400 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>04 · Ledger</span>
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1.5">
                      ₹{Math.round(accountingSnapshot.totalExpenseINR).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {accountingSnapshot.totalTransactions} txs · Rev: ₹{Math.round(accountingSnapshot.totalRevenueINR).toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div
                    onClick={() => setActiveTab('feedback')}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-rose-400 transition-all cursor-pointer shadow-2xs"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>05 · Support</span>
                      <MessageSquarePlus className="w-4 h-4 text-rose-600" />
                    </div>
                    <div className="font-mono tabular-nums text-2xl font-extrabold text-slate-900 mt-1.5">
                      {feedbackReports.filter(r => r.status === 'new').length} Open
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {threads.length} Threads · {meetups.length} Meetups
                    </div>
                  </div>
                </div>

                {/* =========================================================
                    ALL 9 ADMIN MODULES — UNIFIED SNAPSHOT GRID
                ========================================================= */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  {/* MODULE SNAPSHOT 1: REGISTERED USERS & RELOCATION DEMAND */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-indigo-600">
                            Module 01 · Expats Directory &amp; User Accounts
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Registered Users &amp; Expats ({registeredAccounts.length})
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Expat profiles, relocation stages, financial portfolios &amp; direct messaging.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('users')}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Recent 4 Registered Members Preview */}
                      <div className="divide-y divide-slate-100">
                        {registeredAccounts.slice(0, 4).map(acc => {
                          const p = acc.profile;
                          const isCurrent = acc.id === currentUserId;
                          return (
                            <div key={acc.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {p?.avatarUrl ? (
                                  <img
                                    src={p.avatarUrl}
                                    alt={acc.name}
                                    className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                    {acc.name.charAt(0)}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <button
                                    onClick={() => openUserInspector(acc, false)}
                                    className="font-bold text-slate-900 hover:text-indigo-600 truncate block text-left cursor-pointer"
                                  >
                                    {acc.name} {p?.role === 'admin' ? '(Admin)' : ''}
                                  </button>
                                  <span className="text-[11px] text-slate-500 truncate block">
                                    {getWorldCountryFlag(p?.originCountry)} {p?.originCountry || 'US'} →{' '}
                                    {getWorldCountryFlag(p?.targetCountry)} {p?.targetCountry || 'Portugal'} ·{' '}
                                    <span className="font-mono">${(p?.monthlyBudgetUSD || 2200).toLocaleString()}/mo</span>
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {!isCurrent && p?.role !== 'admin' && (
                                  <button
                                    onClick={() =>
                                      startDmWithPeer(
                                        acc.name,
                                        p?.residingCountry || p?.targetCountry || 'Portugal',
                                        p?.originCity || 'Expat Hub',
                                        undefined,
                                        {
                                          peerAvatar: p?.avatarUrl,
                                          peerStatus: p?.relocationStatus || 'Registered Member',
                                          peerUserId: acc.id,
                                        }
                                      )
                                    }
                                    className="px-2 py-1 rounded bg-teal-50 hover:bg-teal-100 text-teal-900 font-semibold text-[11px] cursor-pointer"
                                    title={`Message ${acc.name}`}
                                  >
                                    Message
                                  </button>
                                )}
                                <button
                                  onClick={() => openUserInspector(acc, false)}
                                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                                >
                                  Inspect
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Top Target Destinations Demand */}
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-semibold text-slate-500 mb-2">
                          Top Member Target Destinations
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {userStats.topTargets.slice(0, 4).map(([countryName, count]) => (
                            <span
                              key={countryName}
                              className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg font-medium"
                            >
                              {getWorldCountryFlag(countryName)} {countryName}{' '}
                              <span className="font-mono text-slate-500">({count})</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Demo Sandbox Quick Personas Callout */}
                      <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <FlaskConical className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                          <span className="text-slate-700 truncate">
                            <strong>Demo QA Testing Personas:</strong> usr-elena, usr-marcus, usr-arthur, usr-margaret (Password: <code className="font-mono text-indigo-900 font-bold">password123</code>)
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveTab('users')}
                          className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer shrink-0"
                        >
                          View Credentials in Users Directory →
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={handleExportUsersCsv}
                        className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Users CSV</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('users')}
                        className="font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        View All {registeredAccounts.length} Accounts →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 2: COUNTRY CATALOG CMS */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-teal-600">
                            Module 02 · Destination Dossiers
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Country Catalog CMS ({countries.length})
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Edit monthly budgets, retirement visa income rules, healthcare &amp; city breakdowns.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('countries')}
                          className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Spotlight Countries Quick Edit List */}
                      <div className="divide-y divide-slate-100">
                        {countries.slice(0, 4).map(c => (
                          <div key={c.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <CountryFlag
                                countryCode={c.code}
                                countryName={c.name}
                                fallbackEmoji={c.flag}
                                size="sm"
                                className="rounded-xs shrink-0"
                              />
                              <div className="min-w-0">
                                <button
                                  onClick={() => navigateToCountry(c.id)}
                                  className="font-bold text-slate-900 hover:text-teal-600 truncate block text-left cursor-pointer"
                                >
                                  {c.name}
                                </button>
                                <span className="text-[11px] text-slate-500 truncate block">
                                  {c.region} · {c.visa.retirementVisaName}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="text-right font-mono tabular-nums">
                                <div className="font-semibold text-slate-900">
                                  ${c.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  Visa: ${c.visa.minimumIncomeUSD.toLocaleString()}
                                </div>
                              </div>
                              <button
                                onClick={() => setEditingCountry(JSON.parse(JSON.stringify(c)))}
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Regional Distribution Summary */}
                      <div className="pt-2 border-t border-slate-100">
                        <div className="text-[11px] font-semibold text-slate-500 mb-2">
                          Regional Catalog Coverage
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {regionBreakdown.map(r => (
                            <span
                              key={r.region}
                              className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg font-medium"
                            >
                              {r.region}: <span className="font-mono font-bold">{r.count}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Country</span>
                      </button>
                      <button
                        onClick={() => setActiveTab('countries')}
                        className="font-bold text-teal-700 hover:text-teal-900 cursor-pointer"
                      >
                        Manage All {countries.length} Havens →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 3: ACCOUNTING, EXPENSES & REVENUE LEDGER */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-emerald-600">
                            Module 03 · Financial Bookkeeping (₹ INR &amp; $ USD)
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Accounting, Expenses &amp; Revenue Ledger
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Track platform expenses, vendors, transaction heads, and monthly charts in ₹ and $.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('accounting')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 3-Box Financial Summary */}
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">Total Spent</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-rose-700 mt-0.5">
                            ₹{Math.round(accountingSnapshot.totalExpenseINR).toLocaleString('en-IN')}
                          </div>
                          <div className="font-mono tabular-nums text-[10px] text-slate-500">
                            ${accountingSnapshot.totalExpenseUSD.toFixed(2)} ({accountingSnapshot.expenseCount} tx)
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">Total Revenue</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-emerald-700 mt-0.5">
                            ₹{Math.round(accountingSnapshot.totalRevenueINR).toLocaleString('en-IN')}
                          </div>
                          <div className="font-mono tabular-nums text-[10px] text-slate-500">
                            ${accountingSnapshot.totalRevenueUSD.toFixed(2)} ({accountingSnapshot.revenueCount} tx)
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">FX Conversion</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900 mt-0.5">
                            ₹{accountingSnapshot.fxRate}
                          </div>
                          <div className="text-[10px] text-slate-500">per $1.00 USD</div>
                        </div>
                      </div>

                      {/* Recent Transactions or Empty State */}
                      {accountingSnapshot.recentTransactions.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {accountingSnapshot.recentTransactions.map(tx => (
                            <div key={tx.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 truncate">
                                  {tx.vendor} · <span className="text-slate-500 font-normal">{tx.category}</span>
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {tx.date} {tx.description ? `· ${tx.description}` : ''}
                                </div>
                              </div>
                              <div
                                className={`font-mono tabular-nums font-bold shrink-0 ${
                                  tx.type === 'expense' ? 'text-rose-700' : 'text-emerald-700'
                                }`}
                              >
                                {tx.type === 'expense' ? '-' : '+'}₹{Math.round(tx.amountINR).toLocaleString('en-IN')}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 flex items-center justify-between">
                          <span>No expenses or revenue entries recorded yet. Default currency is ₹ INR.</span>
                          <button
                            onClick={() => setActiveTab('accounting')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold text-[11px] shrink-0 cursor-pointer"
                          >
                            + Log Expense
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Supports custom vendors, categories &amp; CSV export
                      </span>
                      <button
                        onClick={() => setActiveTab('accounting')}
                        className="font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                      >
                        Open Accounting Ledger →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 4: PORTRAIT SOCIAL PROMO STUDIO */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-amber-600">
                            Module 04 · Promotional Graphics &amp; Brand Assets
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Portrait Social Promo Studio ({promoSnapshot.activeCount} Active)
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            High-resolution 9:16 &amp; 4:5 portrait promotional snapshots with custom charts &amp; country photos.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('social-promo')}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Studio</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">Module Cards</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900 mt-0.5">
                            {promoSnapshot.coreModulesCount} Designs
                          </div>
                          <div className="text-[10px] text-slate-500">Distinct chart styles</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">Country Covers</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900 mt-0.5">
                            {promoSnapshot.countryCoversCount} Covers
                          </div>
                          <div className="text-[10px] text-slate-500">With country photos</div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500 font-medium">Discarded</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900 mt-0.5">
                            {promoSnapshot.discardedCount} Cards
                          </div>
                          <div className="text-[10px] text-slate-500">Restorable anytime</div>
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 space-y-1.5">
                        <div className="font-semibold text-slate-800">Included Bespoke Visual Layouts:</div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          Editorial Destination Bento · FIRE Budget Donut · 3D Interactive Globe · Banking FX Waterfall (₹94.5/$) · Healthcare Gauge · Multi-Country Radar Matrix · Dating &amp; Meetups · Country Magazine Cover with Photo Banner.
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      {onOpenBrandKit ? (
                        <button
                          onClick={onOpenBrandKit}
                          className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>4K Logo &amp; Brand Kit</span>
                        </button>
                      ) : (
                        <span className="text-slate-500">1080×1920 &amp; 1080×1350 PNG export</span>
                      )}
                      <button
                        onClick={() => setActiveTab('social-promo')}
                        className="font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                      >
                        Generate &amp; Download Promos →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 5: COMMUNITY FORUM & EXPAT MEETUPS MODERATION */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-violet-600">
                            Module 05 · Expats Forum &amp; Events
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Expats Forum ({threads.length}) &amp; Meetups ({meetups.length})
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Pin important expat forum threads, remove spam, and moderate scheduled expat meetups.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('community')}
                          className="px-3 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {threads.slice(0, 3).map(t => (
                          <div key={t.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {t.isPinned ? '📌 ' : ''}
                                {t.title}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {t.authorName} · {t.countryTag} · {t.comments.length} replies
                              </div>
                            </div>
                            <button
                              onClick={() => togglePinThread(t.id)}
                              className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] shrink-0 cursor-pointer"
                            >
                              {t.isPinned ? 'Unpin' : 'Pin'}
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                        <span>Upcoming Expat Meetups Scheduled:</span>
                        <span className="font-mono font-bold text-slate-900">{meetups.length} Active Events</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {threads.filter(t => t.isPinned).length} pinned threads
                      </span>
                      <button
                        onClick={() => setActiveTab('community')}
                        className="font-bold text-violet-700 hover:text-violet-900 cursor-pointer"
                      >
                        Moderate Forum &amp; Meetups →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 6: USER FEEDBACK & BUG REPORTS TRIAGE */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-rose-600">
                            Module 06 · Quality Assurance &amp; Ideas
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            User Feedback &amp; Bug Reports ({feedbackReports.length})
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Review member bug reports, feature requests, priority levels, and resolution notes.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('feedback')}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">New / Open</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-rose-700">
                            {feedbackReports.filter(r => r.status === 'new').length}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Bug Reports</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900">
                            {feedbackReports.filter(r => r.type === 'bug').length}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Resolved</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-emerald-700">
                            {feedbackReports.filter(r => r.status === 'resolved' || r.status === 'closed').length}
                          </div>
                        </div>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {feedbackReports.slice(0, 3).map(rep => (
                          <div key={rep.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">{rep.title}</div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {rep.userName} · {rep.type.toUpperCase()} · Priority: {rep.priority}
                              </div>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-600 capitalize shrink-0">
                              {rep.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {feedbackReports.filter(r => r.type !== 'bug').length} feature ideas &amp; feedback logged
                      </span>
                      <button
                        onClick={() => setActiveTab('feedback')}
                        className="font-bold text-rose-700 hover:text-rose-900 cursor-pointer"
                      >
                        Open Feedback Triage →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 7: ADMIN DIRECT MESSAGES & MEMBER OUTREACH */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-teal-600">
                            Module 07 · Admin-Initiated Member Outreach
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Direct Messages ({dmThreads.length} Conversations)
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Only Admin can initiate direct conversations with normal members. Members can reply in active threads.
                          </p>
                        </div>
                        <button
                          onClick={() => setCurrentView('messages')}
                          className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Inbox</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {dmThreads.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                          {dmThreads.slice(0, 3).map(dm => (
                            <div key={dm.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={dm.peerAvatar}
                                  alt={dm.peerName}
                                  className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 truncate">{dm.peerName}</div>
                                  <div className="text-[11px] text-slate-500 truncate">{dm.lastMessage}</div>
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  setActiveDmThreadId(dm.id);
                                  setCurrentView('messages');
                                }}
                                className="px-2.5 py-1 rounded bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-900 font-semibold text-[11px] shrink-0 cursor-pointer"
                              >
                                Open Chat
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                          No active direct message threads yet. Click "Message" next to any registered member to start a conversation.
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {totalUnreadDms > 0 ? `${totalUnreadDms} unread messages` : 'All member messages read'}
                      </span>
                      <button
                        onClick={() => setCurrentView('messages')}
                        className="font-bold text-teal-700 hover:text-teal-900 cursor-pointer"
                      >
                        Launch Direct Messenger →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 8: CLOUD DATABASE & FIRESTORE SYNC CENTER */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-sky-600">
                            Module 08 · Persistence &amp; Cloud Infrastructure
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Firebase Cloud Database &amp; Sync Center
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Synchronize registered accounts, country dossiers, community threads &amp; accounting ledgers to Firestore.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('cloud')}
                          className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Connection Mode</div>
                          <div className="font-bold text-slate-900 mt-0.5">
                            {firebaseUser ? 'Google Cloud Auth Online' : 'Local Storage Active'}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            {firebaseUser ? firebaseUser.email : 'Connect Google Auth to sync'}
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Cloud Synced Accounts</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900 mt-0.5">
                            {userStats.syncedCount} / {userStats.total}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {lastCloudSyncTime
                              ? `Last sync: ${new Date(lastCloudSyncTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                              : 'Ready to sync'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={handleSyncAllCloud}
                          disabled={isFirebaseSyncing}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseSyncing ? 'animate-spin' : ''}`} />
                          <span>Sync All to Cloud</span>
                        </button>
                        <button
                          onClick={openFirebaseModal}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Connection Settings
                        </button>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Collections: users, savedAccounts, countryCatalog, accounting
                      </span>
                      <button
                        onClick={() => setActiveTab('cloud')}
                        className="font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
                      >
                        Open Cloud Center →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 9: COUNTRY DOSSIER DOWNLOADS & EXPAT DEMAND MATRIX */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-teal-600">
                            Module 09 · Expat Demand &amp; Dossier Telemetry
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Country Dossier Downloads ({downloadStats.total})
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Real-time tracking of 35-page comprehensive dossier exports by registered members and guest visitors.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('downloads')}
                          className="px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Total Downloads</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-slate-900">
                            {downloadStats.total}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Members</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-teal-700">
                            {downloadStats.memberCount}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <div className="text-[11px] text-slate-500">Guest Visitors</div>
                          <div className="font-mono tabular-nums text-base font-extrabold text-indigo-700">
                            {downloadStats.guestCount}
                          </div>
                        </div>
                      </div>

                      {/* Top Havens List */}
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500 mb-2">
                          Top Havens in Demand
                        </div>
                        {downloadStats.topHavens.length === 0 ? (
                          <div className="py-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-100">
                            No downloads recorded yet. Ready to capture live exports.
                          </div>
                        ) : (
                          <div className="divide-y divide-slate-100">
                            {downloadStats.topHavens.map((h, idx) => (
                              <div key={h.countryId} className="py-2 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] font-bold text-slate-600">
                                    #{idx + 1}
                                  </span>
                                  <span className="text-sm">{h.flag}</span>
                                  <span className="font-semibold text-slate-900">{h.name}</span>
                                </div>
                                <span className="font-mono font-bold text-slate-700">
                                  {h.count} downloads
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Detailed user IDs, timestamps &amp; CSV export available
                      </span>
                      <button
                        onClick={() => setActiveTab('downloads')}
                        className="font-bold text-teal-700 hover:text-teal-900 cursor-pointer"
                      >
                        Explore Infographics &amp; Matrix →
                      </button>
                    </div>
                  </div>

                  {/* MODULE SNAPSHOT 10: ADMIN TASKS, FEATURE ROADMAP & MILESTONES */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-2xs">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[11px] font-semibold text-indigo-600">
                            Module 10 · Ideation, Execution &amp; Milestone Governance
                          </span>
                          <h2 className="text-base font-bold text-slate-900 mt-0.5">
                            Tasks &amp; Feature Roadmap ({tasksSnapshot.total} Tasks)
                          </h2>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Ideate, plan, execute, and track project features, deadlines, priorities, and finished milestones.
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('tasks')}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                        >
                          <span>Open Module</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Mini Infographic KPI & Progress Strip */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-3">
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-[11px] text-slate-500">Finished</div>
                            <div className="font-mono tabular-nums text-base font-extrabold text-emerald-700">
                              {tasksSnapshot.finishedCount}/{tasksSnapshot.total}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-[11px] text-slate-500">In Execution</div>
                            <div className="font-mono tabular-nums text-base font-extrabold text-amber-700">
                              {tasksSnapshot.inProgressCount}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="text-[11px] text-slate-500">Avg Progress</div>
                            <div className="font-mono tabular-nums text-base font-extrabold text-indigo-700">
                              {tasksSnapshot.avgProgress}%
                            </div>
                          </div>
                        </div>

                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-500 transition-all"
                            style={{ width: `${tasksSnapshot.avgProgress}%` }}
                          />
                        </div>
                      </div>

                      {/* Recent Tasks Preview */}
                      <div className="divide-y divide-slate-100">
                        {tasksSnapshot.recentTasks.map(task => {
                          const pMeta = TASK_PRIORITY_META[task.priority];
                          const sMeta = TASK_STATUS_META[task.status];
                          return (
                            <div key={task.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 truncate">
                                  {task.status === 'finished' ? '✅ ' : ''}
                                  {task.title}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {task.category} · Due {task.deadline}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${pMeta.badgeClass}`}
                                >
                                  {pMeta.label}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-bold border ${sMeta.badgeClass}`}
                                >
                                  {sMeta.shortLabel}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {tasksSnapshot.ideationCount} Ideation · {tasksSnapshot.plannedCount} Planned
                      </span>
                      <button
                        onClick={() => setActiveTab('tasks')}
                        className="font-bold text-indigo-700 hover:text-indigo-900 cursor-pointer"
                      >
                        Open Tasks &amp; Roadmap →
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* =========================================================
                TAB 2: REGISTERED USERS DIRECTORY & INSPECTOR
            ========================================================= */}
            {activeTab === 'users' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Header & Controls */}
                <div className="p-5 border-b border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Registered Users & Member Profiles ({filteredUsers.length} of {registeredAccounts.length})
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Inspect basic information, contact details, origin & residing locations, target retirement havens, financial readiness, and travel logs for every registered account.
                      </p>
                    </div>

                    <div className="flex items-center flex-wrap gap-2 shrink-0">
                      <button
                        onClick={handleRefreshCloudUsers}
                        disabled={isFirebaseSyncing}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseSyncing ? 'animate-spin' : ''}`} />
                        <span>Refresh Cloud Users</span>
                      </button>
                      <button
                        onClick={handleOpenOrphanAudit}
                        disabled={isAuditingOrphans || isPurgingOrphans}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        title="Scan Firestore for orphaned, missing-email, member@refirely.org placeholder, and legacy duplicate subcollection documents"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-amber-700" />
                        <span>Clean Orphan Docs</span>
                      </button>
                      <button
                        onClick={handleExportUsersCsv}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                      <button
                        onClick={() => setIsCreateUserModalOpen(true)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-orange-600 hover:bg-orange-700 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Register User</span>
                      </button>
                    </div>
                  </div>

                  {/* Demo Member Accounts & QA Testing Credentials Panel */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-amber-50/70 border border-indigo-200/90 shadow-2xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                          <FlaskConical className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                            <span>Demo Member Sandbox &amp; Testing Personas</span>
                            <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold px-2 py-0.5 rounded-full">
                              {demoTestAccounts.length} Test Accounts
                            </span>
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            Pre-configured test personas for QA, authentication checks, and direct messaging testing.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                        <div className="text-[11px] text-slate-600 bg-white px-3 py-1 rounded-lg border border-slate-200/90 shadow-2xs flex items-center gap-1.5">
                          <span className="text-slate-400">Default Password:</span>
                          <code className="font-mono font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            password123
                          </code>
                        </div>
                        {demoTestAccounts.length > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (confirm(`Permanently remove all ${demoTestAccounts.length} test personas? They will be tombstoned in local and cloud database and will NEVER reload.`)) {
                                const res = await deleteAllTestAccounts();
                                if (res.success) {
                                  setStatusBanner({
                                    type: 'success',
                                    message: `Permanently removed ${res.deletedCount} demo persona(s). Primary admin account is preserved and test accounts will never return.`,
                                  });
                                } else {
                                  setStatusBanner({
                                    type: 'error',
                                    message: res.error || 'Could not remove all demo test accounts from Firestore.',
                                  });
                                }
                              }
                            }}
                            className="px-2.5 py-1 text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                            title="Permanently remove all demo test personas"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete All Test Personas</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {demoTestAccounts.length === 0 ? (
                      <div className="p-4 rounded-xl bg-white border border-slate-200 text-center space-y-1">
                        <div className="text-xs font-bold text-slate-700">No test personas active</div>
                        <p className="text-[11px] text-slate-500">
                          All sample demo accounts have been permanently removed and will not reload. Only genuine registered users will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        {demoTestAccounts.slice(0, 4).map(acc => {
                          const isCopied = copiedCredentialId === acc.id;
                          return (
                            <div
                              key={acc.id}
                              className="p-3 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between space-y-2.5"
                            >
                              <div className="flex items-start gap-2.5">
                                <img
                                  src={acc.profile.avatarUrl}
                                  alt={acc.name}
                                  className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="font-bold text-xs text-slate-900 truncate">{acc.name}</div>
                                  <div className="text-[11px] text-slate-500 truncate">
                                    {acc.profile.occupationOrBackground || 'Retiree'}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono truncate">
                                    {getWorldCountryFlag(acc.profile.originCountry)} {acc.profile.originCountry} →{' '}
                                    {getWorldCountryFlag(acc.profile.targetCountry)} {acc.profile.targetCountry}
                                  </div>
                                </div>
                              </div>

                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 space-y-1 text-[11px] font-mono">
                                <div className="flex items-center justify-between text-slate-600">
                                  <span className="text-slate-400 font-sans text-[10px]">User ID:</span>
                                  <span className="font-bold text-slate-900">{acc.id}</span>
                                </div>
                                <div className="flex items-center justify-between text-slate-600 truncate">
                                  <span className="text-slate-400 font-sans text-[10px]">Email:</span>
                                  <span className="truncate max-w-[130px] text-slate-700" title={acc.email}>
                                    {acc.email}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-slate-600">
                                  <span className="text-slate-400 font-sans text-[10px]">Password:</span>
                                  <span className="font-bold text-emerald-700">{acc.password || 'password123'}</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopyCredentials(acc)}
                                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer border ${
                                    isCopied
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                                  }`}
                                >
                                  {isCopied ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-600" />
                                      <span>Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3 text-slate-500" />
                                      <span>Copy Login</span>
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openUserInspector(acc, false)}
                                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                                  title="Inspect Member Profile"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    startDmWithPeer(
                                      acc.name,
                                      acc.profile.residingCountry || acc.profile.targetCountry || 'Portugal',
                                      acc.profile.originCity || 'Expat Hub',
                                      undefined,
                                      {
                                        peerAvatar: acc.profile.avatarUrl,
                                        peerStatus: acc.profile.relocationStatus || 'Registered Member',
                                        peerUserId: acc.id,
                                      }
                                    )
                                  }
                                  className="p-1.5 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 transition-colors cursor-pointer"
                                  title="Test Direct Message"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Search & Segmented Filters */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search by name, User ID, email, origin country, target country, or occupation..."
                        value={userSearch}
                        onChange={e => setUserSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="flex items-center flex-wrap gap-2">
                      {/* Role Filter */}
                      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                        {(['all', 'admin', 'member'] as const).map(roleOpt => (
                          <button
                            key={roleOpt}
                            onClick={() => setUserRoleFilter(roleOpt)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                              userRoleFilter === roleOpt
                                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {roleOpt === 'all' ? 'All Roles' : roleOpt}
                          </button>
                        ))}
                      </div>

                      {/* Relocation Stage Filter */}
                      <select
                        value={userStageFilter}
                        onChange={e => setUserStageFilter(e.target.value)}
                        className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="all">All Relocation Stages</option>
                        <option value="Exploring Options">Exploring Options</option>
                        <option value="Scouting In-Person">Scouting In-Person</option>
                        <option value="Visa In-Progress">Visa In-Progress</option>
                        <option value="Relocated & Settled">Relocated & Settled</option>
                        <option value="Early Retired (FIRE)">Early Retired (FIRE)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Detailed Registered Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-slate-200">
                    <thead className="bg-slate-50 text-slate-600 font-semibold">
                      <tr>
                        <th className="py-3 px-4">Registered User & ID</th>
                        <th className="py-3 px-4">Email & Occupation</th>
                        <th className="py-3 px-4">Origin & Residing</th>
                        <th className="py-3 px-4">Target Haven & Plan</th>
                        <th className="py-3 px-4">Languages & Activity</th>
                        <th className="py-3 px-4 text-right">Budget & Net Worth</th>
                        <th className="py-3 px-4 text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map(acc => {
                        const p = acc.profile;
                        const netWorth = getUserNetWorth(acc);
                        const isCurrent = acc.id === currentUserId;
                        const langs = (p?.languagesKnown || []).map(l => l.language).join(', ') || 'English';
                        const signupNum = resolveUserSignupNumber(acc.id, registeredAccounts, acc.signupNumber || p?.signupNumber);
                        const userBadges = getUserEarnedBadges(p, acc, earlyPioneerThreshold, registeredAccounts);

                        return (
                          <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                            {/* Col 1: Avatar, Name, ID, Created */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                {p?.avatarUrl ? (
                                  <img
                                    src={p.avatarUrl}
                                    alt={acc.name}
                                    className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                    {acc.name.charAt(0)}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                    <button
                                      onClick={() => openUserInspector(acc, false)}
                                      className="hover:text-orange-600 hover:underline text-left cursor-pointer"
                                    >
                                      {acc.name}
                                    </button>
                                    {isCurrent && (
                                      <span className="text-[10px] font-semibold text-emerald-700">
                                        · Current
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-mono">
                                    {acc.id} {acc.username && acc.username !== acc.id ? `(@${acc.username})` : ''}
                                  </div>
                                  <div className="text-[10px] text-slate-400 flex items-center gap-1.5 flex-wrap">
                                    <span>Joined {acc.createdAt || '2026-01-01'}</span>
                                    {signupNum <= earlyPioneerThreshold && (
                                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 inline-flex items-center gap-1">
                                        <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                                        {getPioneerCohortLabel(signupNum, earlyPioneerThreshold)}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Col 2: Email, Role, Occupation */}
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-slate-900">
                                {!acc.email || acc.email.toLowerCase() === 'member@refirely.org' ? (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                                    {acc.email ? `${acc.email} (placeholder)` : 'Missing email (orphan)'}
                                  </span>
                                ) : (
                                  acc.email
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                <span
                                  className={
                                    p?.role === 'admin'
                                      ? 'font-bold text-amber-800'
                                      : 'font-semibold text-slate-700'
                                  }
                                >
                                  {p?.role === 'admin' ? 'Admin' : 'Member'}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span>{p?.occupationOrBackground || 'Retiree'}</span>
                              </div>
                            </td>

                            {/* Col 3: Origin & Residing */}
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-slate-800">
                                Origin: {getWorldCountryFlag(p?.originCountry)} {p?.originCountry || 'United States'}
                                {p?.originCity ? `, ${p.originCity}` : ''}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Residing: {getWorldCountryFlag(p?.residingCountry || p?.originCountry)}{' '}
                                {p?.residingCountry || p?.originCountry || 'United States'}
                              </div>
                            </td>

                            {/* Col 4: Target Haven & Status */}
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">
                                {getWorldCountryFlag(p?.targetCountry)} {p?.targetCountry || 'Portugal'} ({p?.retirementTimelineYear || 2027})
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {p?.relocationStatus || 'Exploring Options'} · {p?.preferredClimate || 'Any'}
                              </div>
                            </td>

                            {/* Col 5: Languages, Shortlist, Trips & Badges */}
                            <td className="py-3.5 px-4">
                              <div className="text-slate-800 truncate max-w-[180px]" title={langs}>
                                {langs}
                              </div>
                              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                                {p?.savedCountryIds?.length || 0} saved · {p?.appliedVisas?.length || 0} visas ·{' '}
                                <span className={(p?.travelHistory?.length || 0) > 0 ? 'font-bold text-teal-700' : ''}>
                                  {p?.travelHistory?.length || 0} trips
                                </span>
                              </div>
                              {p?.travelHistory && p.travelHistory.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap mt-1">
                                  {p.travelHistory.slice(0, 3).map(trip => (
                                    <span
                                      key={trip.id}
                                      className="px-1.5 py-0.5 rounded bg-teal-50 text-teal-900 border border-teal-200 text-[10px] font-medium"
                                    >
                                      {trip.flag || getWorldCountryFlag(trip.countryName)} {trip.countryName}
                                    </span>
                                  ))}
                                  {p.travelHistory.length > 3 && (
                                    <span className="text-[10px] font-bold text-teal-700">
                                      +{p.travelHistory.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                              {userBadges.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap mt-1.5">
                                  {userBadges.map(b => (
                                    <BadgePill key={b.id} badge={b} size="xs" onClick={() => openBadgeModal(b.category)} />
                                  ))}
                                </div>
                              )}
                            </td>

                            {/* Col 6: Budget & Net Worth */}
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                              <div className="font-bold text-slate-900">
                                ${(p?.monthlyBudgetUSD || 0).toLocaleString()}/mo
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Portfolio: ${(netWorth / 1000).toFixed(0)}k
                              </div>
                            </td>

                            {/* Col 7: Actions */}
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1">
                              <button
                                onClick={() => openUserInspector(acc, false)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                                title="View full user dossier"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Dossier</span>
                              </button>
                              <button
                                onClick={() => openUserInspector(acc, true)}
                                className="p-1.5 rounded-lg text-orange-700 hover:bg-orange-50 transition-colors cursor-pointer"
                                title="Edit user information"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              {!isCurrent && p?.role !== 'admin' && (
                                <button
                                  onClick={() =>
                                    startDmWithPeer(
                                      acc.name,
                                      p?.residingCountry || p?.targetCountry || 'Portugal',
                                      p?.originCity || 'Expat Hub',
                                      undefined,
                                      {
                                        peerAvatar: p?.avatarUrl,
                                        peerStatus: p?.relocationStatus || 'Registered Member',
                                        peerUserId: acc.id,
                                      }
                                    )
                                  }
                                  className="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                                  title={`Initiate Direct Message with ${acc.name}`}
                                >
                                  <MessageCircle className="w-3 h-3 text-teal-700" />
                                  <span>Message</span>
                                </button>
                              )}
                              {acc.id !== 'usr-ganesh' && acc.profile?.role !== 'admin' && registeredAccounts.length > 1 && (
                                <button
                                  onClick={async () => {
                                    if (confirm(`Permanently remove user account "${acc.name}" (${acc.id})? This will tombstone this user so it never returns on refresh.`)) {
                                      const res = await deleteUserAccount(acc.id);
                                      if (res.success) {
                                        setStatusBanner({
                                          type: 'info',
                                          message: `Permanently removed user account ${acc.name} (${acc.id}). Tombstone saved — will never reload.`,
                                        });
                                      } else {
                                        setStatusBanner({
                                          type: 'error',
                                          message: res.error || `Could not remove user account ${acc.id}.`,
                                        });
                                      }
                                    }
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="Permanently delete user account"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* =========================================================
                TAB: THAILAND MENTOR APPLICATIONS & 1-CLICK APPROVAL
            ========================================================= */}
            {activeTab === 'thailand-mentors' && (
              <AdminThailandMentorsModule onPendingCountChange={setPendingMentorAppsCount} />
            )}

            {/* =========================================================
                TAB: EXPAT HONORS & PROFILE BADGES GOVERNANCE
            ========================================================= */}
            {activeTab === 'badges' && (
              <div className="space-y-6">
                {/* Header Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 mb-1">
                        <Award className="w-4 h-4" />
                        <span>Gamification & Community Retention</span>
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                        Expat Honors &amp; Profile Badges Governance
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                        Refirely's profile badge ecosystem drives ego-sharing, status recognition, and organic retention across early retirees and digital nomads. Manage live thresholds and inspect member badges.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => openBadgeModal()}
                        className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Preview Badge Codex</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Live Threshold Control: Early Pioneer */}
                <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-slate-950 text-white rounded-2xl p-6 border border-amber-900/40 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Live Cloud Configuration · Stored in Firebase</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                        Early Pioneer Badge: Member Signup Threshold
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                        Awarded to the inaugural cohort of registered user accounts and Firebase signups. As Refirely expands, admins can raise or adjust this quota without downtime. All registered users whose signup ordinal is ≤ this threshold automatically gain the Early Pioneer badge.
                      </p>

                      <div className="flex items-center gap-4 text-xs pt-1 flex-wrap">
                        <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                          <span className="text-slate-400">Current Threshold: </span>
                          <span className="font-bold text-amber-400 font-mono text-sm">{earlyPioneerThreshold}</span>
                        </div>
                        <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                          <span className="text-slate-400">Real Signups: </span>
                          <span className="font-bold text-emerald-400 font-mono text-sm">
                            {registeredAccounts.filter(acc => !isSystemTestAccount(acc)).length}
                          </span>
                        </div>
                        <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
                          <span className="text-slate-400">Remaining Pioneer Slots: </span>
                          <span className="font-bold text-sky-400 font-mono text-sm">
                            {Math.max(0, earlyPioneerThreshold - registeredAccounts.filter(acc => !isSystemTestAccount(acc)).length)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-white/5 border border-white/15 backdrop-blur-md rounded-2xl p-5 space-y-4">
                      <label className="block text-xs font-bold text-slate-200">
                        Adjust Early Pioneer Quota
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          max="100000"
                          value={pioneerInput}
                          onChange={e => setPioneerInput(e.target.value)}
                          className="w-full bg-slate-900 border border-white/20 rounded-xl px-3.5 py-2 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                          placeholder="e.g. 100"
                        />
                        <button
                          onClick={() => handleSavePioneerThreshold()}
                          disabled={isSavingThreshold}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
                        >
                          {isSavingThreshold ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Save &amp; Deploy</span>
                        </button>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400 font-medium">Quick Presets: </span>
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          {[50, 100, 250, 500, 1000, 2500].map(val => (
                            <button
                              key={val}
                              onClick={() => setPioneerInput(val.toString())}
                              className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                                pioneerInput === val.toString()
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
                              }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Badge Category Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Globetrotter */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold">
                          <Globe className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">Globetrotter</h4>
                          <p className="text-[11px] text-slate-500">Tiered (Bronze, Silver, Gold)</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        3 Tiers
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                      Awarded based on total verified countries visited, lived in, or scouted on Refirely.
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-amber-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-700"></span> Bronze (5+ Countries)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => calculateUserCountryCount(acc.profile) >= 5).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-slate-400"></span> Silver (15+ Countries)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => calculateUserCountryCount(acc.profile) >= 15).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-amber-600 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400"></span> Gold (30+ Countries)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => calculateUserCountryCount(acc.profile) >= 30).length} members
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Polyglot */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center font-bold">
                          <Languages className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">Polyglot</h4>
                          <p className="text-[11px] text-slate-500">Tiered (Bilingual, Tri, Hyper)</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        3 Tiers
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                      Honors linguistic versatility essential for smooth expatriation, cross-cultural immersion, and local negotiation.
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-blue-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-600"></span> Bilingual (2 Languages)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => (acc.profile?.languagesKnown?.length || 0) === 2).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-purple-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-600"></span> Trilingual (3 Languages)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => (acc.profile?.languagesKnown?.length || 0) === 3).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-indigo-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span> Hyperpolyglot (4+ Languages)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => (acc.profile?.languagesKnown?.length || 0) >= 4).length} members
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Early Pioneer */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">Early Pioneer</h4>
                          <p className="text-[11px] text-slate-500">Inaugural Cohort Exclusive</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        Special
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                      Honors founding cohorts who joined Refirely in its early growth phases (First 10, First 50, First 100, First 500, First 1,000) preserving member privacy while recognizing early adoption.
                    </p>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-amber-900 flex items-center gap-1.5">
                          <Crown className="w-3.5 h-3.5 text-amber-600" /> First 10 Cohort (Real Signups)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => {
                            const n = resolveUserSignupNumber(acc.id, registeredAccounts, acc.signupNumber || acc.profile?.signupNumber);
                            return n > 0 && n <= 10;
                          }).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-purple-900 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-purple-600" /> First 50 Cohort (Real Signups)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => {
                            const n = resolveUserSignupNumber(acc.id, registeredAccounts, acc.signupNumber || acc.profile?.signupNumber);
                            return n > 0 && n <= 50;
                          }).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-emerald-600" /> First 100 Cohort (Real Signups)
                        </span>
                        <span className="font-mono font-bold text-slate-700">
                          {registeredAccounts.filter(acc => {
                            const n = resolveUserSignupNumber(acc.id, registeredAccounts, acc.signupNumber || acc.profile?.signupNumber);
                            return n > 0 && n <= 100;
                          }).length} members
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-600">Active Admin Ceiling</span>
                        <span className="font-mono font-bold text-amber-800">First {earlyPioneerThreshold} Signups</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Honors & Badges Registry Table */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        Member Honors &amp; Badge Portfolio Directory ({registeredAccounts.length} Accounts)
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Live evaluation of member stats against badge requirements. System demo personas are excluded from Early Pioneer cohorts.
                      </p>
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      Live sync with Firestore
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Pioneer Cohort</th>
                          <th className="py-3 px-4">Expat Member</th>
                          <th className="py-3 px-4">Countries Visited</th>
                          <th className="py-3 px-4">Languages Spoken</th>
                          <th className="py-3 px-4">Active Earned Badges</th>
                          <th className="py-3 px-4 text-right">Inspect</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {registeredAccounts.map(acc => {
                          const p = acc.profile;
                          const isTestUser = isSystemTestAccount(acc);
                          const signupNum = resolveUserSignupNumber(acc.id, registeredAccounts, acc.signupNumber || p?.signupNumber);
                          const userBadges = getUserEarnedBadges(p, acc, earlyPioneerThreshold, registeredAccounts);
                          const countryCount = calculateUserCountryCount(p);
                          const langs = p?.languagesKnown || [];
                          const cohortLabel = getPioneerCohortLabel(signupNum, earlyPioneerThreshold);

                          return (
                            <tr key={acc.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4">
                                {cohortLabel ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-950 border border-amber-300 text-[11px] font-bold shadow-2xs">
                                    <Sparkles className="w-3 h-3 text-amber-600" />
                                    {cohortLabel}
                                  </span>
                                ) : isTestUser ? (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[11px] font-medium">
                                    System Test User (No Pioneer Badge)
                                  </span>
                                ) : (
                                  <span className="text-slate-400 italic text-[11px]">General Member</span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2.5">
                                  {p?.avatarUrl ? (
                                    <img
                                      src={p.avatarUrl}
                                      alt={acc.name}
                                      className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                      {acc.name.charAt(0)}
                                    </div>
                                  )}
                                  <div>
                                    <div className="font-bold text-slate-900">{acc.name}</div>
                                    <div className="text-[11px] text-slate-500 font-mono">
                                      {acc.id} · {acc.profile?.role === 'admin' ? 'Admin' : 'Member'}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-mono font-bold text-slate-900">{countryCount}</span>
                                <span className="text-slate-500 text-[11px] ml-1">countries</span>
                              </td>
                              <td className="py-3 px-4">
                                <span className="font-mono font-bold text-slate-900">{langs.length}</span>
                                <span className="text-slate-500 text-[11px] ml-1">
                                  ({langs.map(l => l.language).slice(0, 2).join(', ')}{langs.length > 2 ? '...' : ''})
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {userBadges.map(b => (
                                    <BadgePill key={b.id} badge={b} size="sm" onClick={() => openBadgeModal(b.category)} />
                                  ))}
                                  {userBadges.length === 0 && (
                                    <span className="text-slate-400 text-[11px] italic">In progress...</span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => openUserInspector(acc, false)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-[11px] transition-colors cursor-pointer"
                                >
                                  View Dossier
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Future Roadmap & Open Schema Callout */}
                <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                    <span>Future Badges Ready for Launch · Open Schema Architecture</span>
                  </div>
                  <h4 className="text-base font-bold text-white">
                    Extensible Gamification Engine
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                    The Refirely badge system is designed with an open schema in <code className="bg-white/10 px-1 py-0.5 rounded text-amber-300">firebase-blueprint.json</code> and <code className="bg-white/10 px-1 py-0.5 rounded text-amber-300">firestore.rules</code>. Upcoming badges such as <strong>FIRE Vanguard</strong> (for members reaching financial independence targets) and <strong>Scout Master</strong> (for contributors filing destination field reports) are registered in the centralized badge registry and ready for deployment.
                  </p>
                </div>
              </div>
            )}

            {/* =========================================================
                TAB 3: COUNTRY CATALOG CMS
            ========================================================= */}
            {activeTab === 'countries' && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        Country Catalog Database ({filteredCountries.length} of {countries.length} Havens)
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Edit live empirical indicators, retirement visa income thresholds, and healthcare scores.
                      </p>
                    </div>

                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Country</span>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search countries, capitals, regions, or visa programs..."
                        value={adminSearch}
                        onChange={e => setAdminSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {['All', 'Europe', 'Southeast Asia', 'Americas'].map(reg => (
                        <button
                          key={reg}
                          onClick={() => setRegionFilter(reg)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            regionFilter === reg
                              ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {reg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-slate-200">
                    <thead className="bg-slate-50 text-slate-600 font-semibold">
                      <tr>
                        <th className="py-3 px-4">Country & Flag</th>
                        <th className="py-3 px-4">Region</th>
                        <th className="py-3 px-4 text-right">Single Budget</th>
                        <th className="py-3 px-4">Visa Program</th>
                        <th className="py-3 px-4 text-right">Min. Income</th>
                        <th className="py-3 px-4 text-right">Healthcare</th>
                        <th className="py-3 px-4 text-right">Sun Days</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCountries.map(c => (
                        <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                            <CountryFlag
                              countryCode={c.code}
                              countryName={c.name}
                              fallbackEmoji={c.flag}
                              size="sm"
                              className="rounded-xs shrink-0"
                            />
                            <button
                              onClick={() => navigateToCountry(c.id)}
                              className="hover:text-orange-700 hover:underline text-left font-semibold cursor-pointer"
                            >
                              {c.name}
                            </button>
                          </td>

                          <td className="py-3 px-4 text-slate-600">{c.region}</td>

                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                            ${c.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo
                          </td>

                          <td className="py-3 px-4 text-slate-700 truncate max-w-[180px]" title={c.visa.retirementVisaName}>
                            {c.visa.retirementVisaName}
                          </td>

                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-800">
                            ${c.visa.minimumIncomeUSD.toLocaleString()}/mo
                          </td>

                          <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-purple-700">
                            {c.lifestyle.healthcareScore}/100
                          </td>

                          <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700 font-medium">
                            {c.climate.annualSunnyDays} d/yr
                          </td>

                          <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => setPdfExportCountry(c)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 font-bold text-[11px] cursor-pointer align-middle"
                              title={`Download publisher ${c.name} PDF dossier (no name, email, or exact timestamp)`}
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>PDF</span>
                            </button>

                            <button
                              onClick={() => setEditingCountry(JSON.parse(JSON.stringify(c)))}
                              className="p-1.5 rounded text-orange-700 hover:bg-orange-50 cursor-pointer align-middle"
                              title="Edit Country Data"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${c.name} from the database?`)) {
                                  deleteCountry(c.id);
                                }
                              }}
                              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer align-middle"
                              title="Delete Country"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* =========================================================
                TAB 4: COMMUNITY & MEETUPS MODERATION
            ========================================================= */}
            {activeTab === 'community' && (
              <div className="space-y-6">
                {/* Community Threads Moderation */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-5 border-b border-slate-200">
                    <h2 className="text-base font-bold text-slate-900">
                      Expat Forum Discussions ({threads.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pin important regulatory advisories or remove off-topic discussions.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs divide-y divide-slate-200">
                      <thead className="bg-slate-50 text-slate-600 font-semibold">
                        <tr>
                          <th className="py-3 px-4">Discussion Title</th>
                          <th className="py-3 px-4">Author</th>
                          <th className="py-3 px-4">Destination & Topic</th>
                          <th className="py-3 px-4 text-right">Engagement</th>
                          <th className="py-3 px-4 text-right">Moderation</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {threads.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                {t.isPinned && <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
                                <span>{t.title}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                {t.content}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800">{t.authorName}</div>
                              <div className="text-[11px] text-slate-500">{t.authorLocation}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-800">{t.countryName}</div>
                              <div className="text-[11px] text-slate-500">{t.category}</div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                              {t.upvotes} upvotes · {t.comments.length} replies
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                              <button
                                onClick={() => togglePinThread(t.id)}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                  t.isPinned
                                    ? 'bg-amber-100 text-amber-900'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {t.isPinned ? 'Unpin' : 'Pin'}
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete discussion thread "${t.title}"?`)) {
                                    deleteThread(t.id);
                                  }
                                }}
                                className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Delete Thread"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Meetups Moderation */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="p-5 border-b border-slate-200">
                    <h2 className="text-base font-bold text-slate-900">
                      Scheduled Expat Meetups ({meetups.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review upcoming in-person expat gatherings across retirement hubs.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs divide-y divide-slate-200">
                      <thead className="bg-slate-50 text-slate-600 font-semibold">
                        <tr>
                          <th className="py-3 px-4">Event & Category</th>
                          <th className="py-3 px-4">City & Country</th>
                          <th className="py-3 px-4">Date & Venue</th>
                          <th className="py-3 px-4">Host</th>
                          <th className="py-3 px-4 text-right">Attendees</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {meetups.map(m => (
                          <tr key={m.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900">{m.title}</div>
                              <div className="text-[11px] text-slate-500">{m.category}</div>
                            </td>
                            <td className="py-3 px-4 font-medium text-slate-800">
                              {m.city}, {m.countryName}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800">
                                {m.date} · {m.time}
                              </div>
                              <div className="text-[11px] text-slate-500">{m.location}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800">{m.hostName}</div>
                              <div className="text-[11px] text-slate-500">{m.hostRole}</div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                              {m.attendeesCount}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => {
                                  if (confirm(`Cancel and remove meetup "${m.title}"?`)) {
                                    deleteMeetup(m.id);
                                  }
                                }}
                                className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Delete Meetup"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* =========================================================
                TAB 5: USER FEEDBACK & BUG REPORTS (Interactive Triage)
            ========================================================= */}
            {activeTab === 'feedback' && (
              <AdminFeedbackManagement />
            )}

            {/* =========================================================
                TAB 5.2: ADMIN ACCOUNTING, EXPENSES & REVENUE LEDGER (₹ / $)
            ========================================================= */}
            {activeTab === 'accounting' && (
              <AdminAccountingModule />
            )}

            {/* =========================================================
                TAB 5.5: PORTRAIT SOCIAL MEDIA SNAPSHOTS STUDIO (Admin Only)
            ========================================================= */}
            {activeTab === 'social-promo' && (
              <AdminSocialPromoStudio countries={countries} />
            )}

            {/* =========================================================
                TAB 5.8: COUNTRY DOSSIER DOWNLOADS & AUDIT LOG
            ========================================================= */}
            {activeTab === 'downloads' && (
              <AdminDossierDownloadsModule />
            )}

            {/* =========================================================
                TAB 5.85: DOSSIER COMMERCIAL MANAGER (ALL 209 COUNTRIES)
            ========================================================= */}
            {activeTab === 'commerce' && <CommerceManagement key={firebaseUser?.uid}
              user={accountEnabled ? firebaseUser : null} origin={accountOrigin}
              manage={() => setActiveTab('dossiers')}
              publishing={firebaseUser && <ReleaseManager user={firebaseUser} countries={countries}/>} />}
            {activeTab === 'dossiers' && (
              <AdminDossierManagerModule onOpenPdfModal={c => setPdfExportCountry(c)} />
            )}

            {/* =========================================================
                TAB 5.9: ADMIN TASKS, FEATURE ROADMAP & MILESTONE TRACKER
            ========================================================= */}
            {activeTab === 'tasks' && (
              <AdminTasksRoadmapModule />
            )}

            {/* =========================================================
                TAB 6: CLOUD DATABASE & GOVERNANCE
            ========================================================= */}
            {activeTab === 'cloud' && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Firebase Cloud Firestore & Account Sync Center
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Manage cloud persistence for all registered User IDs, country journals, checklists, and community threads.
                    </p>
                  </div>
                  <button
                    onClick={openFirebaseModal}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Open Full Cloud Connection Modal</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Google Auth Session</div>
                    <div className="text-sm font-bold text-slate-900 mt-1 truncate">
                      {firebaseUser ? firebaseUser.email : 'Not signed in with Google'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {firebaseUser ? 'Authenticated for Cloud Read/Write' : 'Using Local Storage + Preloaded Accounts'}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Registered Accounts Synced</div>
                    <div className="font-mono tabular-nums text-lg font-extrabold text-slate-900 mt-1">
                      {userStats.syncedCount} / {userStats.total} Accounts
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Stored in /users & /savedAccounts
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">Last Cloud Sync</div>
                    <div className="font-mono tabular-nums text-sm font-bold text-slate-900 mt-1">
                      {lastCloudSyncTime
                        ? new Date(lastCloudSyncTime).toLocaleString()
                        : 'Pending initial cloud sync'}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Automatic real-time persistence
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={async () => {
                      const res = await syncAllAccountsToCloud();
                      setStatusBanner({
                        type: res.success ? 'success' : 'error',
                        message: res.success
                          ? `Successfully synced ${res.syncedCount} registered user accounts and workspace collections to Firestore.`
                          : res.error || 'Sync failed.',
                      });
                    }}
                    disabled={isFirebaseSyncing}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseSyncing ? 'animate-spin' : ''}`} />
                    <span>Push All Registered Users to Cloud</span>
                  </button>

                  <button
                    onClick={handleRefreshCloudUsers}
                    disabled={isFirebaseSyncing}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Pull Registered Users from Cloud</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================
          MODAL 1: REGISTERED USER DOSSIER & EDITOR
      ========================================================= */}
      {selectedUserAccount && editUserDraft && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3.5">
                {selectedUserAccount.profile?.avatarUrl ? (
                  <img
                    src={selectedUserAccount.profile.avatarUrl}
                    alt={selectedUserAccount.name}
                    className="w-14 h-14 rounded-full object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-lg">
                    {selectedUserAccount.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {selectedUserAccount.name}
                    </h3>
                    <span className="text-xs font-mono text-slate-500">
                      ({selectedUserAccount.id})
                    </span>
                    <span className="text-xs font-bold text-amber-800 capitalize">
                      · {selectedUserAccount.profile?.role || 'member'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {selectedUserAccount.email} · Joined {selectedUserAccount.createdAt || '2026-01-01'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditingUser(!isEditingUser)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    isEditingUser
                      ? 'bg-slate-100 text-slate-800 border-slate-300'
                      : 'bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100'
                  }`}
                >
                  {isEditingUser ? 'View Dossier' : 'Edit User'}
                </button>
                <button
                  onClick={() => {
                    setSelectedUserAccount(null);
                    setEditUserDraft(null);
                    setIsEditingUser(false);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {isEditingUser ? (
              /* Edit User Form */
              <form onSubmit={handleSaveUserEdit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editUserDraft.name}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          name: e.target.value,
                          profile: { ...editUserDraft.profile, name: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={editUserDraft.email}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          email: e.target.value,
                          profile: { ...editUserDraft.profile, email: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">System Role</label>
                    <select
                      value={editUserDraft.profile.role}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, role: e.target.value as 'admin' | 'member' },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Origin Country</label>
                    <input
                      type="text"
                      value={editUserDraft.profile.originCountry}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, originCountry: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Residing Country</label>
                    <input
                      type="text"
                      value={editUserDraft.profile.residingCountry || editUserDraft.profile.originCountry}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, residingCountry: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target Haven</label>
                    <input
                      type="text"
                      value={editUserDraft.profile.targetCountry}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, targetCountry: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target Retirement Year</label>
                    <input
                      type="number"
                      value={editUserDraft.profile.retirementTimelineYear}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, retirementTimelineYear: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Monthly Budget (USD)</label>
                    <input
                      type="number"
                      value={editUserDraft.profile.monthlyBudgetUSD}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, monthlyBudgetUSD: Number(e.target.value) },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Relocation Stage</label>
                    <select
                      value={editUserDraft.profile.relocationStatus || 'Exploring Options'}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: {
                            ...editUserDraft.profile,
                            relocationStatus: e.target.value as any,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    >
                      <option value="Exploring Options">Exploring Options</option>
                      <option value="Scouting In-Person">Scouting In-Person</option>
                      <option value="Visa In-Progress">Visa In-Progress</option>
                      <option value="Relocated & Settled">Relocated & Settled</option>
                      <option value="Early Retired (FIRE)">Early Retired (FIRE)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Occupation / Background</label>
                    <input
                      type="text"
                      value={editUserDraft.profile.occupationOrBackground || ''}
                      onChange={e =>
                        setEditUserDraft({
                          ...editUserDraft,
                          profile: { ...editUserDraft.profile, occupationOrBackground: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Member Bio</label>
                  <textarea
                    rows={2}
                    value={editUserDraft.profile.bio || ''}
                    onChange={e =>
                      setEditUserDraft({
                        ...editUserDraft,
                        profile: { ...editUserDraft.profile, bio: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsEditingUser(false)}
                    className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                  >
                    Save User Changes
                  </button>
                </div>
              </form>
            ) : (
              /* Read-Only Comprehensive User Dossier View */
              <div className="space-y-5 text-xs">
                {/* Basic Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Origin & City</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      {getWorldCountryFlag(selectedUserAccount.profile?.originCountry)}{' '}
                      {selectedUserAccount.profile?.originCountry || 'United States'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {selectedUserAccount.profile?.originCity || 'Not specified'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Residing Country</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      {getWorldCountryFlag(
                        selectedUserAccount.profile?.residingCountry ||
                          selectedUserAccount.profile?.originCountry
                      )}{' '}
                      {selectedUserAccount.profile?.residingCountry ||
                        selectedUserAccount.profile?.originCountry ||
                        'United States'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {selectedUserAccount.profile?.occupationOrBackground || 'Retiree'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Target Haven</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      {getWorldCountryFlag(selectedUserAccount.profile?.targetCountry)}{' '}
                      {selectedUserAccount.profile?.targetCountry || 'Portugal'} (
                      {selectedUserAccount.profile?.retirementTimelineYear || 2027})
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {selectedUserAccount.profile?.relocationStatus || 'Exploring Options'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono tabular-nums">
                    <span className="text-[11px] text-slate-500 font-sans block">Budget & Net Worth</span>
                    <span className="font-bold text-slate-900 mt-0.5 block">
                      ${(selectedUserAccount.profile?.monthlyBudgetUSD || 0).toLocaleString()}/mo
                    </span>
                    <span className="text-[11px] text-emerald-700 font-semibold">
                      Net: ${(getUserNetWorth(selectedUserAccount) / 1000).toFixed(0)}k USD
                    </span>
                  </div>
                </div>

                {/* Bio & About Me */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900">Profile Summary & Retirement Vision</div>
                  <p className="text-slate-700 leading-relaxed">
                    {selectedUserAccount.profile?.bio || 'No short bio provided.'}
                  </p>
                  {selectedUserAccount.profile?.aboutMe && (
                    <p className="text-slate-600 leading-relaxed pt-1 border-t border-slate-200/80">
                      {selectedUserAccount.profile.aboutMe}
                    </p>
                  )}
                </div>

                {/* Financial Portfolio Breakdown */}
                {selectedUserAccount.profile?.finances && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Financial Portfolio Snapshot</span>
                      <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                        Annual Income: $
                        {(selectedUserAccount.profile.finances.currentSalaryUSD || 0).toLocaleString()}/yr
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono tabular-nums">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="text-[10px] font-sans text-slate-500 block">Cash & Savings</span>
                        <span className="font-bold text-slate-900">
                          ${(selectedUserAccount.profile.finances.investments?.savingsUSD || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="text-[10px] font-sans text-slate-500 block">Stocks & ETFs</span>
                        <span className="font-bold text-slate-900">
                          $
                          {(
                            selectedUserAccount.profile.finances.investments?.stocksMutualFundsUSD || 0
                          ).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="text-[10px] font-sans text-slate-500 block">Real Estate</span>
                        <span className="font-bold text-slate-900">
                          $
                          {(
                            selectedUserAccount.profile.finances.investments?.realEstateUSD || 0
                          ).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="text-[10px] font-sans text-slate-500 block">Gold & Metals</span>
                        <span className="font-bold text-slate-900">
                          ${(selectedUserAccount.profile.finances.investments?.goldUSD || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                        <span className="text-[10px] font-sans text-slate-500 block">Liabilities</span>
                        <span className="font-bold text-rose-700">
                          ${(selectedUserAccount.profile.finances.totalLiabilitiesUSD || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Languages, Saved Countries & Visas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                    <div className="font-bold text-slate-900">Languages & Lifestyle Interests</div>
                    <div className="text-slate-700">
                      <span className="text-slate-500">Languages: </span>
                      {(selectedUserAccount.profile?.languagesKnown || [])
                        .map(l => `${l.language} (${l.proficiency})`)
                        .join(' · ') || 'English'}
                    </div>
                    <div className="text-slate-600 pt-1">
                      <span className="text-slate-500">Interests: </span>
                      {(selectedUserAccount.profile?.interests || []).join(' · ') || 'None listed'}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                    <div className="font-bold text-slate-900">
                      Saved Shortlist ({selectedUserAccount.profile?.savedCountryIds?.length || 0}) & Visas
                    </div>
                    <div className="text-slate-700 capitalize">
                      <span className="text-slate-500">Shortlisted Havens: </span>
                      {(selectedUserAccount.profile?.savedCountryIds || []).join(', ') || 'None'}
                    </div>
                    <div className="text-slate-700 pt-1">
                      <span className="text-slate-500">Visas Tracked: </span>
                      {(selectedUserAccount.profile?.appliedVisas || [])
                        .map(v => `${v.visaName} (${v.status})`)
                        .join(' · ') || 'No active applications'}
                    </div>
                  </div>
                </div>

                {/* Expat Honors & Profile Badges Showcase */}
                {(() => {
                  const dSignupNum = resolveUserSignupNumber(selectedUserAccount.id, registeredAccounts, selectedUserAccount.signupNumber || selectedUserAccount.profile?.signupNumber);
                  const dBadges = getUserEarnedBadges(selectedUserAccount.profile, selectedUserAccount, earlyPioneerThreshold, registeredAccounts);
                  return (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50/70 to-orange-50/40 border border-amber-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-950 flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-amber-600" />
                          <span>Expat Honors &amp; Profile Badges ({dBadges.length})</span>
                        </span>
                        <button
                          onClick={() => {
                            setSelectedUserAccount(null);
                            openBadgeModal();
                          }}
                          className="text-amber-800 hover:text-amber-950 font-semibold text-[11px] underline cursor-pointer"
                        >
                          View Badge Codex
                        </button>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap pt-1">
                        {dBadges.map(b => (
                          <BadgePill
                            key={b.id}
                            badge={b}
                            size="sm"
                            onClick={() => {
                              setSelectedUserAccount(null);
                              openBadgeModal(b.category);
                            }}
                          />
                        ))}
                        {dBadges.length === 0 && (
                          <span className="text-slate-400 text-xs italic">No badges earned yet.</span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Travel History Log (Always visible in Admin Dossier) */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-teal-600" />
                      <span>
                        Scouting &amp; Travel History ({selectedUserAccount.profile?.travelHistory?.length || 0} Countries Visited)
                      </span>
                    </div>
                    {selectedUserAccount.profile?.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          const targetId = selectedUserAccount.id;
                          setSelectedUserAccount(null);
                          openPublicProfile(targetId);
                        }}
                        className="text-teal-700 hover:text-teal-900 font-semibold text-[11px] underline cursor-pointer"
                      >
                        Open Public Expat Profile
                      </button>
                    )}
                  </div>
                  {selectedUserAccount.profile?.travelHistory &&
                  selectedUserAccount.profile.travelHistory.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {selectedUserAccount.profile.travelHistory.map(trip => (
                        <div key={trip.id} className="py-2 flex items-start justify-between gap-4">
                          <div>
                            <div className="font-semibold text-slate-900">
                              {trip.flag || getWorldCountryFlag(trip.countryName)} {trip.countryName} · {trip.yearVisited} ({trip.purpose})
                            </div>
                            {trip.favoriteSpotOrMemory && (
                              <p className="text-[11px] text-slate-600 mt-0.5">{trip.favoriteSpotOrMemory}</p>
                            )}
                            {trip.notes && (
                              <p className="text-[11px] text-slate-500 mt-0.5 italic">{trip.notes}</p>
                            )}
                          </div>
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                            Rating: {trip.rating}/5 · Retire: {trip.wouldRetireHere || 'Maybe'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 text-xs italic">
                      No visited countries logged on this profile yet.
                    </p>
                  )}
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  {selectedUserAccount.id !== currentUserId && selectedUserAccount.profile?.role !== 'admin' ? (
                    <button
                      onClick={() => {
                        const targetAcc = selectedUserAccount;
                        setSelectedUserAccount(null);
                        startDmWithPeer(
                          targetAcc.name,
                          targetAcc.profile?.residingCountry || targetAcc.profile?.targetCountry || 'Portugal',
                          targetAcc.profile?.originCity || 'Expat Hub',
                          undefined,
                          {
                            peerAvatar: targetAcc.profile?.avatarUrl,
                            peerStatus: targetAcc.profile?.relocationStatus || 'Registered Member',
                            peerUserId: targetAcc.id,
                          }
                        );
                      }}
                      className="px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Initiate Direct Message with {selectedUserAccount.name}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    onClick={() => {
                      setSelectedUserAccount(null);
                      setEditUserDraft(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
                  >
                    Close Dossier
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: REGISTER NEW USER ACCOUNT (Admin Action)
      ========================================================= */}
      {isCreateUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Register New Expat User Account</h3>
              <button
                onClick={() => setIsCreateUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewUser} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. David Chen"
                    value={newUserForm.name}
                    onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Custom User ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. usr-david"
                    value={newUserForm.customUserId}
                    onChange={e => setNewUserForm({ ...newUserForm, customUserId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="david.chen@example.com"
                    value={newUserForm.email}
                    onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Initial Password</label>
                  <input
                    type="text"
                    required
                    value={newUserForm.password}
                    onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Origin Country</label>
                  <input
                    type="text"
                    value={newUserForm.originCountry}
                    onChange={e => setNewUserForm({ ...newUserForm, originCountry: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Residing Country</label>
                  <input
                    type="text"
                    value={newUserForm.residingCountry}
                    onChange={e => setNewUserForm({ ...newUserForm, residingCountry: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Country</label>
                  <input
                    type="text"
                    value={newUserForm.targetCountry}
                    onChange={e => setNewUserForm({ ...newUserForm, targetCountry: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Year</label>
                  <input
                    type="number"
                    value={newUserForm.retirementTimelineYear}
                    onChange={e =>
                      setNewUserForm({ ...newUserForm, retirementTimelineYear: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Monthly Budget (USD)</label>
                  <input
                    type="number"
                    value={newUserForm.monthlyBudgetUSD}
                    onChange={e =>
                      setNewUserForm({ ...newUserForm, monthlyBudgetUSD: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Relocation Stage</label>
                  <select
                    value={newUserForm.relocationStatus}
                    onChange={e =>
                      setNewUserForm({ ...newUserForm, relocationStatus: e.target.value as any })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Exploring Options">Exploring Options</option>
                    <option value="Scouting In-Person">Scouting In-Person</option>
                    <option value="Visa In-Progress">Visa In-Progress</option>
                    <option value="Relocated & Settled">Relocated & Settled</option>
                    <option value="Early Retired (FIRE)">Early Retired (FIRE)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Occupation / Background</label>
                <input
                  type="text"
                  placeholder="e.g. Former Aerospace Engineer"
                  value={newUserForm.occupationOrBackground}
                  onChange={e =>
                    setNewUserForm({ ...newUserForm, occupationOrBackground: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCreateUserModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                >
                  Create Registered User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 3: EDIT COUNTRY DATA
      ========================================================= */}
      {editingCountry && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Edit {editingCountry.flag} {editingCountry.name} Data
              </h3>
              <button onClick={() => setEditingCountry(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={e=>e.preventDefault()} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tagline</label>
                <input
                  type="text"
                  required
                  value={editingCountry.tagline}
                  onChange={e => setEditingCountry({ ...editingCountry, tagline: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Single Monthly Budget (USD)</label>
                  <input
                    type="number"
                    required
                    value={editingCountry.costOfLiving.monthlyBudgetSingleUSD}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        costOfLiving: {
                          ...editingCountry.costOfLiving,
                          monthlyBudgetSingleUSD: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Couple Monthly Budget (USD)</label>
                  <input
                    type="number"
                    required
                    value={editingCountry.costOfLiving.monthlyBudgetCoupleUSD}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        costOfLiving: {
                          ...editingCountry.costOfLiving,
                          monthlyBudgetCoupleUSD: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Retirement Visa Name</label>
                  <input
                    type="text"
                    required
                    value={editingCountry.visa.retirementVisaName}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        visa: { ...editingCountry.visa, retirementVisaName: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Min. Monthly Passive Income (USD)</label>
                  <input
                    type="number"
                    required
                    value={editingCountry.visa.minimumIncomeUSD}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        visa: { ...editingCountry.visa, minimumIncomeUSD: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Healthcare Score (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editingCountry.lifestyle.healthcareScore}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        lifestyle: { ...editingCountry.lifestyle, healthcareScore: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Safety Score (0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editingCountry.lifestyle.safetyScore}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        lifestyle: { ...editingCountry.lifestyle, safetyScore: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Annual Sunny Days</label>
                  <input
                    type="number"
                    min={50}
                    max={365}
                    value={editingCountry.climate.annualSunnyDays}
                    onChange={e =>
                      setEditingCountry({
                        ...editingCountry,
                        climate: { ...editingCountry.climate, annualSunnyDays: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Country Overview Prose</label>
                <textarea
                  rows={3}
                  value={editingCountry.overview}
                  onChange={e => setEditingCountry({ ...editingCountry, overview: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <ResearchEditor key={editingCountry.id} value={editingCountry} user={firebaseUser} set={setEditingCountry} commit={updateCountry}/>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 4: ADD NEW COUNTRY
      ========================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Add New Retirement Haven</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Country Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Belize"
                    value={newCountryForm.name}
                    onChange={e => setNewCountryForm({ ...newCountryForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Flag Emoji</label>
                  <input
                    type="text"
                    required
                    value={newCountryForm.flag}
                    onChange={e => setNewCountryForm({ ...newCountryForm, flag: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-center text-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Region</label>
                  <select
                    value={newCountryForm.region}
                    onChange={e => setNewCountryForm({ ...newCountryForm, region: e.target.value as Region })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Europe">Europe</option>
                    <option value="Southeast Asia">Southeast Asia</option>
                    <option value="Americas">Americas</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Capital City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Belmopan"
                    value={newCountryForm.capital}
                    onChange={e => setNewCountryForm({ ...newCountryForm, capital: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Tagline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Caribbean ease, barrier reefs, and English official tongue"
                  value={newCountryForm.tagline}
                  onChange={e => setNewCountryForm({ ...newCountryForm, tagline: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Single Budget (USD/mo)</label>
                  <input
                    type="number"
                    required
                    value={newCountryForm.costOfLiving?.monthlyBudgetSingleUSD}
                    onChange={e =>
                      setNewCountryForm({
                        ...newCountryForm,
                        costOfLiving: {
                          ...newCountryForm.costOfLiving!,
                          monthlyBudgetSingleUSD: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Min. Passive Income (USD/mo)</label>
                  <input
                    type="number"
                    required
                    value={newCountryForm.visa?.minimumIncomeUSD}
                    onChange={e =>
                      setNewCountryForm({
                        ...newCountryForm,
                        visa: { ...newCountryForm.visa!, minimumIncomeUSD: Number(e.target.value) },
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-medium text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-all"
                >
                  Publish Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isOrphanAuditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-xl border border-slate-200 max-h-[85vh] flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-900">Firestore Orphan &amp; Legacy Duplicate Cleanup</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scans <code className="font-mono text-[11px]">/savedAccounts</code>, <code className="font-mono text-[11px]">/users</code>, and legacy <code className="font-mono text-[11px]">users/*/savedAccounts</code> subcollections for missing-email, placeholder <code className="font-mono text-[11px]">member@refirely.org</code>, and duplicate copies.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOrphanAuditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[160px]">
              {isAuditingOrphans ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning Firestore collections…</span>
                </div>
              ) : orphanRecords.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                  <div className="text-sm font-bold text-slate-900">Database is clean!</div>
                  <p className="text-xs text-slate-500">
                    No orphaned, placeholder-email, or legacy duplicate subcollection documents were found.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                    <span className="font-semibold text-slate-700">
                      Found {orphanRecords.length} orphan/legacy document(s) ({selectedOrphanPaths.size} selected)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedOrphanPaths.size === orphanRecords.length) {
                          setSelectedOrphanPaths(new Set());
                        } else {
                          setSelectedOrphanPaths(new Set(orphanRecords.map(o => o.path)));
                        }
                      }}
                      className="text-orange-600 font-semibold hover:underline cursor-pointer"
                    >
                      {selectedOrphanPaths.size === orphanRecords.length ? 'Deselect All' : 'Select All'}
                    </button>
                  </div>
                  {orphanRecords.map(rec => {
                    const checked = selectedOrphanPaths.has(rec.path);
                    return (
                      <label
                        key={rec.path}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setSelectedOrphanPaths(prev => {
                              const next = new Set(prev);
                              if (next.has(rec.path)) next.delete(rec.path);
                              else next.add(rec.path);
                              return next;
                            });
                          }}
                          className="mt-0.5 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900">{rec.name}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                              {rec.email}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                              {rec.collectionType}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-600 mt-0.5 break-all">{rec.path}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{rec.reason}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={handleOpenOrphanAudit}
                disabled={isAuditingOrphans || isPurgingOrphans}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAuditingOrphans ? 'animate-spin' : ''}`} />
                <span>Re-Scan</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOrphanAuditModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Close
                </button>
                {orphanRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePurgeSelectedOrphans}
                    disabled={isPurgingOrphans || selectedOrphanPaths.size === 0}
                    className="px-4 py-2 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isPurgingOrphans ? 'Purging…' : `Purge Selected (${selectedOrphanPaths.size})`}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {pdfExportCountry && (
        <CountryDossierPdfModal
          country={pdfExportCountry}
          isOpen={Boolean(pdfExportCountry)}
          onClose={() => setPdfExportCountry(null)}
          userProfile={userProfile}
          isAuthenticated={true}
          threads={threads.filter(t => t.countryId === pdfExportCountry.id)}
          meetups={meetups.filter(m => m.countryId === pdfExportCountry.id)}
          discreetLifestyleEnabled={true}
          forceCommercialEdition={true}
        />
      )}
    </div>
  );
};
