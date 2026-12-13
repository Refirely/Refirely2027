import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Clock,
  Lock,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { PublicThailandMentor, MentorBooking } from '../types';
import {
  TARGET_MOVE_TIMELINES,
  FOUNDING_THAILAND_INSIDER_EARNED_BADGE,
  getShortVisaLabel,
} from '../data/thailandMentors';
import { BadgePill } from './BadgePill';

interface MentorBookingModalProps {
  mentor: PublicThailandMentor | null;
  onClose: () => void;
}

export const MentorBookingModal: React.FC<MentorBookingModalProps> = ({ mentor, onClose }) => {
  const { userProfile, isAuthenticated } = useApp();

  const [requesterName, setRequesterName] = useState(
    isAuthenticated && userProfile.name ? userProfile.name : ''
  );
  const [requesterEmail, setRequesterEmail] = useState(
    isAuthenticated && userProfile.email ? userProfile.email : ''
  );
  const [requesterWhatsApp, setRequesterWhatsApp] = useState('');
  const [targetMoveTimeline, setTargetMoveTimeline] = useState(TARGET_MOVE_TIMELINES[1]);
  const [question1, setQuestion1] = useState('');
  const [question2, setQuestion2] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  if (!mentor) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requesterName.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requesterEmail.trim())) {
      setError('Please enter a valid Refirely email address.');
      return;
    }
    if (requesterWhatsApp.trim().length < 7) {
      setError('Please enter a valid WhatsApp number (with country code, e.g., +91).');
      return;
    }
    const questions = [question1.trim(), question2.trim()].filter(Boolean);
    if (questions.length === 0) {
      setError('Please share at least one question you want answered on the 30-minute call.');
      return;
    }

    setSubmitting(true);
    const nowIso = new Date().toISOString();
    const id = `bk_th_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const payload: MentorBooking = {
      id,
      mentorId: mentor.id,
      mentorDisplayName: mentor.displayName,
      mentorCity: `${mentor.thailandNeighborhood}, ${mentor.thailandCity}`,
      requesterUserId: auth.currentUser?.uid || (isAuthenticated ? userProfile.id : undefined),
      requesterName: requesterName.trim(),
      requesterEmail: requesterEmail.trim().toLowerCase(),
      requesterWhatsApp: requesterWhatsApp.trim(),
      targetMoveTimeline,
      topQuestions: questions,
      corridor: 'india-thailand',
      priceINR: mentor.callPriceINR || 1999,
      status: 'new',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      await setDoc(doc(db, 'mentorBookings', id), payload);
      setBookingId(id);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `mentorBookings/${id}`);
      } catch {
        // user-facing error displayed below
      }
      setError('Could not save your booking request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-xl bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden my-auto"
        >
          <div className="h-2 bg-gradient-to-r from-amber-400 via-emerald-500 to-teal-600" />

          {/* Header */}
          <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/70">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={mentor.headshotUrl}
                alt={mentor.displayName}
                referrerPolicy="no-referrer"
                className="w-13 h-13 rounded-2xl object-cover border-2 border-emerald-400 shadow-xs shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                    {mentor.displayName}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                    {getShortVisaLabel(mentor.visaType)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    {mentor.thailandNeighborhood}, {mentor.thailandCity} · From {mentor.originCityIndia}
                  </span>
                </p>
                <BadgePill badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE} size="xs" />
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="w-9 h-9 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          {bookingId ? (
            <div className="p-6 sm:p-8 text-center space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-xl font-extrabold text-slate-900">
                  Reality Check Call Request Sent!
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  We have shared your questions and timeline with{' '}
                  <strong className="text-slate-900">{mentor.displayName}</strong> via Refirely Concierge. You will receive available 30-minute video call slots and the ₹1,999 payment link on WhatsApp &amp; email shortly.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                <span className="font-bold text-slate-500">Booking Reference</span>
                <span className="font-mono font-extrabold text-slate-900">{bookingId}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              {/* Call Summary Banner */}
              <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 border border-emerald-200/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-950">
                  <Clock className="w-4 h-4 text-emerald-700" />
                  <span>30-Min 1:1 Thailand Reality Check Video Call</span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold font-mono">
                  ₹{(mentor.callPriceINR || 1999).toLocaleString('en-IN')}
                </span>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1 block">
                  <span className="text-xs font-extrabold text-slate-700">
                    Your Name <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={requesterName}
                    onChange={e => setRequesterName(e.target.value)}
                    placeholder="e.g., Karthik Reddy"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-extrabold text-slate-700">
                    Refirely Email <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="email"
                    required
                    value={requesterEmail}
                    onChange={e => setRequesterEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-extrabold text-slate-700">
                    WhatsApp Number <span className="text-rose-500">*</span>
                  </span>
                  <input
                    type="tel"
                    required
                    value={requesterWhatsApp}
                    onChange={e => setRequesterWhatsApp(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                  />
                </label>

                <label className="space-y-1 block">
                  <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Target Move Timeline</span>
                  </span>
                  <select
                    value={targetMoveTimeline}
                    onChange={e => setTargetMoveTimeline(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm font-medium"
                  >
                    {TARGET_MOVE_TIMELINES.map(tl => (
                      <option key={tl} value={tl}>
                        {tl}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2.5">
                <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Top 2 Questions for {mentor.displayName}</span>
                </span>
                <input
                  type="text"
                  required
                  maxLength={240}
                  value={question1}
                  onChange={e => setQuestion1(e.target.value)}
                  placeholder="Question 1 (Required): e.g., Realistic 2BHK condo rent & deposits in Sukhumvit?"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
                <input
                  type="text"
                  maxLength={240}
                  value={question2}
                  onChange={e => setQuestion2(e.target.value)}
                  placeholder="Question 2 (Optional): e.g., Opening a Thai bank account on DTV & LRS transfers?"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-emerald-500 outline-none text-sm"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/70">
                <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  Privacy-protected booking: Refirely coordinates scheduling without exposing personal WhatsApp or email publicly.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-900/15 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-amber-300" />
                      <span>Request 30-Min Call (₹1,999)</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
