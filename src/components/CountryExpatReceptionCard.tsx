import React from 'react';
import {
  Globe2,
  HeartHandshake,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Compass,
  Lock,
  UserCheck,
  Info,
} from 'lucide-react';
import { Country } from '../types';
import {
  getCountryExpatReceptionProfile,
  getCorridorReceptionNote,
  ReceptionSentiment,
  CorridorAffinityLevel,
} from '../data/countryExpatReception';
import { getWorldCountryFlag } from '../data/userAccounts';

interface CountryExpatReceptionCardProps {
  country: Country;
  isAuthenticated: boolean;
  currentUserId: string;
  residenceCountry?: string;
  originCountry?: string;
  onOpenLogin: () => void;
  onOpenProfile: () => void;
}

function getSentimentBadgeStyles(sentiment: ReceptionSentiment): string {
  switch (sentiment) {
    case 'Warm & Hospitable':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200';
    case 'Cosmopolitan & Pragmatic':
      return 'bg-indigo-50 text-indigo-900 border-indigo-200';
    case 'Polite & Reserved':
      return 'bg-slate-100 text-slate-800 border-slate-300';
    case 'Mixed (Housing / Tourism Friction)':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    case 'Selective & Tight-Knit':
      return 'bg-rose-50 text-rose-900 border-rose-200';
  }
}

function getAffinityBadgeStyles(level: CorridorAffinityLevel): string {
  switch (level) {
    case 'High Warmth & Diaspora Ties':
      return 'bg-emerald-100/90 text-emerald-950 border-emerald-300';
    case 'Generally Positive':
      return 'bg-teal-50 text-teal-900 border-teal-200';
    case 'Mixed / Context-Dependent':
      return 'bg-amber-50 text-amber-950 border-amber-300';
    case 'Needs Extra Cultural Navigation':
      return 'bg-rose-50 text-rose-900 border-rose-200';
  }
}

export const CountryExpatReceptionCard: React.FC<CountryExpatReceptionCardProps> = ({
  country,
  isAuthenticated,
  currentUserId,
  residenceCountry,
  originCountry,
  onOpenLogin,
  onOpenProfile,
}) => {
  const profile = getCountryExpatReceptionProfile(country);
  const isLoggedIn = isAuthenticated && currentUserId !== 'guest';
  const effectiveViewerCountry = (residenceCountry || originCountry || '').trim();
  const corridorNote =
    isLoggedIn && effectiveViewerCountry
      ? getCorridorReceptionNote(country, effectiveViewerCountry)
      : null;

  return (
    <div className="relative overflow-hidden bg-white rounded-3xl border border-indigo-100/90 p-6 sm:p-8 shadow-sm">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-indigo-500 to-amber-500" />

      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-5">
        <div className="max-w-3xl">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 block mb-0.5">
            Local Reception &amp; Social Climate
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-teal-900 bg-clip-text text-transparent">
            How Locals Receive Foreigners in {country.name}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1.5">
            {profile.headline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${getSentimentBadgeStyles(
              profile.sentiment
            )}`}
          >
            <Globe2 className="w-3.5 h-3.5 shrink-0" />
            <span>{profile.sentiment}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-950 text-xs font-mono font-extrabold tabular-nums">
            <span>Openness {profile.warmthScore}/100</span>
          </span>
        </div>
      </div>

      {/* Overview & Urban/Rural Context */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 border border-slate-200/80 mb-6">
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
          {profile.generalAttitude}
        </p>
        <div className="mt-3 pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            Urban vs. Rural Contrast:
          </span>
          <span className="font-bold text-indigo-900">{profile.urbanRuralGap}</span>
        </div>
      </div>

      {/* Two-Column Breakdown: Everyday Warmth vs. Sensitivities & Friction */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-6">
        {/* Everyday Warmth & Openness */}
        <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 border border-emerald-200/80">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
          <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2 mb-3">
            <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Where Locals Are Welcoming</span>
          </h3>
          <ul className="space-y-2.5">
            {profile.whereLocalsAreWelcoming.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Friction Points, Protests & Sensitivities */}
        <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-rose-50/40 border border-amber-200/90">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-rose-500" />
          <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Friction Points, Protests &amp; Sensitivities</span>
          </h3>
          <ul className="space-y-2.5">
            {profile.currentFrictionAndSensitivities.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-1.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Goodwill & Cultural Integration Tips */}
      <div className="p-5 rounded-2xl bg-indigo-50/45 border border-indigo-100 mb-6">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Practical Ways to Build Local Goodwill</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {profile.goodwillTips.map((tip, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-white border border-indigo-100/90 text-xs text-slate-700 leading-relaxed shadow-2xs"
            >
              <span className="inline-block font-mono text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md mb-1.5">
                TIP 0{idx + 1}
              </span>
              <p>{tip}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Personalized Origin / Residence Corridor Insight */}
      {isLoggedIn && corridorNote ? (
        <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-white to-teal-50/60 border border-indigo-200 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg leading-none" aria-hidden="true">
                {getWorldCountryFlag(corridorNote.viewerCountry)}
              </span>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 flex items-center gap-1">
                  <UserCheck className="w-3 h-3" />
                  <span>Personalized For Your Residence Country</span>
                </span>
                <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                  {corridorNote.corridorLabel}
                </h4>
              </div>
            </div>

            <span
              className={`self-start sm:self-auto px-3 py-1 rounded-full border text-[11px] font-extrabold ${getAffinityBadgeStyles(
                corridorNote.affinityLevel
              )}`}
            >
              {corridorNote.affinityLevel}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-3.5">
            {corridorNote.overview}
          </p>

          <div className="space-y-1.5 border-t border-indigo-100 pt-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
              Corridor Watchouts &amp; Practical Context
            </span>
            {corridorNote.practicalWatchouts.map((note, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                <span>{note}</span>
              </div>
            ))}
          </div>

          <div className="mt-3.5 pt-2.5 border-t border-indigo-100/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Shown based on your residing country: <strong className="text-slate-800">{corridorNote.viewerCountry}</strong>
              {originCountry &&
                residenceCountry &&
                originCountry.trim().toLowerCase() !== residenceCountry.trim().toLowerCase() && (
                  <> (Origin: {originCountry})</>
                )}
            </span>
            <button
              type="button"
              onClick={onOpenProfile}
              className="font-bold text-indigo-700 hover:text-indigo-900 hover:underline cursor-pointer"
            >
              Update country in Profile →
            </button>
          </div>
        </div>
      ) : isLoggedIn ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
              Add Your Country of Residence for Corridor-Specific Sentiment
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Set your current residing country in your Profile to see how locals in {country.name} typically perceive residents arriving from your country.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            Set Residence Country
          </button>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-50/70 via-white to-teal-50/60 border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                See Reception Toward Residents From Your Country
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Sign in with your profile residence country to unlock corridor-specific notes on how locals in {country.name} perceive newcomers from your country.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-bold shrink-0 cursor-pointer shadow-2xs transition-all"
          >
            Sign In to Personalize
          </button>
        </div>
      )}

      {/* Nuance Disclaimer */}
      <p className="mt-4 flex items-start gap-1.5 text-[11px] text-slate-500 leading-relaxed">
        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
        <span>
          Guidance reflects broad social trends—including housing-cost protests, overtourism debates, and documented urban/rural bias—rather than individual behavior. Everyday neighborly experiences vary significantly by city, language effort, and local community.
        </span>
      </p>
    </div>
  );
};
