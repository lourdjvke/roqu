import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Flame,
  LayoutGrid,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  AUDIO_STORIES,
  CURRENT_USER,
  FeedPost,
  INITIAL_FEED_POSTS,
  PROFILES,
  UserProfile,
} from '../data/communityData';
import { getPostDiscussionRoute, ROUTES } from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { FeedPostCard } from '../components/FeedPostCard';
import { DockTab, FloatingDock } from '../components/FloatingDock';
import { NearbyGridView } from '../components/NearbyGridView';
import { ProfileSheetModal } from '../components/ProfileSheetModal';
import { ContactsSheetModal } from '../components/ContactsSheetModal';
import {
  FireworkBurstEvent,
  FireworksSpotlightBurst,
} from '../components/FireworksSpotlightBurst';
import {
  NativeContactItem,
  readVaultJson,
  syncNativeBars,
  writeVaultJson,
} from '../utils/machBridge';

type FeedFilter = 'discussions' | 'trending' | 'following';

const VAULT_KEYS = {
  BUMPS: 'roqu_bumps_v2',
  FIREWORKS: 'roqu_fireworks_v2',
  REQUESTS: 'roqu_requests_v2',
  CONTACTS: 'roqu_contacts_v2',
};

export const TimelinePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const initialDockTab =
    (location.state as { dockTab?: DockTab } | null)?.dockTab || 'home';

  const [dockTab, setDockTab] = useState<DockTab>(initialDockTab);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('discussions');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({
    'post-1': true,
  });
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Record<string, boolean>>({});
  const [bumpedIds, setBumpedIds] = useState<Record<string, boolean>>({});
  const [fireworkedIds, setFireworkedIds] = useState<Record<string, boolean>>({});
  const [requestedIds, setRequestedIds] = useState<Record<string, boolean>>({});
  const [sparkedContactIds, setSparkedContactIds] = useState<
    Record<string, boolean>
  >({});

  const [activeStory, setActiveStory] = useState(AUDIO_STORIES.sunlit);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStoryLiked, setIsStoryLiked] = useState(false);

  const [sheetProfile, setSheetProfile] = useState<UserProfile | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isContactsOpen, setIsContactsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeText, setComposeText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [fireworkBurst, setFireworkBurst] = useState<FireworkBurstEvent | null>(
    null
  );
  const feedLayerRef = React.useRef<HTMLDivElement>(null);

  // Hydrate persisted bumps, fireworks, requests, and sparked contacts
  useEffect(() => {
    void (async () => {
      const [bumps, fireworks, reqs, contacts] = await Promise.all([
        readVaultJson<Record<string, boolean>>(VAULT_KEYS.BUMPS, {}),
        readVaultJson<Record<string, boolean>>(VAULT_KEYS.FIREWORKS, {}),
        readVaultJson<Record<string, boolean>>(VAULT_KEYS.REQUESTS, {}),
        readVaultJson<Record<string, boolean>>(VAULT_KEYS.CONTACTS, {}),
      ]);
      setBumpedIds(bumps);
      setFireworkedIds(fireworks);
      setRequestedIds(reqs);
      setSparkedContactIds(contacts);
    })();
  }, []);

  useEffect(() => {
    syncNativeBars(isDark);
  }, [isDark]);

  useEffect(() => {
    const win = window as unknown as {
      __machHandleAndroidBack?: () => boolean;
    };
    win.__machHandleAndroidBack = () => {
      if (isComposeOpen) {
        setIsComposeOpen(false);
        return true;
      }
      if (isMenuOpen) {
        setIsMenuOpen(false);
        return true;
      }
      if (isContactsOpen) {
        setIsContactsOpen(false);
        return true;
      }
      if (isSheetOpen) {
        setIsSheetOpen(false);
        return true;
      }
      return false;
    };
    return () => {
      delete win.__machHandleAndroidBack;
    };
  }, [isComposeOpen, isContactsOpen, isMenuOpen, isSheetOpen]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const visiblePosts = useMemo(() => {
    let list = posts;
    if (feedFilter === 'trending') {
      list = [...posts].sort((a, b) => b.likesCount - a.likesCount);
    } else if (feedFilter === 'following') {
      list = posts.filter(
        (p) =>
          bumpedIds[p.authorId] ||
          p.category === 'following' ||
          p.authorId === 'mattpickford'
      );
    }
    return list;
  }, [bumpedIds, feedFilter, posts]);

  const handleToggleLike = (postId: string) => {
    setLikedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleToggleBookmark = (postId: string) => {
    setBookmarkedPosts((prev) => {
      const next = !prev[postId];
      showToast(next ? 'Saved to My Shelf' : 'Removed from My Shelf');
      return { ...prev, [postId]: next };
    });
  };

  const handleToggleBump = (profileId: string) => {
    setBumpedIds((prev) => {
      const nextMap = { ...prev, [profileId]: !prev[profileId] };
      void writeVaultJson(VAULT_KEYS.BUMPS, nextMap);
      showToast(nextMap[profileId] ? 'Sent a Bump wave' : 'Bump removed');
      return nextMap;
    });
  };

  const handleSendFireworks = (
    profile: UserProfile,
    origin: { x: number; y: number }
  ) => {
    setFireworkBurst({
      id: Date.now(),
      x: origin.x,
      y: origin.y,
      targetName: profile.name,
    });
    setFireworkedIds((prev) => {
      const nextMap = { ...prev, [profile.id]: true };
      void writeVaultJson(VAULT_KEYS.FIREWORKS, nextMap);
      return nextMap;
    });
  };

  const handleSendRequest = (profile: UserProfile, message: string) => {
    setRequestedIds((prev) => {
      const nextMap = { ...prev, [profile.id]: true };
      void writeVaultJson(VAULT_KEYS.REQUESTS, nextMap);
      return nextMap;
    });
    showToast(`Request sent to ${profile.name}: "${message.slice(0, 26)}"`);
  };

  const handleToggleSparkContact = (contact: NativeContactItem) => {
    setSparkedContactIds((prev) => {
      const nextMap = { ...prev, [contact.id]: !prev[contact.id] };
      void writeVaultJson(VAULT_KEYS.CONTACTS, nextMap);
      showToast(
        nextMap[contact.id]
          ? `Spark connected with ${contact.name}`
          : `Removed ${contact.name}`
      );
      return nextMap;
    });
  };

  const openProfileSheet = (profile: UserProfile) => {
    setSheetProfile(profile);
    setIsSheetOpen(true);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composeText.trim();
    if (!trimmed) return;

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId: CURRENT_USER.id,
      timeAgo: 'Just now',
      reactionSummary: 'New reflection',
      content: trimmed,
      category: 'discussions',
      story: activeStory,
      likesLabel: '1',
      likesCount: 1,
      commentsCount: 0,
      sharesCount: 0,
      activeListenersNow: 327,
      pinnedDiscussions: INITIAL_FEED_POSTS[1].pinnedDiscussions,
      comments: INITIAL_FEED_POSTS[1].comments,
    };

    setPosts((prev) => [newPost, ...prev]);
    setComposeText('');
    setIsComposeOpen(false);
    setFeedFilter('discussions');
    showToast('Shared to Community');
  };

  const filterTabs: Array<{
    id: FeedFilter;
    label: string;
    Icon: typeof MessageSquare;
  }> = [
    { id: 'discussions', label: 'Discussions', Icon: MessageSquare },
    { id: 'trending', label: 'Trending', Icon: Flame },
    { id: 'following', label: 'Following', Icon: LayoutGrid },
  ];

  const connectedContactsCount = Object.values(sparkedContactIds).filter(
    Boolean
  ).length;

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#fafafa] dark:bg-[#0a0b0e] text-[#14151a] dark:text-[#f5f6fa] flex flex-col font-tight transition-colors duration-300">
      {/* Scrollable Viewport passing smoothly beneath the floating dock */}
      <div
        ref={feedLayerRef}
        className="flex-1 overflow-y-auto no-scrollbar pb-[168px] will-change-[filter,transform]"
      >
        {dockTab === 'home' || dockTab === 'search' ? (
          <div>
            <AnimatePresence>
              {dockTab === 'search' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden w-full max-w-[460px] mx-auto px-[18px] pt-[var(--safe-top)]"
                >
                  <div className="flex items-center gap-2.5 px-4 h-11 rounded-full bg-white dark:bg-[#191b22] border border-black/[0.06] dark:border-white/[0.1] shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                    <Search className="w-4 h-4 text-[#8d8f9a] shrink-0" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search nearby names, @handles, vibes..."
                      className="w-full bg-transparent text-[14px] text-[#14151a] dark:text-white outline-none placeholder:text-[#8d8f9a]"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div
              className={
                dockTab === 'search' ? '-mt-[calc(var(--safe-top)-12px)]' : ''
              }
            >
              <NearbyGridView
                onSelectProfile={openProfileSheet}
                onOpenContacts={() => setIsContactsOpen(true)}
                searchQuery={dockTab === 'search' ? searchQuery : ''}
                bumpedIds={bumpedIds}
                fireworkedIds={fireworkedIds}
                connectedContactsCount={connectedContactsCount}
              />
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[460px] mx-auto px-4">
            {/* Community Top Header below APK safe notch */}
            <header className="pt-safe-notch pb-2 flex items-center justify-between gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open menu and theme settings"
                className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-[#14151a] dark:text-white cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </motion.button>

              <div className="text-center flex-1">
                <h1 className="text-[24px] font-bold tracking-[-0.03em] leading-tight text-[#14151a] dark:text-white">
                  Community
                </h1>
                <p className="mt-0.5 text-[12px] text-[#7a7d89] dark:text-[#989ca9]">
                  Discuss. Share. Spark together.
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsComposeOpen(true)}
                aria-label="Share a reflection"
                className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-[#14151a] dark:text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </header>

            {/* Filter Pills Row */}
            <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {filterTabs.map(({ id, label, Icon }) => {
                const isActive = feedFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFeedFilter(id)}
                    className={`relative px-4 py-2 rounded-full inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white dark:text-[#14151a]'
                        : 'text-[#7a7d89] dark:text-[#a6aab8] bg-white dark:bg-[#191b22] shadow-[0_1px_0_#e6e6ea] dark:shadow-none dark:border dark:border-white/[0.08]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="feed-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#14151a] dark:bg-white shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Timeline Feed Cards */}
            <div className="mt-4 flex flex-col gap-3.5">
              {visiblePosts.map((post) => {
                const author = PROFILES[post.authorId] || CURRENT_USER;
                return (
                  <FeedPostCard
                    key={post.id}
                    post={post}
                    author={author}
                    isLiked={Boolean(likedPosts[post.id])}
                    isBookmarked={Boolean(bookmarkedPosts[post.id])}
                    onToggleLike={handleToggleLike}
                    onToggleBookmark={handleToggleBookmark}
                    onOpenComment={(selectedPost) =>
                      navigate(getPostDiscussionRoute(selectedPost.id))
                    }
                    onShare={() => showToast('Shared link copied')}
                    onSelectAuthor={(selected) => openProfileSheet(selected)}
                    onPlayStory={(p) => {
                      setActiveStory(p.story);
                      setIsPlaying(true);
                      showToast(`Playing ${p.story.title}`);
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.94 }}
            className="pointer-events-none fixed top-24 inset-x-0 z-40 flex justify-center px-4"
          >
            <div className="px-4 py-2 rounded-full backdrop-blur-xl bg-[#14151a]/90 dark:bg-white/95 text-white dark:text-[#14151a] text-[12.5px] font-medium shadow-lg">
              {toastMsg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fireworks Front & Center Overlay */}
      <FireworksSpotlightBurst burst={fireworkBurst} />

      {/* Floating Frosted Glass Mini-Player + Nav Dock */}
      <FloatingDock
        activeTab={dockTab}
        onSelectTab={(tab) => setDockTab(tab)}
        activeStory={activeStory}
        isPlaying={isPlaying}
        isStoryLiked={isStoryLiked}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onToggleStoryLike={() => setIsStoryLiked((l) => !l)}
        onOpenUserProfile={(user) => openProfileSheet(user)}
        onOpenStoryDiscussion={(story) => {
          const matchingPost =
            posts.find((p) => p.story.id === story.id) || posts[0];
          if (matchingPost) {
            navigate(getPostDiscussionRoute(matchingPost.id));
          }
        }}
      />

      {/* Spring-Physics Morphing Bottom Sheet -> Full Profile w/ Tinder Hero */}
      <ProfileSheetModal
        profile={sheetProfile}
        isOpen={isSheetOpen}
        isBumped={Boolean(sheetProfile && bumpedIds[sheetProfile.id])}
        isFireworked={Boolean(sheetProfile && fireworkedIds[sheetProfile.id])}
        isRequested={Boolean(sheetProfile && requestedIds[sheetProfile.id])}
        onToggleBump={handleToggleBump}
        onSendFireworks={handleSendFireworks}
        onSendRequest={handleSendRequest}
        onClose={() => setIsSheetOpen(false)}
        onBlurBackground={(blurPx, scaleVal) => {
          if (feedLayerRef.current) {
            feedLayerRef.current.style.filter =
              blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
            feedLayerRef.current.style.transform =
              blurPx > 0.1 ? `scale(${scaleVal.toFixed(4)})` : 'none';
          }
        }}
      />

      {/* iOS Frosted Contacts Sheet (Paginated Native Contacts Bridge) */}
      <ContactsSheetModal
        isOpen={isContactsOpen}
        onClose={() => setIsContactsOpen(false)}
        sparkedContactIds={sparkedContactIds}
        onToggleSparkContact={handleToggleSparkContact}
        onOpenMatchedProfile={openProfileSheet}
      />

      {/* Quick Frosted Menu Sheet */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-black/30 dark:bg-black/65 backdrop-blur-md"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-full max-w-[440px] mx-auto px-3 pb-[max(var(--safe-bottom),12px)]"
            >
              <div className="rounded-[30px] p-5 bg-[#f3f4f7] dark:bg-[#16171d] border border-white/80 dark:border-white/[0.12] shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[20px] font-bold tracking-[-0.02em] text-[#14151a] dark:text-white">
                    Space &amp; Atmosphere
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] dark:bg-white/[0.1] text-[#14151a] dark:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      setIsContactsOpen(true);
                    }}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-[14px] font-medium text-[#14151a] dark:text-white">
                      <Users className="w-4 h-4 text-[#25c7a8]" />
                      <span>Contacts &amp; Sparks</span>
                    </span>
                    <span className="text-[12px] text-[#8d8f9a]">
                      {connectedContactsCount} synced
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-[14px] font-medium text-[#14151a] dark:text-white">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-[#f6f600]" />
                      ) : (
                        <Moon className="w-4 h-4 text-indigo-500" />
                      )}
                      <span>
                        {isDark ? 'Switch to Light Look' : 'Switch to Dark Look'}
                      </span>
                    </span>
                    <span className="text-[12px] text-[#8d8f9a]">
                      {isDark ? 'Dark' : 'Light'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(ROUTES.ONBOARDING);
                    }}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-[14px] font-medium text-[#14151a] dark:text-white">
                      <Sparkles className="w-4 h-4 text-[#7476F2]" />
                      <span>Replay Onboarding</span>
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Compose Reflection Sheet */}
      <AnimatePresence>
        {isComposeOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsComposeOpen(false)}
              className="absolute inset-0 bg-black/30 dark:bg-black/65 backdrop-blur-md"
            />
            <motion.form
              onSubmit={handleCreatePost}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-full max-w-[440px] mx-auto px-3 pb-[max(var(--safe-bottom),12px)]"
            >
              <div className="rounded-[30px] p-5 bg-[#f3f4f7] dark:bg-[#16171d] border border-white/80 dark:border-white/[0.12] shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-[20px] font-bold tracking-[-0.02em] text-[#14151a] dark:text-white">
                    Share a Reflection
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsComposeOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] dark:bg-white/[0.1] text-[#14151a] dark:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  rows={3}
                  placeholder="What stayed with you from this chapter?"
                  className="mt-3.5 w-full rounded-2xl p-3.5 bg-white dark:bg-[#1f212a] border border-black/[0.06] dark:border-white/[0.1] text-[14px] text-[#14151a] dark:text-white outline-none resize-none placeholder:text-[#8d8f9a]"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[12px] text-[#7a7d89] dark:text-[#989ca9] truncate">
                    Attached: {activeStory.title}
                  </span>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.95 }}
                    className="px-5 min-h-[42px] rounded-full bg-[#f6f600] text-[#14151a] text-[13.5px] font-semibold cursor-pointer shrink-0"
                  >
                    Post
                  </motion.button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};
