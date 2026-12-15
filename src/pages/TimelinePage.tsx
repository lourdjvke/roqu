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
import {
  getPostDiscussionRoute,
  ROUTES,
} from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { FeedPostCard } from '../components/FeedPostCard';
import { DockTab, FloatingDock } from '../components/FloatingDock';
import { ProfileSheetModal } from '../components/ProfileSheetModal';

type FeedFilter = 'discussions' | 'trending' | 'following';

export const TimelinePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  const initialDockTab =
    (location.state as { dockTab?: DockTab } | null)?.dockTab || 'community';

  const [dockTab, setDockTab] = useState<DockTab>(initialDockTab);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('discussions');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({
    'post-1': true,
  });
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Record<string, boolean>>({});
  const [followingIds, setFollowingIds] = useState<Record<string, boolean>>({});
  const [activeStory, setActiveStory] = useState(AUDIO_STORIES.sunlit);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStoryLiked, setIsStoryLiked] = useState(false);

  const [sheetProfile, setSheetProfile] = useState<UserProfile | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeText, setComposeText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const feedLayerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#121215' : '#F6F6F8');
    }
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
      if (isSheetOpen) {
        setIsSheetOpen(false);
        return true;
      }
      return false;
    };
    return () => {
      delete win.__machHandleAndroidBack;
    };
  }, [isComposeOpen, isMenuOpen, isSheetOpen]);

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
        (p) => followingIds[p.authorId] || p.category === 'following' || p.authorId === 'mattpickford'
      );
    }
    if (dockTab === 'search' && searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.content.toLowerCase().includes(q) ||
          p.story.title.toLowerCase().includes(q) ||
          (PROFILES[p.authorId]?.name.toLowerCase().includes(q) ?? false)
      );
    }
    return list;
  }, [dockTab, feedFilter, followingIds, posts, searchQuery]);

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

  const handleToggleFollow = (profileId: string) => {
    setFollowingIds((prev) => {
      const next = !prev[profileId];
      showToast(next ? 'Added to Shelfmates' : 'Unfollowed');
      return { ...prev, [profileId]: next };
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

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#F6F6F8] dark:bg-[#121215] text-neutral-900 dark:text-white flex flex-col transition-colors duration-300">
      {/* Scrollable Feed Viewport passing beneath the frosted floating dock */}
      <div
        ref={feedLayerRef}
        className="flex-1 overflow-y-auto no-scrollbar pb-[168px] will-change-[filter,transform]"
      >
        <div className="w-full max-w-[460px] mx-auto px-4">
          {/* Top Header below APK safe notch */}
          <header className="pt-safe-notch pb-2 flex items-center justify-between gap-3">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu and theme settings"
              className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </motion.button>

            <div className="text-center flex-1">
              <h1 className="font-editorial text-[24px] font-medium tracking-[-0.01em] leading-tight">
                Community
              </h1>
              <p className="mt-0.5 text-[11.5px] text-neutral-500 dark:text-neutral-400">
                Discuss. Share. Grow together.
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsComposeOpen(true)}
              aria-label="Share a reflection"
              className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </header>

          {/* Optional Search Input when Search orb is active */}
          <AnimatePresence>
            {dockTab === 'search' && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-2.5 px-4 h-11 rounded-full bg-white dark:bg-[#1C1C20] border border-black/[0.06] dark:border-white/[0.08]">
                  <Search className="w-4 h-4 text-neutral-400 shrink-0" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search chapters, people, reflections..."
                    className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-neutral-400"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
                      ? 'text-white dark:text-[#121215]'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="feed-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#141418] dark:bg-white shadow-sm"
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
            <div className="px-4 py-2 rounded-full backdrop-blur-xl bg-neutral-900/88 dark:bg-white/92 text-white dark:text-neutral-900 text-[12.5px] font-medium shadow-lg">
              {toastMsg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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

      {/* Spring-Physics Morphing Profile Bottom Sheet -> Full Profile Screen */}
      <ProfileSheetModal
        profile={sheetProfile}
        isOpen={isSheetOpen}
        isFollowing={Boolean(sheetProfile && followingIds[sheetProfile.id])}
        onToggleFollow={handleToggleFollow}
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

      {/* Quick Frosted Menu Sheet (Dark/Light Toggle + Onboarding Link) */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-full max-w-[440px] mx-auto px-3 pb-[max(var(--safe-bottom),12px)]"
            >
              <div className="rounded-[30px] p-5 bg-[#F8F8FA] dark:bg-[#1C1C20] border border-white/80 dark:border-white/[0.1] shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-[20px] font-medium">
                    Space & Atmosphere
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] dark:bg-white/[0.1] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-[14px] font-medium">
                      {isDark ? (
                        <Sun className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Moon className="w-4 h-4 text-indigo-500" />
                      )}
                      <span>
                        {isDark ? 'Switch to Light Frosted' : 'Switch to Dark Frosted'}
                      </span>
                    </span>
                    <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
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
                    <span className="flex items-center gap-3 text-[14px] font-medium">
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
              className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-md"
            />
            <motion.form
              onSubmit={handleCreatePost}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="relative z-10 w-full max-w-[440px] mx-auto px-3 pb-[max(var(--safe-bottom),12px)]"
            >
              <div className="rounded-[30px] p-5 bg-[#F8F8FA] dark:bg-[#1C1C20] border border-white/80 dark:border-white/[0.1] shadow-2xl">
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-[20px] font-medium">
                    Share a Reflection
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsComposeOpen(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] dark:bg-white/[0.1] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  rows={3}
                  placeholder="What stayed with you from this chapter?"
                  className="mt-3.5 w-full rounded-2xl p-3.5 bg-white dark:bg-[#25252B] border border-black/[0.06] dark:border-white/[0.08] text-[14px] outline-none resize-none placeholder:text-neutral-400"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[12px] text-neutral-500 dark:text-neutral-400 truncate">
                    Attached: {activeStory.title}
                  </span>
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.95 }}
                    className="px-5 min-h-[42px] rounded-full bg-[#F5E400] text-[#121215] text-[13.5px] font-semibold cursor-pointer shrink-0"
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
