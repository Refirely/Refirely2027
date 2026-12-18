import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import {
  getWorldCountryFlag,
  COMMUNITY_ROLE_META,
  SOCIAL_TOGGLE_META,
  resolveCommunityRole,
  getActiveSocialToggles,
} from '../data/userAccounts';
import { getUserEarnedBadges } from '../data/badgeDefinitions';
import {
  formatDurationInThailand,
  getShortVisaLabel,
  MONTH_OPTIONS,
  sanitizeSafeExternalUrl,
  FOUNDING_THAILAND_INSIDER_EARNED_BADGE,
} from '../data/thailandMentors';
import { sanitizePublicBio, sanitizePublicHandle } from '../utils/privacySanitizer';
import { getFullPublicProfileUrl } from '../utils/seo';
import { BadgePill } from './BadgePill';
import { MentorBookingModal } from './MentorBookingModal';
import { ProfileShareCardModal } from './ProfileShareCardModal';
import { PublicThailandMentor } from '../types';
import {
  ArrowLeft,
  Globe,
  Languages,
  Heart,
  MessageCircle,
  Send,
  Star,
  MapPin,
  Briefcase,
  CheckCircle2,
  Calendar,
  Compass,
  Edit3,
  ShieldCheck,
  Award,
  Link2,
  Check,
  Share2,
  Building2,
  Coffee,
  UserPlus,
  Users,
  Sparkles,
  ExternalLink,
  Clock,
  BadgeCheck,
  Video,
  Lock,
  TrendingUp,
  Lightbulb,
  Wallet,
  Image as ImageIcon,
} from 'lucide-react';

