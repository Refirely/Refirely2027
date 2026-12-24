import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CommunityMemberRole, UserSocialToggles } from '../types';
import {
  AVATAR_PRESETS,
  WORLD_COUNTRIES,
  COMMUNITY_ROLE_META,
  SOCIAL_TOGGLE_META,
} from '../data/userAccounts';
import {
  X, LogIn, UserPlus, Check, AlertCircle, Compass,
  Sparkles, Lock, Mail, User, ArrowRight, Cloud, Database,
  MapPin, Building2, Coffee, Heart
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalTab,
    setAuthModalTab,
    authModalPrompt,
    completeAuthModalSuccess,
    login,
    signup,
    countries,
    loginWithGoogle,
    isFirebaseSyncing,
    firebaseUser,
    openFirebaseModal,
    isOwnerAdmin,
    registeredAccounts,
    currentUserId,
  } = useApp();

  // Login form state (supports User ID, Username, or Email)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Signup form state (includes Custom User ID)
  const [signupForm, setSignupForm] = useState({
    customUserId: '',
    name: '',
    email: '',
    password: '',
    originCountry: 'United States',
    residingCountry: 'United States',
    targetCountry: 'Portugal',
    relocationStatus: 'Exploring Options' as const,
    communityRole: 'explorer' as CommunityMemberRole,
    socialToggles: {
      inTownThisWeek: false,
      openToCoffeeCoworking: true,
      openToDatingPartner: false,
    } as UserSocialToggles,
    bio: '',
    avatarUrl: AVATAR_PRESETS[0].url,
  });
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signupStep, setSignupStep] = useState<1 | 2>(1);

  const [resetNotice, setResetNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!isAuthModalOpen) {
      setLoginPassword('');
      setSignupForm(prev => ({...prev, password: ''}));
      setResetNotice('');
    }
  }, [isAuthModalOpen]);
  if (!isAuthModalOpen) return null;

  const recover = async () => {
    setLoginError(null);
    setResetNotice('');
    const email = loginIdentifier.trim();
    if (!email.includes('@')) {
      setLoginError('Enter your email address above to request a reset.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      if ((error as {code?: string}).code !== 'auth/user-not-found') {
        setLoginError('Could not request a reset. Check the email address and try again later.');
        return;
      }
    } finally {
      setSubmitting(false);
    }
    setResetNotice('If you have a Firebase password account, check your email. For Google accounts, use Google sign-in. For a browser-only profile, contact support before creating another account.');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!loginIdentifier.trim()) {
      setLoginError('Please enter your User ID or email address.');
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError('Please enter your password to sign in.');
      return;
    }
    setSubmitting(true);
    const result = await login(loginIdentifier, loginPassword);
    setSubmitting(false);
    if (result.success) {
      completeAuthModalSuccess();
      setLoginIdentifier('');
      setLoginPassword('');
    } else {
      setLoginError(result.error || 'Failed to log in. Please check your User ID and password.');
    }
  };

  const handleGoogleSignIn = async () => {
    setLoginError(null);
    setSignupError(null);
    setSubmitting(true);
    const result = await loginWithGoogle();
    setSubmitting(false);
    if (result.success) {
      completeAuthModalSuccess();
    } else {
      const err = result.error || 'Failed to authenticate with Google';
      setLoginError(err);
      setSignupError(err);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (!signupForm.name.trim()) {
      setSignupError('Please enter your full name.');
      return;
    }
    if (!signupForm.email.trim()) {
      setSignupError('Please enter a valid email address.');
      return;
    }
    if (!signupForm.password || signupForm.password.length < 6) {
      setSignupError('Please enter a password of at least 6 characters.');
      return;
    }

    const autoSuggestedId =
      signupForm.customUserId.trim() ||
      `usr-${signupForm.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    setSubmitting(true);
    const result = await signup({
      customUserId: autoSuggestedId,
      name: signupForm.name.trim(),
      email: signupForm.email.trim().toLowerCase(),
      password: signupForm.password,
      originCountry: signupForm.originCountry,
      residingCountry: signupForm.residingCountry,
      targetCountry: signupForm.targetCountry,
      communityRole: signupForm.communityRole,
      socialToggles: signupForm.socialToggles,
      bio: signupForm.bio.trim() || undefined,
      avatarUrl: signupForm.avatarUrl,
    });

    setSubmitting(false);
    if (result.success) {
      completeAuthModalSuccess();
      setSignupForm({
        customUserId: '',
        name: '',
        email: '',
        password: '',
        originCountry: 'United States',
        residingCountry: 'United States',
        targetCountry: 'Portugal',
        relocationStatus: 'Exploring Options',
        communityRole: 'explorer',
        socialToggles: {
          inTownThisWeek: false,
          openToCoffeeCoworking: true,
          openToDatingPartner: false,
        },
        bio: '',
        avatarUrl: AVATAR_PRESETS[0].url,
      });
      setSignupStep(1);
    } else {
      setSignupError(result.error || 'Could not create account.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={e => {
        if (e.target === e.currentTarget) {
          setIsAuthModalOpen(false);
        }
      }}
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="bg-white rounded-3xl max-w-md sm:max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-indigo-200/80 my-auto relative max-h-[92vh] flex flex-col overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-500" />

        {/* Header with Brand & Close Button */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 shrink-0 gap-2 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo variant="icon" size="md" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                {authModalPrompt
                  ? authModalTab === 'login'
                    ? 'Sign In to Unlock Your PDF'
                    : 'Free Account · Instant PDF'
                  : authModalTab === 'login'
                  ? 'Sign In to ReFIREly'
                  : 'Create User ID'}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                {authModalPrompt
                  ? authModalTab === 'login'
                    ? 'Welcome back — your dossier downloads automatically'
                    : 'Takes 15 seconds with Google or free User ID'
                  : authModalTab === 'login'
                  ? 'Sign in with your User ID, email, or Google'
                  : 'Create a password-protected User ID'}
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Cloud Database Connection Status Pill (Owner / Admin Only) */}
        {isOwnerAdmin && (
          <div className="mt-3 p-2.5 rounded-xl bg-gradient-to-r from-teal-50/80 via-indigo-50/60 to-amber-50/60 border border-indigo-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Database className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="text-slate-700 truncate">
                {firebaseUser ? (
                  <>
                    Cloud Sync Active (<strong className="text-emerald-700">{firebaseUser.email}</strong>)
                  </>
                ) : (
                  <>
                    Owner Admin: Connect Google Auth to sync Firestore
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsAuthModalOpen(false);
                openFirebaseModal();
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-50 font-bold shrink-0 transition-colors cursor-pointer text-center"
            >
              Cloud &amp; Hosting Setup
            </button>
          </div>
        )}

        {/* Contextual Unlock Prompt Banner (e.g. Gated PDF Dossier Download) */}
        {authModalPrompt && (
          <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-teal-50 via-indigo-50/90 to-amber-50/80 border border-indigo-200/90 shadow-2xs shrink-0 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-600 text-white">
                <Sparkles className="w-3 h-3" />
                {authModalPrompt.badge || 'Free Member Unlock'}
              </span>
              {authModalPrompt.pageCount ? (
                <span className="text-[10px] font-bold text-teal-800 bg-white/90 px-2 py-0.5 rounded-full border border-teal-200">
                  Illustrated PDF · About {authModalPrompt.pageCount} pages
                </span>
              ) : null}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                {authModalPrompt.title}
              </h3>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                {authModalPrompt.subtitle}
              </p>
            </div>
            {authModalPrompt.perks && authModalPrompt.perks.length > 0 && (
              <ul className="space-y-1 pt-0.5">
                {authModalPrompt.perks.map((perk, idx) => (
                  <li key={idx} className="flex items-start gap-1.5 text-[11px] font-semibold text-slate-800">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5 stroke-[2.8]" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1 bg-slate-100/90 rounded-2xl my-3 text-xs font-bold shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setAuthModalTab('login');
              setLoginError(null);
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authModalTab === 'login'
                ? 'bg-gradient-to-r from-teal-600 to-indigo-600 text-white font-bold shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setAuthModalTab('signup');
              setSignupError(null);
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              authModalTab === 'signup'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create User ID</span>
          </motion.button>
        </div>

        {/* Scrollable Form Body Container for Mobile Responsiveness */}
        <div className="overflow-y-auto overscroll-contain flex-1 pr-0.5">

        {/* TAB 1: LOG IN */}
        {authModalTab === 'login' && (
          <div className="space-y-4">
            {loginError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{loginError}</span>
              </div>
            )}

            {/* Google Firebase Auth 1-Click Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isFirebaseSyncing}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-2xs hover:shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>
                {isFirebaseSyncing
                  ? 'Signing in with Google...'
                  : authModalPrompt
                  ? 'Continue with Google & Download PDF'
                  : 'Continue with Google'}
              </span>
            </button>

            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider absolute">
                or sign in with User ID &amp; Password
              </span>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  User ID or Email Address *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="Email or a User ID saved on this device"
                    value={loginIdentifier}
                    onChange={e => setLoginIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Password *</label>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Required
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit" disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-purple-600 hover:from-orange-700 hover:to-purple-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{authModalPrompt ? 'Sign In & Download PDF' : 'Sign In with Password'}</span>
              </button>
            </form>

            <button type="button" disabled={submitting} onClick={recover}
              className="text-xs font-semibold text-indigo-700">Forgot password? Email a reset link</button>
            {resetNotice && <p role="status" className="text-xs text-slate-600">{resetNotice}</p>}

            {/* Switch to Sign Up */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500">
                Don&apos;t have a User ID yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalTab('signup');
                    setSignupError(null);
                  }}
                  className="text-orange-600 font-bold hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: SIGN UP */}
        {authModalTab === 'signup' && (
          <div>
            {signupError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{signupError}</span>
              </div>
            )}

            {/* Google 1-Click Fast Registration */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isFirebaseSyncing}
              className="w-full mb-4 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-all flex items-center justify-center gap-2.5 shadow-2xs hover:shadow-xs disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>
                {isFirebaseSyncing
                  ? 'Connecting...'
                  : authModalPrompt
                  ? '1-Click Google Signup & Instant Download'
                  : 'Continue with Google'}
              </span>
            </button>

            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider absolute">
                create custom User ID & profile
              </span>
            </div>

            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              {signupStep === 1 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ganesh Indireddy"
                        value={signupForm.name}
                        onChange={e => {
                          const newName = e.target.value;
                          const suggestedId =
                            !signupForm.customUserId ||
                            signupForm.customUserId ===
                              `usr-${signupForm.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}`
                              ? newName.trim()
                                ? `usr-${newName.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}`
                                : ''
                              : signupForm.customUserId;
                          setSignupForm({ ...signupForm, name: newName, customUserId: suggestedId });
                        }}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-purple-900 block mb-1">
                        Custom User ID (Login Handle) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. usr-ganesh-2027"
                        value={signupForm.customUserId}
                        onChange={e => setSignupForm({ ...signupForm, customUserId: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono border border-purple-300 bg-purple-50/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          placeholder="e.g. ganesh@example.com"
                          value={signupForm.email}
                          onChange={e => setSignupForm({ ...signupForm, email: e.target.value })}
                          className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Min 6 characters"
                        value={signupForm.password}
                        onChange={e => setSignupForm({ ...signupForm, password: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Origin Country / Nationality
                      </label>
                      <select
                        value={signupForm.originCountry}
                        onChange={e => setSignupForm({ ...signupForm, originCountry: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                      >
                        {WORLD_COUNTRIES.map(c => (
                          <option key={`signup-origin-${c.code}-${c.name}`} value={c.name}>
                            {c.flag} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Residing Country
                      </label>
                      <select
                        value={signupForm.residingCountry}
                        onChange={e => setSignupForm({ ...signupForm, residingCountry: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                      >
                        {WORLD_COUNTRIES.map(c => (
                          <option key={`signup-residing-${c.code}-${c.name}`} value={c.name}>
                            {c.flag} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Target Haven Country
                      </label>
                      <select
                        value={signupForm.targetCountry}
                        onChange={e => setSignupForm({ ...signupForm, targetCountry: e.target.value })}
                        className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
                      >
                        {countries.map(c => (
                          <option key={c.id} value={c.name}>
                            {c.flag} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!signupForm.name.trim() || !signupForm.email.trim()) {
                          setSignupError('Please fill in your name and email.');
                          return;
                        }
                        setSignupError(null);
                        setSignupStep(2);
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-purple-600 text-white font-bold text-xs flex items-center gap-1.5 hover:from-orange-700 hover:to-purple-700 transition-all cursor-pointer"
                    >
                      <span>Next: Avatar & Profile Bio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Step 2: Role, Social Toggles, Avatar & Bio */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      How are you joining ReFIREly?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['explorer', 'mentor', 'agency'] as CommunityMemberRole[]).map(roleKey => {
                        const meta = COMMUNITY_ROLE_META[roleKey];
                        const isSelected = signupForm.communityRole === roleKey;
                        const RoleIcon =
                          roleKey === 'agency'
                            ? Building2
                            : roleKey === 'mentor'
                            ? MapPin
                            : Compass;
                        return (
                          <button
                            key={roleKey}
                            type="button"
                            onClick={() => setSignupForm(prev => ({ ...prev, communityRole: roleKey }))}
                            className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-500'
                                : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-900 leading-tight">
                                <RoleIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-teal-700' : 'text-slate-500'}`} />
                                <span>{meta.shortLabel}</span>
                              </span>
                              {isSelected && <Check className="w-3 h-3 text-teal-700 shrink-0" />}
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                              {meta.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Social &amp; Meetup Availability (Optional — Visible on Your Profile)
                    </label>
                    <div className="space-y-1.5">
                      {SOCIAL_TOGGLE_META.map(toggle => {
                        const isEnabled = Boolean(signupForm.socialToggles?.[toggle.key]);
                        const ToggleIcon =
                          toggle.key === 'inTownThisWeek'
                            ? MapPin
                            : toggle.key === 'openToCoffeeCoworking'
                            ? Coffee
                            : Heart;
                        return (
                          <button
                            key={toggle.key}
                            type="button"
                            role="switch"
                            aria-checked={isEnabled}
                            onClick={() =>
                              setSignupForm(prev => ({
                                ...prev,
                                socialToggles: {
                                  ...prev.socialToggles,
                                  [toggle.key]: !prev.socialToggles?.[toggle.key],
                                },
                              }))
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              isEnabled
                                ? 'border-teal-300 bg-teal-50/60'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ToggleIcon className={`w-3.5 h-3.5 shrink-0 ${isEnabled ? 'text-teal-700' : 'text-slate-400'}`} />
                              <div className="min-w-0">
                                <span className="text-[11px] font-bold text-slate-900 block truncate">
                                  {toggle.label}
                                </span>
                                {toggle.optInNote && (
                                  <span className="text-[10px] text-slate-500 block truncate">
                                    {toggle.optInNote}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span
                              className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                                isEnabled ? 'bg-teal-600 justify-end' : 'bg-slate-200 justify-start'
                              }`}
                            >
                              <span className="w-3.5 h-3.5 rounded-full bg-white shadow-2xs" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-2">
                      Choose Your Expat Avatar Preset
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {AVATAR_PRESETS.map(preset => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setSignupForm({ ...signupForm, avatarUrl: preset.url })}
                          className={`relative p-1 rounded-xl border transition-all cursor-pointer ${
                            signupForm.avatarUrl === preset.url
                              ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-500'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-12 rounded-lg object-cover"
                          />
                          {signupForm.avatarUrl === preset.url && (
                            <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-orange-600 text-white flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Short Bio &amp; How Others Can Connect With You
                    </label>
                    <textarea
                      rows={2}
                      placeholder={
                        signupForm.communityRole === 'agency'
                          ? 'Describe the visa, tax, or relocation services your agency offers...'
                          : signupForm.communityRole === 'mentor'
                          ? 'Share which city you live in and how you can help FIRE explorers...'
                          : 'Tell the community what brings you to explore international retirement...'
                      }
                      value={signupForm.bio}
                      onChange={e => setSignupForm({ ...signupForm, bio: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-200 text-[11px] text-purple-950 flex items-center gap-2">
                    <Cloud className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>
                      Your User ID is linked to your Firebase account. Use your email address when signing in on a new device.
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setSignupStep(1)}
                      className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit" disabled={submitting}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-amber-500 to-purple-600 text-white font-bold text-xs hover:from-orange-700 hover:to-purple-700 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{authModalPrompt?.ctaLabel || 'Save User ID & Sign In'}</span>
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        )}
        </div>
      </motion.div>
    </motion.div>
  );
};
