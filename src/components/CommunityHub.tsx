import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CommunityMemberRole, CommunityThread } from '../types';
import { PublicMemberDirectory } from './PublicMemberDirectory';
import { ThailandInsiderBanner } from './ThailandInsiderBanner';
import {
  MessageSquare,
  ThumbsUp,
  Plus,
  Search,
  MapPin,
  Send,
  X,
  Users,
  MessageCircle,
  ExternalLink,
  Trash2,
  UserPlus,
  Edit3,
  ArrowDown,
  Coffee,
  Compass,
  Building2,
} from 'lucide-react';

export const CommunityHub: React.FC = () => {
  const {
    threads,
    addThread,
    addComment,
    toggleUpvoteThread,
    deleteThread,
    countries,
    userProfile,
    isAuthenticated,
    currentUserId,
    isOwnerAdmin,
    openAuthModal,
    openEditProfile,
    openPublicProfile,
    startDmWithPeer,
    publicMemberAccounts, privateRoster,
    thailandMentorsEnabled,
  } = useApp();

  const [hubTab, setHubTab] = useState<'discussions' | 'profiles'>('profiles');
  const [heroSelectedRole, setHeroSelectedRole] = useState<'all' | CommunityMemberRole>('all');

  const [selectedCountryFilter, setSelectedCountryFilter] = useState('All');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal for new post
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCountryId, setNewCountryId] = useState(countries[0]?.id || 'portugal');
  const [newCategory, setNewCategory] = useState<CommunityThread['category']>('Visas & Paperwork');

  // Expanded thread & comments
  const [expandedThreadId, setExpandedThreadId] = useState<string | null>(threads[0]?.id || null);
  const [commentText, setCommentText] = useState('');

  const categories: CommunityThread['category'][] = [
    'Visas & Paperwork',
    'Cost of Living',
    'Housing & Real Estate',
    'Healthcare',
    'Dating & Nightlife',
    'General Expat Life',
  ];

  const isSignedInMember = isAuthenticated && currentUserId !== 'guest';

  const findPublicMemberByName = (name: string) => {
    const clean = name.trim().toLowerCase();
    return publicMemberAccounts.find(
      acc => acc.profile.name.toLowerCase() === clean || acc.name.toLowerCase() === clean
    );
  };

  const filteredThreads = threads.filter(thread => {
    if (selectedCountryFilter !== 'All' && thread.countryId !== selectedCountryFilter) return false;
    if (selectedCategoryFilter !== 'All' && thread.category !== selectedCategoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        thread.title.toLowerCase().includes(q) ||
        thread.content.toLowerCase().includes(q) ||
        thread.countryName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleJumpToRole = (role: 'all' | CommunityMemberRole) => {
    setHubTab('profiles');
    setHeroSelectedRole(role);
    setTimeout(() => {
      document.getElementById('expat-directory-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedInMember) {
      openAuthModal('login');
      return;
    }
    if (!newTitle.trim() || !newContent.trim()) return;
    const countryObj = countries.find(c => c.id === newCountryId);
    addThread({
      countryId: newCountryId,
      countryName: countryObj?.name || 'International',
      category: newCategory,
      title: newTitle.trim(),
      content: newContent.trim(),
      authorName: userProfile.name,
      authorLocation: `${userProfile.originCountry} → ${userProfile.targetCountry}`,
      authorAvatar:
        userProfile.avatarUrl ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    });
    setNewTitle('');
    setNewContent('');
    setIsModalOpen(false);
  };

  const handleAddCommentSubmit = (e: React.FormEvent, threadId: string) => {
    e.preventDefault();
    if (!isSignedInMember) {
      openAuthModal('login');
      return;
    }
    if (!commentText.trim()) return;
    addComment(threadId, commentText.trim());
    setCommentText('');
  };

  const inTownCount = publicMemberAccounts.filter(a => a.profile.socialToggles?.inTownThisWeek).length;
  const coffeeCount = publicMemberAccounts.filter(a => a.profile.socialToggles?.openToCoffeeCoworking).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Vibrant Multi-Colour Editorial Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-50/95 via-white to-amber-50/90 border border-indigo-200/80 shadow-lg shadow-indigo-950/5">
        {/* Top Multi-Colour Rainbow Spectrum Ribbon */}
        <div className="h-2 w-full bg-gradient-to-r from-emerald-400 via-teal-500 via-35% via-indigo-500 via-65% via-fuchsia-500 to-amber-400" />

        {/* Soft Ambient Multi-Colour Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-teal-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-amber-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 w-64 h-64 rounded-full bg-fuchsia-300/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy Column (6 cols) */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-11 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-teal-100/90 via-indigo-100/80 to-amber-100/90 border border-indigo-200/70 text-[11px] font-extrabold uppercase tracking-wider text-indigo-900 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                <span>ReFirely Global Expat Network</span>
              </div>

              <h1
                className="font-display font-extrabold text-slate-950 tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(1.9rem, 3.3vw, 2.95rem)' }}
              >
                Meet the people living{' '}
                <span className="bg-gradient-to-r from-teal-600 via-indigo-600 to-orange-500 bg-clip-text text-transparent">
                  your next chapter
                </span>{' '}
                — before you even pack.
              </h1>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
                Connect directly with FIRE explorers scouting their move, host-country mentors and local scouts who know every neighborhood, and vetted relocation agencies — or grab coastal coffee and cowork with members in town this week.
              </p>
            </div>

            {/* Colourful 3-Track Numbered Capabilities Rail */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleJumpToRole('explorer')}
                className="text-left group cursor-pointer p-3 rounded-2xl bg-gradient-to-br from-teal-50 via-emerald-50/70 to-cyan-50/80 border border-teal-200/90 hover:border-teal-400 hover:shadow-md hover:shadow-teal-500/10 transition-all space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-teal-700 bg-white/90 px-1.5 py-0.5 rounded-md border border-teal-200/70">
                    01
                  </span>
                  <Compass className="w-4 h-4 text-teal-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-xs font-extrabold text-teal-950 pt-0.5">Explorers</div>
                <p className="text-[11px] text-teal-900/75 leading-snug">
                  Swap scouting trips, budgets &amp; visa notes with peers.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleJumpToRole('mentor')}
                className="text-left group cursor-pointer p-3 rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/75 to-rose-50/70 border border-amber-200/90 hover:border-orange-400 hover:shadow-md hover:shadow-orange-500/10 transition-all space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-orange-700 bg-white/90 px-1.5 py-0.5 rounded-md border border-amber-200/70">
                    02
                  </span>
                  <MapPin className="w-4 h-4 text-orange-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-xs font-extrabold text-amber-950 pt-0.5">Local Mentors</div>
                <p className="text-[11px] text-amber-950/75 leading-snug">
                  Get honest ground-level help from residents already there.
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleJumpToRole('agency')}
                className="text-left group cursor-pointer p-3 rounded-2xl bg-gradient-to-br from-indigo-50 via-violet-50/75 to-fuchsia-50/70 border border-indigo-200/90 hover:border-violet-400 hover:shadow-md hover:shadow-violet-500/10 transition-all space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-extrabold text-indigo-700 bg-white/90 px-1.5 py-0.5 rounded-md border border-indigo-200/70">
                    03
                  </span>
                  <Building2 className="w-4 h-4 text-violet-600 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-xs font-extrabold text-indigo-950 pt-0.5">Service Agencies</div>
                <p className="text-[11px] text-indigo-950/75 leading-snug">
                  Vet licensed visa, NIF, tax &amp; housing specialists.
                </p>
              </button>
            </div>

            {/* Vibrant Primary CTA + Colourful Secondary */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {!isSignedInMember ? (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-sm font-bold transition-all inline-flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Join Free &amp; Create Your Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJumpToRole('all')}
                    className="px-4 py-3 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-950 text-sm font-bold transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <span>Browse Directory</span>
                    <ArrowDown className="w-4 h-4 text-orange-600" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openEditProfile('about')}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-600 via-indigo-600 to-violet-600 hover:from-teal-700 hover:via-indigo-700 hover:to-violet-700 text-white text-sm font-bold transition-all inline-flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Set My Role &amp; Meetup Toggles</span>
                  </button>
                  {!isOwnerAdmin && (
                    <button
                      type="button"
                      onClick={() => openPublicProfile(currentUserId)}
                      className="px-4 py-3 rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-950 text-sm font-bold transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 text-orange-600" />
                      <span>My Public Profile</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Editorial Photography Column (6 cols) */}
          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] lg:min-h-full bg-slate-900">
            <img
              src="/assets/expats-hero-community.jpg"
              alt="International expats, local mentors, and remote explorers talking over coffee at a sunlit beachside café and coworking terrace"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-slate-900/15 to-amber-500/10" />

            {/* Grounded Live Snapshot Caption at Bottom of Photo */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-3.5 sm:p-4 rounded-2xl bg-slate-950/55 backdrop-blur-md border border-white/20 text-white">
              <p className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
                Real conversations, coffee meetups &amp; local introductions
              </p>
              <p className="text-xs text-white/90 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{inTownCount} in town this week</span>
                </span>
                <span aria-hidden="true" className="text-white/40">·</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                  <Coffee className="w-3.5 h-3.5 text-amber-300" />
                  <span>{coffeeCount} open to coffee &amp; coworking</span>
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Founding Thailand Insider Corridor Banner */}
      {thailandMentorsEnabled && <ThailandInsiderBanner theme="community" compact />}

      {/* Vibrant Mode Switcher Bar (Expat Directory vs Discussion Forum) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="inline-flex p-1.5 bg-gradient-to-r from-teal-50/90 via-indigo-50/90 to-amber-50/90 rounded-2xl border border-indigo-200/80 self-start shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => setHubTab('profiles')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              hubTab === 'profiles'
                ? 'bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-teal-900 hover:bg-white/70'
            }`}
          >
            <Users className={`w-4 h-4 ${hubTab === 'profiles' ? 'text-white' : 'text-teal-600'}`} />
            <span>Expat Directory ({publicMemberAccounts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setHubTab('discussions')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              hubTab === 'discussions'
                ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-indigo-900 hover:bg-white/70'
            }`}
          >
            <MessageSquare className={`w-4 h-4 ${hubTab === 'discussions' ? 'text-white' : 'text-indigo-600'}`} />
            <span>Discussion Forum ({threads.length})</span>
          </button>
        </div>

        {hubTab === 'discussions' ? (
          <button
            type="button"
            onClick={() => {
              if (!isSignedInMember) {
                openAuthModal('login');
                return;
              }
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-violet-600 hover:from-orange-600 hover:via-rose-600 hover:to-violet-700 text-white text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-1.5 self-start sm:self-auto shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ask Question / Post</span>
          </button>
        ) : (
          <p className="text-xs font-medium text-indigo-900/75 bg-indigo-50/70 border border-indigo-200/60 px-3 py-1.5 rounded-xl">
            Click any profile to open their full shareable page and message them directly.
          </p>
        )}
      </div>

      {hubTab === 'profiles' && isOwnerAdmin && (
        <details className="bg-white rounded-xl p-4 text-sm text-slate-800">
          <summary className="cursor-pointer font-bold">Private admin view · Registered members ({privateRoster.length})</summary>
          <p>These names are visible only to the owner. Public profiles are listed separately below.</p>
          <ul className="grid sm:grid-cols-2 max-h-80 overflow-auto gap-2">
            {privateRoster.map((name,index) => <li className="break-words" key={index}>{name}</li>)}
          </ul>
        </details>
      )}
      {hubTab === 'profiles' && (
        <PublicMemberDirectory
          externalRoleFilter={heroSelectedRole}
          onExternalRoleFilterChange={setHeroSelectedRole}
        />
      )}

      {/* TAB 2: DISCUSSION FORUM */}
      {hubTab === 'discussions' && (
        <div className="space-y-4">
          <div className="relative overflow-hidden bg-gradient-to-r from-white via-indigo-50/35 to-amber-50/35 rounded-2xl border border-indigo-200/80 p-4 space-y-3 shadow-xs">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-500" />
            <div className="flex flex-col md:flex-row gap-3 pt-0.5">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search questions about D7 visas, taxes, rentals, or neighborhoods..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-colors"
                />
              </div>

              <div className="sm:w-52">
                <select
                  value={selectedCountryFilter}
                  onChange={e => setSelectedCountryFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm font-semibold text-teal-950 border border-teal-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 bg-teal-50/50 cursor-pointer"
                >
                  <option value="All">All Destinations</option>
                  {countries.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {['All', ...categories].map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategoryFilter === cat
                      ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredThreads.length === 0 ? (
              <div className="bg-white rounded-2xl border border-indigo-200/80 p-12 text-center space-y-2">
                <MessageSquare className="w-8 h-8 text-indigo-400 mx-auto" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  No discussions found
                </h3>
                <p className="text-xs text-slate-500">
                  Be the first to start a conversation for this destination or category.
                </p>
              </div>
            ) : (
              filteredThreads.map((thread, idx) => {
                const isExpanded = expandedThreadId === thread.id;
                const matchedAuthorMember = findPublicMemberByName(thread.authorName);
                const isOwnPost = thread.authorName.toLowerCase() === userProfile.name.toLowerCase();
                const threadStripes = [
                  'from-teal-400 via-emerald-500 to-cyan-500',
                  'from-indigo-500 via-violet-500 to-fuchsia-500',
                  'from-amber-400 via-orange-500 to-rose-500',
                ];
                const stripe = threadStripes[idx % threadStripes.length];

                return (
                  <motion.div
                    key={thread.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md overflow-hidden transition-all"
                  >
                    <div className={`h-1.5 w-full bg-gradient-to-r ${stripe}`} />
                    <div className="p-5 flex gap-4">
                      {/* Upvote column */}
                      <div className="flex flex-col items-center shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleUpvoteThread(thread.id)}
                          className={`p-2 rounded-xl border transition-all flex flex-col items-center gap-1 min-w-[44px] cursor-pointer ${
                            thread.hasUpvoted
                              ? 'bg-gradient-to-b from-orange-500 to-rose-500 border-orange-500 text-white shadow-xs'
                              : 'bg-amber-50/70 border-amber-200 text-amber-800 hover:border-orange-300 hover:bg-amber-100/70'
                          }`}
                        >
                          <ThumbsUp className={`w-3.5 h-3.5 ${thread.hasUpvoted ? 'fill-white' : ''}`} />
                          <span className="text-xs font-mono font-bold">{thread.upvotes}</span>
                        </button>
                      </div>

                      {/* Main Body */}
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                          <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-800 border border-teal-200">
                            {thread.countryName}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-800 border border-indigo-200">
                            {thread.category}
                          </span>
                          <span className="text-slate-400 font-normal">· {thread.createdAt}</span>
                        </div>

                        <h3
                          onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                          className="font-display text-base sm:text-lg font-bold text-slate-950 hover:text-indigo-700 cursor-pointer leading-snug transition-colors"
                        >
                          {thread.title}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed">{thread.content}</p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <img
                              src={thread.authorAvatar}
                              alt={thread.authorName}
                              referrerPolicy="no-referrer"
                              onClick={() => matchedAuthorMember && openPublicProfile(matchedAuthorMember.id)}
                              className={`w-7 h-7 rounded-full object-cover ring-2 ring-teal-400/50 border border-white ${
                                matchedAuthorMember ? 'cursor-pointer hover:ring-indigo-500' : ''
                              }`}
                            />
                            <div className="text-xs">
                              <button
                                type="button"
                                onClick={() =>
                                  matchedAuthorMember
                                    ? openPublicProfile(matchedAuthorMember.id)
                                    : undefined
                                }
                                className={`font-bold text-slate-900 ${
                                  matchedAuthorMember ? 'hover:text-indigo-700 hover:underline cursor-pointer' : 'cursor-default'
                                }`}
                              >
                                {thread.authorName}
                              </button>
                              <span className="text-slate-500 ml-1.5 inline-flex items-center gap-0.5 text-[11px]">
                                <MapPin className="w-3 h-3 text-orange-500" />
                                {thread.authorLocation}
                              </span>
                            </div>

                            {matchedAuthorMember && (
                              <button
                                type="button"
                                onClick={() => openPublicProfile(matchedAuthorMember.id)}
                                className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Profile</span>
                              </button>
                            )}

                            {!isOwnPost && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isSignedInMember) {
                                    openAuthModal('login');
                                    return;
                                  }
                                  startDmWithPeer(
                                    thread.authorName,
                                    thread.countryName,
                                    thread.authorLocation,
                                    undefined,
                                    {
                                      peerAvatar: thread.authorAvatar,
                                      peerUserId: matchedAuthorMember?.id,
                                      peerStatus: matchedAuthorMember?.profile.relocationStatus,
                                    }
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>Message</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {isOwnerAdmin && (
                              <button
                                type="button"
                                onClick={() => deleteThread(thread.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-800 hover:text-white px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 border border-indigo-200 transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>
                                {thread.comments.length}{' '}
                                {thread.comments.length === 1 ? 'Reply' : 'Replies'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Comments */}
                    {isExpanded && (
                      <div className="bg-gradient-to-b from-indigo-50/40 to-teal-50/30 border-t border-indigo-100 px-5 py-4 space-y-4">
                        <div className="space-y-3">
                          {thread.comments.length === 0 ? (
                            <p className="text-xs text-slate-400 italic text-center py-2">
                              No replies yet. Share your experience below!
                            </p>
                          ) : (
                            thread.comments.map(comment => {
                              const commentMember = findPublicMemberByName(comment.authorName);
                              const isCommentSelf =
                                comment.authorName.toLowerCase() === userProfile.name.toLowerCase();

                              return (
                                <div key={comment.id} className="flex gap-3 text-xs">
                                  <img
                                    src={comment.authorAvatar}
                                    alt={comment.authorName}
                                    referrerPolicy="no-referrer"
                                    onClick={() => commentMember && openPublicProfile(commentMember.id)}
                                    className={`w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200 mt-0.5 ${
                                      commentMember ? 'cursor-pointer hover:ring-2 hover:ring-teal-500' : ''
                                    }`}
                                  />
                                  <div className="flex-1 bg-white p-3.5 rounded-xl border border-indigo-100 space-y-1 shadow-2xs">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <button
                                          type="button"
                                          onClick={() => commentMember && openPublicProfile(commentMember.id)}
                                          className={`font-bold text-slate-900 ${
                                            commentMember ? 'hover:text-indigo-700 hover:underline cursor-pointer' : 'cursor-default'
                                          }`}
                                        >
                                          {comment.authorName}
                                        </button>
                                        <span className="text-[11px] text-slate-400">
                                          · {comment.authorLocation}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        {!isCommentSelf && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (!isSignedInMember) {
                                                openAuthModal('login');
                                                return;
                                              }
                                              startDmWithPeer(
                                                comment.authorName,
                                                thread.countryName,
                                                comment.authorLocation,
                                                undefined,
                                                {
                                                  peerAvatar: comment.authorAvatar,
                                                  peerUserId: commentMember?.id,
                                                }
                                              );
                                            }}
                                            className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                                          >
                                            Message
                                          </button>
                                        )}
                                        <span className="text-[10px] text-slate-400">
                                          {comment.createdAt}
                                        </span>
                                      </div>
                                    </div>
                                    <p className="text-slate-700 leading-relaxed">{comment.text}</p>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <form
                          onSubmit={e => handleAddCommentSubmit(e, thread.id)}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            placeholder="Write a helpful reply..."
                            value={commentText}
                            onChange={e => setCommentText(e.target.value)}
                            className="flex-1 px-3.5 py-2 text-xs bg-white border border-indigo-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <button
                            type="submit"
                            className="px-4 py-2 bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                        </form>
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* New Post Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Start a New Expat Discussion
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Destination Haven
                  </label>
                  <select
                    value={newCountryId}
                    onChange={e => setNewCountryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                  >
                    {countries.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Topic Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as CommunityThread['category'])}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Title / Question
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Best coastal neighborhoods in Algarve for winter scouting?"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Details
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share context, timelines, budget, or questions for local mentors and fellow expats..."
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Publish Thread
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
