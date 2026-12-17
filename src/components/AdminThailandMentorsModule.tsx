import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  ExternalLink,
  RefreshCw,
  Linkedin,
  Video,
  FileCheck2,
  MapPin,
  Calendar,
  PhoneCall,
  IndianRupee,
  Loader2,
  Eye,
  X,
  AlertCircle,
  ShieldCheck,
  Clock,
  Globe,
  Trash2,
  Lock,
  FileText,
  MessageSquare,
  User,
  Smartphone,
  EyeOff,
  Power,
  TrendingUp,
  Lightbulb,
  Wallet,
} from 'lucide-react';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  deleteField,
  arrayUnion,
  arrayRemove,
  orderBy,
  query,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import {
  KnownLanguage,
  MentorApplication,
  MentorBooking,
  PublicThailandMentor,
  PublicThailandInsiderProfile,
  MentorApplicationStatus,
  UserAccount,
} from '../types';
import {
  MONTH_OPTIONS,
  sanitizeSafeExternalUrl,
  isSafeImageSrc,
  formatDurationInThailand,
  FOUNDING_THAILAND_INSIDER_EARNED_BADGE,
} from '../data/thailandMentors';
import { BadgePill } from './BadgePill';
import { formatThailandE164 } from '../utils/thailandPhoneAuth';

interface AdminThailandMentorsModuleProps {
  onPendingCountChange?: (pendingCount: number) => void;
}

