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
  MessageCircle,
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

const REFIRELY_LOGO_PATH = '/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg';

async function fetchBlobAsDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob || blob.size === 0) return null;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(' ');
    if (joined.length < text.trim().length) {
      const last = lines[maxLines - 1];
      let truncated = last;
      while (truncated.length > 3 && ctx.measureText(`${truncated}...`).width > maxWidth) {
        truncated = truncated.slice(0, -1);
      }
      lines[maxLines - 1] = `${truncated}...`;
    }
  }
  return lines;
}

export const ProfileShareCardModal: React.FC<ProfileShareCardModalProps> = ({
  isOpen,
  onClose,
  memberAccount,
  shareUrl,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<'wide' | 'square'>('wide');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string>('');
  const [avatarImgError, setAvatarImgError] = useState<boolean>(false);
  const [logoDataUrl, setLogoDataUrl] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const profile = memberAccount.profile;
  const rawAvatar = (profile.avatarUrl || '').trim();

  // Preload local ReFIREly logo as data URL so html-to-image & Canvas export always include it crisply
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    fetchBlobAsDataUrl(REFIRELY_LOGO_PATH).then((dataUrl) => {
      if (!cancelled && dataUrl) {
        setLogoDataUrl(dataUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Convert external HTTPS avatars (including Google Auth lh3.googleusercontent.com) via CORS or wsrv.nl
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setAvatarImgError(false);

    if (!rawAvatar) {
      setAvatarDataUrl('');
      return;
    }

    if (rawAvatar.startsWith('data:')) {
      setAvatarDataUrl(rawAvatar);
      return;
    }

    const loadAvatarDataUrl = async () => {
      const direct = await fetchBlobAsDataUrl(rawAvatar);
      if (direct) {
        if (!cancelled) setAvatarDataUrl(direct);
        return;
      }

      if (rawAvatar.startsWith('http://') || rawAvatar.startsWith('https://')) {
        const proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(rawAvatar)}&w=400&h=400&fit=cover&output=jpg`;
        const proxied = await fetchBlobAsDataUrl(proxiedUrl);
        if (proxied) {
          if (!cancelled) setAvatarDataUrl(proxied);
          return;
        }
      }

      if (!cancelled) setAvatarDataUrl('');
    };

    loadAvatarDataUrl();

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
  const previewAvatarSrc = !avatarImgError ? (avatarDataUrl || rawAvatar) : '';
  const previewLogoSrc = logoDataUrl || REFIRELY_LOGO_PATH;
  const whatsappText = encodeURIComponent(
    `Connect with ${profile.name} (${roleMeta.shortLabel}) in ${locationLine || profile.originCountry || 'the ReFIREly Network'} on ReFIREly: ${shareUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  const renderCanvasCardFallback = async (): Promise<string> => {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.scale(scale, scale);

    // 1. Dark Editorial Frame Background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.5, '#1e1b4b');
    bgGrad.addColorStop(1, '#042f2e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. White Inner Card
    const pad = 16;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    ctx.save();
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 16);
    ctx.fillStyle = '#fcfdff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.clip();

    // Top Accent Bar
    const accentGrad = ctx.createLinearGradient(pad, pad, pad + cardW, pad);
    accentGrad.addColorStop(0, '#14b8a6');
    accentGrad.addColorStop(0.5, '#6366f1');
    accentGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = accentGrad;
    ctx.fillRect(pad, pad, cardW, 5);

    const innerLeft = pad + 22;
    const innerRight = pad + cardW - 22;

    // 3. Role Pill (Top-Left)
    const roleLabel = roleMeta.shortLabel.toUpperCase();
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    const pillWidth = Math.min(240, ctx.measureText(roleLabel).width + 28);
    drawRoundedRect(ctx, innerLeft, pad + 20, pillWidth, 24, 12);
    ctx.fillStyle = '#eef2ff';
    ctx.fill();
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#3730a3';
    ctx.fillText(roleLabel, innerLeft + 14, pad + 35.5);

    // 4. ReFIREly Logo Badge (Top-Right)
    const logoBoxSize = isWide ? 60 : 68;
    const logoBoxX = innerRight - logoBoxSize;
    const logoBoxY = pad + 18;
    drawRoundedRect(ctx, logoBoxX, logoBoxY, logoBoxSize, logoBoxSize, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();

    const loadedLogo = await loadHtmlImage(logoDataUrl || REFIRELY_LOGO_PATH);
    if (loadedLogo) {
      ctx.save();
      drawRoundedRect(ctx, logoBoxX + 4, logoBoxY + 4, logoBoxSize - 8, logoBoxSize - 8, 8);
      ctx.clip();
      ctx.drawImage(loadedLogo, logoBoxX + 4, logoBoxY + 4, logoBoxSize - 8, logoBoxSize - 8);
      ctx.restore();
    } else {
      ctx.fillStyle = '#4f46e5';
      ctx.font = '800 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ReFIREly', logoBoxX + logoBoxSize / 2, logoBoxY + logoBoxSize / 2 + 4);
      ctx.textAlign = 'left';
    }

    // 5. User Avatar
    const loadedAvatar = avatarDataUrl ? await loadHtmlImage(avatarDataUrl) : null;
    const avatarSize = isWide ? 96 : 112;
    const avatarX = isWide ? innerLeft : (width - avatarSize) / 2;
    const avatarY = isWide ? pad + 64 : pad + 78;

    ctx.save();
    drawRoundedRect(ctx, avatarX, avatarY, avatarSize, avatarSize, isWide ? 18 : 24);
    const avGrad = ctx.createLinearGradient(avatarX, avatarY, avatarX + avatarSize, avatarY + avatarSize);
    avGrad.addColorStop(0, '#0d9488');
    avGrad.addColorStop(0.55, '#4f46e5');
    avGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = avGrad;
    ctx.fill();
    ctx.clip();

    if (loadedAvatar) {
      const imgAspect = loadedAvatar.width / Math.max(1, loadedAvatar.height);
      let drawW = avatarSize;
      let drawH = avatarSize;
      let drawX = avatarX;
      let drawY = avatarY;
      if (imgAspect > 1) {
        drawW = avatarSize * imgAspect;
        drawX = avatarX - (drawW - avatarSize) / 2;
      } else if (imgAspect < 1) {
        drawH = avatarSize / imgAspect;
        drawY = avatarY - (drawH - avatarSize) / 2;
      }
      ctx.drawImage(loadedAvatar, drawX, drawY, drawW, drawH);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${isWide ? 32 : 38}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(initials || 'R', avatarX + avatarSize / 2, avatarY + avatarSize / 2 + 12);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    drawRoundedRect(ctx, avatarX, avatarY, avatarSize, avatarSize, isWide ? 18 : 24);
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 6. User Text Details
    if (isWide) {
      const textX = avatarX + avatarSize + 18;
      const textMaxW = logoBoxX - textX - 12;
      const fullMaxW = innerRight - textX;

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 22px Inter, system-ui, sans-serif';
      let displayName = profile.name;
      while (displayName.length > 4 && ctx.measureText(displayName).width > textMaxW) {
        displayName = displayName.slice(0, -1);
      }
      if (displayName !== profile.name) displayName = `${displayName.trim()}...`;
      ctx.fillText(displayName, textX, avatarY + 22);

      let cursorY = avatarY + 41;
      if (profile.occupationOrBackground) {
        ctx.fillStyle = '#4338ca';
        ctx.font = '700 12px Inter, system-ui, sans-serif';
        let occ = profile.occupationOrBackground;
        while (occ.length > 4 && ctx.measureText(occ).width > fullMaxW) {
          occ = occ.slice(0, -1);
        }
        if (occ !== profile.occupationOrBackground) occ = `${occ.trim()}...`;
        ctx.fillText(occ, textX, cursorY);
        cursorY += 18;
      }

      ctx.fillStyle = '#334155';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      const locText = `${locationLine || profile.originCountry}${
        profile.targetCountry ? `  •  Target: ${profile.targetCountry}` : ''
      }`;
      ctx.fillText(locText, textX, cursorY);
      cursorY += 18;

      ctx.fillStyle = '#475569';
      ctx.font = '400 11px Inter, system-ui, sans-serif';
      const bioLines = wrapCanvasText(ctx, trimmedBio, fullMaxW, 3);
      bioLines.forEach((line, idx) => {
        ctx.fillText(line, textX, cursorY + idx * 15);
      });
    } else {
      ctx.textAlign = 'center';
      let cursorY = avatarY + avatarSize + 34;

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 28px Inter, system-ui, sans-serif';
      ctx.fillText(profile.name, width / 2, cursorY);
      cursorY += 22;

      if (profile.occupationOrBackground) {
        ctx.fillStyle = '#4338ca';
        ctx.font = '700 14px Inter, system-ui, sans-serif';
        ctx.fillText(profile.occupationOrBackground, width / 2, cursorY);
        cursorY += 22;
      }

      ctx.fillStyle = '#334155';
      ctx.font = '600 12.5px Inter, system-ui, sans-serif';
      const locText = `${locationLine || profile.originCountry}${
        profile.targetCountry ? `  •  Target: ${profile.targetCountry}` : ''
      }`;
      ctx.fillText(locText, width / 2, cursorY);
      cursorY += 24;

      ctx.fillStyle = '#475569';
      ctx.font = '400 12.5px Inter, system-ui, sans-serif';
      const bioLines = wrapCanvasText(ctx, trimmedBio, cardW - 64, 4);
      bioLines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, cursorY + idx * 18);
      });
      ctx.textAlign = 'left';
    }

    // 7. Bottom Stats Pill Strip
    const statsY = pad + cardH - 68;
    drawRoundedRect(ctx, innerLeft, statsY, cardW - 44, 34, 10);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '700 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#1e293b';
    const statItems = [
      `${visitedCount} Countries Visited`,
      `${langCount || 1} ${langCount === 1 ? 'Language' : 'Languages'}`,
      socialToggles[0]?.shortLabel || 'Open to Connect',
    ];
    ctx.fillText(statItems[0], innerLeft + 14, statsY + 21);
    ctx.textAlign = 'center';
    ctx.fillText(statItems[1], width / 2, statsY + 21);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#047857';
    ctx.fillText(statItems[2], innerRight - 14, statsY + 21);
    ctx.textAlign = 'left';

    // 8. Footer URL & Verified Network Label
    const footY = pad + cardH - 14;
    ctx.font = '700 10.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(shareUrl.replace(/^https?:\/\//, ''), innerLeft + 2, footY);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f766e';
    ctx.fillText('Verified FIRE Network', innerRight - 2, footY);
    ctx.textAlign = 'left';

    ctx.restore();
    return canvas.toDataURL('image/png');
  };

  const generateSafeCardPngDataUrl = async (): Promise<string> => {
    const canUseDomCapture =
      Boolean(cardRef.current) &&
      (!rawAvatar || Boolean(avatarDataUrl) || avatarImgError);

    if (canUseDomCapture && cardRef.current) {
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
        if (dataUrl && dataUrl.startsWith('data:image/')) {
          return dataUrl;
        }
      } catch {
        // Fall through to deterministic HTML5 Canvas renderer
      }
    }

    return renderCanvasCardFallback();
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const dataUrl = await generateSafeCardPngDataUrl();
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
    setIsExporting(true);
    setExportError(null);
    try {
      const dataUrl = await generateSafeCardPngDataUrl();
      const blob = dataUrlToBlob(dataUrl);
      const file = new File([blob], `Refirely-Profile-${fileNameSlug}.png`, { type: 'image/png' });

      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `${profile.name} – ${roleMeta.shortLabel} on ReFIREly`,
          text: `Connect with ${profile.name} in ${locationLine || 'the ReFIREly Community'}: ${shareUrl}`,
          url: shareUrl,
          files: [file],
        });
      } else if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `${profile.name} – ${roleMeta.shortLabel} on ReFIREly`,
          text: `Connect with ${profile.name} in ${locationLine || 'the ReFIREly Community'}:`,
          url: shareUrl,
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
      .catch(() => {
        try {
          const textArea = document.createElement('textarea');
          textArea.value = shareUrl;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          setCopiedLink(true);
          setTimeout(() => setCopiedLink(false), 2400);
        } catch {}
      });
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
                src={previewLogoSrc}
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
                            src={previewLogoSrc}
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
                          {previewAvatarSrc ? (
                            <img
                              src={previewAvatarSrc}
                              alt={profile.name}
                              referrerPolicy="no-referrer"
                              onError={() => setAvatarImgError(true)}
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
          <div className="px-5 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-indigo-600" />}
                <span>{copiedLink ? 'Profile Link Copied!' : 'Copy Profile Link'}</span>
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </div>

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
