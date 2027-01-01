import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Country } from '../types';
import { getCountryPhotoConfig } from './CountryThumbnail';
import { CountryFlag } from './CountryFlag';
import { getCountryDossierFreshness } from '../utils/dossierFreshness';
import {
  ArrowRight,
  BookOpen,
  FileText,
  LogIn,
  Sparkles,
  UserPlus,
} from 'lucide-react';

export interface DossierBookShowcaseProps {
  country: Country;
  pageCount: number;
  variant?: 'hero' | 'cover' | 'shelf';
  /** Called when the user clicks to open the full dedicated Dossier PDF Edition page */
  onOpenEdition?: () => void;
  /** Called when the user clicks to jump straight to the chapters / Table of Contents */
  onOpenContents?: () => void;
  /** Guest-only auth triggers for the redesigned hero sign-up / sign-in links */
  isAuthenticated?: boolean;
  onSignUp?: () => void;
  onSignIn?: () => void;
  /** Optional custom short tagline on the book cover */
  releaseVersion?: string;
  coverSubtitle?: string;
  /** Optional compact ribbon/badge shown inside the cover top edge in shelf mode */
  badgeText?: string;
  /** Staggered animation delay (seconds) so multiple shelf books float organically */
  floatDelay?: number;
}

/**
 * Interactive 3D animated hardcover e-book representation of a Country Dossier.
 * - `variant="hero"`: Embedded lower band inside the Country Dossier hero (replaces the old match promo card),
 *   visible to both guests and signed-in members with prominent Preview & Download CTA and refined auth links for guests.
 * - `variant="cover"`: Standalone tactile 3D book cover used inside the dedicated `/dossier/<country>` edition page.
 * - `variant="shelf"`: Standalone tactile 3D hardcover book scaled for the `/dossiers` storefront bookshelf grid.
 */
