import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { getViewUrl } from '../utils/seo';
import {
  User, Shield, MessageCircle, Menu, X,
  LogIn, UserPlus, LogOut, ChevronDown, Settings, Globe,
  BookOpen, LayoutDashboard, Download, Flame, Compass, Wallet, CheckCircle2, Eye, Brain
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onOpenBrandKit?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenBrandKit }) => {
  const {
    currentView,
    setCurrentView,
    userProfile,
    isOwnerAdmin,
    updateUserProfile,
    savedCountryIds,
    dmThreads,
    isAuthenticated,
    currentUserId,
    openAuthModal,
    openEditProfile,
    openPublicProfile,
    logout,
    journalEntries,
    firebaseUser,
    comparedCountryIds,
    enterAndroidAppPreview,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalUnreadDms = dmThreads.reduce((sum, t) => sum + (t.unreadCount || 0), 0);
  const canAccessAdmin = isOwnerAdmin || userProfile.role === 'admin';
  const isPreviewHost =
    typeof window !== 'undefined' &&
    (window.location.hostname.includes('run.app') ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1');
  const showAndroidPreviewToggle = canAccessAdmin || isPreviewHost;

  const handleNav = (view: typeof currentView) => {
    if (view === 'admin' && userProfile.role !== 'admin' && isOwnerAdmin) {
      updateUserProfile({ role: 'admin' });
    }
    setCurrentView(view);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDashboardTab = (tab: string) => {
    try {
      localStorage.setItem('refirely_user_dashboard_tab', tab);
      window.dispatchEvent(new CustomEvent('refirely-dashboard-tab', { detail: tab }));
    } catch {
      // ignore storage errors
    }
    setCurrentView('dashboard');
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnchorNav = (e: React.MouseEvent<HTMLAnchorElement>, view: typeof currentView) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.button) {
      e.preventDefault();
      handleNav(view);
    }
  };

  const navItems: { view: typeof currentView; label: string; isActive: boolean; badge?: string; isIqQuiz?: boolean }[] = [
    { view: 'landing', label: 'Home', isActive: currentView === 'landing' },
    { view: 'explore', label: 'Explore Havens', isActive: currentView === 'explore' || currentView === 'country-detail' },
    { view: 'dossiers', label: 'Dossiers', isActive: currentView === 'dossiers' || currentView === 'dossier-pdf' },
    { view: 'compare', label: 'Compare', isActive: currentView === 'compare' },
    { view: 'fire-calculator', label: 'FIRE', isActive: currentView === 'fire-calculator' },
    { view: 'scout', label: 'Scout & Hop', isActive: currentView === 'scout' },
    { view: 'visa-check', label: 'Visa Check', isActive: currentView === 'visa-check', badge: 'New' },
    { view: 'community', label: 'Expats', isActive: currentView === 'community' || currentView === 'public-profile' },
    { view: 'iq-quiz', label: 'Global Freedom IQ', isActive: currentView === 'iq-quiz', isIqQuiz: true },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-xl border-b border-indigo-100/90 text-slate-800 shadow-xs">
      {/* Multi-Colored Top Accent Line */}
      <div className="h-1 w-full bg-gradient-to-r from-teal-500 via-indigo-500 via-50% to-amber-500" />

      {/* Responsive 3-zone Top Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2 lg:gap-4">
        
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={getViewUrl('landing')}
            onClick={(e) => handleAnchorNav(e, 'landing')}
            className="flex items-center gap-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl group shrink-0 py-1"
            aria-label="ReFIREly Home"
          >
            <BrandLogo variant="full" size="md" />
          </a>
        </div>

        {/* Zone 2: Primary navigation links with animated active pill */}
        <nav className="hidden md:flex items-center gap-0.5 text-[11px] xl:text-[13px] font-semibold text-slate-600 min-w-0 p-1 rounded-2xl bg-slate-100/80 border border-slate-200/70">
          {navItems.map((item) => (
            <a
              key={item.view}
              href={getViewUrl(item.view)}
              onClick={(e) => handleAnchorNav(e, item.view)}
              className={`relative whitespace-nowrap shrink-0 transition-colors py-1.5 px-1.5 xl:px-2.5 rounded-xl cursor-pointer inline-flex items-center gap-1 ${
                item.isActive
                  ? 'text-white font-bold'
                  : item.isIqQuiz
                  ? 'text-indigo-900 font-extrabold bg-gradient-to-r from-indigo-50 via-violet-50 to-amber-50 border border-indigo-200/90 hover:border-indigo-300 shadow-2xs'
                  : 'text-slate-600 hover:text-indigo-950 hover:bg-white/60'
              }`}
            >
              {item.isActive && (
                <motion.span
                  layoutId="navbarActivePill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-teal-600 shadow-xs"
                />
              )}
              {item.isIqQuiz && (
                <span className="relative z-10 text-xs leading-none" aria-hidden="true">
                  🧠
                </span>
              )}
              <span className="relative z-10">{item.label}</span>
              {item.badge && (
                <span
                  className={`relative z-10 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full leading-none tracking-tight transition-colors ${
                    item.isActive
                      ? 'bg-white/25 text-white ring-1 ring-white/40'
                      : 'bg-gradient-to-r from-indigo-50 via-violet-50 to-teal-50 text-indigo-700 border border-indigo-200/80 shadow-2xs'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </a>
          ))}
        </nav>

        {/* Zone 3: Compact Right Utility & Account Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Instant 1-Click Switch to Android App Mode (Preview & Admin Only) */}
          {showAndroidPreviewToggle && (
            <button
              type="button"
              onClick={enterAndroidAppPreview}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-extrabold rounded-xl bg-indigo-50/90 hover:bg-indigo-100 text-indigo-900 border border-indigo-200/90 transition-all cursor-pointer shrink-0 shadow-2xs"
              title="Switch Preview to Android App Mode"
            >
              <span>📱</span>
              <span className="hidden xl:inline">Android</span>
              <span>App</span>
            </button>
          )}

          {/* Direct Messages link with dynamic notification badge */}
          <button
            onClick={() => {
              if (!isAuthenticated) {
                openAuthModal('login');
                return;
              }
              handleNav('messages');
            }}
            className={`${!isAuthenticated ? 'hidden sm:inline-flex' : 'inline-flex'} relative p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-orange-800 hover:bg-orange-50/60 transition-colors cursor-pointer ${
              currentView === 'messages' ? 'bg-orange-50 text-orange-800' : ''
            }`}
            title={
              !isAuthenticated
                ? 'Sign in to access Expat Direct Messages'
                : totalUnreadDms > 0
                ? `Direct Messages (${totalUnreadDms} unread message${totalUnreadDms > 1 ? 's' : ''})`
                : 'Direct Messages'
            }
            aria-label="Direct Messages"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            {isAuthenticated && totalUnreadDms > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[18px] items-center justify-center px-1 rounded-full bg-orange-600 text-[10px] font-extrabold text-white ring-2 ring-white shadow-xs">
                <span className="absolute -inset-0.5 rounded-full bg-orange-500 opacity-75 animate-ping" />
                <span className="relative z-10">{totalUnreadDms > 9 ? '9+' : totalUnreadDms}</span>
              </span>
            )}
          </button>

          {/* User Account / Profile dropdown or Login/Signup buttons */}
          {isAuthenticated ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-1.5 p-1 pl-1.5 pr-2.5 rounded-full border transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-2xs cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-orange-50 border-orange-300 text-orange-950'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                }`}
              >
                <div className="relative">
                  {(() => {
                    const rawAvatar = userProfile.avatarUrl || '';
                    const isSample = !rawAvatar || rawAvatar.includes('images.unsplash.com');
                    const effectiveAvatar =
                      isSample && firebaseUser?.photoURL ? firebaseUser.photoURL : rawAvatar;

                    return effectiveAvatar ? (
                      <img
                        src={effectiveAvatar}
                        alt={userProfile.name}
                        className="w-7 h-7 rounded-full object-cover ring-2 ring-orange-500/30"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-orange-500/30">
                        {userProfile.name.charAt(0)}
                      </div>
                    );
                  })()}
                </div>
                <span className="hidden sm:inline text-xs font-semibold max-w-[85px] truncate">
                  {userProfile.name.split(' ')[0]}
                </span>
                {canAccessAdmin && (
                  <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                    Admin
                  </span>
                )}
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {/* Unified, De-duplicated User Profile Dropdown Menu */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 text-xs text-slate-700 animate-in fade-in zoom-in-95 duration-150">
                  {/* User info banner */}
                  <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/70">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-slate-900 text-xs truncate">{userProfile.name}</p>
                      {firebaseUser && (
                        <span className="text-[10px] text-emerald-700 font-semibold shrink-0">
                          Google Linked
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{userProfile.email}</p>
                    <p className="text-[11px] text-slate-600 font-medium mt-1">
                      Target: <strong className="text-slate-900">{userProfile.targetCountry}</strong> · {userProfile.relocationStatus || 'Exploring'}
                    </p>
                  </div>

                  {/* Member Workspace & Dashboard Shortcuts */}
                  <div className="py-1">
                    <p className="px-3.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Member Workspace
                    </p>
                    <button
                      onClick={() => navigateToDashboardTab('overview')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-semibold text-slate-800">
                        <LayoutDashboard className="w-3.5 h-3.5 text-orange-600" />
                        <span>My Relocation Dashboard</span>
                      </span>
                      {savedCountryIds.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-orange-100 text-orange-800 font-bold font-mono">
                          {savedCountryIds.length} saved
                        </span>
                      )}
                    </button>

                    <button
                      onClick={() => navigateToDashboardTab('financials')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>5-Scheme Financial Ledger</span>
                    </button>

                    <button
                      onClick={() => handleNav('fire-calculator')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Flame className="w-3.5 h-3.5 text-orange-600" />
                        <span>FIRE &amp; Runway Calculator</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">
                        Full Suite
                      </span>
                    </button>

                    <button
                      onClick={() => navigateToDashboardTab('scout')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Saved Scout &amp; Hop Roadmaps</span>
                    </button>

                    <button
                      onClick={() => navigateToDashboardTab('journal')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                        <span>Country Journal &amp; Notes</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 text-purple-800 font-bold font-mono">
                        {Object.keys(journalEntries).length}
                      </span>
                    </button>

                    <button
                      onClick={() => navigateToDashboardTab('checklist')}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                      <span>Checklist, Visas &amp; Meetups</span>
                    </button>
                  </div>

                  {/* Expat Profile & Public Dossier Actions */}
                  <div className="py-1 border-t border-slate-100">
                    <p className="px-3.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Profile &amp; Travel Log
                    </p>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        openEditProfile('about');
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Settings className="w-3.5 h-3.5 text-orange-600" />
                        <span>Edit Expat Profile &amp; Photo</span>
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        openEditProfile('travel');
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        <span>Travel History &amp; Languages</span>
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-bold font-mono">
                        {userProfile.travelHistory?.length || 0}
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        openPublicProfile(currentUserId);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-orange-50/70 hover:text-orange-950 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-indigo-600" />
                      <span>View My Public Profile Card</span>
                    </button>
                  </div>

                  {/* Admin Tools (if Admin) */}
                  {canAccessAdmin && (
                    <div className="py-1 border-t border-slate-100 bg-amber-50/40">
                      <p className="px-3.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        Admin Tools
                      </p>
                      <button
                        onClick={() => handleNav('admin')}
                        className="w-full text-left px-3.5 py-2 hover:bg-amber-100/70 text-amber-950 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-amber-600" />
                        <span>Admin CMS Console</span>
                      </button>
                      {onOpenBrandKit && (
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            onOpenBrandKit();
                          }}
                          className="w-full text-left px-3.5 py-2 hover:bg-amber-100/70 text-slate-800 flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Download className="w-3.5 h-3.5 text-indigo-600" />
                            <span>4K Brand &amp; Logo Kit</span>
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">PNG / SVG</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Session & Logout Controls */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Mobile-only prominent Log In & Sign Up buttons (< sm) */}
              <div className="flex sm:hidden items-center gap-1.5">
                <button
                  onClick={() => openAuthModal('login')}
                  className="px-2.5 py-2 min-h-[36px] text-[11px] font-bold rounded-lg text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1 shadow-2xs cursor-pointer whitespace-nowrap"
                >
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => openAuthModal('signup')}
                  className="px-2.5 py-2 min-h-[36px] text-[11px] font-extrabold rounded-lg bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 transition-all flex items-center gap-1 shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <span>Sign Up</span>
                </button>
              </div>

              {/* Desktop / Tablet Log In & Sign Up buttons (>= sm) */}
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => openAuthModal('signup')}
                  className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-800 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 border border-slate-200/90 transition-all shrink-0 flex items-center justify-center cursor-pointer shadow-2xs"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-slate-900" /> : <Menu className="w-5 h-5 text-slate-900" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-6 bg-white border-b border-slate-200 shadow-xl space-y-3 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col space-y-1">
            <button
              onClick={() => handleNav('landing')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'landing' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => handleNav('explore')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'explore' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Explore Havens
            </button>
            <button
              onClick={() => handleNav('dossiers')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'dossiers' || currentView === 'dossier-pdf' ? 'bg-indigo-50 text-indigo-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Dossiers Store
            </button>
            <button
              onClick={() => handleNav('compare')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'compare' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Compare Matrix ({comparedCountryIds.length})
            </button>
            <button
              onClick={() => handleNav('fire-calculator')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'fire-calculator' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              FIRE &amp; Runway Calculator
            </button>
            <button
              onClick={() => handleNav('scout')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'scout' ? 'bg-indigo-50 text-indigo-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Scout &amp; Hop Planner
            </button>
            <button
              onClick={() => handleNav('visa-check')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between ${
                currentView === 'visa-check' ? 'bg-teal-50 text-teal-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>Visa Check &amp; Mobility</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/80">
                New
              </span>
            </button>
            <button
              onClick={() => handleNav('community')}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentView === 'community' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Expats
            </button>
            <button
              onClick={() => handleNav('iq-quiz')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between ${
                currentView === 'iq-quiz'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gradient-to-r from-indigo-50 via-violet-50 to-amber-50 text-indigo-950 border border-indigo-200/80'
              }`}
            >
              <span className="flex items-center gap-2">
                <Brain className={`w-4 h-4 ${currentView === 'iq-quiz' ? 'text-white' : 'text-indigo-600'}`} />
                <span>🧠 Global Freedom IQ</span>
              </span>
              <span
                className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                  currentView === 'iq-quiz'
                    ? 'bg-white/25 text-white'
                    : 'bg-white text-indigo-700 border border-indigo-200'
                }`}
              >
                90s Quiz
              </span>
            </button>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                  return;
                }
                handleNav('messages');
              }}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-between cursor-pointer ${
                currentView === 'messages' ? 'bg-orange-50 text-orange-950 font-bold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-orange-600" />
                <span>Direct Messages</span>
              </span>
              {!isAuthenticated ? (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                  Members Only
                </span>
              ) : totalUnreadDms > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-600 text-white shadow-2xs">
                  {totalUnreadDms} new
                </span>
              ) : null}
            </button>

            {showAndroidPreviewToggle && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  enterAndroidAppPreview();
                }}
                className="text-left px-3 py-2 rounded-lg text-sm font-bold flex items-center justify-between bg-indigo-50 text-indigo-900 border border-indigo-200 cursor-pointer mt-1"
              >
                <span className="flex items-center gap-2">
                  <span>📱</span>
                  <span>Open Android App Mode</span>
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-indigo-600 text-white">
                  Preview
                </span>
              </button>
            )}
          </div>

          {/* Mobile User Profile Section */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-orange-50/80 border border-orange-100">
                  {userProfile.avatarUrl ? (
                    <img
                      src={userProfile.avatarUrl}
                      alt={userProfile.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-orange-500/30"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
                      {userProfile.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{userProfile.name}</p>
                    <p className="text-[10px] text-orange-800 font-medium truncate">
                      Target: {userProfile.targetCountry} · {userProfile.relocationStatus || 'Exploring'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <button
                    onClick={() => navigateToDashboardTab('overview')}
                    className={`w-full px-3 py-2 text-xs font-bold rounded-lg border flex items-center justify-center gap-1.5 cursor-pointer ${
                      currentView === 'dashboard'
                        ? 'bg-orange-600 text-white border-orange-600'
                        : 'bg-orange-50 hover:bg-orange-100 text-orange-950 border-orange-200'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>My Relocation Dashboard</span>
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => navigateToDashboardTab('financials')}
                      className="px-2.5 py-2 text-xs rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1.5 font-medium"
                    >
                      <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Financials</span>
                    </button>
                    <button
                      onClick={() => navigateToDashboardTab('journal')}
                      className="px-2.5 py-2 text-xs rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1.5 font-medium"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                      <span>Journal ({Object.keys(journalEntries).length})</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openEditProfile('about');
                      }}
                      className="px-2.5 py-2 text-xs rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1.5 font-medium"
                    >
                      <Settings className="w-3.5 h-3.5 text-orange-600" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openEditProfile('travel');
                      }}
                      className="px-2.5 py-2 text-xs rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center gap-1.5 font-medium"
                    >
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span>Travel Log</span>
                    </button>
                  </div>
                  {canAccessAdmin && (
                    <button
                      onClick={() => handleNav('admin')}
                      className="w-full px-3 py-2 text-xs font-bold rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200 flex items-center justify-center gap-1.5"
                    >
                      <Shield className="w-3.5 h-3.5 text-amber-600" />
                      <span>Admin CMS Console</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg flex items-center justify-center gap-1.5 border border-rose-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out ({userProfile.name.split(' ')[0]})</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 flex items-center justify-center gap-1.5 border border-slate-200"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signup');
                  }}
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
