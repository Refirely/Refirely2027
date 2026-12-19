import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Trophy,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Swords,
  Share2,
  RotateCcw,
  Award,
  Flame,
  Lock,
  Unlock,
  Check,
  Clock,
  Globe,
  TrendingUp,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CountryFlag } from './CountryFlag';
import { IqScorecardModal } from './IqScorecardModal';
import globalFreedomIqHeroImg from '../assets/images/global_freedom_iq_game_hero_1797649284724.jpg';
import {
  IqAttemptAnswer,
  IqQuizQuestion,
  IqQuizResultSummary,
  SavedScoutTripLite,
  computeIqResultSummary,
  generateIqQuizQuestions,
} from '../utils/iqQuizEngine';
import { trackAnalyticsEvent } from '../utils/analytics';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, doc, getDocs, limit, orderBy, query, setDoc } from 'firebase/firestore';

type QuizPhase = 'landing' | 'playing' | 'results';

interface IQHistoryItem {
  id: string;
  score: number;
  highScore: number;
  correctCount: number;
  archetype: string;
  completedAt: string;
  badgeUnlocked?: boolean;
}

const PENDING_IQ_STORAGE_KEY = 'refirely_pending_iq_result_v1';

interface PendingIqPayload {
  attemptId: string;
  answers: IqAttemptAnswer[];
  summary: IqQuizResultSummary;
  challengeScore: number | null;
  completedAt: string;
  savedToUid?: string;
}

function parseChallengeFromLocation(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = new URLSearchParams(window.location.search).get('challenge');
    if (!raw) return null;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return null;
    return Math.round(parsed);
  } catch {
    return null;
  }
}

interface GlobalFreedomIqQuizProps {
  compact?: boolean;
}

