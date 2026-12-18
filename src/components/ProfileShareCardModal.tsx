import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  Share2,
  RectangleHorizontal,
  Square,
  Shield,
  Check,
  MapPin,
  Globe,
  Languages,
  Sparkles,
  Copy,
} from 'lucide-react';
import { UserAccount } from '../types';
import { COMMUNITY_ROLE_META, resolveCommunityRole, getActiveSocialToggles } from '../data/userAccounts';
import { sanitizePublicBio, sanitizePublicHandle } from '../utils/privacySanitizer';
import { ensureHtmlToImageLoaded, dataUrlToBlob } from '../utils/htmlToImageExport';

interface ProfileShareCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberAccount: UserAccount;
  shareUrl: string;
}

export const ProfileShareCardModal: React.FC<ProfileShareCardModalProps> = ({
  isOpen,
  onClose,
  memberAccount,
  shareUrl,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<'wide' | 'square'>('wide');
  const [safeAvatarSrc, setSafeAvatarSrc] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const profile = memberAccount.profile;
  const rawAvatar = (profile.avatarUrl || '').trim();

  // Convert external https avatars into blob/data URLs so html-to-image never hits tainted canvas
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    if (!rawAvatar) {
      setSafeAvatarSrc('');
      return;
    }
    if (rawAvatar.startsWith('data:') || rawAvatar.startsWith('/')) {
      setSafeAvatarSrc(rawAvatar);
      return;
    }
    fetch(rawAvatar, { mode: 'cors' })
      .then(res => (res.ok ? res.blob() : null))
      .then(blob => {
        if (!blob || cancelled) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          if (!cancelled && typeof reader.result === 'string') {
            setSafeAvatarSrc(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        if (!cancelled) setSafeAvatarSrc('');
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, rawAvatar]);

  if (!isOpen) return null;

  const isWide = format === 'wide';
  const width = isWide ? 600 : 540;
  const height = isWide ? 315 : 540;

  const role = resolveCommunityRole(profile);
  const roleMeta = COMMUNITY_ROLE_META[role];
  const socialToggles = getActiveSocialToggles(profile.socialToggles);
  const cleanHandle = sanitizePublicHandle(memberAccount.username || memberAccount.id);
  const safeBio =
    sanitizePublicBio(profile.bio || profile.aboutMe) ||
    `Exploring early retirement and geoarbitrage across global havens on ReFIREly.`;
  const trimmedBio = safeBio.length > (isWide ? 115 : 165) ? `${safeBio.slice(0, isWide ? 112 : 162)}...` : safeBio;

  const locationLine = [profile.originCity, profile.residingCountry || profile.originCountry]
    .filter(Boolean)
    .join(', ');
  const visitedCount = profile.travelHistory?.length || 0;
  const langCount = profile.languagesKnown?.length || 0;
  const initials = (profile.name || 'R')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() || '')
    .join('');

  const fileNameSlug = (cleanHandle || 'member').replace(/[^a-z0-9._-]+/gi, '-').toLowerCase();

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setExportError(null);
    try {
      const htmlToImage = await ensureHtmlToImageLoaded();
      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        cacheBust: true,
        width,
        height,
        backgroundColor: '#0f172a',
        skipFonts: false,
      });

      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `Refirely-Profile-${fileNameSlug}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2600);
    } catch (err) {
      console.error('Profile Card export error:', err);
      setExportError('Could not render PNG image right now. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    setExportError(null);
    try {
      const htmlToImage = await ensureHtmlToImageLoaded();
      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        quality: 1,
        pixelRatio: 2,
        cacheBust: true,
        width,
        height,
        backgroundColor: '#0f172a',
      });
      const blob = dataUrlToBlob(dataUrl);
      const file = new File([blob], `Refirely-Profile-${fileNameSlug}.png`, { type: 'image/png' });

      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `${profile.name} – ${roleMeta.shortLabel} on ReFIREly`,
          text: `Connect with ${profile.name} in ${locationLine || 'the ReFIREly Community'}: ${shareUrl}`,
          url: shareUrl,
          files: [file],
        });
      } else {
        await handleDownloadPng();
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        await handleDownloadPng();
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyShareUrl = () => {
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2400);
      })
      .catch(() => {});
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="relative w-full max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          <div className="h-1.5 bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500" />

          {/* Modal Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/70">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg"
                alt="ReFIREly Logo"
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
              />
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  Share Profile Preview Card
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  Displays {profile.name}&rsquo;s avatar, public highlights &amp; ReFIREly badge together.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile card studio"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Controls & Live Card Preview */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-2xs gap-1">
                <button
                  type="button"
                  onClick={() => setFormat('wide')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isWide
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <RectangleHorizontal className="w-3.5 h-3.5" />
                  <span>1200×630 Wide (WhatsApp / Link)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('square')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    !isWide
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>1:1 Square (Instagram)</span>
                </button>
              </div>

              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                <Shield className="w-3.5 h-3.5" />
                <span>Privacy-first: Net worth &amp; private contact hidden</span>
              </div>
            </div>

            {exportError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
                {exportError}
              </div>
            )}

            {/* Centered Canvas Preview */}
            <div className="flex items-center justify-center overflow-x-auto py-2">
              <div
                className="rounded-2xl shadow-xl overflow-hidden border border-slate-300/70 shrink-0"
                style={{ width: isWide ? 600 : 380, height: isWide ? 315 : 380 }}
              >
                <div
                  style={{
                    transform: isWide ? 'scale(1)' : 'scale(0.7037)',
                    transformOrigin: 'top left',
                    width,
                    height,
                  }}
                >
                  <div
                    ref={cardRef}
                    style={{ width, height }}
                    className="relative overflow-hidden flex flex-col justify-between bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-950 p-4 text-slate-900"
                  >
                    {/* Crisp Editorial Inner White Card */}
                    <div className="relative flex-1 rounded-2xl bg-white/97 border border-white shadow-lg p-5 flex flex-col justify-between overflow-hidden">
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-teal-500 via-indigo-500 to-amber-500" />

                      {/* Top Header: Role Pill + Updated ReFIREly Logo */}
                      <div className="flex items-start justify-between gap-3 pt-1">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider border ${roleMeta.badgeBg} ${roleMeta.badgeText} ${roleMeta.badgeBorder}`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{roleMeta.shortLabel}</span>
                        </span>

                        <div className="rounded-xl bg-white border border-slate-200/90 shadow-sm p-1 shrink-0">
                          <img
                            src="/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg"
                            alt="ReFIREly Logo"
                            className={isWide ? 'w-14 h-14 object-contain rounded-lg' : 'w-16 h-16 object-contain rounded-lg'}
                          />
                        </div>
                      </div>

                      {/* Middle Content: Avatar + User Details */}
                      <div className={isWide ? 'flex items-center gap-4 -mt-3' : 'flex flex-col items-center text-center gap-3 my-2'}>
                        <div
                          className={`${
                            isWide ? 'w-24 h-24 rounded-2xl' : 'w-28 h-28 rounded-3xl'
                          } shrink-0 overflow-hidden border-2 border-indigo-200 bg-gradient-to-br from-teal-600 via-indigo-600 to-amber-500 flex items-center justify-center shadow-md`}
                        >
                          {safeAvatarSrc ? (
                            <img
                              src={safeAvatarSrc}
                              alt={profile.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-display text-3xl font-black text-white">
                              {initials}
                            </span>
                          )}
                        </div>

                        <div className={`min-w-0 flex-1 ${isWide ? '' : 'w-full'}`}>
                          <h3 className={`font-display font-black text-slate-900 tracking-tight truncate ${isWide ? 'text-2xl' : 'text-3xl'}`}>
                            {profile.name}
                          </h3>
                          {profile.occupationOrBackground && (
                            <p className={`font-bold text-indigo-700 truncate ${isWide ? 'text-xs' : 'text-sm mt-0.5'}`}>
                              {profile.occupationOrBackground}
                            </p>
                          )}
                          <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-700 font-semibold mt-1 ${isWide ? 'text-[11px]' : 'text-xs justify-center'}`}>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                              <span>{locationLine || profile.originCountry}</span>
                            </span>
                            {profile.targetCountry && (
                              <span className="text-teal-700 font-bold">
                                • Target: {profile.targetCountry}
                              </span>
                            )}
                          </div>
                          <p className={`text-slate-600 leading-snug mt-1.5 ${isWide ? 'text-[11px]' : 'text-xs px-2'}`}>
                            {trimmedBio}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Strip: Stats + Handle */}
                      <div className="space-y-2 pt-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-100/90 border border-slate-200/80 text-[11px] font-bold text-slate-800">
                          <span className="inline-flex items-center gap-1">
                            <Globe className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{visitedCount} Countries Visited</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Languages className="w-3.5 h-3.5 text-teal-600" />
                            <span>{langCount || 1} {langCount === 1 ? 'Language' : 'Languages'}</span>
                          </span>
                          {socialToggles[0] && (
                            <span className="text-emerald-700">{socialToggles[0].shortLabel}</span>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 px-0.5">
                          <span className="truncate">{shareUrl.replace(/^https?:\/\//, '')}</span>
                          <span className="text-teal-700 shrink-0">Verified FIRE Network</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="px-5 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-indigo-600" />}
              <span>{copiedLink ? 'Profile Link Copied!' : 'Copy Profile Link'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-950 text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {exportSuccess ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4 text-indigo-600" />}
                <span>{exportSuccess ? 'PNG Saved!' : 'Download PNG'}</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={isExporting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 transition-all inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Card Image</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