export const AdminThailandMentorsModule: React.FC<AdminThailandMentorsModuleProps> = ({
  onPendingCountChange,
}) => {
  const {
    registeredAccounts,
    userProfile,
    adminUpdateUserAccount,
    thailandMentorsEnabled,
    updateThailandMentorsEnabled,
    setCurrentView,
  } = useApp();

  const [subView, setSubView] = useState<'applications' | 'bookings'>('applications');
  const [statusFilter, setStatusFilter] = useState<MentorApplicationStatus | 'all'>('pending');
  const [applications, setApplications] = useState<MentorApplication[]>([]);
  const [bookings, setBookings] = useState<MentorBooking[]>([]);
  const [publishedMentors, setPublishedMentors] = useState<PublicThailandMentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingFeature, setTogglingFeature] = useState(false);
  const [purgingTestData, setPurgingTestData] = useState(false);
  const [confirmPurgeAll, setConfirmPurgeAll] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [proofModalImage, setProofModalImage] = useState<{ src: string; name: string } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [appsSnap, bookingsSnap, mentorsSnap] = await Promise.all([
        getDocs(query(collection(db, 'mentorApplications'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(db, 'mentorBookings'), orderBy('createdAt', 'desc'))),
        getDocs(collection(db, 'thailandMentors')),
      ]);

      const apps: MentorApplication[] = [];
      appsSnap.forEach(d => {
        apps.push({ ...(d.data() as MentorApplication), id: d.id });
      });

      const bks: MentorBooking[] = [];
      bookingsSnap.forEach(d => {
        bks.push({ ...(d.data() as MentorBooking), id: d.id });
      });

      const liveMentors: PublicThailandMentor[] = [];
      mentorsSnap.forEach(d => {
        liveMentors.push({ ...(d.data() as PublicThailandMentor), id: d.id });
      });

      setApplications(apps);
      setBookings(bks);
      setPublishedMentors(liveMentors);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load mentor applications. Make sure you are signed in with a verified Admin Google account.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = useMemo(
    () => ({
      pending: applications.filter(a => a.status === 'pending').length,
      approved: applications.filter(a => a.status === 'approved').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      bookingsNew: bookings.filter(b => b.status === 'new').length,
    }),
    [applications, bookings]
  );

  useEffect(() => {
    if (!loading && onPendingCountChange) {
      onPendingCountChange(counts.pending);
    }
  }, [loading, counts.pending, onPendingCountChange]);

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'all') return applications;
    return applications.filter(a => a.status === statusFilter);
  }, [applications, statusFilter]);

  // Detect any user profiles that still carry a thailandInsiderProfile referencing
  // an applicationId that no longer exists in mentorApplications (e.g., previously deleted).
  const orphanedProfiles = useMemo(() => {
    if (loading) return [];
    const existingAppIds = new Set(applications.map(a => a.id));
    return registeredAccounts.filter(acc => {
      const insider = acc.profile?.thailandInsiderProfile;
      if (!insider?.applicationId) return false;
      return !existingAppIds.has(insider.applicationId);
    });
  }, [loading, applications, registeredAccounts]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 5000);
  };

  /**
   * Removes thailandInsiderProfile (and if approved, mentor status, public card & badge)
   * from Firestore (`users`, `savedAccounts`, `thailandMentors`, `users/{uid}/badges`)
   * AND immediately updates live AppContext state.
   */
  const clearUserThailandInsiderData = async (params: {
    applicantUserId?: string;
    email?: string;
    applicationId?: string;
    matchedAccount?: UserAccount;
    revokeMentorRole: boolean;
  }) => {
    const nowIso = new Date().toISOString();
    const matchedAccount =
      params.matchedAccount ||
      registeredAccounts.find(
        acc =>
          (params.applicantUserId &&
            (acc.id === params.applicantUserId || acc.profile?.id === params.applicantUserId)) ||
          (params.email && acc.email?.toLowerCase() === params.email.toLowerCase())
      );

    // 1. Delete published public mentor card in /thailandMentors/{mentorId} if it exists
    if (params.applicationId) {
      const mentorId = `mentor_${params.applicationId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
      await deleteDoc(doc(db, 'thailandMentors', mentorId)).catch(() => {});
    }

    // 2. Collect every candidate user doc ID (Firebase UID + custom account ID)
    const candidateUserIds = Array.from(
      new Set(
        [params.applicantUserId, matchedAccount?.id, matchedAccount?.profile?.id].filter(
          (id): id is string => Boolean(id && /^[a-zA-Z0-9_-]+$/.test(id))
        )
      )
    );

    for (const uid of candidateUserIds) {
      await updateDoc(doc(db, 'users', uid), {
        thailandInsiderProfile: deleteField(),
        ...(params.revokeMentorRole
          ? {
              isVerifiedMentor: false,
              communityRole: 'explorer',
              memberRole: 'explorer',
              corridor: deleteField(),
              badges: arrayRemove('founding_thailand_insider'),
              awardedBadgeIds: arrayRemove('founding_thailand_insider'),
            }
          : {}),
        updatedAt: nowIso,
      }).catch(() => {});

      if (params.revokeMentorRole) {
        await deleteDoc(doc(db, 'users', uid, 'badges', 'founding_thailand_insider')).catch(() => {});
      }
    }

    // 3. Clean up /savedAccounts/{accountId}, nested /users/{uid}/savedAccounts/{accountId}, and AppContext
    if (matchedAccount) {
      const cleanedProfile = { ...matchedAccount.profile };
      delete cleanedProfile.thailandInsiderProfile;
      if (params.revokeMentorRole) {
        cleanedProfile.isVerifiedMentor = false;
        cleanedProfile.communityRole = 'explorer';
        cleanedProfile.memberRole = 'explorer';
        delete cleanedProfile.corridor;
        if (Array.isArray(cleanedProfile.awardedBadgeIds)) {
          cleanedProfile.awardedBadgeIds = cleanedProfile.awardedBadgeIds.filter(
            id => id !== 'founding_thailand_insider'
          );
        }
        if (Array.isArray(cleanedProfile.badges)) {
          cleanedProfile.badges = cleanedProfile.badges.filter(b =>
            typeof b === 'string'
              ? b !== 'founding_thailand_insider'
              : b.id !== 'founding_thailand_insider'
          );
        }
      }

      // First update AppContext + savedAccounts
      await adminUpdateUserAccount({
        ...matchedAccount,
        profile: cleanedProfile,
      });

      // Then explicitly delete nested Firestore fields so deep-merge never leaves stale keys
      await updateDoc(doc(db, 'savedAccounts', matchedAccount.id), {
        'profile.thailandInsiderProfile': deleteField(),
        ...(params.revokeMentorRole ? { 'profile.corridor': deleteField() } : {}),
        updatedAt: nowIso,
      }).catch(() => {});

      for (const uid of candidateUserIds) {
        await updateDoc(doc(db, 'users', uid, 'savedAccounts', matchedAccount.id), {
          'profile.thailandInsiderProfile': deleteField(),
          ...(params.revokeMentorRole ? { 'profile.corridor': deleteField() } : {}),
          updatedAt: nowIso,
        }).catch(() => {});
      }
    }
  };

  const handleApproveApplication = async (app: MentorApplication) => {
    setProcessingId(app.id);
    setError(null);
    const nowIso = new Date().toISOString();
    const reviewer = auth.currentUser?.email || userProfile.email || 'admin';

    try {
      // 1. Update mentorApplications status -> approved
      await updateDoc(doc(db, 'mentorApplications', app.id), {
        status: 'approved',
        reviewedBy: reviewer,
        reviewedAt: nowIso,
        updatedAt: nowIso,
      });

      // 2. Locate matching user account (by applicantUserId or email) and award Founding Thailand Insider badge + role
      const matchedAccount = registeredAccounts.find(
        acc =>
          (app.applicantUserId && (acc.id === app.applicantUserId || acc.profile?.id === app.applicantUserId)) ||
          acc.email?.toLowerCase() === app.email.toLowerCase()
      );
      const targetUserId = app.applicantUserId || matchedAccount?.id;

      if (targetUserId && /^[a-zA-Z0-9_-]+$/.test(targetUserId)) {
        // Strictly non-sensitive public profile block for the member's public profile page.
        // ONLY includes the Public About Me (`app.bio`) — NEVER `app.adminMessage` or private fields.
        const approvedPublicInsiderProfile: PublicThailandInsiderProfile = {
          applicationId: app.id,
          corridor: 'india-thailand',
          displayName: app.displayName,
          headshotUrl: app.headshotUrl,
          thailandCity: app.thailandCity,
          thailandNeighborhood: app.thailandNeighborhood,
          originCityIndia: app.originCityIndia,
          relocatedMonth: app.relocatedMonth,
          relocatedYear: app.relocatedYear,
          monthsInThailand: app.monthsInThailand,
          visaType: app.visaType,
          expertiseTopics: app.expertiseTopics,
          languagesSpoken: app.languagesSpoken,
          ...(app.bio ? { shortBio: app.bio } : {}),
          ...(app.fireJourney ? { fireJourney: app.fireJourney } : {}),
          ...(app.inspiration ? { inspiration: app.inspiration } : {}),
          keepNetWorthPrivate: app.keepNetWorthPrivate ?? true,
          ...(app.keepNetWorthPrivate === false && app.currentNetWorth?.trim()
            ? { currentNetWorth: app.currentNetWorth.trim() }
            : {}),
          ...(app.socialUrl ? { socialUrl: app.socialUrl } : {}),
          verificationStatus: 'approved',
          submittedAt: app.createdAt || nowIso,
          verifiedAt: nowIso,
        };

        const existingLanguages: KnownLanguage[] = Array.isArray(matchedAccount?.profile?.languagesKnown)
          ? matchedAccount.profile.languagesKnown
          : [];
        const existingLangLower = new Set(existingLanguages.map(l => l.language.toLowerCase()));
        const mergedLanguages: KnownLanguage[] = [
          ...existingLanguages,
          ...(app.languagesSpoken || [])
            .filter(lang => !existingLangLower.has(lang.toLowerCase()))
            .map(lang => ({
              id: `lang-th-${lang.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
              language: lang,
              proficiency: 'Fluent' as const,
            })),
        ];

        const publicHubText = `${app.thailandNeighborhood}, ${app.thailandCity}`;

        // Update users/{userId} — publish public mentor info ONLY on approval
        await setDoc(
          doc(db, 'users', targetUserId),
          {
            id: targetUserId,
            name: app.displayName || matchedAccount?.name || 'Thailand Insider',
            email: matchedAccount?.email || app.email,
            ...(isSafeImageSrc(app.headshotUrl) ? { avatarUrl: app.headshotUrl } : {}),
            originCountry: 'India',
            residingCountry: 'Thailand',
            originCity: publicHubText,
            languagesKnown: mergedLanguages,
            ...(app.bio ? { bio: app.bio } : {}),
            role: matchedAccount?.profile?.role || 'member',
            communityRole: 'mentor',
            memberRole: 'expat_mentor',
            corridor: 'india-thailand',
            isVerifiedMentor: true,
            badges: arrayUnion('founding_thailand_insider'),
            awardedBadgeIds: arrayUnion('founding_thailand_insider'),
            thailandInsiderProfile: approvedPublicInsiderProfile,
            updatedAt: nowIso,
          },
          { merge: true }
        );

        // Write users/{userId}/badges/founding_thailand_insider subcollection record
        await setDoc(doc(db, 'users', targetUserId, 'badges', 'founding_thailand_insider'), {
          id: 'founding_thailand_insider',
          title: 'Founding Thailand Insider',
          description:
            'Verified Indian expat mentor living in Thailand helping fellow explorers relocate and FIRE.',
          corridor: 'india-thailand',
          awardedBy: reviewer,
          awardedAt: nowIso,
        });

        // Sync savedAccounts/{accountId} if it exists
        if (matchedAccount) {
          const existingBadges = Array.isArray(matchedAccount.profile?.awardedBadgeIds)
            ? matchedAccount.profile.awardedBadgeIds
            : [];
          const mergedBadgeIds = Array.from(new Set([...existingBadges, 'founding_thailand_insider']));
          const updatedAccountForSync: UserAccount = {
            ...matchedAccount,
            name: app.displayName || matchedAccount.name,
            profile: {
              ...matchedAccount.profile,
              name: app.displayName || matchedAccount.profile.name,
              ...(isSafeImageSrc(app.headshotUrl) ? { avatarUrl: app.headshotUrl } : {}),
              originCountry: 'India',
              residingCountry: 'Thailand',
              originCity: publicHubText,
              languagesKnown: mergedLanguages,
              ...(app.bio ? { bio: app.bio } : {}),
              communityRole: 'mentor',
              memberRole: 'expat_mentor',
              corridor: 'india-thailand',
              isVerifiedMentor: true,
              awardedBadgeIds: mergedBadgeIds,
              thailandInsiderProfile: approvedPublicInsiderProfile,
            },
          };
          await adminUpdateUserAccount(updatedAccountForSync);
        }
      }

      // 3. Publish strictly PUBLIC-SAFE mentor card to thailandMentors/{mentorId}
      // Explicitly omit privateWhatsApp, email, payoutPreference, residencyProofUrl, fullLegalName, adminMessage
      const mentorId = `mentor_${app.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
      const publicMentorDoc: PublicThailandMentor = {
        id: mentorId,
        ...(targetUserId ? { userId: targetUserId } : {}),
        applicationId: app.id,
        displayName: app.displayName,
        headshotUrl: app.headshotUrl,
        thailandCity: app.thailandCity,
        thailandNeighborhood: app.thailandNeighborhood,
        originCityIndia: app.originCityIndia,
        relocatedMonth: app.relocatedMonth,
        relocatedYear: app.relocatedYear,
        monthsInThailand: app.monthsInThailand,
        visaType: app.visaType,
        expertiseTopics: app.expertiseTopics,
        languagesSpoken: app.languagesSpoken,
        corridor: 'india-thailand',
        isVerifiedMentor: true,
        linkedinVerified: true,
        residencyVerified: true,
        badges: ['founding_thailand_insider'],
        ...(app.bio ? { shortBio: app.bio } : {}),
        ...(app.fireJourney ? { fireJourney: app.fireJourney } : {}),
        ...(app.inspiration ? { inspiration: app.inspiration } : {}),
        keepNetWorthPrivate: app.keepNetWorthPrivate ?? true,
        ...(app.keepNetWorthPrivate === false && app.currentNetWorth?.trim()
          ? { currentNetWorth: app.currentNetWorth.trim() }
          : {}),
        callPriceINR: 1999,
        callDurationMinutes: 30,
        publishedAt: nowIso,
        updatedAt: nowIso,
      };

      await setDoc(doc(db, 'thailandMentors', mentorId), publicMentorDoc);

      setApplications(prev =>
        prev.map(item =>
          item.id === app.id
            ? { ...item, status: 'approved', reviewedBy: reviewer, reviewedAt: nowIso }
            : item
        )
      );
      showToast(`Approved ${app.displayName}, awarded Founding Thailand Insider badge, and published mentor card.`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `mentorApplications/${app.id}`);
      } catch {
        // displayed below
      }
      setError('Approval failed. Please verify you are signed in with a verified Admin email.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectApplication = async (app: MentorApplication) => {
    setProcessingId(app.id);
    setError(null);
    const nowIso = new Date().toISOString();
    const reviewer = auth.currentUser?.email || userProfile.email || 'admin';

    try {
      await updateDoc(doc(db, 'mentorApplications', app.id), {
        status: 'rejected',
        reviewedBy: reviewer,
        reviewedAt: nowIso,
        updatedAt: nowIso,
      });

      // Remove pending/approved Thailand Insider card from the applicant's profile
      await clearUserThailandInsiderData({
        applicantUserId: app.applicantUserId,
        email: app.email,
        applicationId: app.id,
        revokeMentorRole: app.status === 'approved',
      });

      setApplications(prev =>
        prev.map(item =>
          item.id === app.id
            ? { ...item, status: 'rejected', reviewedBy: reviewer, reviewedAt: nowIso }
            : item
        )
      );
      showToast(`Marked ${app.displayName}'s application as rejected and removed it from their profile.`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `mentorApplications/${app.id}`);
      } catch {
        // displayed below
      }
      setError('Could not reject application. Check admin authentication.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteApplication = async (app: MentorApplication) => {
    setProcessingId(app.id);
    setError(null);
    try {
      await deleteDoc(doc(db, 'mentorApplications', app.id));

      // Also clean up the linked thailandInsiderProfile, public mentor card, and mentor badge from the user's profile
      await clearUserThailandInsiderData({
        applicantUserId: app.applicantUserId,
        email: app.email,
        applicationId: app.id,
        revokeMentorRole: app.status === 'approved',
      });

      setApplications(prev => prev.filter(item => item.id !== app.id));
      setConfirmDeleteId(null);
      showToast(`Deleted mentor application for ${app.displayName} and removed it from their user profile.`);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `mentorApplications/${app.id}`);
      } catch {
        // displayed below
      }
      setError('Could not delete application. Please verify you are signed in with a verified Admin email.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleCleanOrphanedProfile = async (acc: UserAccount) => {
    setProcessingId(acc.id);
    setError(null);
    try {
      const insider = acc.profile?.thailandInsiderProfile;
      await clearUserThailandInsiderData({
        applicantUserId: acc.id,
        email: acc.email,
        applicationId: insider?.applicationId,
        matchedAccount: acc,
        revokeMentorRole: Boolean(acc.profile?.isVerifiedMentor || insider?.verificationStatus === 'approved'),
      });
      showToast(`Removed stale Thailand Insider application data from ${acc.name}'s profile.`);
    } catch {
      setError(`Could not clean up stale profile data for ${acc.name}.`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdateBookingStatus = async (booking: MentorBooking, nextStatus: MentorBooking['status']) => {
    setProcessingId(booking.id);
    const nowIso = new Date().toISOString();
    try {
      await updateDoc(doc(db, 'mentorBookings', booking.id), {
        status: nextStatus,
        updatedAt: nowIso,
      });
      setBookings(prev =>
        prev.map(b => (b.id === booking.id ? { ...b, status: nextStatus, updatedAt: nowIso } : b))
      );
      showToast(`Booking ${booking.id} marked as ${nextStatus}.`);
    } catch {
      setError('Could not update booking status.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleLiveFeature = async () => {
    setTogglingFeature(true);
    setError(null);
    const nextEnabled = !thailandMentorsEnabled;
    const res = await updateThailandMentorsEnabled(nextEnabled);
    setTogglingFeature(false);
    if (res.success) {
      showToast(
        nextEnabled
          ? 'Founding Thailand Insiders is now LIVE across Refirely.com (banners, /become-a-mentor, directory, and badge are visible).'
          : 'Founding Thailand Insiders is now ON HOLD and completely hidden from live visitors. Your code & saved data remain ready whenever you re-enable.'
      );
    } else {
      setError(res.error || 'Could not update live visibility setting. Ensure you are signed in with your Admin Google account.');
    }
  };

  const handlePurgeAllTestMentorData = async () => {
    setPurgingTestData(true);
    setError(null);
    try {
      // 1. Delete all mentorApplications docs & clear linked user profiles
      for (const app of applications) {
        await deleteDoc(doc(db, 'mentorApplications', app.id)).catch(() => {});
        await clearUserThailandInsiderData({
          applicantUserId: app.applicantUserId,
          email: app.email,
          applicationId: app.id,
          revokeMentorRole: true,
        });
      }
      // 2. Delete all published /thailandMentors docs
      for (const m of publishedMentors) {
        await deleteDoc(doc(db, 'thailandMentors', m.id)).catch(() => {});
        if (m.userId) {
          await clearUserThailandInsiderData({
            applicantUserId: m.userId,
            applicationId: m.applicationId,
            revokeMentorRole: true,
          });
        }
      }
      // 3. Delete all test /mentorBookings docs
      for (const bk of bookings) {
        await deleteDoc(doc(db, 'mentorBookings', bk.id)).catch(() => {});
      }
      // 4. Clean any lingering thailandInsiderProfile on registered accounts
      for (const acc of registeredAccounts) {
        if (acc.profile?.thailandInsiderProfile || acc.profile?.isVerifiedMentor) {
          await clearUserThailandInsiderData({
            applicantUserId: acc.id,
            email: acc.email,
            applicationId: acc.profile?.thailandInsiderProfile?.applicationId,
            matchedAccount: acc,
            revokeMentorRole: true,
          });
        }
      }

      setApplications([]);
      setBookings([]);
      setPublishedMentors([]);
      setConfirmPurgeAll(false);
      showToast('All Thailand mentor test applications, published test mentor cards, bookings, and profile tags have been cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear test mentor data.');
    } finally {
      setPurgingTestData(false);
    }
  };

  const totalLiveRecords = applications.length + publishedMentors.length + bookings.length;

  return (
    <div className="space-y-6">
      {/* Master Live Visibility Control Card */}
      <div
        className={`rounded-3xl border p-5 sm:p-6 shadow-xs transition-all ${
          thailandMentorsEnabled
            ? 'border-emerald-300 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/40'
            : 'border-amber-300/90 bg-gradient-to-br from-amber-50/75 via-white to-slate-50/80'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${
                  thailandMentorsEnabled
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-amber-100 text-amber-950 border-amber-300'
                }`}
              >
                {thailandMentorsEnabled ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Live on Website</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                    <span>On Hold · Hidden from Live Website</span>
                  </>
                )}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Synced globally via Firestore (/platformSettings/features)
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Thailand Insiders &amp; Expat Mentors Feature Control
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {thailandMentorsEnabled
                ? 'Public visitors currently see the Founding Thailand Insider banners, /become-a-mentor SMS OTP intake form, /country/thailand mentor directory, /expats filter pill, profile Insider cards, and Founding Thailand Insider badge.'
                : 'Everything related to Thailand Insiders & Mentors (all site-wide banners, /become-a-mentor page, /country/thailand directory, /expats filter pill, profile cards, and badge) is completely hidden from live visitors. Re-enable anytime in 1 click without rebuilding anything.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={togglingFeature}
              onClick={handleToggleLiveFeature}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer disabled:opacity-50 ${
                thailandMentorsEnabled
                  ? 'bg-slate-900 hover:bg-amber-800 text-white'
                  : 'bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 text-white shadow-emerald-900/15'
              }`}
            >
              {togglingFeature ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Power className="w-4 h-4" />
              )}
              <span>
                {togglingFeature
                  ? 'Saving...'
                  : thailandMentorsEnabled
                  ? 'Put Feature On Hold (Hide Live)'
                  : 'Enable Feature on Live Website'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('become-a-mentor')}
              className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              title="Preview the /become-a-mentor form as Admin even while on hold"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-700" />
              <span>Preview Form</span>
            </button>
          </div>
        </div>

        {/* Seeded Test Users Removed Confirmation + Optional Firestore Test Record Cleanup */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-[11px] text-slate-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Seeded demo Thailand mentor accounts (<strong>Rohan, Ananya, Vikram, Pim, Arthit, Kanya</strong>) have been permanently removed.
              {totalLiveRecords > 0 && (
                <>
                  {' '}Firestore currently has <strong>{applications.length}</strong> application{applications.length === 1 ? '' : 's'},{' '}
                  <strong>{publishedMentors.length}</strong> published card{publishedMentors.length === 1 ? '' : 's'}, and{' '}
                  <strong>{bookings.length}</strong> booking{bookings.length === 1 ? '' : 's'}.
                </>
              )}
            </span>
          </div>

          {totalLiveRecords > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              {confirmPurgeAll ? (
                <>
                  <button
                    type="button"
                    disabled={purgingTestData}
                    onClick={handlePurgeAllTestMentorData}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    {purgingTestData ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Trash2 className="w-3 h-3" />
                    )}
                    <span>{purgingTestData ? 'Clearing...' : 'Confirm Clear All'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={purgingTestData}
                    onClick={() => setConfirmPurgeAll(false)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-[11px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmPurgeAll(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[11px] font-extrabold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All Test Mentor Records ({totalLiveRecords})</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Thailand Mentor Applications
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
              🇮🇳 → 🇹🇭 Corridor
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Inspect LinkedIn, 20-second intro video, and private residency proof before awarding the Founding Thailand Insider badge.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Sub-view Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubView('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              subView === 'applications'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mentor Applications</span>
            <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-mono">
              {counts.pending} Pending
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              subView === 'bookings'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
            <span>30-Min Call Requests</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-mono">
              {counts.bookingsNew} New
            </span>
          </button>
        </div>

        {subView === 'applications' && (
          <div className="flex items-center gap-1.5">
            {(['pending', 'approved', 'rejected', 'all'] as const).map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold capitalize cursor-pointer transition-all ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
                {st === 'pending' ? ` (${counts.pending})` : ''}
                {st === 'approved' ? ` (${counts.approved})` : ''}
                {st === 'rejected' ? ` (${counts.rejected})` : ''}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notifications */}
      {toast && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Orphaned Profile Cleanup Banner (catches previously deleted applications still lingering on a user's profile) */}
      {!loading && orphanedProfiles.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5 text-xs text-amber-950">
              <p className="font-extrabold">
                {orphanedProfiles.length} user profile{orphanedProfiles.length === 1 ? '' : 's'} still showing a deleted Thailand Mentor application
              </p>
              <p className="text-amber-900/85">
                These profiles have a stale Thailand Insider block from an application that was already deleted earlier. Click below to clear it cleanly from their profile and Firestore.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {orphanedProfiles.map(acc => (
              <div
                key={acc.id}
                className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs"
              >
                <span className="font-bold text-slate-900">{acc.name}</span>
                <span className="text-slate-500 font-mono text-[10px]">
                  ({acc.profile.thailandInsiderProfile?.verificationStatus || 'pending'})
                </span>
                <button
                  type="button"
                  disabled={processingId === acc.id}
                  onClick={() => handleCleanOrphanedProfile(acc)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{processingId === acc.id ? 'Removing...' : 'Remove from Profile'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-16 text-center space-y-2 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-emerald-600" />
          <p className="text-xs font-bold">Loading Thailand corridor records from Firestore...</p>
        </div>
      ) : subView === 'applications' ? (
        filteredApplications.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
            <Award className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-extrabold text-slate-700">
              No {statusFilter === 'all' ? '' : statusFilter} Thailand mentor applications yet
            </p>
            <p className="text-xs text-slate-500">
              Submissions from <code className="font-mono text-emerald-700">/become-a-mentor</code> will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map(app => {
              const safeLinkedin = sanitizeSafeExternalUrl(app.linkedinUrl);
              const safeIntroVideo = sanitizeSafeExternalUrl(app.introVideoUrl);
              const safeSocial = sanitizeSafeExternalUrl(app.socialUrl);
              const proofIsUploadedImage = app.residencyProofUrl?.startsWith('data:image/');
              const safeProofExternal = proofIsUploadedImage
                ? null
                : sanitizeSafeExternalUrl(app.residencyProofUrl);
              const isBusy = processingId === app.id;

              const relocatedMonthName =
                MONTH_OPTIONS.find(m => m.value === app.relocatedMonth)?.label || `Month ${app.relocatedMonth}`;

              return (
                <div
                  key={app.id}
                  className="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden"
                >
                  <div className="p-5 sm:p-6 space-y-5">
                    {/* Applicant Header */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        {isSafeImageSrc(app.headshotUrl) ? (
                          <img
                            src={app.headshotUrl}
                            alt={app.displayName}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400 shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-bold shrink-0">
                            No Photo
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                              {app.displayName}
                            </h3>
                            <span className="text-xs font-semibold text-slate-500">
                              (Legal Name: <strong className="text-slate-700">{app.fullLegalName}</strong>)
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                app.status === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : app.status === 'rejected'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-semibold">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                              <span>
                                {app.thailandNeighborhood}, {app.thailandCity} (From 🇮🇳 {app.originCityIndia})
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                Since {relocatedMonthName} {app.relocatedYear} · {app.monthsInThailand} mos ({formatDurationInThailand(app.monthsInThailand)})
                              </span>
                            </span>
                            <span
                              title={app.visaType}
                              className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold"
                            >
                              {app.visaType}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500 pt-0.5">
                            <span>Email: <strong className="text-slate-800">{app.email}</strong></span>
                            {app.verifiedThailandPhone && (
                              <span className="inline-flex items-center gap-1.5">
                                <Smartphone className="w-3 h-3 text-emerald-600" />
                                <span>
                                  🇹🇭 Thailand Mobile:{' '}
                                  <strong className="text-slate-800">
                                    {formatThailandE164(app.verifiedThailandPhone)}
                                  </strong>
                                </span>
                                {app.phoneVerified && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold">
                                    <CheckCircle2 className="w-2.5 h-2.5" />
                                    <span>SMS OTP Verified</span>
                                  </span>
                                )}
                              </span>
                            )}
                            <span>
                              Private WhatsApp:{' '}
                              {app.whatsappSameAsMobile && app.verifiedThailandPhone ? (
                                <strong className="text-slate-800">
                                  Same as Thailand mobile ({formatThailandE164(app.verifiedThailandPhone)})
                                </strong>
                              ) : (
                                <>
                                  <strong className="text-slate-800">{app.privateWhatsApp}</strong>
                                  {app.whatsappSameAsMobile === false && (
                                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold">
                                      Different from Thai SIM
                                    </span>
                                  )}
                                </>
                              )}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <IndianRupee className="w-3 h-3 text-emerald-600" />
                              <span>Payout: <strong className="text-slate-800">{app.payoutPreference}</strong></span>
                            </span>
                            {app.applicantUserId && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                                <User className="w-3 h-3 text-slate-400" />
                                <span>UID: {app.applicantUserId}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {app.status === 'approved' && (
                        <BadgePill badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE} size="sm" />
                      )}
                    </div>

                    {/* Full Submitted Text Areas: 1) Public About Me & 2) Private Message for Admin */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/45 p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Public &ldquo;About Me, Inspiration &amp; FIRE Journey&rdquo; (Displayed After Approval)</span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-extrabold">
                            Public Bio
                          </span>
                        </div>
                        {app.bio && app.bio.trim() ? (
                          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                            {app.bio}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            Applicant did not enter a public &ldquo;About Me&rdquo; bio.
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                            <span>Private Message for Admin</span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                            <Lock className="w-2.5 h-2.5" />
                            <span>Admin Only</span>
                          </span>
                        </div>
                        {app.adminMessage && app.adminMessage.trim() ? (
                          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                            {app.adminMessage}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            No private message to Admin included.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* FIRE Journey, What Inspired You & Current Net Worth (Admin Review) */}
                    {(app.fireJourney || app.inspiration || app.currentNetWorth) && (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                        <div className="rounded-2xl border border-teal-200/90 bg-teal-50/45 p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-950 flex items-center gap-1.5">
                              <TrendingUp className="w-3.5 h-3.5 text-teal-700" />
                              <span>FIRE Journey</span>
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-900 text-[10px] font-extrabold">
                              Public After Approval
                            </span>
                          </div>
                          {app.fireJourney?.trim() ? (
                            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                              {app.fireJourney}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 italic">Not provided.</p>
                          )}
                        </div>

                        <div className="rounded-2xl border border-sky-200/90 bg-sky-50/45 p-4 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-950 flex items-center gap-1.5">
                              <Lightbulb className="w-3.5 h-3.5 text-sky-700" />
                              <span>What Inspired Them</span>
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 text-[10px] font-extrabold">
                              Public After Approval
                            </span>
                          </div>
                          {app.inspiration?.trim() ? (
                            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                              {app.inspiration}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 italic">Not provided.</p>
                          )}
                        </div>

                        <div
                          className={`rounded-2xl border p-4 space-y-1.5 ${
                            app.keepNetWorthPrivate !== false
                              ? 'border-amber-200/90 bg-amber-50/50'
                              : 'border-emerald-200/90 bg-emerald-50/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                              <Wallet className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Current Net Worth</span>
                            </span>
                            {app.keepNetWorthPrivate !== false ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                                <Lock className="w-2.5 h-2.5" />
                                <span>Private · Admin Only</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-extrabold">
                                <Globe className="w-2.5 h-2.5" />
                                <span>Public Opt-In</span>
                              </span>
                            )}
                          </div>
                          {app.currentNetWorth?.trim() ? (
                            <p className="text-sm font-extrabold text-slate-900 pt-0.5">
                              {app.currentNetWorth}
                            </p>
                          ) : (
                            <p className="text-xs text-slate-400 italic">Not provided.</p>
                          )}
                          <p className="text-[11px] text-slate-500">
                            {app.keepNetWorthPrivate !== false
                              ? 'Applicant opted to keep net worth private — excluded from public profile & directory.'
                              : 'Applicant opted to display net worth publicly upon approval.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Verification Inspection Links */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {safeLinkedin ? (
                        <a
                          href={safeLinkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={safeLinkedin}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Linkedin className="w-4 h-4 text-sky-700" />
                            <span>Inspect LinkedIn</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <div className="px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold">
                          Invalid LinkedIn URL
                        </div>
                      )}

                      {safeIntroVideo ? (
                        <a
                          href={safeIntroVideo}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={safeIntroVideo}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-xs font-extrabold transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Video className="w-4 h-4 text-amber-700" />
                            <span>Watch 20s Intro Video</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <div className="px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold">
                          Invalid Video URL
                        </div>
                      )}

                      {proofIsUploadedImage ? (
                        <button
                          type="button"
                          onClick={() =>
                            setProofModalImage({ src: app.residencyProofUrl, name: app.displayName })
                          }
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-xs font-extrabold transition-colors cursor-pointer"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-emerald-700" />
                            <span>View Residency Proof</span>
                          </span>
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      ) : safeProofExternal ? (
                        <a
                          href={safeProofExternal}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={safeProofExternal}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-xs font-extrabold transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-emerald-700" />
                            <span>Inspect Residency Proof</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <div className="px-3.5 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold">
                          Missing Proof
                        </div>
                      )}

                      {safeSocial ? (
                        <a
                          href={safeSocial}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={safeSocial}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-950 text-xs font-extrabold transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <Globe className="w-4 h-4 text-purple-700" />
                            <span>Instagram / YouTube</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-400 text-xs font-semibold">
                          No optional social link
                        </div>
                      )}
                    </div>

                    {/* Expertise & Languages */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-extrabold text-slate-500 uppercase tracking-wider text-[10px]">
                        Expertise:
                      </span>
                      {app.expertiseTopics.map(t => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold"
                        >
                          {t}
                        </span>
                      ))}
                      <span className="font-extrabold text-slate-500 uppercase tracking-wider text-[10px] ml-2">
                        Languages:
                      </span>
                      <span className="font-bold text-slate-700">
                        {app.languagesSpoken.join(', ')}
                      </span>
                    </div>

                    {/* 1-Click Approval / Rejection / Delete Bar */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-slate-400 font-mono space-y-0.5">
                        <div>
                          App ID: {app.id} · Submitted: {new Date(app.createdAt).toLocaleString()}
                        </div>
                        {app.reviewedAt && (
                          <div className="text-slate-500">
                            Reviewed by {app.reviewedBy || 'admin'} on {new Date(app.reviewedAt).toLocaleString()}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {confirmDeleteId === app.id ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-300">
                            <span className="text-[11px] font-bold text-rose-900">Delete permanently?</span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteApplication(app)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                            >
                              {isBusy ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(app.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-700 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete this application"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        )}

                        {app.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRejectApplication(app)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject Application</span>
                          </button>
                        )}

                        {app.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleApproveApplication(app)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 text-white text-xs font-extrabold shadow-sm transition-all cursor-pointer disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <ShieldCheck className="w-4 h-4 text-amber-300" />
                            )}
                            <span>Approve &amp; Award Founding Thailand Insider Badge</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
          <PhoneCall className="w-8 h-8 mx-auto text-slate-300" />
          <p className="text-sm font-extrabold text-slate-700">No 30-Minute Call Requests Yet</p>
          <p className="text-xs text-slate-500">
            Inquiries submitted via &ldquo;Book 30-Min Reality Check Call (₹1,999)&rdquo; will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {bookings.map(bk => (
            <div
              key={bk.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {bk.requesterName} → {bk.mentorDisplayName}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold font-mono">
                      ₹{bk.priceINR}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold uppercase">
                      {bk.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mentor Hub: {bk.mentorCity} · Timeline: <strong>{bk.targetMoveTimeline}</strong>
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Email: <strong>{bk.requesterEmail}</strong> · WhatsApp: <strong>{bk.requesterWhatsApp}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['new', 'scheduled', 'completed', 'cancelled'] as const).map(st => (
                    <button
                      key={st}
                      type="button"
                      disabled={processingId === bk.id}
                      onClick={() => handleUpdateBookingStatus(bk, st)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer ${
                        bk.status === st
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 space-y-1 text-xs text-slate-700">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Top Questions</span>
                </span>
                {bk.topQuestions.map((q, idx) => (
                  <p key={idx} className="font-medium">
                    {idx + 1}. {q}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Residency Proof Lightbox */}
      {proofModalImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setProofModalImage(null)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="max-w-3xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-extrabold text-slate-900">
                Private Residency Proof — {proofModalImage.name}
              </span>
              <button
                type="button"
                onClick={() => setProofModalImage(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={proofModalImage.src}
                alt={`Residency proof for ${proofModalImage.name}`}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[70vh] rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
