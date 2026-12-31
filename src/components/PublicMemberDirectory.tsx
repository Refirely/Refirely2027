import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CommunityMemberRole, UserSocialToggles } from '../types';
import {
  getWorldCountryFlag,
  COMMUNITY_ROLE_META,
  SOCIAL_TOGGLE_META,
  resolveCommunityRole,
  getActiveSocialToggles,
} from '../data/userAccounts';
import { getUserEarnedBadges } from '../data/badgeDefinitions';
import { sanitizePublicBio, sanitizePublicHandle } from '../utils/privacySanitizer';
import { BadgePill } from './BadgePill';
import { ThailandInsiderDirectory } from './ThailandInsiderDirectory';
import {
  Users,
  Search,
  Globe,
  Languages,
  Heart,
  MessageCircle,
  Briefcase,
  ArrowUpRight,
  RotateCcw,
  Award,
  Compass,
  MapPin,
  Building2,
  Coffee,
  UserPlus,
  Edit3,
  Check,
} from 'lucide-react';

interface PublicMemberDirectoryProps {
  externalRoleFilter?: 'all' | CommunityMemberRole;
  onExternalRoleFilterChange?: (role: 'all' | CommunityMemberRole) => void;
}

export const PublicMemberDirectory: React.FC<PublicMemberDirectoryProps> = ({
  externalRoleFilter,
  onExternalRoleFilterChange,
}) => {
  const {
    publicMemberAccounts,
    openPublicProfile,
    startDmWithPeer,
    currentUserId,
    isAuthenticated,
    openAuthModal,
    openEditProfile,
    dmThreads,
    earlyPioneerThreshold,
    openBadgeModal,
    thailandMentorsEnabled,
  } = useApp();

  const [internalRoleFilter, setInternalRoleFilter] = useState<'all' | CommunityMemberRole>('all');
  const roleFilter = externalRoleFilter ?? internalRoleFilter;
  const setRoleFilter = (next: 'all' | CommunityMemberRole) => {
    if (onExternalRoleFilterChange) {
      onExternalRoleFilterChange(next);
    } else {
      setInternalRoleFilter(next);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [activeSocialFilters, setActiveSocialFilters] = useState<Array<keyof UserSocialToggles>>([]);
  const [showThailandInsiders, setShowThailandInsiders] = useState(false);

  // Role counts across the entire directory
  const roleCounts = useMemo(() => {
    const counts: Record<'all' | CommunityMemberRole, number> = {
      all: publicMemberAccounts.length,
      explorer: 0,
      mentor: 0,
      agency: 0,
    };
    publicMemberAccounts.forEach(acc => {
      const r = resolveCommunityRole(acc.profile);
      counts[r] += 1;
    });
    return counts;
  }, [publicMemberAccounts]);

  // Social toggle counts
  const socialToggleCounts = useMemo(() => {
    const counts: Record<keyof UserSocialToggles, number> = {
      inTownThisWeek: 0,
      openToCoffeeCoworking: 0,
      openToDatingPartner: 0,
    };
    publicMemberAccounts.forEach(acc => {
      if (acc.profile.socialToggles?.inTownThisWeek) counts.inTownThisWeek += 1;
      if (acc.profile.socialToggles?.openToCoffeeCoworking) counts.openToCoffeeCoworking += 1;
      if (acc.profile.socialToggles?.openToDatingPartner) counts.openToDatingPartner += 1;
    });
    return counts;
  }, [publicMemberAccounts]);

  // Unique languages across public members
  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    publicMemberAccounts.forEach(acc => {
      (acc.profile.languagesKnown || []).forEach(l => {
        if (l.language) set.add(l.language);
      });
    });
    return ['All', ...Array.from(set).sort()];
  }, [publicMemberAccounts]);

  // Unique countries (residing, target, or visited) for practical filtering
  const availableCountries = useMemo(() => {
    const set = new Set<string>();
    publicMemberAccounts.forEach(acc => {
      if (acc.profile.residingCountry) set.add(acc.profile.residingCountry);
      if (acc.profile.targetCountry) set.add(acc.profile.targetCountry);
      (acc.profile.travelHistory || []).forEach(v => {
        if (v.countryName) set.add(v.countryName);
      });
    });
    return ['All', ...Array.from(set).sort()];
  }, [publicMemberAccounts]);

  const toggleSocialFilter = (key: keyof UserSocialToggles) => {
    setActiveSocialFilters(prev =>
      prev.includes(key) ? prev.filter(item => item !== key) : [...prev, key]
    );
  };

  const hasActiveFilters =
    roleFilter !== 'all' ||
    showThailandInsiders ||
    activeSocialFilters.length > 0 ||
    languageFilter !== 'All' ||
    countryFilter !== 'All' ||
    searchQuery.trim().length > 0;

  const filteredMembers = useMemo(() => {
    return publicMemberAccounts.filter(acc => {
      const p = acc.profile;
      const memberRole = resolveCommunityRole(p);

      if (roleFilter !== 'all' && memberRole !== roleFilter) {
        return false;
      }

      if (activeSocialFilters.length > 0) {
        const matchesAllSelectedToggles = activeSocialFilters.every(key =>
          Boolean(p.socialToggles?.[key])
        );
        if (!matchesAllSelectedToggles) return false;
      }

      if (languageFilter !== 'All') {
        const speaksLang = (p.languagesKnown || []).some(
          l => l.language.toLowerCase() === languageFilter.toLowerCase()
        );
        if (!speaksLang) return false;
      }

      if (countryFilter !== 'All') {
        const cLower = countryFilter.toLowerCase();
        const matchesResiding = (p.residingCountry || '').toLowerCase() === cLower;
        const matchesTarget = (p.targetCountry || '').toLowerCase() === cLower;
        const matchesVisited = (p.travelHistory || []).some(
          v => v.countryName.toLowerCase() === cLower
        );
        if (!matchesResiding && !matchesTarget && !matchesVisited) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const roleLabel = COMMUNITY_ROLE_META[memberRole].label.toLowerCase();
        const matchName =
          p.name.toLowerCase().includes(q) ||
          sanitizePublicHandle(acc.username).toLowerCase().includes(q) ||
          roleLabel.includes(q);
        const matchLocation =
          (p.originCountry || '').toLowerCase().includes(q) ||
          (p.residingCountry || '').toLowerCase().includes(q) ||
          (p.targetCountry || '').toLowerCase().includes(q) ||
          (p.originCity || '').toLowerCase().includes(q);
        const matchBio =
          sanitizePublicBio(p.bio).toLowerCase().includes(q) ||
          sanitizePublicBio(p.aboutMe).toLowerCase().includes(q) ||
          (p.occupationOrBackground || '').toLowerCase().includes(q);
        const matchLang = (p.languagesKnown || []).some(l => l.language.toLowerCase().includes(q));
        const matchInterests = (p.interests || []).some(i => i.toLowerCase().includes(q));
        const matchVisited = (p.travelHistory || []).some(
          v =>
            v.countryName.toLowerCase().includes(q) ||
            (v.favoriteSpotOrMemory || '').toLowerCase().includes(q) ||
            (v.notes || '').toLowerCase().includes(q)
        );
        return matchName || matchLocation || matchBio || matchLang || matchInterests || matchVisited;
      }

      return true;
    });
  }, [
    publicMemberAccounts,
    roleFilter,
    activeSocialFilters,
    languageFilter,
    countryFilter,
    searchQuery,
  ]);

  const handleResetFilters = () => {
    setRoleFilter('all');
    setActiveSocialFilters([]);
    setSearchQuery('');
    setLanguageFilter('All');
    setCountryFilter('All');
    setShowThailandInsiders(false);
  };

  const ROLE_VISUALS: Record<
    CommunityMemberRole,
    {
      topRibbon: string;
      cardBorder: string;
      cardBg: string;
      avatarRing: string;
      rolePill: string;
      msgBtn: string;
      tabActive: string;
      tabInactive: string;
      iconColor: string;
      footerBg: string;
    }
  > = {
    explorer: {
      topRibbon: 'from-emerald-400 via-teal-500 to-cyan-500',
      cardBorder: 'border-teal-200/80 hover:border-teal-400 hover:shadow-teal-950/10',
      cardBg: 'bg-gradient-to-b from-teal-50/45 via-white to-white',
      avatarRing: 'from-emerald-400 via-teal-500 to-cyan-500',
      rolePill: 'bg-gradient-to-r from-teal-50 to-cyan-50 text-teal-900 border-teal-300/80',
      msgBtn: 'from-teal-600 via-emerald-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700',
      tabActive: 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white border-transparent shadow-sm',
      tabInactive: 'bg-teal-50/75 text-teal-900 border-teal-200 hover:bg-teal-100/80',
      iconColor: 'text-teal-600',
      footerBg: 'bg-gradient-to-r from-teal-50/60 via-white to-cyan-50/50',
    },
    mentor: {
      topRibbon: 'from-amber-400 via-orange-500 to-rose-500',
      cardBorder: 'border-amber-200/85 hover:border-orange-400 hover:shadow-orange-950/10',
      cardBg: 'bg-gradient-to-b from-amber-50/45 via-white to-white',
      avatarRing: 'from-amber-400 via-orange-500 to-rose-500',
      rolePill: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-950 border-amber-300/80',
      msgBtn: 'from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600',
      tabActive: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-transparent shadow-sm',
      tabInactive: 'bg-amber-50/80 text-amber-950 border-amber-200 hover:bg-amber-100/80',
      iconColor: 'text-orange-600',
      footerBg: 'bg-gradient-to-r from-amber-50/60 via-white to-rose-50/45',
    },
    agency: {
      topRibbon: 'from-indigo-500 via-violet-500 to-fuchsia-500',
      cardBorder: 'border-indigo-200/85 hover:border-violet-400 hover:shadow-indigo-950/10',
      cardBg: 'bg-gradient-to-b from-indigo-50/45 via-white to-white',
      avatarRing: 'from-indigo-500 via-violet-500 to-fuchsia-500',
      rolePill: 'bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-950 border-indigo-300/80',
      msgBtn: 'from-indigo-600 via-violet-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700',
      tabActive: 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white border-transparent shadow-sm',
      tabInactive: 'bg-indigo-50/80 text-indigo-950 border-indigo-200 hover:bg-indigo-100/80',
      iconColor: 'text-violet-600',
      footerBg: 'bg-gradient-to-r from-indigo-50/60 via-white to-fuchsia-50/45',
    },
  };

  return (
    <div id="expat-directory-section" className="space-y-6">
      {/* Vibrant Multi-Colour Filter Toolbar */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white via-indigo-50/25 to-amber-50/30 rounded-2xl border border-indigo-200/80 p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-400 via-indigo-500 via-55% to-orange-500" />

        {/* Row 1: Role Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-0.5 pb-3.5 border-b border-indigo-100/80">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                {
                  id: 'all' as const,
                  label: 'All Members',
                  icon: Users,
                  count: roleCounts.all,
                  activeClass:
                    'bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 text-white border-transparent shadow-sm',
                  inactiveClass:
                    'bg-white text-slate-800 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50',
                  iconClass: 'text-indigo-600',
                },
                {
                  id: 'explorer' as const,
                  label: COMMUNITY_ROLE_META.explorer.filterLabel,
                  icon: Compass,
                  count: roleCounts.explorer,
                  activeClass: ROLE_VISUALS.explorer.tabActive,
                  inactiveClass: ROLE_VISUALS.explorer.tabInactive,
                  iconClass: ROLE_VISUALS.explorer.iconColor,
                },
                {
                  id: 'mentor' as const,
                  label: COMMUNITY_ROLE_META.mentor.filterLabel,
                  icon: MapPin,
                  count: roleCounts.mentor,
                  activeClass: ROLE_VISUALS.mentor.tabActive,
                  inactiveClass: ROLE_VISUALS.mentor.tabInactive,
                  iconClass: ROLE_VISUALS.mentor.iconColor,
                },
                {
                  id: 'agency' as const,
                  label: COMMUNITY_ROLE_META.agency.filterLabel,
                  icon: Building2,
                  count: roleCounts.agency,
                  activeClass: ROLE_VISUALS.agency.tabActive,
                  inactiveClass: ROLE_VISUALS.agency.tabInactive,
                  iconClass: ROLE_VISUALS.agency.iconColor,
                },
              ]
            ).map(tab => {
              const Icon = tab.icon;
              const isSelected = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setShowThailandInsiders(false);
                    setRoleFilter(tab.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 border cursor-pointer ${
                    !showThailandInsiders && isSelected ? tab.activeClass : tab.inactiveClass
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${!showThailandInsiders && isSelected ? 'text-white' : tab.iconClass}`} />
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                      !showThailandInsiders && isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-white/90 text-slate-700 border border-slate-200/70'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}

            {/* Corridor Filter Pill: 🇮🇳 → 🇹🇭 Thailand Insiders */}
            {thailandMentorsEnabled && (
              <button
                type="button"
                onClick={() => setShowThailandInsiders(prev => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] inline-flex items-center gap-1.5 border cursor-pointer ${
                  showThailandInsiders
                    ? 'bg-gradient-to-r from-emerald-800 via-teal-800 to-amber-700 text-amber-100 border-amber-400/80 shadow-md'
                    : 'bg-gradient-to-r from-emerald-50 to-amber-50 text-emerald-950 border-emerald-300 hover:border-amber-400 hover:shadow-xs'
                }`}
              >
                <span>🇮🇳 → 🇹🇭 Thailand Insiders</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openBadgeModal('all')}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 text-amber-950 border border-amber-300/90 text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-orange-600" />
              <span>Expat Badges</span>
            </button>
          </div>
        </div>

        {/* Row 2: Social & Meetup Toggle Quick Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700/80 mr-0.5">
              Meetup Ready:
            </span>
            {SOCIAL_TOGGLE_META.map(toggle => {
              const isSelected = activeSocialFilters.includes(toggle.key);
              const Icon =
                toggle.key === 'inTownThisWeek'
                  ? MapPin
                  : toggle.key === 'openToCoffeeCoworking'
                  ? Coffee
                  : Heart;
              const count = socialToggleCounts[toggle.key];
              const inactiveToggleStyle =
                toggle.key === 'inTownThisWeek'
                  ? 'bg-emerald-50/85 border-emerald-200 text-emerald-900 hover:bg-emerald-100/80'
                  : toggle.key === 'openToCoffeeCoworking'
                  ? 'bg-amber-50/85 border-amber-200 text-amber-950 hover:bg-amber-100/80'
                  : 'bg-rose-50/85 border-rose-200 text-rose-900 hover:bg-rose-100/80';
              const activeToggleStyle =
                toggle.key === 'inTownThisWeek'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 border-transparent text-white shadow-xs'
                  : toggle.key === 'openToCoffeeCoworking'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 border-transparent text-white shadow-xs'
                  : 'bg-gradient-to-r from-rose-500 to-pink-600 border-transparent text-white shadow-xs';
              return (
                <button
                  key={toggle.key}
                  type="button"
                  onClick={() => toggleSocialFilter(toggle.key)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                    isSelected ? activeToggleStyle : inactiveToggleStyle
                  }`}
                >
                  {isSelected ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        toggle.key === 'openToDatingPartner'
                          ? 'text-rose-500'
                          : toggle.key === 'openToCoffeeCoworking'
                          ? 'text-orange-600'
                          : 'text-emerald-600'
                      }`}
                    />
                  )}
                  <span>{toggle.shortLabel}</span>
                  <span className={`font-mono text-[10.5px] ${isSelected ? 'opacity-90' : 'opacity-70'}`}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-600 font-semibold bg-white/90 px-3 py-1 rounded-lg border border-indigo-100">
            Showing <strong className="text-indigo-700 font-mono">{filteredMembers.length}</strong> of{' '}
            <strong className="text-teal-700 font-mono">{publicMemberAccounts.length}</strong> profiles
          </span>
        </div>

        {/* Row 3: Search + Country + Language + Reset */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-1">
          <div className="md:col-span-6 relative">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none shadow-2xs">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              placeholder="Search by name, city, country, visa specialty, language, or interest..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-3.5 py-2.5 text-xs sm:text-sm border border-indigo-200/90 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={countryFilter}
              onChange={e => setCountryFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold text-teal-950 border border-teal-200/90 rounded-xl bg-teal-50/60 hover:bg-teal-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
            >
              <option value="All">Country: All Destinations</option>
              {availableCountries
                .filter(c => c !== 'All')
                .map(c => (
                  <option key={c} value={c}>
                    {getWorldCountryFlag(c)} {c}
                  </option>
                ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={languageFilter}
              onChange={e => setLanguageFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold text-indigo-950 border border-indigo-200/90 rounded-xl bg-indigo-50/60 hover:bg-indigo-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="All">Language: All</option>
              {availableLanguages
                .filter(l => l !== 'All')
                .map(l => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              title="Reset all filters"
              className="w-full h-full min-h-[38px] px-3 py-2 text-xs font-bold text-rose-700 hover:text-white disabled:opacity-40 bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer disabled:cursor-default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="md:hidden">Reset Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated 🇮🇳 → 🇹🇭 Thailand Insiders View when filter pill is active */}
      {thailandMentorsEnabled && showThailandInsiders ? (
        <div className="rounded-3xl border border-emerald-200/90 bg-gradient-to-b from-emerald-50/40 via-white to-white p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowThailandInsiders(false)}
              className="text-xs font-bold text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
            >
              ← Show all global expat members
            </button>
          </div>
          <ThailandInsiderDirectory
            title="🇮🇳 → 🇹🇭 Founding Thailand Insiders"
            subtitle="LinkedIn & residency-verified Indian expat mentors living across Bangkok, Phuket, and Chiang Mai. Book a 30-minute reality check call without exposing private contact details."
          />
        </div>
      ) : (
        <>
          {/* Member Cards Grid — Vibrant Role-Coloured 3-Column Editorial Layout */}
          {filteredMembers.length === 0 ? (
        <div className="bg-gradient-to-br from-white via-indigo-50/30 to-amber-50/30 rounded-2xl border border-indigo-200/80 p-12 text-center space-y-3 shadow-xs">
          <Users className="w-8 h-8 text-indigo-500 mx-auto" />
          <h3 className="font-display text-base font-bold text-slate-900">
            {publicMemberAccounts.length ? "No profiles match these filters yet" : "No published profiles yet"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            {publicMemberAccounts.length ? "Clear your filters to see all public profiles." : "Only approved public profiles appear here. Registration alone keeps your account private."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {publicMemberAccounts.length > 0 && <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Show All Members
            </button>}
            {(!isAuthenticated || currentUserId === 'guest') && (
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition-colors cursor-pointer"
              >
                Create Your Profile
              </button>
            )}
          </div>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredMembers.map((acc, idx) => {
              const p = acc.profile;
              const memberRole = resolveCommunityRole(p);
              const roleMeta = COMMUNITY_ROLE_META[memberRole];
              const visual = ROLE_VISUALS[memberRole];
              const activeToggles = getActiveSocialToggles(p.socialToggles);
              const visited = p.travelHistory || [];
              const languages = p.languagesKnown || [];
              const isSelf = acc.id === currentUserId;
              const earnedBadges = getUserEarnedBadges(
                p,
                acc,
                earlyPioneerThreshold,
                publicMemberAccounts
              ).filter(
                b =>
                  thailandMentorsEnabled ||
                  (b.id !== 'founding_thailand_insider' && b.badgeId !== 'founding_thailand_insider')
              );
              const hasExistingChat = dmThreads.some(
                t =>
                  t.peerUserId === acc.id ||
                  t.peerName.toLowerCase() === p.name.toLowerCase()
              );
              const residingText = [p.originCity, p.residingCountry || p.originCountry]
                .filter(Boolean)
                .join(', ');
              const RoleIcon =
                memberRole === 'agency'
                  ? Building2
                  : memberRole === 'mentor'
                  ? MapPin
                  : Compass;

              return (
                <motion.article
                  layout
                  key={acc.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.02, 0.14) }}
                  className={`group relative ${visual.cardBg} rounded-2xl border ${visual.cardBorder} shadow-xs hover:shadow-xl transition-all flex flex-col justify-between overflow-hidden`}
                >
                  {/* Multi-Colour Role Gradient Ribbon */}
                  <div className={`h-1.5 w-full bg-gradient-to-r ${visual.topRibbon}`} />

                  <div className="p-5 space-y-4 flex-1 flex flex-col">
                    {/* Top Row: Role Badge & Current Location */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${visual.rolePill}`}
                      >
                        <RoleIcon className={`w-3.5 h-3.5 shrink-0 ${visual.iconColor}`} />
                        <span className="truncate">{roleMeta.shortLabel}</span>
                      </span>

                      <span className="text-[11px] font-bold text-slate-700 bg-white/90 px-2 py-0.5 rounded-lg border border-slate-200/80 truncate max-w-[48%] text-right shadow-2xs">
                        {getWorldCountryFlag(p.residingCountry || p.originCountry)} {residingText}
                      </span>
                    </div>

                    {/* Identity Row */}
                    <div
                      onClick={() => openPublicProfile(acc.id)}
                      className="flex items-start gap-3.5 cursor-pointer"
                    >
                      <div className={`relative shrink-0 p-0.5 rounded-xl bg-gradient-to-br ${visual.avatarRing} shadow-xs`}>
                        {p.avatarUrl ? (
                          <img
                            src={p.avatarUrl}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="w-13 h-13 rounded-[10px] object-cover border-2 border-white"
                          />
                        ) : (
                          <div className="w-13 h-13 rounded-[10px] bg-slate-900 text-white text-base font-bold flex items-center justify-center border-2 border-white">
                            {p.name.charAt(0)}
                          </div>
                        )}
                        {p.socialToggles?.inTownThisWeek && (
                          <span
                            title="In Town This Week"
                            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-xs"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-base font-extrabold text-slate-950 group-hover:text-indigo-700 transition-colors truncate">
                            {p.name}
                          </h3>
                          {isSelf && (
                            <span className="text-[10px] font-extrabold text-white bg-gradient-to-r from-teal-500 to-emerald-500 px-1.5 py-0.5 rounded-md shrink-0">
                              You
                            </span>
                          )}
                        </div>
                        {p.occupationOrBackground && (
                          <p className="text-xs text-slate-700 font-medium truncate flex items-center gap-1.5">
                            <Briefcase className="w-3 h-3 text-amber-500 shrink-0" />
                            <span className="truncate">{p.occupationOrBackground}</span>
                          </p>
                        )}
                        <p className="text-[11px] font-semibold text-indigo-700/80 truncate">
                          {p.relocationStatus || 'Exploring Options'}
                          {p.targetCountry && p.targetCountry !== p.residingCountry
                            ? ` · Scouting ${p.targetCountry}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    {/* Prominent Jewel-Toned Social & Meetup Toggles */}
                    {activeToggles.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {activeToggles.map(toggle => {
                          const Icon =
                            toggle.key === 'inTownThisWeek'
                              ? MapPin
                              : toggle.key === 'openToCoffeeCoworking'
                              ? Coffee
                              : Heart;
                          const vividChip =
                            toggle.key === 'inTownThisWeek'
                              ? 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-900 border-emerald-300/90'
                              : toggle.key === 'openToCoffeeCoworking'
                              ? 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-950 border-amber-300/90'
                              : 'bg-gradient-to-r from-rose-50 to-pink-50 text-rose-900 border-rose-300/90';
                          return (
                            <span
                              key={toggle.key}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold shadow-2xs ${vividChip}`}
                            >
                              {toggle.key === 'inTownThisWeek' && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              )}
                              <Icon
                                className={`w-3 h-3 shrink-0 ${
                                  toggle.key === 'openToDatingPartner'
                                    ? 'text-rose-500'
                                    : toggle.key === 'openToCoffeeCoworking'
                                    ? 'text-orange-600'
                                    : 'text-emerald-600'
                                }`}
                              />
                              <span>{toggle.shortLabel}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Bio Excerpt */}
                    {sanitizePublicBio(p.bio) && (
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {sanitizePublicBio(p.bio)}
                      </p>
                    )}

                    {/* Soft Tinted Travel & Languages Summary Strip */}
                    <div className="mt-auto p-3 rounded-xl bg-gradient-to-r from-teal-50/75 via-indigo-50/50 to-amber-50/60 border border-indigo-100/90 space-y-2 text-[11px] text-slate-700">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                          <Globe className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          {visited.length === 0 ? (
                            <span className="text-slate-500">Planning scouting trips</span>
                          ) : (
                            <span className="truncate font-bold text-slate-800">
                              {visited
                                .slice(0, 2)
                                .map(v => `${v.flag || getWorldCountryFlag(v.countryName)} ${v.countryName}`)
                                .join(' · ')}
                              {visited.length > 2 ? ` +${visited.length - 2}` : ''}
                            </span>
                          )}
                        </span>

                        <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-indigo-900">
                          <Languages className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                          <span className="truncate max-w-[110px]">
                            {languages.length === 0
                              ? 'English'
                              : languages
                                  .slice(0, 2)
                                  .map(l => l.language)
                                  .join(', ')}
                          </span>
                        </span>
                      </div>

                      {earnedBadges.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          {earnedBadges.slice(0, 2).map(b => (
                            <BadgePill
                              key={b.tierId}
                              badge={b}
                              size="xs"
                              onClick={() => openBadgeModal(b.category)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Vibrant Dual Action Footer */}
                  <div className={`px-5 py-3.5 ${visual.footerBg} border-t border-slate-100 flex items-center gap-2`}>
                    <button
                      type="button"
                      onClick={() => openPublicProfile(acc.id)}
                      className="flex-1 py-2 px-3 rounded-xl border border-indigo-200/90 hover:border-indigo-400 bg-white hover:bg-indigo-50/70 text-indigo-950 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <span>View Profile</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-indigo-500" />
                    </button>

                    {!isSelf ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!isAuthenticated || currentUserId === 'guest') {
                            openAuthModal('signup');
                            return;
                          }
                          startDmWithPeer(
                            p.name,
                            p.residingCountry || p.originCountry || 'Portugal',
                            p.originCity || p.residingCountry || 'Coastal Hub',
                            undefined,
                            {
                              peerAvatar: p.avatarUrl,
                              peerStatus: p.relocationStatus || roleMeta.label,
                              peerUserId: acc.id,
                            }
                          );
                        }}
                        className={`flex-1 py-2 px-3 rounded-xl bg-gradient-to-r ${visual.msgBtn} text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 shadow-xs cursor-pointer`}
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{hasExistingChat ? 'Continue Chat' : 'Message'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openEditProfile('about')}
                        className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 shrink-0" />
                        <span>Edit Toggles</span>
                      </button>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
        </>
      )}

      {/* Rich Multi-Colour Conversion Banner: Host Country Locals, Mentors & Agencies */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-700 via-indigo-700 to-violet-700 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-indigo-950/15">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-amber-400/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -bottom-14 w-56 h-56 rounded-full bg-emerald-400/25 blur-3xl"
        />
        <div className="relative space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
            Grow the Global FIRE Network
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
            Already living in a retirement haven — or running a relocation agency?
          </h3>
          <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
            Create your public profile as an <strong className="text-amber-200">Expat Mentor / Local Scout</strong> or{' '}
            <strong className="text-teal-200">Verified Service Agency</strong>, turn on your meetup toggles, and get a direct shareable link so FIRE movers can find and message you.
          </p>
        </div>
        <div className="relative flex flex-wrap items-center gap-3 shrink-0">
          {isAuthenticated && currentUserId !== 'guest' ? (
            <button
              type="button"
              onClick={() => openEditProfile('about')}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-extrabold transition-all inline-flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Update My Role &amp; Availability</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-extrabold transition-all inline-flex items-center gap-2 shadow-md cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Free Profile</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
