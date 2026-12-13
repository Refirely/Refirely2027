import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  ShieldCheck,
  Upload,
  Lock,
  Globe,
  MapPin,
  Video,
  Linkedin,
  IndianRupee,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  Languages,
  Briefcase,
  Calendar,
  ExternalLink,
  Loader2,
  UserPlus,
  LogIn,
  UserCheck,
  Eye,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { BadgePill } from './BadgePill';
import {
  THAILAND_CITY_OPTIONS,
  INDIAN_ORIGIN_CITIES,
  THAILAND_VISA_TYPES,
  MENTOR_EXPERTISE_TOPICS,
  MENTOR_LANGUAGES,
  MONTH_OPTIONS,
  calculateMonthsInThailand,
  formatDurationInThailand,
  sanitizeSafeExternalUrl,
  isSafeImageSrc,
  compressImageFileToDataUrl,
  FOUNDING_THAILAND_INSIDER_EARNED_BADGE,
} from '../data/thailandMentors';
import {
  MentorApplication,
  PublicThailandInsiderProfile,
  ThailandVisaType,
} from '../types';

export const BecomeMentorPage: React.FC = () => {
  const {
    userProfile,
    currentUserId,
    isAuthenticated,
    firebaseUser,
    openAuthModal,
    updateUserProfile,
    openPublicProfile,
    setCurrentView,
    navigateToCountry,
  } = useApp();

  const isSignedInMember = isAuthenticated && currentUserId !== 'guest';
  const accountEmail = (firebaseUser?.email || userProfile.email || '').trim().toLowerCase();
  const accountName = (userProfile.name || firebaseUser?.displayName || '').trim();

  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = currentYear; y >= 1995; y--) {
      years.push(y);
    }
    return years;
  }, [currentYear]);

  // Form State — all 13 requested fields
  const [fullLegalName, setFullLegalName] = useState(
    isSignedInMember && accountName ? accountName : ''
  );
  const [displayName, setDisplayName] = useState(
    isSignedInMember && accountName ? accountName : ''
  );
  const [privateWhatsApp, setPrivateWhatsApp] = useState('');
  const [headshotUrl, setHeadshotUrl] = useState(
    isSignedInMember && userProfile.avatarUrl ? userProfile.avatarUrl : ''
  );
  const [thailandCity, setThailandCity] = useState('Bangkok');
  const [customThailandCity, setCustomThailandCity] = useState('');
  const [thailandNeighborhood, setThailandNeighborhood] = useState('Sukhumvit');
  const [originCityIndia, setOriginCityIndia] = useState('Hyderabad');
  const [customOriginCityIndia, setCustomOriginCityIndia] = useState('');
  const [relocatedMonth, setRelocatedMonth] = useState<number>(Math.max(1, new Date().getMonth() + 1));
  const [relocatedYear, setRelocatedYear] = useState<number>(currentYear - 1);
  const [visaType, setVisaType] = useState<ThailandVisaType>('Destination Thailand Visa (DTV)');
  const [customVisaType, setCustomVisaType] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [residencyProofUrl, setResidencyProofUrl] = useState('');
  const [expertiseTopics, setExpertiseTopics] = useState<string[]>([
    'DTV / LTR / Non-O Visas & Bank Rules',
    'Condo Rentals & Leases',
  ]);
  const [languagesSpoken, setLanguagesSpoken] = useState<string[]>(['English', 'Hindi']);
  const [payoutPreference, setPayoutPreference] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [adminMessage, setAdminMessage] = useState('');

  const [uploadingHeadshot, setUploadingHeadshot] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApplicationId, setSubmittedApplicationId] = useState<string | null>(null);

  const headshotInputRef = useRef<HTMLInputElement | null>(null);
  const proofInputRef = useRef<HTMLInputElement | null>(null);
  const initializedForUserRef = useRef<string | null>(
    isSignedInMember ? currentUserId : null
  );

  // Sync account-backed defaults once when a user signs in or switches accounts,
  // without clobbering edits the user has made to their editable legal name or display name.
  useEffect(() => {
    if (!isSignedInMember) {
      initializedForUserRef.current = null;
      return;
    }

    if (initializedForUserRef.current !== currentUserId) {
      initializedForUserRef.current = currentUserId;
      if (accountName) {
        setFullLegalName(accountName);
        setDisplayName(userProfile.thailandInsiderProfile?.displayName || accountName);
      }
      if (userProfile.avatarUrl) {
        setHeadshotUrl(userProfile.avatarUrl);
      }
      const existingInsider = userProfile.thailandInsiderProfile;
      if (existingInsider) {
        if (existingInsider.thailandCity) {
          const matchedCity = THAILAND_CITY_OPTIONS.find(
            c => c.city === existingInsider.thailandCity
          );
          if (matchedCity) {
            setThailandCity(matchedCity.city);
          } else {
            setThailandCity('Other');
            setCustomThailandCity(existingInsider.thailandCity);
          }
        }
        if (existingInsider.thailandNeighborhood) {
          setThailandNeighborhood(existingInsider.thailandNeighborhood);
        }
        if (existingInsider.originCityIndia) {
          if (INDIAN_ORIGIN_CITIES.includes(existingInsider.originCityIndia)) {
            setOriginCityIndia(existingInsider.originCityIndia);
          } else {
            setOriginCityIndia('Other');
            setCustomOriginCityIndia(existingInsider.originCityIndia);
          }
        }
        if (existingInsider.relocatedMonth) setRelocatedMonth(existingInsider.relocatedMonth);
        if (existingInsider.relocatedYear) setRelocatedYear(existingInsider.relocatedYear);
        if (existingInsider.visaType) {
          if ((THAILAND_VISA_TYPES as string[]).includes(existingInsider.visaType)) {
            setVisaType(existingInsider.visaType as ThailandVisaType);
          } else {
            setVisaType('Other');
            setCustomVisaType(existingInsider.visaType);
          }
        }
        if (existingInsider.expertiseTopics?.length) {
          setExpertiseTopics(existingInsider.expertiseTopics);
        }
        if (existingInsider.languagesSpoken?.length) {
          setLanguagesSpoken(existingInsider.languagesSpoken);
        }
        if (existingInsider.shortBio) {
          setShortBio(existingInsider.shortBio);
        }
        if (existingInsider.socialUrl) {
          setSocialUrl(existingInsider.socialUrl);
        }
      }
    }
  }, [isSignedInMember, currentUserId, accountName, userProfile]);

  const selectedCityConfig = useMemo(
    () => THAILAND_CITY_OPTIONS.find(c => c.city === thailandCity) || THAILAND_CITY_OPTIONS[0],
    [thailandCity]
  );

  const monthsInThailand = useMemo(
    () => calculateMonthsInThailand(relocatedMonth, relocatedYear),
    [relocatedMonth, relocatedYear]
  );

  const meetsSixMonthRule = monthsInThailand >= 6;

  const toggleExpertise = (topic: string) => {
    setExpertiseTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const toggleLanguage = (lang: string) => {
    setLanguagesSpoken(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const handleCityChange = (nextCity: string) => {
    setThailandCity(nextCity);
    const config = THAILAND_CITY_OPTIONS.find(c => c.city === nextCity);
    if (config && config.suggestedNeighborhoods.length > 0) {
      setThailandNeighborhood(config.suggestedNeighborhoods[0]);
    } else {
      setThailandNeighborhood('');
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    kind: 'headshot' | 'proof'
  ) => {
    if (!file) return;
    setFormError(null);
    if (kind === 'headshot') setUploadingHeadshot(true);
    else setUploadingProof(true);

    try {
      const compressed = await compressImageFileToDataUrl(
        file,
        kind === 'headshot' ? 600 : 960,
        kind === 'headshot' ? 0.8 : 0.72
      );
      if (kind === 'headshot') {
        setHeadshotUrl(compressed);
      } else {
        setResidencyProofUrl(compressed);
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process image file.');
    } finally {
      if (kind === 'headshot') setUploadingHeadshot(false);
      else setUploadingProof(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isSignedInMember) {
      setFormError('Please sign up or log in to your Refirely account before submitting your application.');
      openAuthModal('signup');
      return;
    }

    const resolvedCity =
      thailandCity === 'Other' ? customThailandCity.trim() : thailandCity.trim();
    const resolvedNeighborhood = thailandNeighborhood.trim();
    const resolvedOrigin =
      originCityIndia === 'Other' ? customOriginCityIndia.trim() : originCityIndia.trim();
    const resolvedVisa =
      visaType === 'Other' && customVisaType.trim() ? customVisaType.trim() : visaType;
    const lockedEmail = accountEmail;

    if (fullLegalName.trim().length < 2) {
      setFormError('Please enter your Full Legal Name (matching your uploaded documents) for private admin verification.');
      return;
    }
    if (displayName.trim().length < 2) {
      setFormError('Please enter a Public Display Name to show on your mentor card and profile.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lockedEmail)) {
      setFormError('Your signed-in Refirely account needs a valid email address. Please update your account or re-sign in.');
      return;
    }
    if (privateWhatsApp.trim().length < 7) {
      setFormError('Please enter a valid private WhatsApp number (including country code, e.g. +66 or +91).');
      return;
    }
    if (!isSafeImageSrc(headshotUrl)) {
      setFormError('Please upload a clear headshot photo or provide a valid https:// image URL.');
      return;
    }
    if (!resolvedCity || !resolvedNeighborhood) {
      setFormError('Please specify both your Thailand City and Neighborhood.');
      return;
    }
    if (!resolvedOrigin) {
      setFormError('Please select or enter your Origin City in India.');
      return;
    }
    if (!meetsSixMonthRule) {
      setFormError(
        'Founding Thailand Insiders must have lived in Thailand for at least 6 months so explorers receive seasoned, firsthand advice.'
      );
      return;
    }

    const safeLinkedin = sanitizeSafeExternalUrl(linkedinUrl);
    if (!safeLinkedin || !safeLinkedin.toLowerCase().includes('linkedin.com')) {
      setFormError('Please provide a valid LinkedIn Profile URL (https://linkedin.com/in/...) for verification.');
      return;
    }

    const safeSocial = socialUrl.trim() ? sanitizeSafeExternalUrl(socialUrl) : undefined;
    if (socialUrl.trim() && !safeSocial) {
      setFormError('Please provide a valid https:// URL for your optional Instagram or YouTube link.');
      return;
    }

    const safeIntroVideo = sanitizeSafeExternalUrl(introVideoUrl);
    if (!safeIntroVideo) {
      setFormError('Please provide a valid 20-Second Intro Video URL (Unlisted YouTube, Loom, or Google Drive link).');
      return;
    }

    const proofIsImageData = residencyProofUrl.startsWith('data:image/');
    const safeProofLink = proofIsImageData ? residencyProofUrl : sanitizeSafeExternalUrl(residencyProofUrl);
    if (!safeProofLink) {
      setFormError('Please upload your private residency proof screenshot or paste a valid https:// link.');
      return;
    }

    if (expertiseTopics.length === 0) {
      setFormError('Please select at least one Expertise Topic.');
      return;
    }
    if (languagesSpoken.length === 0) {
      setFormError('Please select at least one Language Spoken.');
      return;
    }
    if (payoutPreference.trim().length < 3) {
      setFormError('Please enter your Indian UPI ID or Wise Email for the 75% (₹1,500) call payout split.');
      return;
    }

    setSubmitting(true);
    const nowIso = new Date().toISOString();
    const appId = `mentor_th_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const applicantUid = auth.currentUser?.uid || currentUserId;

    const payload: MentorApplication = {
      id: appId,
      applicantUserId: applicantUid,
      corridor: 'india-thailand',
      fullLegalName: fullLegalName.trim(),
      displayName: displayName.trim(),
      email: lockedEmail,
      privateWhatsApp: privateWhatsApp.trim(),
      headshotUrl: headshotUrl.trim(),
      thailandCity: resolvedCity,
      thailandNeighborhood: resolvedNeighborhood,
      originCityIndia: resolvedOrigin,
      relocatedMonth,
      relocatedYear,
      monthsInThailand,
      visaType: resolvedVisa,
      linkedinUrl: safeLinkedin,
      ...(safeSocial ? { socialUrl: safeSocial } : {}),
      introVideoUrl: safeIntroVideo,
      residencyProofUrl: safeProofLink,
      expertiseTopics,
      languagesSpoken,
      payoutPreference: payoutPreference.trim(),
      ...(shortBio.trim() ? { bio: shortBio.trim() } : {}),
      ...(adminMessage.trim() ? { adminMessage: adminMessage.trim() } : {}),
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      await setDoc(doc(db, 'mentorApplications', appId), payload);

      // Save strictly NON-SENSITIVE Thailand Insider preview in `pending` state.
      // PublicProfilePage hides `pending` entries from all other visitors and shows
      // a private "Pending Review" status card ONLY to the applicant until an Admin approves.
      // Private fields (fullLegalName, email, privateWhatsApp, residencyProofUrl,
      // payoutPreference, adminMessage) are NEVER stored here.
      const publicInsiderProfile: PublicThailandInsiderProfile = {
        applicationId: appId,
        corridor: 'india-thailand',
        displayName: displayName.trim(),
        headshotUrl: headshotUrl.trim(),
        thailandCity: resolvedCity,
        thailandNeighborhood: resolvedNeighborhood,
        originCityIndia: resolvedOrigin,
        relocatedMonth,
        relocatedYear,
        monthsInThailand,
        visaType: resolvedVisa,
        expertiseTopics,
        languagesSpoken,
        ...(shortBio.trim() ? { shortBio: shortBio.trim() } : {}),
        ...(safeSocial ? { socialUrl: safeSocial } : {}),
        verificationStatus: 'pending',
        submittedAt: nowIso,
      };

      updateUserProfile({
        thailandInsiderProfile: publicInsiderProfile,
      });

      setSubmittedApplicationId(appId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `mentorApplications/${appId}`);
      } catch {
        // handled via user-facing message below
      }
      setFormError(
        'We could not submit your application right now. Please verify your uploaded files are small enough and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedApplicationId) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[2rem] border border-emerald-200 bg-white shadow-xl overflow-hidden"
        >
          <div className="h-2 bg-gradient-to-r from-amber-400 via-emerald-500 to-teal-600" />
          <div className="p-7 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-600 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-center">
                <BadgePill badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE} size="md" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight pt-1">
                Application Received, {displayName}!
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
                Our Refirely verification team will review your LinkedIn profile, 20-second intro video, residency proof, and private admin note within 24–48 hours.{' '}
                <strong className="text-slate-900">Nothing from this application is shown to other users while pending.</strong> Once approved, only your non-sensitive Thailand Insider details, Public About Me, and permanent{' '}
                <strong className="text-emerald-800">Founding Thailand Insider</strong> badge go live on your profile,{' '}
                <span className="font-semibold text-slate-900">/country/thailand</span>, and{' '}
                <span className="font-semibold text-slate-900">/expats</span>.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-left max-w-lg mx-auto space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  Application Reference
                </span>
                <span className="font-mono font-bold text-slate-900">{submittedApplicationId}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  Corridor &amp; Hub
                </span>
                <span className="font-bold text-slate-900">
                  🇮🇳 {originCityIndia === 'Other' ? customOriginCityIndia : originCityIndia} → 🇹🇭 {thailandNeighborhood}, {thailandCity === 'Other' ? customThailandCity : thailandCity}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  Visibility Status
                </span>
                <span className="font-bold text-amber-700 text-right">
                  Pending Approval · Hidden from others (visible only to you)
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  Privacy Guarantee
                </span>
                <span className="font-bold text-emerald-700 text-right">
                  Legal Name, Email, WhatsApp, Proof, Payout &amp; Admin Note stay private
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openPublicProfile(currentUserId)}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 text-white text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] inline-flex items-center gap-2 shadow-md cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Check Pending Status on My Profile →</span>
              </button>
              <button
                type="button"
                onClick={() => navigateToCountry('thailand')}
                className="px-5 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
              >
                Explore Thailand Dossier
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('community')}
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
              >
                Back to Expats Community
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigateToCountry('thailand')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Thailand Relocation Guide</span>
        </button>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          <Lock className="w-3.5 h-3.5" />
          <span>2-Minute Self-Serve Application</span>
        </span>
      </div>

      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 text-white p-6 sm:p-9 border border-amber-400/40 shadow-xl"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-amber-300/40 text-amber-200 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>🇮🇳 → 🇹🇭 India to Thailand Founding Cohort</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Become a Founding Thailand Insider
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-2xl">
              Share your real-world Bangkok, Phuket, or Chiang Mai relocation playbook with fellow Indians planning their move or FIRE journey. Earn{' '}
              <strong className="text-amber-300">₹1,500 per ₹1,999 30-minute video call</strong> (75% split), unlock permanent profile visibility, and earn the verified gold-and-emerald medallion.
            </p>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-white/10 backdrop-blur-md border border-amber-300/35 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 via-yellow-400 to-emerald-500 text-slate-950 flex items-center justify-center shadow-md shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                  Permanent Medallion
                </p>
                <p className="text-sm font-extrabold text-white truncate">
                  Founding Thailand Insider
                </p>
              </div>
            </div>
            <BadgePill badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE} size="sm" />
            <ul className="space-y-1.5 text-[11px] text-emerald-100/90 pt-1">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Featured on /country/thailand &amp; /expats</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>₹1,500 payout per 30-min call (UPI / Wise)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Private contact &amp; proofs never shown publicly</span>
              </li>
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Prerequisite Gate: Sign Up or Log In to Apply */}
      {!isSignedInMember ? (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[2rem] border border-emerald-200/90 bg-white shadow-xl overflow-hidden"
        >
          <div className="h-1.5 bg-gradient-to-r from-amber-400 via-emerald-500 to-teal-600" />
          <div className="p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5 text-emerald-700" />
                <span>Step 1 of 2 · Free Refirely Account Required</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Sign up or log in to unlock the Founding Thailand Insider application
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Creating your free Refirely.com account takes under 30 seconds and connects your verified{' '}
                <strong className="text-emerald-800">Founding Thailand Insider</strong> medallion directly to your public member profile. Once you sign in, this form unlocks right here with your verified email pre-filled.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 hover:from-emerald-800 hover:to-teal-900 text-white font-extrabold text-sm shadow-lg shadow-emerald-900/20 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-amber-300" />
                  <span>Create Free Refirely Account →</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-emerald-700" />
                  <span>Log In to Existing Account</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 space-y-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Why we verify via your Refirely account
              </p>
              <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Instant Public Profile Sync:</strong> Your Thailand neighborhood, visa experience, expertise topics, and languages appear cleanly on your public Refirely profile page.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Strict PII Separation:</strong> Your legal name, account email, private WhatsApp, residency proof, and UPI/Wise payout ID are never displayed publicly.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Permanent Medallion Binding:</strong> Once approved, the gold-and-emerald badge attaches permanently to your account across /country/thailand and /expats.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </motion.section>
      ) : (
      /* Main Application Form */
      <form
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-slate-200/90 bg-white shadow-lg p-6 sm:p-9 space-y-8"
      >
        {/* Signed-in Account Ribbon */}
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-emerald-950">
            <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Applying as signed-in member <strong className="font-extrabold">{accountName || displayName || 'Refirely Member'}</strong>{' '}
              <span className="text-emerald-800">({accountEmail})</span>
            </span>
          </div>
          {userProfile.thailandInsiderProfile && (
            <button
              type="button"
              onClick={() => openPublicProfile(currentUserId)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Current Public Profile</span>
            </button>
          )}
        </div>

        {formError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {/* Section 1: Identity & Private Contact */}
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">1. Identity &amp; Private Contact</h2>
              <p className="text-xs text-slate-500">
                Your Public Display Name and Headshot go live on your profile &amp; directory card <strong>only after Admin approval</strong>. Legal name, account email, and WhatsApp stay strictly private forever.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold shrink-0">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>PII Protected</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700">
                Full Legal Name <span className="text-rose-500">*</span>
                <span className="ml-1.5 text-[10px] font-semibold text-amber-700">(Editable — must match uploaded visa/lease documents; private)</span>
              </span>
              <input
                type="text"
                required
                value={fullLegalName}
                onChange={e => setFullLegalName(e.target.value)}
                placeholder="e.g., Rohan Arvind Kulkarni"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700">
                Public Display Name <span className="text-rose-500">*</span>
                <span className="ml-1.5 text-[10px] font-semibold text-emerald-600">(Shown publicly only after approval)</span>
              </span>
              <input
                type="text"
                required
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="e.g., Rohan Kulkarni"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 flex-wrap">
                <span>
                  Account Email Address <span className="text-rose-500">*</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                  <Lock className="w-2.5 h-2.5 text-slate-500" />
                  Auto-loaded · Uneditable · Private
                </span>
              </span>
              <div className="relative">
                <input
                  type="email"
                  required
                  readOnly
                  disabled
                  aria-readonly="true"
                  value={accountEmail}
                  className="w-full px-3.5 py-2.5 pr-9 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-medium text-sm cursor-not-allowed select-none"
                />
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700">
                Private WhatsApp Number <span className="text-rose-500">*</span>
                <span className="ml-1.5 text-[10px] font-semibold text-slate-400">(Never displayed publicly)</span>
              </span>
              <input
                type="tel"
                required
                value={privateWhatsApp}
                onChange={e => setPrivateWhatsApp(e.target.value)}
                placeholder="+66 81 234 5678 or +91 98..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all"
              />
            </label>
          </div>

          {/* Clear Headshot Photo URL / Upload */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold text-slate-800 block">
                  Clear Headshot Photo URL or Upload <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  A friendly, well-lit portrait boosts explorer trust and call bookings.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={headshotInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={e => handleImageUpload(e.target.files?.[0], 'headshot')}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingHeadshot}
                  onClick={() => headshotInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-emerald-500 text-xs font-bold text-slate-700 hover:text-emerald-700 transition-all cursor-pointer"
                >
                  {uploadingHeadshot ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingHeadshot ? 'Compressing...' : 'Upload Photo'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {isSafeImageSrc(headshotUrl) ? (
                <img
                  src={headshotUrl}
                  alt="Headshot preview"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400 shadow-xs shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-slate-200/80 border border-dashed border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0 text-center px-1">
                  Photo Preview
                </div>
              )}

              <input
                type="text"
                value={headshotUrl.startsWith('data:image/') ? '' : headshotUrl}
                onChange={e => setHeadshotUrl(e.target.value)}
                placeholder={
                  headshotUrl.startsWith('data:image/')
                    ? '✓ Uploaded headshot ready (or paste an https:// URL to replace)'
                    : 'Or paste a direct https:// headshot image URL'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm transition-all"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Thailand Relocation & Visa Credentials */}
        <div className="space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <span>2. Thailand Hub, India Origin &amp; Visa</span>
            </h2>
            <p className="text-xs text-slate-500">
              Explorers filter mentors by neighborhood, Indian origin city, and current visa category.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700">
                Thailand City <span className="text-rose-500">*</span>
              </span>
              <select
                value={thailandCity}
                onChange={e => handleCityChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm font-medium"
              >
                {THAILAND_CITY_OPTIONS.map(opt => (
                  <option key={opt.city} value={opt.city}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {thailandCity === 'Other' ? (
              <label className="space-y-1.5 block">
                <span className="text-xs font-extrabold text-slate-700">
                  Specify Thailand City <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={customThailandCity}
                  onChange={e => setCustomThailandCity(e.target.value)}
                  placeholder="e.g., Krabi, Chiang Rai"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </label>
            ) : (
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-slate-700 block">
                  Neighborhood in {thailandCity} <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={thailandNeighborhood}
                  onChange={e => setThailandNeighborhood(e.target.value)}
                  placeholder="e.g., Sukhumvit, Bang Tao, Nimman"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm"
                />
                {selectedCityConfig.suggestedNeighborhoods.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedCityConfig.suggestedNeighborhoods.map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setThailandNeighborhood(n)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          thailandNeighborhood === n
                            ? 'bg-emerald-700 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {thailandCity === 'Other' && (
              <label className="space-y-1.5 block">
                <span className="text-xs font-extrabold text-slate-700">
                  Neighborhood / Area <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={thailandNeighborhood}
                  onChange={e => setThailandNeighborhood(e.target.value)}
                  placeholder="e.g., Ao Nang"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </label>
            )}

            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700">
                Origin City in India <span className="text-rose-500">*</span>
              </span>
              <select
                value={originCityIndia}
                onChange={e => setOriginCityIndia(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm font-medium"
              >
                {INDIAN_ORIGIN_CITIES.map(city => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            {originCityIndia === 'Other' && (
              <label className="space-y-1.5 block">
                <span className="text-xs font-extrabold text-slate-700">
                  Specify Origin City in India <span className="text-rose-500">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={customOriginCityIndia}
                  onChange={e => setCustomOriginCityIndia(e.target.value)}
                  placeholder="e.g., Ahmedabad, Kolkata, Kochi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </label>
            )}

            {/* Month & Year Relocated */}
            <div className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  Month &amp; Year Relocated to Thailand <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-500">(Must show 6+ months in Thailand)</span>
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-center">
                <select
                  value={relocatedMonth}
                  onChange={e => setRelocatedMonth(Number(e.target.value))}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm font-medium"
                >
                  {MONTH_OPTIONS.map(m => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <select
                  value={relocatedYear}
                  onChange={e => setRelocatedYear(Number(e.target.value))}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm font-medium"
                >
                  {yearOptions.map(y => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <div
                  className={`col-span-2 sm:col-span-1 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${
                    meetsSixMonthRule
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  {meetsSixMonthRule ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  )}
                  <span>
                    {meetsSixMonthRule
                      ? `Eligible: ${formatDurationInThailand(monthsInThailand)}`
                      : `Only ${monthsInThailand} mos (6+ mos required)`}
                  </span>
                </div>
              </div>
            </div>

            {/* Current Thailand Visa Type */}
            <label className="space-y-1.5 block sm:col-span-2">
              <span className="text-xs font-extrabold text-slate-700">
                Current Thailand Visa Type <span className="text-rose-500">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={visaType}
                  onChange={e => setVisaType(e.target.value as ThailandVisaType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm font-medium"
                >
                  {THAILAND_VISA_TYPES.map(v => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                {visaType === 'Other' && (
                  <input
                    type="text"
                    required
                    value={customVisaType}
                    onChange={e => setCustomVisaType(e.target.value)}
                    placeholder="Specify your Thailand visa category"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                )}
              </div>
            </label>
          </div>
        </div>

        {/* Section 3: Verification Links & Private Residency Proof */}
        <div className="space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>3. Trust Verification &amp; Residency Proof</span>
            </h2>
            <p className="text-xs text-slate-500">
              Every Founding Thailand Insider is manually verified by Refirely admins to ensure authentic local experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Linkedin className="w-3.5 h-3.5 text-sky-700" />
                <span>
                  LinkedIn Profile URL <span className="text-rose-500">*</span>
                </span>
              </span>
              <input
                type="url"
                required
                value={linkedinUrl}
                onChange={e => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/your-profile"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>Optional Instagram / YouTube URL</span>
              </span>
              <input
                type="url"
                value={socialUrl}
                onChange={e => setSocialUrl(e.target.value)}
                placeholder="https://instagram.com/... or https://youtube.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </label>

            <label className="space-y-1.5 block sm:col-span-2">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  20-Second Intro Video URL <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  (Unlisted YouTube, Loom, or Google Drive link)
                </span>
              </span>
              <input
                type="url"
                required
                value={introVideoUrl}
                onChange={e => setIntroVideoUrl(e.target.value)}
                placeholder="https://www.loom.com/share/... or https://youtu.be/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </label>
          </div>

          {/* Private Residency Proof Upload / Link */}
          <div className="rounded-2xl border border-amber-200/90 bg-amber-50/40 p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    Private Residency Proof Upload / Link <span className="text-rose-500">*</span>
                  </span>
                </span>
                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                  Upload a photo/screenshot of your Thai visa stamp, local condo lease header, or utility bill with sensitive ID numbers blurred—used strictly for admin verification and never shown publicly
                </p>
              </div>
              <div className="shrink-0">
                <input
                  ref={proofInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={e => handleImageUpload(e.target.files?.[0], 'proof')}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingProof}
                  onClick={() => proofInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-300 hover:border-amber-500 text-xs font-bold text-amber-900 transition-all cursor-pointer shadow-2xs"
                >
                  {uploadingProof ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>{uploadingProof ? 'Compressing...' : 'Upload Proof Image'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {residencyProofUrl.startsWith('data:image/') && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Proof screenshot attached</span>
                </div>
              )}
              <input
                type="text"
                value={residencyProofUrl.startsWith('data:image/') ? '' : residencyProofUrl}
                onChange={e => setResidencyProofUrl(e.target.value)}
                placeholder={
                  residencyProofUrl.startsWith('data:image/')
                    ? '✓ Screenshot attached (or paste a private Google Drive / image URL to replace)'
                    : 'Or paste a private Google Drive / Dropbox / image URL'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Expertise, Languages & Payout */}
        <div className="space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600" />
              <span>4. Expertise Topics, Languages &amp; Payout</span>
            </h2>
          </div>

          {/* Expertise Topics Multi-Select */}
          <div className="space-y-2.5">
            <span className="text-xs font-extrabold text-slate-700 block">
              Expertise Topics <span className="text-rose-500">*</span>
              <span className="ml-1.5 text-[11px] font-medium text-slate-500">(Select all that apply)</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MENTOR_EXPERTISE_TOPICS.map(topic => {
                const selected = expertiseTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleExpertise(topic)}
                    className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                      selected
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-md flex items-center justify-center border shrink-0 ${
                        selected
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <CheckCircle2 className="w-3 h-3" />}
                    </span>
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Languages Spoken Multi-Select */}
          <div className="space-y-2.5">
            <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                Languages Spoken <span className="text-rose-500">*</span>
              </span>
            </span>
            <div className="flex flex-wrap gap-2">
              {MENTOR_LANGUAGES.map(lang => {
                const selected = languagesSpoken.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                      selected
                        ? 'bg-slate-900 border-slate-900 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Separate Text Areas: 1) Public About Me & 2) Private Message for Admin */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* 1. Public About Me (Visible ONLY after Admin Approval) */}
            <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-4 space-y-2.5">
              <label className="space-y-1.5 block">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-700" />
                    <span>About Me (For Public Profile Display)</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-900 text-[10px] font-extrabold uppercase tracking-wider">
                    Public After Approval
                  </span>
                </div>
                <p className="text-[11px] text-emerald-900/85 leading-relaxed">
                  <strong>Only this text</strong> (plus your display name, headshot, hub, origin city, tenure, visa type, expertise &amp; languages) will appear publicly on your profile &amp; Thailand Insider card <strong>after an Admin approves your application</strong>. It stays hidden from others while pending.
                </p>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={shortBio}
                  onChange={e => setShortBio(e.target.value)}
                  placeholder="Share your Thailand relocation story for fellow Indians (e.g., Moved from Hyderabad to Sukhumvit in 2023 on a DTV visa. Happy to walk you through condo leases, international hospitals, and vegetarian groceries)."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm resize-y"
                />
              </label>
              <div className="flex items-center justify-between text-[10px] text-emerald-800/80 font-medium">
                <span>Do not include private phone numbers, email, or sensitive IDs here.</span>
                <span className="font-mono">{shortBio.length}/1000</span>
              </div>
            </div>

            {/* 2. Private Message for Admin (Never shown publicly) */}
            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/45 p-4 space-y-2.5">
              <label className="space-y-1.5 block">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                    <span>Private Message for Admin</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
                    Private · Admin Only
                  </span>
                </div>
                <p className="text-[11px] text-amber-950/85 leading-relaxed">
                  Optional note for the Refirely verification team (e.g., explanation of your visa stamp, condo lease name spelling, best time to reach you on WhatsApp, or extra context). <strong>Never shown publicly</strong> on your profile or mentor card.
                </p>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={adminMessage}
                  onChange={e => setAdminMessage(e.target.value)}
                  placeholder="Optional private message for the Refirely Admin reviewing your application..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none text-sm resize-y"
                />
              </label>
              <div className="flex items-center justify-between text-[10px] text-amber-900/80 font-medium">
                <span>Strictly confidential — visible only to verified Refirely Admins.</span>
                <span className="font-mono">{adminMessage.length}/2000</span>
              </div>
            </div>
          </div>

          {/* Payout Preference */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
            <label className="space-y-1.5 block">
              <span className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-emerald-700" />
                <span>
                  Payout Preference (Indian UPI ID or Wise Email for 75% payout split) <span className="text-rose-500">*</span>
                </span>
              </span>
              <input
                type="text"
                required
                value={payoutPreference}
                onChange={e => setPayoutPreference(e.target.value)}
                placeholder="e.g., rohan@okhdfcbank or rohan.wise@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-white focus:border-emerald-500 outline-none text-sm"
              />
            </label>
            <p className="text-[11px] text-emerald-800 font-medium">
              You earn <strong>₹1,500</strong> out of every <strong>₹1,999</strong> 30-minute Reality Check video call. Stored privately for admin payouts only — never shown publicly.
            </p>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Nothing goes public until an Admin approves your application. Private contact details, payout ID, residency proof, and Admin note stay confidential forever.
            </span>
          </div>
          <button
            type="submit"
            disabled={submitting || !meetsSixMonthRule}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 hover:from-emerald-800 hover:to-teal-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-lg shadow-emerald-900/20 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 cursor-pointer shrink-0"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting Application...</span>
              </>
            ) : (
              <>
                <Award className="w-4 h-4 text-amber-300" />
                <span>Submit Founding Insider Application</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </>
            )}
          </button>
        </div>
      </form>
      )}
    </div>
  );
};