export const PublicProfilePage: React.FC = () => {
  const {
    selectedPublicProfileAccount,
    publicMemberAccounts,
    isResolvingPublicProfile,
    pendingPublicProfileSlug,
    closePublicProfile,
    setCurrentView,
    startDmWithPeer,
    dmThreads,
    threads,
    meetups,
    currentUserId,
    isAuthenticated,
    openAuthModal,
    openEditProfile,
    earlyPioneerThreshold,
    openBadgeModal,
    updateUserProfile,
    thailandMentorsEnabled,
  } = useApp();

  const [quickMessage, setQuickMessage] = useState('');
  const [messageSentNotice, setMessageSentNotice] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showShareCardModal, setShowShareCardModal] = useState(false);
  const [bookingMentor, setBookingMentor] = useState<PublicThailandMentor | null>(null);
  const messageBoxRef = useRef<HTMLDivElement>(null);

  const memberAccount = selectedPublicProfileAccount;
  const profile = memberAccount?.profile;

  const isSelf = Boolean(memberAccount && memberAccount.id === currentUserId);
  const canShareOwnProfile = Boolean(isSelf && isAuthenticated && currentUserId !== 'guest');

  // If the signed-in owner is viewing a pending Thailand Insider preview, verify once
  // against Firestore mentorApplications so deleted or rejected applications are cleaned up automatically.
  const pendingInsiderAppId =
    isSelf &&
    profile?.thailandInsiderProfile?.applicationId &&
    profile.thailandInsiderProfile.verificationStatus === 'pending' &&
    !profile.isVerifiedMentor
      ? profile.thailandInsiderProfile.applicationId
      : null;

  useEffect(() => {
    if (!pendingInsiderAppId || !isAuthenticated || currentUserId === 'guest') return;
    let cancelled = false;

    getDoc(doc(db, 'mentorApplications', pendingInsiderAppId))
      .then(snap => {
        if (cancelled) return;
        if (!snap.exists()) {
          // Admin deleted the application — remove stale pending preview immediately
          updateUserProfile({ thailandInsiderProfile: undefined });
        } else {
          const data = snap.data() as { status?: string };
          if (data?.status === 'rejected') {
            updateUserProfile({ thailandInsiderProfile: undefined });
          } else if (data?.status === 'approved' && profile?.thailandInsiderProfile) {
            updateUserProfile({
              isVerifiedMentor: true,
              communityRole: 'mentor',
              memberRole: 'expat_mentor',
              thailandInsiderProfile: {
                ...profile.thailandInsiderProfile,
                verificationStatus: 'approved',
              },
            });
          }
        }
      })
      .catch(() => {
        // Non-fatal if user is using a local-only session without Firebase Auth token
      });

    return () => {
      cancelled = true;
    };
  }, [pendingInsiderAppId, isAuthenticated, currentUserId]);
  const communityRole = useMemo(() => resolveCommunityRole(profile), [profile]);
  const roleMeta = COMMUNITY_ROLE_META[communityRole];
  const activeSocialToggles = useMemo(
    () => getActiveSocialToggles(profile?.socialToggles),
    [profile?.socialToggles]
  );

  const earnedBadges = useMemo(() => {
    if (!profile || !memberAccount) return [];
    const all = getUserEarnedBadges(profile, memberAccount, earlyPioneerThreshold, publicMemberAccounts);
    return thailandMentorsEnabled
      ? all
      : all.filter(b => b.id !== 'founding_thailand_insider' && b.badgeId !== 'founding_thailand_insider');
  }, [profile, memberAccount, earlyPioneerThreshold, publicMemberAccounts, thailandMentorsEnabled]);

  const memberThreads = useMemo(() => {
    if (!profile) return [];
    const nameLower = profile.name.toLowerCase();
    return threads.filter(t => t.authorName.toLowerCase() === nameLower);
  }, [threads, profile]);

  const memberMeetups = useMemo(() => {
    if (!profile) return [];
    const nameLower = profile.name.toLowerCase();
    return meetups.filter(m => m.hostName.toLowerCase() === nameLower);
  }, [meetups, profile]);

  const existingDmThread = useMemo(() => {
    if (!profile || !memberAccount) return undefined;
    return dmThreads.find(
      t =>
        t.peerUserId === memberAccount.id ||
        t.peerName.toLowerCase() === profile.name.toLowerCase()
    );
  }, [dmThreads, memberAccount, profile]);

  // Loading State while resolving direct shared link from Firestore
  if (!memberAccount && isResolvingPublicProfile) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 space-y-6 animate-pulse">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-slate-200 shrink-0" />
            <div className="space-y-3 flex-1">
              <div className="h-5 w-40 bg-slate-200 rounded-md" />
              <div className="h-7 w-64 bg-slate-200 rounded-md" />
              <div className="h-4 w-80 bg-slate-100 rounded-md" />
            </div>
          </div>
          <div className="h-24 w-full bg-slate-100 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-32 bg-slate-100 rounded-2xl md:col-span-2" />
            <div className="h-32 bg-slate-100 rounded-2xl" />
          </div>
          <p className="text-center text-xs font-medium text-slate-500 pt-2">
            Loading verified expat profile{pendingPublicProfileSlug ? ` (@${pendingPublicProfileSlug})` : ''}...
          </p>
        </div>
      </div>
    );
  }

  // Friendly Not Found State
  if (!memberAccount || !profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Expat profile not found
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              The profile link{pendingPublicProfileSlug ? ` ("${pendingPublicProfileSlug}")` : ''} may have changed or been removed. Browse all verified explorers, local scouts, and agencies in the Expats Directory.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setCurrentView('community')}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse Expats Directory</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const visitedCountries = profile.travelHistory || [];
  const languagesKnown = profile.languagesKnown || [];
  const interests = profile.interests || [];
  const cleanHandle = sanitizePublicHandle(memberAccount.username || memberAccount.id);
  const firstName = profile.name.split(' ')[0] || profile.name;
  const residingLocation = [profile.originCity, profile.residingCountry || profile.originCountry]
    .filter(Boolean)
    .join(', ');

  const shareUrl = getFullPublicProfileUrl(cleanHandle || memberAccount.id);
  const whatsappShareText = encodeURIComponent(
    `Connect with ${profile.name} (${roleMeta.label}) in ${profile.residingCountry || profile.originCountry} on ReFirely: ${shareUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappShareText}`;

  const RoleIcon =
    communityRole === 'agency'
      ? Building2
      : communityRole === 'mentor'
      ? MapPin
      : Compass;

  const handleCopyShareLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated || currentUserId === 'guest') {
      openAuthModal('signup');
      return;
    }
    const text = quickMessage.trim();
    if (!text) return;

    startDmWithPeer(
      profile.name,
      profile.residingCountry || profile.originCountry || 'Portugal',
      profile.originCity || profile.residingCountry || 'Coastal Hub',
      text,
      {
        peerAvatar: profile.avatarUrl,
        peerStatus: profile.relocationStatus || roleMeta.label,
        peerUserId: memberAccount.id,
      }
    );
    setQuickMessage('');
    setMessageSentNotice(true);
    setTimeout(() => setMessageSentNotice(false), 3500);
  };

  const handleOpenFullMessenger = () => {
    if (!isAuthenticated || currentUserId === 'guest') {
      openAuthModal('signup');
      return;
    }
    startDmWithPeer(
      profile.name,
      profile.residingCountry || profile.originCountry || 'Portugal',
      profile.originCity || profile.residingCountry || 'Coastal Hub',
      undefined,
      {
        peerAvatar: profile.avatarUrl,
        peerStatus: profile.relocationStatus || roleMeta.label,
        peerUserId: memberAccount.id,
      }
    );
  };

  const scrollToMessageBox = () => {
    if (!isAuthenticated || currentUserId === 'guest') {
      openAuthModal('signup');
      return;
    }
    messageBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Breadcrumb & Share Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={closePublicProfile}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center group-hover:border-slate-300 group-hover:bg-slate-50 transition-colors shadow-2xs">
            <ArrowLeft className="w-4 h-4" />
          </span>
          <span>Back to Expats Directory</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowShareCardModal(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Share Profile Card</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              copiedLink
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 border-transparent text-white'
                : 'bg-indigo-50/80 border-indigo-200 hover:border-indigo-400 text-indigo-900 hover:bg-indigo-100'
            }`}
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5 text-indigo-600" />}
            <span>{copiedLink ? 'Link Copied' : canShareOwnProfile ? 'Copy My Link' : 'Copy Link'}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 text-emerald-900 text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-2xs"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>WhatsApp</span>
          </a>

          {canShareOwnProfile && (
            <button
              type="button"
              onClick={() => openEditProfile('about')}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit My Profile</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Vibrant Multi-Colour Profile Header Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="relative bg-gradient-to-br from-teal-50/70 via-white to-amber-50/60 rounded-3xl border border-indigo-200/80 shadow-md shadow-indigo-950/5 overflow-hidden"
      >
        {/* Vibrant Multi-Colour Spectrum Ribbon */}
        <div
          className={`h-2 w-full bg-gradient-to-r ${
            communityRole === 'agency'
              ? 'from-indigo-500 via-violet-500 to-fuchsia-500'
              : communityRole === 'mentor'
              ? 'from-amber-400 via-orange-500 to-rose-500'
              : 'from-emerald-400 via-teal-500 to-cyan-500'
          }`}
        />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            {/* Avatar & Core Identity */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-5 min-w-0">
              <div
                className={`relative shrink-0 p-1 rounded-2xl bg-gradient-to-br ${
                  communityRole === 'agency'
                    ? 'from-indigo-500 via-violet-500 to-fuchsia-500'
                    : communityRole === 'mentor'
                    ? 'from-amber-400 via-orange-500 to-rose-500'
                    : 'from-emerald-400 via-teal-500 to-cyan-500'
                } shadow-md`}
              >
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-[14px] object-cover border-2 border-white"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[14px] bg-slate-900 text-white text-3xl font-bold flex items-center justify-center border-2 border-white">
                    {profile.name.charAt(0)}
                  </div>
                )}
                {profile.socialToggles?.inTownThisWeek && (
                  <span
                    title="In Town This Week"
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white shadow-xs"
                  />
                )}
              </div>

              <div className="space-y-2.5 min-w-0">
                {/* Role Eyebrow + Relocation Stage */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${roleMeta.badgeBg} ${roleMeta.badgeText} ${roleMeta.badgeBorder}`}
                  >
                    <RoleIcon className="w-3.5 h-3.5" />
                    <span>{roleMeta.label}</span>
                  </span>
                  {profile.relocationStatus && (
                    <span className="text-xs font-medium text-slate-500">
                      · {profile.relocationStatus}
                    </span>
                  )}
                  {isSelf && (
                    <span className="text-xs font-semibold text-teal-700">
                      · Your Public Profile
                    </span>
                  )}
                </div>

                {/* Display Name & Handle */}
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
                    {profile.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 mt-1">
                    <span className="font-mono text-slate-500">@{cleanHandle}</span>
                    {profile.occupationOrBackground && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          <span>{profile.occupationOrBackground}</span>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Geographic Journey Line */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600 pt-0.5">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-400">From</span>
                    <strong className="font-semibold text-slate-800">
                      {getWorldCountryFlag(profile.originCountry)} {profile.originCountry}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">→</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-400">Currently in</span>
                    <strong className="font-semibold text-slate-900">
                      {getWorldCountryFlag(profile.residingCountry || profile.originCountry)}{' '}
                      {residingLocation}
                    </strong>
                  </span>
                  {profile.targetCountry && profile.targetCountry !== (profile.residingCountry || profile.originCountry) && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-slate-400">Target Haven:</span>
                        <strong className="font-semibold text-teal-800">
                          {getWorldCountryFlag(profile.targetCountry)} {profile.targetCountry}
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Primary CTA Block */}
            <div className="flex flex-wrap sm:flex-nowrap md:flex-col items-stretch gap-2 shrink-0 md:min-w-[205px]">
              {!isSelf ? (
                <>
                  <button
                    type="button"
                    onClick={scrollToMessageBox}
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-sm font-bold transition-all inline-flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {isAuthenticated && currentUserId !== 'guest'
                        ? `Message ${firstName}`
                        : `Sign Up to Message`}
                    </span>
                  </button>
                  {existingDmThread && isAuthenticated && currentUserId !== 'guest' && (
                    <button
                      type="button"
                      onClick={handleOpenFullMessenger}
                      className="px-4 py-2.5 rounded-xl border border-indigo-200 hover:border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-950 text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Open Existing Chat</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditProfile('about')}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-sm font-bold transition-all inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Update Role &amp; Toggles</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Social & Meetup Availability Strip */}
          {activeSocialToggles.length > 0 ? (
            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                Currently Open To:
              </span>
              {activeSocialToggles.map(toggle => {
                const Icon =
                  toggle.key === 'inTownThisWeek'
                    ? MapPin
                    : toggle.key === 'openToCoffeeCoworking'
                    ? Coffee
                    : Heart;
                return (
                  <span
                    key={toggle.key}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${toggle.pillClass}`}
                  >
                    {toggle.key === 'inTownThisWeek' && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    )}
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{toggle.label}</span>
                  </span>
                );
              })}
            </div>
          ) : isSelf ? (
            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Let nearby expats know if you are <strong className="text-slate-700">In Town This Week</strong> or <strong className="text-slate-700">Open to Coffee / Coworking</strong>.
              </p>
              <button
                type="button"
                onClick={() => openEditProfile('about')}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline cursor-pointer"
              >
                Enable Meetup Toggles →
              </button>
            </div>
          ) : null}
        </div>
      </motion.section>

      {/* Two-Column Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Public Thailand Insider Showcase Card (Strictly Non-Sensitive Public Fields Only) */}
          {thailandMentorsEnabled && profile.thailandInsiderProfile && (() => {
            const insider = profile.thailandInsiderProfile;
            const isApprovedInsider =
              insider.verificationStatus === 'approved' || Boolean(profile.isVerifiedMentor);

            // Until the application is approved by Admin, do NOT display it publicly to other users.
            if (!isApprovedInsider && !isSelf) {
              return null;
            }

            const relocatedMonthLabel =
              MONTH_OPTIONS.find(m => m.value === insider.relocatedMonth)?.label?.slice(0, 3) || '';
            const safePublicSocialUrl = insider.socialUrl
              ? sanitizeSafeExternalUrl(insider.socialUrl)
              : null;
            const safePublicNote = sanitizePublicBio(insider.shortBio);
            const safeFireJourney = sanitizePublicBio(insider.fireJourney);
            const safeInspiration = sanitizePublicBio(insider.inspiration);
            const safePublicNetWorth =
              insider.keepNetWorthPrivate === false && insider.currentNetWorth?.trim()
                ? insider.currentNetWorth.trim()
                : '';

            const handleOpenBookingFromProfile = () => {
              const mentorCard: PublicThailandMentor = {
                id: insider.applicationId
                  ? `mentor_${insider.applicationId.replace(/[^a-zA-Z0-9_-]/g, '')}`
                  : `mentor_${memberAccount.id}`,
                userId: memberAccount.id,
                applicationId: insider.applicationId,
                displayName: insider.displayName || profile.name,
                headshotUrl: insider.headshotUrl || profile.avatarUrl || '',
                thailandCity: insider.thailandCity,
                thailandNeighborhood: insider.thailandNeighborhood,
                originCityIndia: insider.originCityIndia,
                relocatedMonth: insider.relocatedMonth,
                relocatedYear: insider.relocatedYear,
                monthsInThailand: insider.monthsInThailand,
                visaType: insider.visaType,
                expertiseTopics: insider.expertiseTopics || [],
                languagesSpoken: insider.languagesSpoken || [],
                corridor: 'india-thailand',
                isVerifiedMentor: true,
                linkedinVerified: true,
                residencyVerified: true,
                badges: ['founding_thailand_insider'],
                shortBio: safePublicNote || undefined,
                fireJourney: safeFireJourney || undefined,
                inspiration: safeInspiration || undefined,
                keepNetWorthPrivate: insider.keepNetWorthPrivate ?? true,
                ...(safePublicNetWorth ? { currentNetWorth: safePublicNetWorth } : {}),
                callPriceINR: 1999,
                callDurationMinutes: 30,
                publishedAt: insider.verifiedAt || insider.submittedAt,
                updatedAt: insider.verifiedAt || insider.submittedAt,
              };
              setBookingMentor(mentorCard);
            };

            return (
              <section
                className={`rounded-2xl border shadow-sm overflow-hidden ${
                  isApprovedInsider
                    ? 'border-emerald-200/90 bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/50'
                    : 'border-amber-200/90 bg-gradient-to-br from-amber-50/60 via-white to-slate-50/60'
                }`}
              >
                <div
                  className={`h-1.5 w-full bg-gradient-to-r ${
                    isApprovedInsider
                      ? 'from-amber-400 via-emerald-500 to-teal-600'
                      : 'from-amber-400 via-orange-400 to-amber-500'
                  }`}
                />
                <div className="p-6 space-y-5">
                  {!isApprovedInsider && isSelf && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200/90 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
                      <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-extrabold">
                          Your Founding Thailand Insider application is Pending Admin Approval (Visible Only to You)
                        </p>
                        <p className="text-amber-900/85 leading-relaxed">
                          Other members cannot see this section yet. Once a Refirely Admin verifies and approves your application, only the non-sensitive preview below and your Public About Me text will appear publicly on your profile &amp; mentor directory.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-900 text-amber-200 text-[11px] font-extrabold uppercase tracking-wider">
                          <span>🇮🇳 → 🇹🇭 India to Thailand Insider</span>
                        </span>
                        {isApprovedInsider ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-[11px] font-bold">
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-700" />
                            <span>LinkedIn &amp; Residency Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
                            <Clock className="w-3.5 h-3.5 text-amber-700" />
                            <span>Pending Admin Review · Private Preview</span>
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight">
                        {isApprovedInsider
                          ? 'Thailand Relocation & Expat Mentor Profile'
                          : 'Pending Thailand Insider Preview (Hidden from Others)'}
                      </h2>
                    </div>

                    {isApprovedInsider && (
                      <BadgePill
                        badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE}
                        size="sm"
                        onClick={() => openBadgeModal('user')}
                      />
                    )}
                  </div>

                  {/* Public Key Facts Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-600" />
                        <span>Thailand Hub</span>
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {insider.thailandNeighborhood}, {insider.thailandCity}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Globe className="w-3 h-3 text-amber-600" />
                        <span>Origin in India</span>
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        From {insider.originCityIndia}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-teal-600" />
                        <span>In Thailand</span>
                      </span>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {formatDurationInThailand(insider.monthsInThailand)}
                      </p>
                      {relocatedMonthLabel && insider.relocatedYear && (
                        <p className="text-[10px] text-slate-500">
                          Since {relocatedMonthLabel} {insider.relocatedYear}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3 space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-indigo-600" />
                        <span>Current Visa</span>
                      </span>
                      <p
                        title={insider.visaType}
                        className="text-xs sm:text-sm font-bold text-slate-900 leading-snug"
                      >
                        {getShortVisaLabel(insider.visaType)}
                      </p>
                    </div>
                  </div>

                  {/* Public Opt-In Current Net Worth Card */}
                  {safePublicNetWorth && (
                    <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/90 px-4 py-3 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Reported Current Net Worth</span>
                      </span>
                      <span className="text-sm font-extrabold text-emerald-950 font-mono">
                        {safePublicNetWorth}
                      </span>
                    </div>
                  )}

                  {/* Public Mentor Note */}
                  {safePublicNote && (
                    <p className="text-sm text-slate-700 leading-relaxed bg-white/80 rounded-xl border border-emerald-100 px-4 py-3">
                      &ldquo;{safePublicNote}&rdquo;
                    </p>
                  )}

                  {/* FIRE Journey & Inspiration */}
                  {(safeFireJourney || safeInspiration) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {safeFireJourney && (
                        <div className="rounded-xl bg-white/85 border border-teal-200/80 p-3.5 space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-teal-600" />
                            <span>FIRE Journey</span>
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {safeFireJourney}
                          </p>
                        </div>
                      )}
                      {safeInspiration && (
                        <div className="rounded-xl bg-white/85 border border-sky-200/80 p-3.5 space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 text-sky-600" />
                            <span>What Inspired the Move</span>
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {safeInspiration}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Expertise Topics & Languages */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {insider.expertiseTopics?.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          <span>Can Help You With</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {insider.expertiseTopics.map(topic => (
                            <span
                              key={topic}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/90 text-emerald-950 text-xs font-semibold"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {insider.languagesSpoken?.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <Languages className="w-3.5 h-3.5 text-teal-600" />
                          <span>Call Languages</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {insider.languagesSpoken.map(lang => (
                            <span
                              key={lang}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-semibold"
                            >
                              {lang}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Footer: Book Call (for approved mentors viewed by others) + Safe Public Social Link */}
                  <div className="pt-3 border-t border-emerald-100/90 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isApprovedInsider && !isSelf && (
                        <button
                          type="button"
                          onClick={handleOpenBookingFromProfile}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 hover:from-emerald-800 hover:to-teal-900 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-900/15 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 cursor-pointer"
                        >
                          <Video className="w-4 h-4 text-amber-300" />
                          <span>Book 30-Min Reality Check Call (₹1,999)</span>
                        </button>
                      )}
                      {safePublicSocialUrl && (
                        <a
                          href={safePublicSocialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Public Social Channel</span>
                        </a>
                      )}
                    </div>

                    {isSelf && (
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Legal name, email, WhatsApp, proof &amp; payout stay private.</span>
                      </span>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* About & Story */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight">
                About {firstName}
              </h2>
              <span className="text-xs font-medium text-slate-500">{roleMeta.tagline}</span>
            </div>

            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              {sanitizePublicBio(profile.aboutMe) ? (
                <p>{sanitizePublicBio(profile.aboutMe)}</p>
              ) : sanitizePublicBio(profile.bio) ? (
                <p>{sanitizePublicBio(profile.bio)}</p>
              ) : (
                <p className="text-slate-500 italic">
                  {firstName} is part of the ReFirely international relocation &amp; FIRE community.
                </p>
              )}
              {sanitizePublicBio(profile.aboutMe) &&
                sanitizePublicBio(profile.bio) &&
                sanitizePublicBio(profile.aboutMe) !== sanitizePublicBio(profile.bio) && (
                  <p className="text-slate-600 text-xs sm:text-sm pt-2 border-t border-slate-100">
                    {sanitizePublicBio(profile.bio)}
                  </p>
                )}
            </div>
          </section>

          {/* Direct Message / Connect Panel */}
          {!isSelf && (
            <section
              ref={messageBoxRef}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight">
                    Connect with {firstName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {communityRole === 'agency'
                      ? 'Ask about visa eligibility, relocation timelines, fees, or neighborhood options.'
                      : communityRole === 'mentor'
                      ? 'Ask for local insights on neighborhoods, healthcare, residency paperwork, or meet for coffee.'
                      : 'Compare scouting notes, swap FIRE plans, or coordinate a coffee/coworking meetup.'}
                  </p>
                </div>
                {existingDmThread && isAuthenticated && currentUserId !== 'guest' && (
                  <button
                    type="button"
                    onClick={handleOpenFullMessenger}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline cursor-pointer"
                  >
                    View conversation →
                  </button>
                )}
              </div>

              {isAuthenticated && currentUserId !== 'guest' ? (
                <>
                  {messageSentNotice && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Message sent to {profile.name}!</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenFullMessenger}
                        className="underline font-bold text-emerald-800 cursor-pointer"
                      >
                        Open Inbox
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSendDirectMessage} className="space-y-3">
                    <textarea
                      rows={3}
                      placeholder={
                        activeSocialToggles.some(t => t.key === 'openToCoffeeCoworking')
                          ? `Hi ${firstName}! I saw you're open to coffee/coworking in ${profile.residingCountry || profile.originCountry} — would love to connect...`
                          : `Hi ${firstName}! I'd love to ask a quick question about ${profile.residingCountry || profile.targetCountry}...`
                      }
                      value={quickMessage}
                      onChange={e => setQuickMessage(e.target.value)}
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 transition-colors"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] text-slate-400">
                        Delivered directly to {firstName}&apos;s private ReFirely inbox.
                      </span>
                      <button
                        type="submit"
                        disabled={!quickMessage.trim()}
                        className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">
                      Join free to message {firstName} directly
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Create your free ReFirely profile in under a minute to message mentors, explorers, and agencies — and share your own availability.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openAuthModal('signup')}
                      className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Join Free</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Countries Visited & Scouting Log */}
          <section className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-600" />
                <span>Countries Visited &amp; On-the-Ground Notes ({visitedCountries.length})</span>
              </h2>
              {isSelf && (
                <button
                  type="button"
                  onClick={() => openEditProfile('travel')}
                  className="text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  + Add Country
                </button>
              )}
            </div>

            {visitedCountries.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">
                No countries logged in this member&apos;s travel journal yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {visitedCountries.map(entry => (
                  <div
                    key={entry.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl shrink-0">
                          {entry.flag || getWorldCountryFlag(entry.countryName)}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {entry.countryName}
                          </h3>
                          <p className="text-[11px] text-slate-500">
                            {entry.yearVisited}
                            {entry.duration ? ` · ${entry.duration}` : ''} · {entry.purpose}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                        {Array.from({ length: Math.max(1, Math.min(5, entry.rating || 5)) }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>

                    {entry.favoriteSpotOrMemory && (
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">Highlight:</strong> {entry.favoriteSpotOrMemory}
                      </p>
                    )}
                    {entry.notes && (
                      <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-200/60 pt-2">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Community Posts & Hosted Meetups */}
          {(memberThreads.length > 0 || memberMeetups.length > 0) && (
            <section className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4 shadow-2xs">
              <h2 className="font-display text-lg font-bold text-slate-900 tracking-tight">
                Community Activity
              </h2>

              <div className="space-y-3">
                {memberMeetups.map(meetup => (
                  <div
                    key={meetup.id}
                    className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        Hosted Meetup · {meetup.city}, {meetup.countryName}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{meetup.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {meetup.date} · {meetup.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCurrentView('meetups')}
                      className="text-xs font-semibold text-amber-900 hover:underline shrink-0 cursor-pointer"
                    >
                      View Meetup →
                    </button>
                  </div>
                ))}

                {memberThreads.map(thread => (
                  <div
                    key={thread.id}
                    className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-1"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                      {thread.category} · {thread.countryName}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{thread.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{thread.content}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Social & Meetup Availability Checklist */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Social &amp; Meetup Status
              </h3>
              {isSelf && (
                <button
                  type="button"
                  onClick={() => openEditProfile('about')}
                  className="text-[11px] font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  Edit
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {SOCIAL_TOGGLE_META.map(toggle => {
                const isOn = Boolean(profile.socialToggles?.[toggle.key]);
                // Only display opt-in dating toggle if enabled OR if viewing own profile
                if (toggle.key === 'openToDatingPartner' && !isOn && !isSelf) {
                  return null;
                }
                const Icon =
                  toggle.key === 'inTownThisWeek'
                    ? MapPin
                    : toggle.key === 'openToCoffeeCoworking'
                    ? Coffee
                    : Heart;
                return (
                  <div
                    key={toggle.key}
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                      isOn ? toggle.pillClass : 'bg-slate-50 border-slate-200/70 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-snug">{toggle.label}</div>
                      <div className="text-[11px] opacity-85 mt-0.5">
                        {isOn ? 'Active — feel free to reach out' : 'Not currently enabled'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Profile Snapshot Key-Value Facts */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3 shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Member Snapshot
            </h3>
            <dl className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Role</dt>
                <dd className="font-semibold text-slate-900 text-right">{roleMeta.shortLabel}</dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Currently Based</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {getWorldCountryFlag(profile.residingCountry || profile.originCountry)}{' '}
                  {residingLocation}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Target Haven</dt>
                <dd className="font-semibold text-teal-800 text-right">
                  {getWorldCountryFlag(profile.targetCountry)} {profile.targetCountry}
                </dd>
              </div>
              <div className="py-2 flex items-center justify-between gap-2">
                <dt className="text-slate-500">Preferred Climate</dt>
                <dd className="font-semibold text-slate-900 text-right">
                  {profile.preferredClimate || 'Mediterranean'}
                </dd>
              </div>
              {memberAccount.createdAt && (
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="text-slate-500 inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Member Since</span>
                  </dt>
                  <dd className="font-mono font-medium text-slate-700">
                    {memberAccount.createdAt.slice(0, 7)}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Earned Honors & Badges */}
          {earnedBadges.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  <span>Honors &amp; Badges ({earnedBadges.length})</span>
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {earnedBadges.map(badge => (
                  <BadgePill
                    key={badge.tierId}
                    badge={badge}
                    size="sm"
                    onClick={() => openBadgeModal(badge.category)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Languages & Interests */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-2xs">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-indigo-500" />
                <span>Languages Spoken</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {languagesKnown.length === 0 ? (
                  <span className="text-xs text-slate-600">English</span>
                ) : (
                  languagesKnown.map(lang => (
                    <span
                      key={lang.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-medium"
                    >
                      {lang.language}{' '}
                      <span className="text-slate-500">({lang.proficiency})</span>
                    </span>
                  ))
                )}
              </div>
            </div>

            {interests.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>Interests</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {interests.map(interest => (
                    <span
                      key={interest}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Share Profile Card */}
          <div className="bg-gradient-to-br from-teal-700 via-indigo-700 to-violet-700 text-white rounded-2xl p-5 space-y-3 shadow-md shadow-indigo-950/15">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
                <ShieldCheck className="w-4 h-4 text-teal-300" />
                <span>{canShareOwnProfile ? 'Share My Profile' : `Share ${firstName}'s Profile`}</span>
              </div>
              <img
                src="/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg"
                alt="ReFIREly"
                className="w-7 h-7 rounded-lg object-cover border border-white/25 bg-white"
              />
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/15 border border-white/20 font-mono text-[11px] text-white truncate select-all">
              {shareUrl}
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setShowShareCardModal(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-xs font-extrabold transition-all inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                <span>Share Profile Card (Avatar + Logo)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs font-extrabold transition-all inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied to Clipboard!' : canShareOwnProfile ? 'Copy My Profile Link' : 'Copy Profile Link'}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Shareable Profile Card Modal (Avatar + Info + ReFIREly Logo) */}
      <ProfileShareCardModal
        isOpen={showShareCardModal}
        onClose={() => setShowShareCardModal(false)}
        memberAccount={memberAccount}
        shareUrl={shareUrl}
      />

      {/* Mentor Booking Modal (Strictly hides mentor personal WhatsApp & email) */}
      <MentorBookingModal
        mentor={bookingMentor}
        onClose={() => setBookingMentor(null)}
      />
    </div>
  );
};
