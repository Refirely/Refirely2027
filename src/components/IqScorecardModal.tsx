import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Share2, Square, Smartphone, Shield, Sparkles, Check, Award, Trophy } from 'lucide-react';
import { IqArchetypeInfo } from '../utils/iqQuizEngine';
import { ensureHtmlToImageLoaded, dataUrlToBlob } from '../utils/htmlToImageExport';

interface IqScorecardModalProps {
  isOpen: boolean;
  onClose: () => void;
  score: number;
  correctCount: number;
  totalQuestions: number;
  percentile: number;
  archetype: IqArchetypeInfo;
  badgeUnlocked: boolean;
  playerName?: string;
}

export const IqScorecardModal: React.FC<IqScorecardModalProps> = ({
  isOpen,
  onClose,
  score,
  correctCount,
  totalQuestions,
  percentile,
  archetype,
  badgeUnlocked,
  playerName,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<'post' | 'story'>('post');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isStory = format === 'story';
  const width = 540;
  const height = isStory ? 960 : 540;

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
      a.download = `Refirely-Global-Freedom-IQ-${score}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2600);
    } catch (err) {
      console.error('IQ Card export error:', err);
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
      const file = new File([blob], `Refirely-Global-Freedom-IQ-${score}.png`, { type: 'image/png' });
      const challengeUrl = `https://refirely.com/iq-quiz?challenge=${score}`;

      if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `My Global Freedom IQ: ${score}/100 (${archetype.title})`,
          text: `I scored ${score}/100 (${archetype.title}) on ReFIREly's Global Freedom IQ! Can you beat my score?`,
          url: challengeUrl,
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

  const cleanPlayerLabel =
    playerName && playerName.trim() && !playerName.toLowerCase().includes('guest')
      ? playerName.trim().split(/\s+/)[0]
      : null;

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
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                  Share Your Global Freedom IQ Card
                </h2>
                <p className="text-[11px] text-slate-500 truncate">
                  Privacy-first scorecard · Zero portfolio balances or personal financial figures shown
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close scorecard modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Controls + Preview */}
          <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex flex-col items-center gap-5 bg-slate-100/80">
            {/* Aspect Ratio Switcher */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setFormat('post')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  format === 'post'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Square className="w-3.5 h-3.5" />
                <span>1:1 Square Card (1080×1080)</span>
              </button>
              <button
                type="button"
                onClick={() => setFormat('story')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  format === 'story'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>9:16 Vertical Story (1080×1920)</span>
              </button>
            </div>

            {/* Scaled Live Card Preview */}
            <div className="w-full flex justify-center overflow-hidden py-1">
              <div
                style={{
                  width: isStory ? 280 : 330,
                  height: isStory ? Math.round((280 / 540) * 960) : 330,
                }}
                className="relative shrink-0 rounded-3xl overflow-hidden shadow-2xl border border-slate-800/30"
              >
                <div
                  style={{
                    width,
                    height,
                    transform: `scale(${isStory ? 280 / 540 : 330 / 540})`,
                    transformOrigin: 'top left',
                  }}
                >
                  {/* ACTUAL EXPORT TARGET NODE */}
                  <div
                    ref={cardRef}
                    style={{ width, height }}
                    className="relative flex flex-col justify-between overflow-hidden text-white select-none"
                  >
                    {/* Crisp Multi-Layered Luminous Gradient Backdrop */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(145deg, #0f172a 0%, #1e1b4b 42%, #0f4c5c 82%, #115e59 100%)',
                      }}
                    />
                    <div
                      className="absolute -top-24 -right-24 rounded-full opacity-35"
                      style={{
                        width: 340,
                        height: 340,
                        background: 'radial-gradient(circle, #f59e0b 0%, transparent 70%)',
                      }}
                    />
                    <div
                      className="absolute -bottom-24 -left-24 rounded-full opacity-35"
                      style={{
                        width: 340,
                        height: 340,
                        background: 'radial-gradient(circle, #2dd4bf 0%, transparent 70%)',
                      }}
                    />
                    <div
                      className="absolute inset-x-0 top-0 h-2"
                      style={{
                        background: 'linear-gradient(90deg, #14b8a6, #6366f1, #f59e0b)',
                      }}
                    />

                    {/* Card Content */}
                    <div
                      className={`relative z-10 flex flex-col justify-between h-full ${
                        isStory ? 'p-10 py-12' : 'p-8'
                      }`}
                    >
                      {/* Top Header: ReFIREly Brand + Quiz Title */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src="/assets/aistudio/Refirely_logo_less_1_mb_10f6f477.jpeg"
                            alt="ReFIREly"
                            crossOrigin="anonymous"
                            className="w-11 h-11 rounded-xl bg-white p-0.5 shadow-md object-contain"
                          />
                          <div>
                            <div className="text-xl font-black tracking-tight text-white leading-none">
                              ReFIREly
                            </div>
                            <div className="text-[11px] font-bold uppercase tracking-widest text-teal-300 mt-1">
                              Global Freedom IQ
                            </div>
                          </div>
                        </div>

                        <div className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold tracking-wide text-amber-200 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          <span>209 Countries</span>
                        </div>
                      </div>

                      {/* Center Hero: Score + Archetype */}
                      <div className={`flex flex-col items-center text-center ${isStory ? 'my-auto space-y-6' : 'my-auto space-y-3.5'}`}>
                        {cleanPlayerLabel && (
                          <div className="text-sm font-bold uppercase tracking-widest text-teal-200/90">
                            {cleanPlayerLabel}’s Official Result
                          </div>
                        )}

                        <div className="relative flex flex-col items-center justify-center">
                          <div
                            className="rounded-[2rem] border border-white/20 bg-white/10 px-10 py-5 shadow-xl"
                            style={{ backdropFilter: 'blur(12px)' }}
                          >
                            <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-300 mb-1">
                              Global Freedom IQ Score
                            </div>
                            <div className="flex items-baseline justify-center gap-1.5">
                              <span
                                className="font-black tracking-tight leading-none text-white"
                                style={{ fontSize: isStory ? 92 : 76 }}
                              >
                                {score}
                              </span>
                              <span className="text-2xl font-extrabold text-teal-300">/100</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 text-slate-950 font-black text-base shadow-lg">
                            <span>{archetype.emoji}</span>
                            <span>{archetype.title}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-200 max-w-sm mx-auto leading-snug">
                            Beat <strong className="text-amber-300">{percentile}%</strong> of players this week ·{' '}
                            {correctCount}/{totalQuestions} answered right
                          </p>
                        </div>

                        {badgeUnlocked && (
                          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-indigo-500/30 border border-indigo-300/40 text-indigo-100 text-xs font-extrabold">
                            <Award className="w-4 h-4 text-amber-300" />
                            <span>Freedom Scholar Badge Unlocked</span>
                          </div>
                        )}
                      </div>

                      {/* Bottom CTA Footer */}
                      <div className="pt-4 border-t border-white/15 flex flex-col items-center text-center gap-2">
                        <div className="px-5 py-2.5 rounded-2xl bg-white text-slate-950 font-black text-sm shadow-lg">
                          Can you beat my score? Play free at Refirely.com
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300/90">
                          <Shield className="w-3.5 h-3.5 text-teal-300" />
                          <span>Geoarbitrage · Visas · Taxes · Global FIRE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {exportError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                {exportError}
              </p>
            )}
          </div>

          {/* Footer Action Buttons */}
          <div className="px-5 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Private balances are never rendered on shared cards.</span>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={isExporting}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
              >
                {exportSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Saved PNG!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>{isExporting ? 'Rendering PNG...' : 'Download PNG Card'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
