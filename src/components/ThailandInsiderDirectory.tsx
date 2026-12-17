import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  MapPin,
  ShieldCheck,
  Languages,
  Calendar,
  PhoneCall,
  Sparkles,
  Award,
  Filter,
  TrendingUp,
  Lightbulb,
  Wallet,
} from 'lucide-react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { PublicThailandMentor } from '../types';
import {
  SEEDED_THAILAND_MENTORS,
  FOUNDING_THAILAND_INSIDER_EARNED_BADGE,
  formatDurationInThailand,
  getShortVisaLabel,
  isSafeImageSrc,
} from '../data/thailandMentors';
import { BadgePill } from './BadgePill';
import { MentorBookingModal } from './MentorBookingModal';

interface ThailandInsiderDirectoryProps {
  title?: string;
  subtitle?: string;
  showCityFilter?: boolean;
  onBecomeMentorClick?: () => void;
}

export const ThailandInsiderDirectory: React.FC<ThailandInsiderDirectoryProps> = ({
  title = 'Thailand Insiders & Mentors',
  subtitle = 'Book a private 30-minute reality check with LinkedIn & residency-verified Indian expats already living across Bangkok, Phuket, and Chiang Mai.',
  showCityFilter = true,
  onBecomeMentorClick,
}) => {
  const [liveMentors, setLiveMentors] = useState<PublicThailandMentor[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [bookingMentor, setBookingMentor] = useState<PublicThailandMentor | null>(null);

  useEffect(() => {
    let active = true;
    const fetchApprovedMentors = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'thailandMentors'), orderBy('publishedAt', 'desc'))
        );
        if (!active) return;
        const rows: PublicThailandMentor[] = [];
        snap.forEach(docSnap => {
          const data = docSnap.data() as PublicThailandMentor;
          if (data && data.isVerifiedMentor && data.corridor === 'india-thailand') {
            rows.push({
              ...data,
              id: docSnap.id,
            });
          }
        });
        setLiveMentors(rows);
      } catch {
        // Fallback smoothly to curated Founding Thailand Insiders if Firestore list is empty/offline
      }
    };
    fetchApprovedMentors();
    return () => {
      active = false;
    };
  }, []);

  const mentors = useMemo(() => {
    const merged: PublicThailandMentor[] = [...liveMentors];
    const seen = new Set(liveMentors.map(m => m.displayName.trim().toLowerCase()));
    SEEDED_THAILAND_MENTORS.forEach(seed => {
      if (!seen.has(seed.displayName.trim().toLowerCase())) {
        merged.push(seed);
      }
    });
    return merged;
  }, [liveMentors]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(mentors.map(m => m.thailandCity)));
    return ['All', ...unique];
  }, [mentors]);

  const filteredMentors = useMemo(() => {
    if (selectedCity === 'All') return mentors;
    return mentors.filter(m => m.thailandCity === selectedCity);
  }, [mentors, selectedCity]);

  return (
    <section className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>🇮🇳 → 🇹🇭 Verified Corridor Mentors</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{subtitle}</p>
        </div>

        {showCityFilter && cities.length > 2 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Hub:</span>
            </span>
            {cities.map(city => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                  selectedCity === city
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Mentor Cards Grid */}
      {filteredMentors.length === 0 ? (
        <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/50 via-white to-amber-50/40 p-8 sm:p-10 text-center space-y-3 shadow-xs">
          <Award className="w-8 h-8 text-emerald-700 mx-auto" />
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            Founding Thailand Insiders Onboarding Now
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Our first cohort of verified Indian expat mentors living in Bangkok, Phuket, and Chiang Mai is currently being verified. Live in Thailand for 6+ months? Apply to be featured first.
          </p>
          {onBecomeMentorClick && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onBecomeMentorClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <span>Apply as a Founding Thailand Insider →</span>
              </button>
            </div>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMentors.map((mentor, idx) => {
          const safePhoto = isSafeImageSrc(mentor.headshotUrl)
            ? mentor.headshotUrl
            : '/assets/insider-rohan-bangkok.jpg';

          return (
            <motion.article
              key={mentor.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white shadow-sm hover:shadow-xl hover:border-emerald-300/90 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden"
            >
              {/* Gold & Emerald top ribbon */}
              <div className="h-1.5 bg-gradient-to-r from-amber-400 via-emerald-500 to-teal-600" />

              <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col">
                {/* Identity Row */}
                <div className="flex items-start gap-3.5">
                  <div className="relative shrink-0">
                    <img
                      src={safePhoto}
                      alt={mentor.displayName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/90 shadow-sm"
                    />
                    <span
                      title="LinkedIn & Residency Verified"
                      className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-emerald-600 border-2 border-white text-white flex items-center justify-center shadow-xs"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                      {mentor.displayName}
                    </h3>
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {mentor.thailandNeighborhood}, {mentor.thailandCity}
                      </span>
                    </p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      🇮🇳 From {mentor.originCityIndia}
                    </p>
                  </div>
                </div>

                {/* Trust Badges Row */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>✓ LinkedIn &amp; Residency Verified</span>
                  </span>
                  <BadgePill badge={FOUNDING_THAILAND_INSIDER_EARNED_BADGE} size="xs" />
                </div>

                {/* Tenure + Visa Row */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-emerald-600" />
                      <span>Tenure</span>
                    </span>
                    <p className="text-xs font-extrabold text-slate-900 mt-0.5 truncate">
                      {formatDurationInThailand(mentor.monthsInThailand)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3 py-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-600" />
                      <span>Current Visa</span>
                    </span>
                    <p className="text-xs font-extrabold text-amber-950 mt-0.5 truncate">
                      {getShortVisaLabel(mentor.visaType)}
                    </p>
                  </div>
                </div>

                {/* Public Opt-In Current Net Worth */}
                {mentor.keepNetWorthPrivate === false && mentor.currentNetWorth?.trim() && (
                  <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/80 px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                      <Wallet className="w-3 h-3 text-emerald-700" />
                      <span>Net Worth</span>
                    </span>
                    <span className="text-xs font-extrabold text-emerald-950 font-mono truncate">
                      {mentor.currentNetWorth}
                    </span>
                  </div>
                )}

                {/* Bio */}
                {mentor.shortBio && (
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {mentor.shortBio}
                  </p>
                )}

                {/* FIRE Journey & Inspiration Snippets */}
                {(mentor.fireJourney || mentor.inspiration) && (
                  <div className="space-y-1.5 rounded-xl bg-slate-50/80 border border-slate-200/70 p-2.5 text-[11px] text-slate-600">
                    {mentor.fireJourney && (
                      <div className="space-y-0.5">
                        <span className="font-bold text-teal-800 inline-flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-teal-600" />
                          <span>FIRE Journey:</span>
                        </span>
                        <p className="line-clamp-2 leading-relaxed">{mentor.fireJourney}</p>
                      </div>
                    )}
                    {mentor.inspiration && (
                      <div className="space-y-0.5">
                        <span className="font-bold text-sky-800 inline-flex items-center gap-1">
                          <Lightbulb className="w-3 h-3 text-sky-600" />
                          <span>Inspiration:</span>
                        </span>
                        <p className="line-clamp-2 leading-relaxed">{mentor.inspiration}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Languages Spoken */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                  <Languages className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="font-semibold truncate">
                    {mentor.languagesSpoken.join(' · ')}
                  </span>
                </div>

                {/* Top 3 Expertise Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mentor.expertiseTopics.slice(0, 3).map(topic => (
                    <span
                      key={topic}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold leading-tight"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* Primary Action CTA */}
              <div className="p-4 sm:p-5 pt-0">
                <button
                  type="button"
                  onClick={() => setBookingMentor(mentor)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 hover:from-emerald-800 hover:to-teal-800 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-emerald-900/15 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Book 30-Min Reality Check Call (₹1,999)</span>
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
      )}

      {onBecomeMentorClick && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onBecomeMentorClick}
            className="text-xs font-extrabold text-emerald-800 hover:text-emerald-950 underline underline-offset-4 cursor-pointer"
          >
            Already living in Thailand for 6+ months? Apply to become a Founding Thailand Insider →
          </button>
        </div>
      )}

      {/* Privacy-Protected Booking Modal */}
      <MentorBookingModal mentor={bookingMentor} onClose={() => setBookingMentor(null)} />
    </section>
  );
};