export const GlobalFreedomIqQuiz: React.FC<GlobalFreedomIqQuizProps> = ({ compact = false }) => {
  const {
    countries,
    isAuthenticated,
    currentUserId,
    userProfile,
    savedCountryIds,
    loginWithGoogle,
    updateUserProfile,
    openBadgeModal,
  } = useApp();

  const isGuest = !isAuthenticated || currentUserId === 'guest';

  const [challengeScore] = useState<number | null>(() => parseChallengeFromLocation());
  const [phase, setPhase] = useState<QuizPhase>(() => {
    // Restore immediately if user returned right after signing in on results screen
    try {
      const raw = sessionStorage.getItem(PENDING_IQ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingIqPayload;
        if (parsed && parsed.summary && Array.isArray(parsed.answers) && parsed.answers.length > 0) {
          return 'results';
        }
      }
    } catch {}
    return 'landing';
  });

  const [questions, setQuestions] = useState<IqQuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<IqAttemptAnswer[]>(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_IQ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingIqPayload;
        if (parsed?.answers) return parsed.answers;
      }
    } catch {}
    return [];
  });
  const [summary, setSummary] = useState<IqQuizResultSummary | null>(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_IQ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingIqPayload;
        if (parsed?.summary) return parsed.summary;
      }
    } catch {}
    return null;
  });
  const [attemptId, setAttemptId] = useState<string>(() => {
    try {
      const raw = sessionStorage.getItem(PENDING_IQ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingIqPayload;
        if (parsed?.attemptId) return parsed.attemptId;
      }
    } catch {}
    return `iq-${Date.now()}`;
  });

  const [scoutTrips, setScoutTrips] = useState<SavedScoutTripLite[]>([]);
  const [historyList, setHistoryList] = useState<IQHistoryItem[]>([]);
  const [personalHighScore, setPersonalHighScore] = useState<number>(() =>
    Number(userProfile.iqQuizHighScore || 0)
  );
  const [isSigningInGoogle, setIsSigningInGoogle] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSavingCloud, setIsSavingCloud] = useState<boolean>(false);
  const [cloudSavedDone, setCloudSavedDone] = useState<boolean>(false);
  const [isScorecardOpen, setIsScorecardOpen] = useState<boolean>(false);
  const [copiedChallengeToast, setCopiedChallengeToast] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [heroFactIndex, setHeroFactIndex] = useState<number>(0);

  const startedAtRef = useRef<number>(Date.now());
  const savedAttemptIdsRef = useRef<Set<string>>(new Set());

  const dynamicHeroHighlights = useMemo(() => {
    const sampleNames = countries
      .slice(0, 4)
      .map(c => c.name)
      .filter(Boolean);
    const countryCount = countries.length || 209;
    return [
      {
        badge: `${countryCount} Countries Live`,
        headline: 'Real Geoarbitrage, Visa & Tax Arbitrage Math',
        detail: sampleNames.length
          ? `Live benchmarks across ${sampleNames.join(', ')} & ${Math.max(0, countryCount - sampleNames.length)} more.`
          : `Live benchmarks across ${countryCount} global retirement & nomad havens.`,
      },
      {
        badge: '90-Second Rapid Fire',
        headline: '10 Dynamic Questions · Zero Forms or Fluff',
        detail: 'Covers DTV, D7, NLV thresholds, 0%–7% tax regimes & Schengen 90/180 resets.',
      },
      {
        badge: 'Freedom Scholar @ 80+',
        headline: 'Unlock Your Profile Badge & Challenge Friends',
        detail: 'Generate a 1:1 or 9:16 scorecard PNG or send a WhatsApp challenge link.',
      },
    ];
  }, [countries]);

  useEffect(() => {
    if (phase !== 'landing') return;
    const timer = setInterval(() => {
      setHeroFactIndex(prev => (prev + 1) % dynamicHeroHighlights.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [phase, dynamicHeroHighlights.length]);

  // Sync profile high score baseline
  useEffect(() => {
    if (typeof userProfile.iqQuizHighScore === 'number' && userProfile.iqQuizHighScore > personalHighScore) {
      setPersonalHighScore(userProfile.iqQuizHighScore);
    }
  }, [userProfile.iqQuizHighScore, personalHighScore]);

  // Load saved Scout & Hop trips and IQ Quiz History for authenticated users
  useEffect(() => {
    if (isGuest) {
      setScoutTrips([]);
      setHistoryList([]);
      return;
    }

    // Load cached local trips immediately for instant personalization
    try {
      const rawTrips =
        localStorage.getItem(`refirely_saved_trips_${currentUserId}`) ||
        localStorage.getItem('refirely_saved_trips_latest');
      if (rawTrips) {
        const parsed = JSON.parse(rawTrips);
        if (Array.isArray(parsed)) setScoutTrips(parsed);
      }
    } catch {}

    const uid = auth.currentUser?.uid;
    if (!uid) return;

    let cancelled = false;
    (async () => {
      try {
        const tripsSnap = await getDocs(query(collection(db, 'users', uid, 'trips'), limit(10)));
        if (!cancelled && !tripsSnap.empty) {
          const loadedTrips: SavedScoutTripLite[] = [];
          tripsSnap.forEach(d => {
            const data = d.data() as any;
            if (data?.id) loadedTrips.push({ id: data.id, title: data.title, stops: data.stops });
          });
          if (loadedTrips.length > 0) setScoutTrips(loadedTrips);
        }
      } catch {
        // Non-blocking fallback to local trips
      }

      try {
        const histSnap = await getDocs(
          query(
            collection(db, 'users', uid, 'iqQuizHistory'),
            orderBy('completedAt', 'desc'),
            limit(10)
          )
        );
        if (!cancelled) {
          const rows: IQHistoryItem[] = [];
          let maxSeen = Number(userProfile.iqQuizHighScore || 0);
          histSnap.forEach(d => {
            const data = d.data() as any;
            if (data && typeof data.score === 'number') {
              rows.push({
                id: data.id || d.id,
                score: data.score,
                highScore: data.highScore ?? data.score,
                correctCount: data.correctCount ?? 0,
                archetype: data.archetype || 'Global Explorer',
                completedAt: data.completedAt || '',
                badgeUnlocked: Boolean(data.badgeUnlocked),
              });
              maxSeen = Math.max(maxSeen, data.highScore ?? data.score);
            }
          });
          setHistoryList(rows);
          setPersonalHighScore(prev => Math.max(prev, maxSeen));
        }
      } catch (err) {
        // Graceful log without breaking UX
        console.warn('IQ history read notice:', err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isGuest, currentUserId, userProfile.iqQuizHighScore]);

  // Persist Firestore iqQuizHistory + auto-unlock Freedom Scholar badge when logged in & results exist
  useEffect(() => {
    if (phase !== 'results' || !summary || isGuest) return;
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    if (savedAttemptIdsRef.current.has(attemptId)) return;

    savedAttemptIdsRef.current.add(attemptId);
    setIsSavingCloud(true);

    const completedAt = new Date().toISOString();
    const newHigh = Math.max(personalHighScore, Number(userProfile.iqQuizHighScore || 0), summary.score);
    const firestorePath = `users/${uid}/iqQuizHistory/${attemptId}`;

    (async () => {
      try {
        const recordPayload: Record<string, unknown> = {
          id: attemptId,
          userId: uid,
          score: summary.score,
          highScore: newHigh,
          correctCount: summary.correctCount,
          totalQuestions: summary.totalQuestions,
          streakBonus: summary.streakBonus,
          archetype: summary.archetype.title,
          percentile: summary.percentile,
          badgeUnlocked: summary.badgeUnlocked,
          completedAt,
        };
        if (challengeScore !== null) {
          recordPayload.challengeScore = challengeScore;
        }

        await setDoc(doc(db, 'users', uid, 'iqQuizHistory', attemptId), recordPayload);
        setPersonalHighScore(newHigh);
        setHistoryList(prev => {
          if (prev.some(r => r.id === attemptId)) return prev;
          return [
            {
              id: attemptId,
              score: summary.score,
              highScore: newHigh,
              correctCount: summary.correctCount,
              archetype: summary.archetype.title,
              completedAt,
              badgeUnlocked: summary.badgeUnlocked,
            },
            ...prev,
          ].slice(0, 10);
        });

        // Award Freedom Scholar badge if score >= 80
        if (summary.score >= 80) {
          const badgeDocPath = `users/${uid}/badges/freedom_scholar`;
          try {
            await setDoc(doc(db, 'users', uid, 'badges', 'freedom_scholar'), {
              id: 'freedom_scholar',
              title: 'Freedom Scholar',
              description: 'Scored 80+ out of 100 on the Global Freedom IQ challenge.',
              corridor: 'global-freedom-iq',
              awardedBy: 'global-freedom-iq-quiz',
              awardedAt: completedAt,
            });
          } catch (badgeErr) {
            handleFirestoreError(badgeErr, OperationType.WRITE, badgeDocPath);
          }
        }

        // Sync high score and badge ID on user profile for instant UI & Leaderboard visibility
        const existingAwarded = Array.isArray(userProfile.awardedBadgeIds)
          ? userProfile.awardedBadgeIds
          : [];
        const nextAwarded =
          summary.score >= 80 && !existingAwarded.includes('freedom_scholar')
            ? [...existingAwarded, 'freedom_scholar']
            : existingAwarded;

        const existingBadges = Array.isArray(userProfile.badges) ? userProfile.badges : [];
        const alreadyHasBadgeStr = existingBadges.some(b =>
          typeof b === 'string'
            ? b === 'freedom_scholar'
            : b.id === 'freedom_scholar' || b.badgeId === 'freedom_scholar'
        );
        const nextBadges =
          summary.score >= 80 && !alreadyHasBadgeStr
            ? [...existingBadges, 'freedom_scholar']
            : existingBadges;

        updateUserProfile({
          iqQuizHighScore: newHigh,
          awardedBadgeIds: nextAwarded,
          badges: nextBadges,
        });

        setCloudSavedDone(true);
        try {
          sessionStorage.removeItem(PENDING_IQ_STORAGE_KEY);
        } catch {}
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, firestorePath);
        } catch (logged) {
          console.error('Failed to persist IQ Quiz history:', logged);
        }
      } finally {
        setIsSavingCloud(false);
      }
    })();
  }, [
    phase,
    summary,
    isGuest,
    attemptId,
    personalHighScore,
    challengeScore,
    userProfile.iqQuizHighScore,
    userProfile.awardedBadgeIds,
    userProfile.badges,
    updateUserProfile,
  ]);

  const startQuiz = () => {
    const generated = generateIqQuizQuestions(countries, {
      isAuthenticated: !isGuest,
      userProfile,
      savedCountryIds,
      scoutTrips,
    });
    const newAttemptId = `iq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      sessionStorage.removeItem(PENDING_IQ_STORAGE_KEY);
    } catch {}
    setQuestions(generated);
    setCurrentIdx(0);
    setSelectedOptionId(null);
    setAnswers([]);
    setSummary(null);
    setAttemptId(newAttemptId);
    setCloudSavedDone(false);
    startedAtRef.current = Date.now();
    setPhase('playing');
    trackAnalyticsEvent('iq_quiz_started', {
      is_authenticated: !isGuest,
      has_challenge: challengeScore !== null,
      challenge_score: challengeScore ?? undefined,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion || selectedOptionId !== null) return;
    setSelectedOptionId(optionId);

    const chosenOpt = currentQuestion.options.find(o => o.id === optionId);
    const rightOpt = currentQuestion.options.find(o => o.id === currentQuestion.correctOptionId);
    const isCorrect = optionId === currentQuestion.correctOptionId;

    const record: IqAttemptAnswer = {
      questionId: currentQuestion.id,
      category: currentQuestion.category,
      categoryLabel: currentQuestion.categoryLabel,
      prompt: currentQuestion.prompt,
      selectedOptionId: optionId,
      selectedLabel: chosenOpt?.label || optionId,
      correctOptionId: currentQuestion.correctOptionId,
      correctLabel: rightOpt?.label || currentQuestion.correctOptionId,
      isCorrect,
      didYouKnow: currentQuestion.didYouKnow,
      isPersonalized: currentQuestion.isPersonalized,
    };

    setAnswers(prev => [...prev, record]);
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOptionId(null);
    } else {
      const elapsedSec = Math.max(5, Math.round((Date.now() - startedAtRef.current) / 1000));
      const finalSummary = computeIqResultSummary(answers, elapsedSec);
      setSummary(finalSummary);
      setPhase('results');
      try {
        const pending: PendingIqPayload = {
          attemptId,
          answers,
          summary: finalSummary,
          challengeScore,
          completedAt: new Date().toISOString(),
        };
        sessionStorage.setItem(PENDING_IQ_STORAGE_KEY, JSON.stringify(pending));
      } catch {}
      trackAnalyticsEvent('iq_quiz_completed', {
        score: finalSummary.score,
        archetype: finalSummary.archetype.title,
        correct_count: finalSummary.correctCount,
        is_authenticated: !isGuest,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const livePointsSoFar = useMemo(() => {
    return answers.filter(a => a.isCorrect).length * 10;
  }, [answers]);

  const currentStreak = useMemo(() => {
    let s = 0;
    for (let i = answers.length - 1; i >= 0; i--) {
      if (answers[i].isCorrect) s++;
      else break;
    }
    return s;
  }, [answers]);

  const handleCopyChallengeLink = async () => {
    if (!summary) return;
    const shareUrl = `https://refirely.com/iq-quiz?challenge=${summary.score}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const temp = document.createElement('input');
      temp.value = shareUrl;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopiedChallengeToast(true);
    trackAnalyticsEvent('iq_quiz_challenge_copied', { score: summary.score });
    setTimeout(() => setCopiedChallengeToast(false), 2600);
  };

  const handleGoogleUnlock = async () => {
    setAuthError(null);
    setIsSigningInGoogle(true);
    try {
      const res = await loginWithGoogle();
      if (!res.success) {
        setAuthError(res.error || 'Google sign-in could not be completed. Please try again.');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Google sign-in failed.');
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const activeHeroFact = dynamicHeroHighlights[heroFactIndex % dynamicHeroHighlights.length];

  return (
    <div
      className={`w-full overflow-x-hidden ${
        compact
          ? 'px-3 py-4'
          : phase === 'landing'
          ? 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10'
          : 'max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'
      }`}
    >
      <AnimatePresence mode="wait">
        {/* ================================================================ */}
        {/* 1. ZERO-FRICTION START EDITORIAL SPLIT HERO SCREEN               */}
        {/* ================================================================ */}
        {phase === 'landing' && (
          <motion.section
            key="iq-landing"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="relative overflow-hidden rounded-3xl md:rounded-[2rem] border border-indigo-200/85 bg-gradient-to-br from-indigo-50/85 via-white to-teal-50/80 shadow-xl shadow-indigo-950/5"
          >
            {/* Luminous Ambient Accents */}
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
              className="pointer-events-none absolute top-8 right-1/3 w-64 h-64 rounded-full bg-amber-300/15 blur-3xl"
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500 z-20" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left Editorial & Start Column (7 cols) */}
              <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  {/* Top Kicker */}
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/85 border border-indigo-200 text-indigo-950 text-xs font-extrabold tracking-wide">
                    <Brain className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>Refirely {countries.length || 209}-Country Intelligence Game</span>
                  </div>

                  {/* URL Challenge Banner */}
                  {challengeScore !== null && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 px-4 py-3 text-sm font-extrabold text-amber-950 shadow-2xs flex items-center gap-2.5"
                    >
                      <Swords className="w-5 h-5 text-orange-600 shrink-0" />
                      <span>
                        ⚔️ Your friend scored <strong>{challengeScore}/100</strong> on Global Freedom IQ. Can you beat them?
                      </span>
                    </motion.div>
                  )}

                  <h1
                    className="font-display font-black tracking-tight text-slate-950 leading-[1.08]"
                    style={{ fontSize: compact ? 'clamp(1.65rem, 5vw, 2.2rem)' : 'clamp(2rem, 3.4vw, 3rem)' }}
                  >
                    What&apos;s Your{' '}
                    <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 bg-clip-text text-transparent">
                      Global Freedom IQ?
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed max-w-xl">
                    10 rapid-fire questions on geoarbitrage, visas, taxes &amp; FIRE. Takes 90 seconds.
                  </p>

                  {/* Topic Highlights Grid (Zero friction: informational only) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-left">
                    {[
                      {
                        emoji: '📉',
                        title: 'Geoarbitrage',
                        desc: 'Portfolio runways',
                        tint: 'from-indigo-50/90 to-white border-indigo-200/80',
                      },
                      {
                        emoji: '🛂',
                        title: 'Visa Hurdles',
                        desc: 'DTV, D7 & NLV',
                        tint: 'from-teal-50/90 to-white border-teal-200/80',
                      },
                      {
                        emoji: '🏛️',
                        title: 'Tax Regimes',
                        desc: '0% & 7% flat tax',
                        tint: 'from-amber-50/90 to-white border-amber-200/80',
                      },
                      {
                        emoji: '✈️',
                        title: 'Schengen 90/180',
                        desc: 'Clock reset hubs',
                        tint: 'from-sky-50/90 to-white border-sky-200/80',
                      },
                    ].map(item => (
                      <div
                        key={item.title}
                        className={`rounded-2xl bg-gradient-to-br ${item.tint} border p-3 shadow-2xs`}
                      >
                        <div className="text-lg mb-0.5">{item.emoji}</div>
                        <div className="text-xs font-extrabold text-slate-900">{item.title}</div>
                        <div className="text-[11px] text-slate-600">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  {/* Personalized Member Indicator if logged in */}
                  {!isGuest && (
                    <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Personalized mode active for <strong>{userProfile.name.split(' ')[0]}</strong>: mixes your saved budget, shortlist &amp; trips!
                      </span>
                      {personalHighScore > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-white border border-emerald-300 font-mono tabular-nums text-emerald-800">
                          Best: {personalHighScore}/100
                        </span>
                      )}
                    </div>
                  )}

                  {/* Primary CTA Row */}
                  <div className="flex flex-wrap items-center gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={startQuiz}
                      className="w-full sm:w-auto min-h-[52px] px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white font-black text-base sm:text-lg shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Start Challenge →</span>
                    </motion.button>
                    <span className="text-xs font-semibold text-slate-600">
                      Score 80+ to unlock the official <strong className="text-indigo-700">Freedom Scholar</strong> badge
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Dynamic Editorial Photography Column (5 cols) */}
              <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[320px] lg:min-h-full bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src={globalFreedomIqHeroImg}
                    alt="Vibrant global trivia challenge graphic featuring spinning globe, golden trophy cup, passport stamps, compass, and quiz cards"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover object-[72%_center] lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full lg:absolute lg:inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-teal-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-indigo-900/10 pointer-events-none" />

                {/* Top Floating Score / Challenge Pill */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/20 text-[11px] font-extrabold text-white inline-flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-amber-300" />
                    <span>
                      {challengeScore !== null
                        ? `Target to Beat: ${challengeScore}/100`
                        : !isGuest && personalHighScore > 0
                        ? `Your Best: ${personalHighScore}/100`
                        : '10 Questions · 90s'}
                    </span>
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-teal-500/90 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-xs">
                    {!isGuest ? 'Personalized Mix' : `${countries.length || 209} Havens`}
                  </span>
                </div>

                {/* Grounded Dynamic Telemetry Overlay Card */}
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 p-3.5 sm:p-4 rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/20 text-white">
                  <AnimatePresence mode="wait">
                    {challengeScore !== null ? (
                      <motion.div
                        key="hero-challenge-overlay"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1"
                      >
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                          Head-to-Head Challenge Active
                        </div>
                        <p className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                          Score {Math.min(100, challengeScore + 1)}+ to beat your friend&apos;s {challengeScore}/100 mark
                        </p>
                        <p className="text-xs text-white/85">
                          Shareable scorecard PNG &amp; instant WhatsApp rematch link included.
                        </p>
                      </motion.div>
                    ) : !isGuest ? (
                      <motion.div
                        key="hero-member-overlay"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1"
                      >
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
                          Synced With Your ReFIREly Profile
                        </div>
                        <p className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                          Custom questions from {savedCountryIds.length} saved havens &amp; {scoutTrips.length} trips
                        </p>
                        <p className="text-xs text-white/85">
                          Passport: {userProfile.originCountry || 'Global'} · Streak &amp; badge progress saves automatically.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`hero-fact-${heroFactIndex}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-1"
                      >
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
                          {activeHeroFact.badge}
                        </div>
                        <p className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                          {activeHeroFact.headline}
                        </p>
                        <p className="text-xs text-white/85">{activeHeroFact.detail}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* ================================================================ */}
        {/* 2. INTERACTIVE 10-QUESTION GAMEPLAY                              */}
        {/* ================================================================ */}
        {phase === 'playing' && currentQuestion && (
          <motion.section
            key={`iq-question-${currentQuestion.id}-${currentIdx}`}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.22 }}
            className="rounded-[2rem] border border-indigo-200/80 bg-white shadow-xl overflow-hidden"
          >
            {/* Top Progress Strip */}
            <div className="bg-slate-50 border-b border-slate-200/80 px-4 sm:px-7 py-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                    Question {currentIdx + 1} of {questions.length}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                      currentQuestion.isPersonalized
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                    }`}
                  >
                    {currentQuestion.isPersonalized ? `✨ ${currentQuestion.categoryLabel}` : currentQuestion.categoryLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {currentStreak >= 2 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-600" />
                      <span>{currentStreak} Streak</span>
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-mono font-black text-indigo-700 shadow-2xs">
                    {livePointsSoFar} pts
                  </span>
                </div>
              </div>

              {/* Smooth Progress Bar */}
              <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500"
                  initial={{ width: `${(currentIdx / questions.length) * 100}%` }}
                  animate={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question Body */}
            <div className="p-5 sm:p-8 space-y-6">
              <div className="space-y-2">
                {currentQuestion.format === 'higher-lower' && (
                  <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-teal-700">
                    Higher / Lower Showdown
                  </span>
                )}
                <h2 className="text-lg sm:text-2xl font-black text-slate-950 leading-snug">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {/* Options Grid */}
              <div
                className={`grid gap-3 ${
                  currentQuestion.options.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {currentQuestion.options.map((opt, idx) => {
                  const isAnswered = selectedOptionId !== null;
                  const isChosen = selectedOptionId === opt.id;
                  const isCorrectOption = opt.id === currentQuestion.correctOptionId;

                  let cardStyle =
                    'bg-slate-50/80 hover:bg-indigo-50/70 border-slate-200 hover:border-indigo-300 text-slate-900';
                  if (isAnswered) {
                    if (isCorrectOption) {
                      cardStyle =
                        'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20';
                    } else if (isChosen) {
                      cardStyle =
                        'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-400/20';
                    } else {
                      cardStyle = 'bg-slate-50/50 border-slate-200/60 text-slate-400 opacity-75';
                    }
                  }

                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      disabled={isAnswered}
                      whileTap={!isAnswered ? { scale: 0.985 } : undefined}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full min-h-[58px] p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 ${cardStyle} ${
                        !isAnswered ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {opt.countryCode || opt.flag ? (
                          <div className="shrink-0">
                            <CountryFlag
                              countryCode={opt.countryCode}
                              countryName={opt.label}
                              fallbackEmoji={opt.flag}
                              className="w-7 h-5 rounded-sm shadow-2xs"
                            />
                          </div>
                        ) : (
                          <span className="w-7 h-7 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-600 flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-extrabold leading-snug break-words">
                            {opt.label}
                          </div>
                          {opt.subLabel && (
                            <div className="text-xs font-medium opacity-80 mt-0.5 break-words">
                              {opt.subLabel}
                            </div>
                          )}
                        </div>
                      </div>

                      {isAnswered && isCorrectOption && (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                      )}
                      {isAnswered && isChosen && !isCorrectOption && (
                        <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Instant Color-Coded Feedback + 1-Sentence "Did you know?" Insight */}
              <AnimatePresence>
                {selectedOptionId !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4 pt-1"
                  >
                    <div
                      className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                        selectedOptionId === currentQuestion.correctOptionId
                          ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                          : 'bg-rose-50/90 border-rose-300 text-rose-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
                        {selectedOptionId === currentQuestion.correctOptionId ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>Correct! +10 Points</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-600" />
                            <span>Not quite — Here&apos;s the real data:</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                        <strong>Did you know?</strong> {currentQuestion.didYouKnow}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                      >
                        <span>
                          {currentIdx + 1 < questions.length ? 'Next Question' : 'See My Freedom IQ'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        )}

        {/* ================================================================ */}
        {/* 3. RESULTS SCREEN, GUEST GATE, VIRAL CARD & ANSWER BREAKDOWN     */}
        {/* ================================================================ */}
        {phase === 'results' && summary && (
          <motion.section
            key="iq-results"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Challenge Head-to-Head Result */}
            {challengeScore !== null && (
              <div
                className={`rounded-2xl border px-4 py-3.5 text-center text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-2xs ${
                  summary.score > challengeScore
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : summary.score === challengeScore
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <Swords className="w-4 h-4 shrink-0" />
                <span>
                  {summary.score > challengeScore
                    ? `🏆 Victory! Your ${summary.score}/100 beat your friend's ${challengeScore}/100!`
                    : summary.score === challengeScore
                    ? `🤝 Dead heat! You tied your friend at ${challengeScore}/100!`
                    : `⚔️ You scored ${summary.score}/100 vs. your friend's ${challengeScore}/100 — Play again to claim the crown!`}
                </span>
              </div>
            )}

            {/* Main Score & Archetype Hero Card */}
            <div className="relative overflow-hidden rounded-[2rem] border border-indigo-200/90 bg-gradient-to-br from-white via-indigo-50/40 to-teal-50/45 shadow-xl p-6 sm:p-9 text-center space-y-5">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500" />

              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-indigo-200 text-indigo-900 text-xs font-extrabold shadow-2xs">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Global Freedom IQ Result</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="text-6xl sm:text-7xl font-black tracking-tight text-slate-950">
                    {summary.score}
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">/100</span>
                </div>

                <div>
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm sm:text-base font-black shadow-2xs ${summary.archetype.badgeClasses}`}
                  >
                    <span>{summary.archetype.emoji}</span>
                    <span>{summary.archetype.title}</span>
                  </span>
                </div>

                <p className="text-sm sm:text-base font-bold text-indigo-900">
                  You beat <span className="text-emerald-700 font-black">{summary.percentile}%</span> of players this week!
                </p>
                <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                  {summary.archetype.tagline}
                </p>
              </div>

              {/* Compact Metrics Row */}
              <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto pt-1">
                <div className="p-3 rounded-2xl bg-white/90 border border-slate-200/80">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Accuracy</div>
                  <div className="font-mono font-black text-sm text-slate-900">
                    {summary.correctCount}/{summary.totalQuestions}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/90 border border-slate-200/80">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Speed/Streak</div>
                  <div className="font-mono font-black text-sm text-amber-700">
                    +{summary.streakBonus} pts
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-white/90 border border-slate-200/80">
                  <div className="text-[10px] font-bold uppercase text-slate-500 flex items-center justify-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Time</span>
                  </div>
                  <div className="font-mono font-black text-sm text-indigo-800">
                    {summary.elapsedSeconds}s
                  </div>
                </div>
              </div>

              {/* Viral Share & Challenge Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsScorecardOpen(true)}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
                >
                  <span>🏅 Share My IQ Card</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyChallengeLink}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  {copiedChallengeToast ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-800" />
                      <span>Link copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>⚔️ Challenge a Friend</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `I scored ${summary.score}/100 (${summary.archetype.title}) on ReFIREly's Global Freedom IQ! Can you beat me? https://refirely.com/iq-quiz?challenge=${summary.score}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackAnalyticsEvent('iq_quiz_whatsapp_shared', { score: summary.score })
                  }
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Challenge</span>
                </a>

                <button
                  type="button"
                  onClick={startQuiz}
                  className="w-full sm:w-auto min-h-[48px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>

            {/* ============================================================ */}
            {/* GUEST CONVERSION GATE OR LOGGED-IN SAVED BADGE & BREAKDOWN   */}
            {/* ============================================================ */}
            {isGuest ? (
              <div className="space-y-4">
                <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-teal-50 p-6 sm:p-8 shadow-md text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-600 text-white flex items-center justify-center mx-auto shadow-md">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 max-w-lg mx-auto">
                    <h3 className="text-lg sm:text-xl font-black text-slate-950">
                      Save your IQ score, unlock the full answer breakdown &amp; earn your profile badge
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {summary.badgeUnlocked
                        ? 'You scored 80+ and qualified for the Freedom Scholar badge! Sign in once to claim it and review every question.'
                        : 'Sign in free in one tap to review all 10 country insights, save your IQ history, and compete for the Freedom Scholar badge.'}
                    </p>
                  </div>

                  {authError && (
                    <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-md mx-auto">
                      {authError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleGoogleUnlock}
                    disabled={isSigningInGoogle}
                    className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-300 text-slate-900 text-sm font-black shadow-sm inline-flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.06 21.21 7.24 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.03C.37 7.5 0 8.98 0 10.68s.37 3.18 1.03 4.5l4-1.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.06 2.79 1.03 6.18l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
                      />
                    </svg>
                    <span>{isSigningInGoogle ? 'Signing in...' : 'Continue with Google'}</span>
                  </button>
                </div>

                {/* Teased Locked Breakdown Preview */}
                <div className="relative rounded-3xl border border-slate-200 bg-white p-5 overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Full 10-Question Answer Breakdown
                    </span>
                    <span className="text-[11px] font-bold text-indigo-700 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sign in above to unlock</span>
                    </span>
                  </div>
                  <div className="space-y-2 blur-[3px] select-none pointer-events-none opacity-65">
                    {answers.slice(0, 3).map((ans, idx) => (
                      <div key={ans.questionId + idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs">
                        <div className="font-bold text-slate-900">
                          Q{idx + 1}: {ans.prompt}
                        </div>
                        <div className="text-slate-600 mt-1">{ans.didYouKnow}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Logged-In Freedom Scholar Celebration or Cloud Status */}
                <div
                  className={`rounded-3xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    summary.badgeUnlocked
                      ? 'bg-gradient-to-r from-indigo-50 via-violet-50 to-teal-50 border-indigo-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                        summary.badgeUnlocked
                          ? 'bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {summary.badgeUnlocked ? <Award className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-black text-slate-950">
                          {summary.badgeUnlocked
                            ? 'Freedom Scholar Badge Unlocked!'
                            : 'IQ Score Saved to Your Profile'}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-mono font-bold text-indigo-800">
                          High Score: {Math.max(personalHighScore, summary.score)}/100
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {summary.badgeUnlocked
                          ? 'Awesome score (80+)! The Freedom Scholar medallion is now active on your ReFIREly profile.'
                          : `Score 80+ on any challenge to unlock the Freedom Scholar profile badge (${
                              isSavingCloud ? 'saving...' : cloudSavedDone ? 'saved to cloud' : 'synced'
                            }).`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBadgeModal('milestone')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-indigo-200 text-indigo-900 text-xs font-extrabold shrink-0 cursor-pointer"
                  >
                    View Badges →
                  </button>
                </div>

                {/* Unlocked Full 10-Question Breakdown */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Unlock className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-sm sm:text-base font-black text-slate-950">
                        Full Answer Breakdown ({summary.correctCount}/{summary.totalQuestions} Correct)
                      </h3>
                    </div>
                    {historyList.length > 1 && (
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{historyList.length} logged runs</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {answers.map((ans, idx) => (
                      <div
                        key={`${ans.questionId}-${idx}`}
                        className={`p-4 rounded-2xl border space-y-1.5 ${
                          ans.isCorrect
                            ? 'bg-emerald-50/45 border-emerald-200/80'
                            : 'bg-rose-50/45 border-rose-200/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                            <span className="font-mono text-indigo-700 mr-1.5">Q{idx + 1}.</span>
                            {ans.prompt}
                          </div>
                          {ans.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          <span>
                            Your answer:{' '}
                            <strong className={ans.isCorrect ? 'text-emerald-800' : 'text-rose-700'}>
                              {ans.selectedLabel}
                            </strong>
                          </span>
                          {!ans.isCorrect && (
                            <span>
                              Correct answer:{' '}
                              <strong className="text-emerald-800">{ans.correctLabel}</strong>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                          <strong className="text-slate-800">Did you know?</strong> {ans.didYouKnow}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Shareable Privacy-First PNG Scorecard Modal */}
      {summary && (
        <IqScorecardModal
          isOpen={isScorecardOpen}
          onClose={() => setIsScorecardOpen(false)}
          score={summary.score}
          correctCount={summary.correctCount}
          totalQuestions={summary.totalQuestions}
          percentile={summary.percentile}
          archetype={summary.archetype}
          badgeUnlocked={summary.badgeUnlocked}
          playerName={!isGuest ? userProfile.name : undefined}
        />
      )}
    </div>
  );
};