export const DossierBookShowcase: React.FC<DossierBookShowcaseProps> = ({
  country,
  pageCount,
  variant = 'hero',
  onOpenEdition,
  onOpenContents,
  isAuthenticated = true,
  onSignUp,
  onSignIn,
  releaseVersion,
  coverSubtitle,
  badgeText,
  floatDelay = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const freshness = getCountryDossierFreshness(country.id, country.name, country.lastVerified);
  const photoConfig = getCountryPhotoConfig(country.id, country.imageUrl);
  const [photoAttempt, setPhotoAttempt] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setPhotoAttempt(0);
  }, [country.id, country.imageUrl]);

  const activeCoverSrc =
    photoAttempt < photoConfig.candidateUrls.length
      ? photoConfig.candidateUrls[photoAttempt]
      : null;

  const isStandalone = variant === 'cover';
  const isShelf = variant === 'shelf';
  const showGuestAuthLinks = !isStandalone && !isShelf && !isAuthenticated && (onSignUp || onSignIn);
  const floatDuration = isShelf ? 5.6 + (floatDelay % 1.4) : 5.2;

  const bookElement = (
    <motion.div
      className={`relative select-none ${
        isStandalone
          ? 'w-[228px] sm:w-[264px] mx-auto'
          : isShelf
          ? 'w-[196px] sm:w-[208px] mx-auto'
          : 'w-[172px] sm:w-[196px] mx-auto lg:mx-0'
      }`}
      style={{ perspective: 1200 }}
      animate={
        prefersReducedMotion
          ? undefined
          : {
              y: isShelf ? [0, -4, 0] : [0, -5, 0],
            }
      }
      transition={
        prefersReducedMotion
          ? undefined
          : {
              duration: floatDuration,
              delay: isShelf ? floatDelay : 0,
              repeat: Infinity,
              ease: 'easeInOut',
            }
      }
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Grounded ambient contact shadow beneath the floating book */}
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-3.5 left-4 right-2 h-5 rounded-full bg-slate-950/35 blur-xl pointer-events-none"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                scaleX: isHovered ? 0.94 : [1, 0.92, 1],
                opacity: isHovered ? 0.48 : [0.34, 0.22, 0.34],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : isHovered
            ? { duration: 0.3 }
            : {
                duration: floatDuration,
                delay: isShelf ? floatDelay : 0,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      />

      {/* 3D Book Assembly */}
      <motion.button
        type="button"
        onClick={onOpenEdition}
        disabled={!onOpenEdition}
        aria-label={`Open ${country.name} approximately ${pageCount}-page PDF dossier preview and download page`}
        className={`relative block w-full aspect-[3/4] text-left rounded-r-xl rounded-l-[4px] ${
          onOpenEdition ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2' : 'cursor-default'
        }`}
        style={{
          transformStyle: 'preserve-3d',
        }}
        initial={{ rotateY: -16, rotateX: 4 }}
        animate={{
          rotateY: prefersReducedMotion ? -8 : isHovered ? -5 : -16,
          rotateX: prefersReducedMotion ? 2 : isHovered ? 1 : 4,
          translateY: prefersReducedMotion ? 0 : isHovered ? -4 : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 220,
          damping: 22,
          mass: 0.9,
        }}
      >
        {/* Back hardcover board (creates realistic thickness) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-r-xl rounded-l-[3px] bg-slate-900"
          style={{
            transform: 'translateZ(-16px)',
            boxShadow: '12px 18px 28px -8px rgba(15, 23, 42, 0.42)',
          }}
        />

        {/* Stacked Cream Paper Pages Edge (Right side) */}
        <div
          aria-hidden="true"
          className="absolute top-[5px] bottom-[5px] right-0 w-[16px]"
          style={{
            transform: 'rotateY(90deg) translateZ(8px)',
            transformOrigin: 'right center',
            background:
              'repeating-linear-gradient(to right, #f8f5ec 0px, #f8f5ec 1.5px, #e3dccb 1.5px, #e3dccb 2.5px)',
            borderTop: '1px solid #d7cfbe',
            borderBottom: '1px solid #d7cfbe',
          }}
        />

        {/* Bottom Pages Edge */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-[6px] right-[4px] h-[16px]"
          style={{
            transform: 'rotateX(-90deg) translateZ(8px)',
            transformOrigin: 'bottom center',
            background:
              'repeating-linear-gradient(to bottom, #f5f1e6 0px, #f5f1e6 1.5px, #ddd5c3 1.5px, #ddd5c3 2.5px)',
          }}
        />

        {/* Left Book Spine (Beveled dark navy-indigo cloth spine) */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-0 w-[16px] rounded-l-[2px] bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900"
          style={{
            transform: 'rotateY(-90deg) translateZ(8px)',
            transformOrigin: 'left center',
            boxShadow: 'inset -2px 0 6px rgba(255,255,255,0.12)',
          }}
        />

        {/* Front Hardcover Face */}
        <div
          className={`relative w-full h-full rounded-r-xl rounded-l-[3px] overflow-hidden border border-white/25 bg-gradient-to-br ${photoConfig.gradientFallback} flex flex-col justify-between shadow-[inset_4px_0_12px_rgba(0,0,0,0.45)]`}
          style={{
            backfaceVisibility: 'hidden',
          }}
        >
          {/* Country Landmark Photography */}
          {activeCoverSrc && (
            <img
              src={activeCoverSrc}
              alt={`${country.name} Dossier Cover`}
              referrerPolicy="no-referrer"
              loading={isStandalone ? 'eager' : 'lazy'} fetchPriority={isStandalone ? 'high' : 'auto'} decoding="async"
              onError={() => setPhotoAttempt(prev => prev + 1)}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700"
              style={{
                transform: isHovered ? 'scale(1.06)' : 'scale(1.01)',
              }}
            />
          )}

          {/* Editorial contrast scrims for crisp title readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/45 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/45 via-transparent to-teal-950/35 pointer-events-none" />

          {/* Spine crease highlight & shadow seam along left edge */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/55 via-white/15 to-transparent pointer-events-none"
          />

          {/* Subtle diagonal foil sheen sweep on hover */}
          <motion.div
            aria-hidden="true"
            className="absolute -inset-y-12 -left-16 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-[-20deg] pointer-events-none"
            animate={
              prefersReducedMotion
                ? { opacity: 0 }
                : isHovered
                ? { x: '340%', opacity: 0.7 }
                : { x: '-10%', opacity: 0 }
            }
            transition={{ duration: 0.65, ease: 'easeOut' }}
          />

          {/* Top Cover Accent Bar (Signature Brand Gradient) */}
          <div className="relative z-10 h-1.5 w-full bg-gradient-to-r from-teal-400 via-indigo-400 to-amber-400 shrink-0" />

          {/* Cover Top Header */}
          <div className="relative z-10 px-4 pt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-black tracking-tight text-white drop-shadow-xs">
                Re<span className="text-amber-300">FIRE</span>
                <span className="text-teal-300">ly</span>
              </span>
              <span className="w-px h-2.5 bg-white/40 shrink-0" aria-hidden="true" />
              <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.16em] text-slate-200 truncate">
                Edition
              </span>
            </div>
            <CountryFlag
              countryCode={country.code}
              countryName={country.name}
              fallbackEmoji={country.flag}
              size="sm"
              className="w-5 h-3.5 rounded-[2px] ring-1 ring-white/60 shrink-0 shadow-sm"
            />
          </div>

          {/* Cover Center/Bottom Editorial Typography */}
          <div className="relative z-10 px-4 pb-4 pt-6 flex flex-col justify-end space-y-2 mt-auto">
            {badgeText && badgeText !== 'On sale' && (
              <div className="mb-0.5">
                <span className="inline-block px-2 py-0.5 rounded bg-amber-300 text-slate-950 text-[9px] font-black uppercase tracking-[0.12em] shadow-sm">
                  {badgeText}
                </span>
              </div>
            )}
            <div className="w-7 h-0.5 bg-amber-300/90 rounded-full" aria-hidden="true" />
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-teal-200 drop-shadow-xs">
              {country.region} Dossier
            </p>
            <h3
              className={`font-serif font-extrabold text-white tracking-tight leading-[1.05] drop-shadow-sm ${
                isStandalone
                  ? 'text-2xl sm:text-[1.75rem]'
                  : isShelf
                  ? 'text-xl sm:text-[1.45rem]'
                  : 'text-lg sm:text-[1.35rem]'
              }`}
            >
              {country.name}
            </h3>
            <div className="flex items-center justify-between gap-2">
              <p className={`min-w-0 text-slate-100/90 leading-snug line-clamp-2 ${
                coverSubtitle === 'Master Edition' ? 'text-[9px] font-medium' : isStandalone ? 'text-[11px]' : 'text-[10px]'
              }`}>
                {coverSubtitle || 'Complete Retirement, Visa, Tax, Healthcare & Cost Guide'}
              </p>
              {badgeText === 'On sale' && (
                <span className="shrink-0 rounded-full bg-teal-100/90 px-1.5 py-0.5 text-[8px] font-semibold leading-none text-teal-950">On sale</span>
              )}
            </div>

            {/* Quiet footer stripe inside the cover */}
            <div className="pt-2.5 mt-1 border-t border-white/20 flex items-center justify-between gap-2 text-[9px] font-semibold text-slate-200/95">
              <span className="font-mono tracking-tight">{releaseVersion ?? (country.id==='portugal'?'v1.0':freshness.editionVersion)}</span>
              <span className="whitespace-nowrap">About {pageCount} Pages · PDF</span>
            </div>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );

  // Shelf variant for the `/dossiers` animated 3D bookstore grid
  if (isShelf) {
    return (
      <div className="pt-3 pb-4 px-2 flex flex-col items-center justify-center">
        {bookElement}
      </div>
    );
  }

  // Standalone cover variant for the dedicated `/dossier/<country>` page
  if (isStandalone) {
    return (
      <div className="py-4 px-2 flex flex-col items-center justify-center">
        {bookElement}
        <p className="mt-5 text-[11px] font-medium text-slate-500 text-center">
          Illustrated A4 Vector PDF · {country.id==='montenegro'?'PDF archive · ': 'Updated '}{freshness.updated}
        </p>
      </div>
    );
  }

  // Hero embedded variant replacing HavenMatcherPromoCard inside CountryDossier
  return (
    <div className="relative overflow-hidden border-t border-indigo-100/90 bg-gradient-to-br from-slate-50 via-white to-indigo-50/45 px-5 py-6 sm:px-7 sm:py-7">
      {/* Subtle decorative radial wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal-200/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 w-64 h-64 rounded-full bg-amber-200/20 blur-3xl"
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-7 lg:gap-9">
        {/* Left: Animated 3D E-Book Cover */}
        <div className="shrink-0 py-1 sm:py-2">{bookElement}</div>

        {/* Center/Right: Editorial Book Pitch & Prominent Download CTA */}
        <div className="flex-1 min-w-0 text-center lg:text-left space-y-3.5">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-700 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>Illustrated Master Dossier · {releaseVersion ?? (country.id==='portugal'?'v1.0':freshness.editionVersion)}</span>
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
              Own the Complete {country.name} Retirement Book
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Take every visa pathway, tax rule, hospital tier, neighborhood rent table, food guide, safety brief, and 12-month relocation roadmap offline in one cleanly designed vector PDF.
            </p>
          </div>

          {/* Quiet zero-pill editorial specs */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 text-xs font-medium text-slate-600">
            <span className="font-semibold text-slate-900">About {pageCount} Formatted Pages</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Charts &amp; Infographics</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>{country.id==='montenegro'?'PDF archive · ': 'Updated '}{freshness.updated}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Instant Download</span>
          </div>

          {/* Primary Action Row */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenEdition}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-slate-900 hover:from-teal-700 hover:via-indigo-700 hover:to-slate-950 text-white text-sm font-bold shadow-md shadow-indigo-900/15 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Preview &amp; Download Dossier</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </motion.button>

            {onOpenContents && (
              <button
                type="button"
                onClick={onOpenContents}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[44px] rounded-xl bg-white hover:bg-indigo-50/70 text-slate-800 border border-slate-200 hover:border-indigo-300 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Free Preview &amp; Chapters</span>
              </button>
            )}
          </div>

          {/* Redesigned clean, understated Guest Sign Up / Sign In bar */}
          {showGuestAuthLinks && (
            <div className="pt-3.5 mt-1 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs">
              <span className="text-slate-500">
                Save {country.name} to your shortlist &amp; unlock full PDF downloads:
              </span>
              <div className="inline-flex items-center gap-3 shrink-0">
                {onSignUp && (
                  <button
                    type="button"
                    onClick={onSignUp}
                    className="inline-flex items-center gap-1.5 font-bold text-indigo-700 hover:text-teal-700 underline underline-offset-4 decoration-indigo-300 hover:decoration-teal-500 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                    <span>Create free account</span>
                  </button>
                )}
                {onSignUp && onSignIn && (
                  <span aria-hidden="true" className="text-slate-300">|</span>
                )}
                {onSignIn && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span>Sign in</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
