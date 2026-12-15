import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Layers,
  MessageSquare,
  Moon,
  MoreHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  AUDIO_STORIES,
  CURRENT_USER,
  INITIAL_FEED_POSTS,
  PROFILES,
} from '../data/communityData';
import { getPostDiscussionRoute, ROUTES } from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { ProfileStatRow } from '../components/ProfileStatRow';
import { FeedPostCard } from '../components/FeedPostCard';
import { DockTab, FloatingDock } from '../components/FloatingDock';

type ProfileTab = 'discussions' | 'collections' | 'shelf';

const StaggeredMenuIcon: React.FC = () => (
  <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path
      d="M3 5.25H13.5M3 9H15M3 12.75H10.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

export const ProfilePage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const normalizedKey = (handle || CURRENT_USER.id).toLowerCase();
  const profile = PROFILES[normalizedKey] || CURRENT_USER;

  const [activeTab, setActiveTab] = useState<ProfileTab>('discussions');
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({
    'post-1': true,
    'post-4': true,
  });
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Record<string, boolean>>({});
  const [activeStory, setActiveStory] = useState(AUDIO_STORIES.sunlit);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStoryLiked, setIsStoryLiked] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0E0E10' : '#FFFFFF');
    }
  }, [isDark]);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    window.setTimeout(() => {
      setFeedbackToast((curr) => (curr === msg ? null : curr));
    }, 2000);
  };

  const userPosts = INITIAL_FEED_POSTS.filter((p) => p.authorId === profile.id);
  const displayPosts =
    userPosts.length > 0 ? userPosts : [INITIAL_FEED_POSTS[3], INITIAL_FEED_POSTS[0]];

  const profileTabs: Array<{
    id: ProfileTab;
    label: string;
    Icon: typeof MessageSquare;
  }> = [
    { id: 'discussions', label: 'Discussions', Icon: MessageSquare },
    { id: 'collections', label: 'Collections', Icon: Layers },
    { id: 'shelf', label: 'My Shelf', Icon: BookOpen },
  ];

  const handleDockTab = (tab: DockTab) => {
    navigate(ROUTES.TIMELINE, { state: { dockTab: tab } });
  };

  return (
    <motion.main
      initial={{ opacity: 0.9, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.85 }}
      className="relative w-full h-[100dvh] overflow-hidden bg-white dark:bg-[#0E0E10] text-neutral-900 dark:text-white flex flex-col"
    >
      {/* Scrollable Profile Viewport */}
      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar pb-[168px]">
        {/* Full-bleed Frosted Cover Image + Bottom Black/White Mesh Gradient Bleed */}
        <div className="relative w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden"
          >
            {/* Atmospheric Cover Image with controlled frosted lens blur */}
            <motion.img
              initial={{ scale: 1.28, filter: 'blur(22px)' }}
              animate={{ scale: 1.16, filter: 'blur(16px)' }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              src={profile.avatar}
              alt=""
              className="w-full h-full object-cover object-top saturate-[1.3] opacity-95 dark:opacity-80"
            />
            {/* Frosted glass scrim over the cover image */}
            <div className="absolute inset-0 backdrop-blur-[10px] bg-white/10 dark:bg-black/15" />
            {/* Multi-lobe black/white mesh gradient dissolving bottom edge into canvas */}
            <div className="absolute inset-0 profile-mesh-light dark:profile-mesh-dark" />
          </div>

          <div className="relative z-10 w-full max-w-[460px] mx-auto px-4">
            {/* Top Header below APK safe notch matching HQbm0mMXwAACX2W 1:1 */}
            <header className="pt-safe-notch pb-2 flex items-start justify-between gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open profile menu and theme"
                className="relative w-10 h-10 rounded-full flex items-center justify-center liquid-glass-orb text-white cursor-pointer"
              >
                <StaggeredMenuIcon />
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF3B30] ring-2 ring-black/25 dark:ring-[#0E0E10]"
                />
              </motion.button>

              <div className="text-center flex-1">
                <h1 className="font-editorial text-[26px] font-normal tracking-[-0.01em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] leading-tight">
                  Profile
                </h1>
                <p className="mt-0.5 text-[12px] text-white/88 drop-shadow-[0_1px_6px_rgba(0,0,0,0.3)]">
                  Your library, collections, and Shelfmates
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate(ROUTES.TIMELINE)}
                aria-label="Return to Community feed"
                className="w-10 h-10 rounded-full flex items-center justify-center liquid-glass-orb text-white cursor-pointer"
              >
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </motion.button>
            </header>

            {/* Morphed Profile Hero Identity */}
            <section className="mt-4 flex flex-col items-center text-center">
              <motion.div
                layoutId={`profile-avatar-${profile.id}`}
                className="w-[90px] h-[90px] rounded-full p-[2px] bg-white/40 dark:bg-white/20 shadow-[0_14px_34px_rgba(0,0,0,0.35)]"
              >
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </motion.div>

              <motion.div
                layoutId={`profile-identity-${profile.id}`}
                className="mt-3.5 flex flex-col items-center"
              >
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[21px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-white">
                    {profile.name}
                  </h2>
                  {profile.verified && <VerifiedBadge />}
                </div>
                <span className="mt-0.5 text-[13px] text-neutral-600 dark:text-neutral-400">
                  {profile.handle}
                </span>
              </motion.div>

              <p className="mt-3 text-[14px] leading-[1.45] text-neutral-800 dark:text-neutral-200 max-w-[305px]">
                {profile.bio}
              </p>
            </section>

            {/* Shared 4-Column Stat Row with Editorial Playfair Display Numerals */}
            <motion.div
              layoutId={`profile-stats-${profile.id}`}
              className="mt-6"
            >
              <ProfileStatRow stats={profile.stats} serifNumbers />
            </motion.div>

            {/* Liquid Morph Tab Bar matching Discussions / Collections / My Shelf */}
            <div className="mt-6 flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {profileTabs.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`relative px-4 py-2 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white dark:text-[#0E0E10]'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="profile-tab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#141418] dark:bg-white shadow-sm"
                      />
                    )}
                    <Icon
                      className={`relative z-10 w-[15px] h-[15px] ${
                        isActive && id === 'discussions' ? 'fill-current' : ''
                      }`}
                    />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Content Feed */}
            <div className="mt-4 flex flex-col gap-3.5">
              {activeTab === 'discussions' &&
                displayPosts.map((post) => (
                  <FeedPostCard
                    key={post.id}
                    post={post}
                    author={profile}
                    isLiked={Boolean(likedPosts[post.id])}
                    isBookmarked={Boolean(bookmarkedPosts[post.id])}
                    onToggleLike={(id) =>
                      setLikedPosts((prev) => ({ ...prev, [id]: !prev[id] }))
                    }
                    onToggleBookmark={(id) =>
                      setBookmarkedPosts((prev) => ({ ...prev, [id]: !prev[id] }))
                    }
                    onOpenComment={(p) => navigate(getPostDiscussionRoute(p.id))}
                    onShare={() => showToast('Link copied')}
                    onSelectAuthor={() => {}}
                    onPlayStory={(p) => {
                      setActiveStory(p.story);
                      setIsPlaying(true);
                    }}
                  />
                ))}

              {activeTab === 'collections' && (
                <div className="grid grid-cols-2 gap-3">
                  {[AUDIO_STORIES.echoes, AUDIO_STORIES.sunlit].map((story) => (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => {
                        setActiveStory(story);
                        setIsPlaying(true);
                      }}
                      className="rounded-[22px] p-3 bg-white dark:bg-[#18181B] border border-black/[0.05] dark:border-white/[0.07] text-left cursor-pointer active:scale-[0.98] transition-transform"
                    >
                      <img
                        src={story.coverUrl}
                        alt={story.title}
                        className="w-full aspect-square rounded-[14px] object-cover"
                      />
                      <div className="mt-2.5 text-[14px] font-semibold truncate">
                        {story.title}
                      </div>
                      <div className="text-[12px] text-neutral-500 dark:text-neutral-400 truncate">
                        {story.creator}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'shelf' && (
                <div className="rounded-[24px] p-5 bg-white dark:bg-[#18181B] border border-black/[0.05] dark:border-white/[0.07] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[15px] font-semibold">
                      {profile.stats.myShelf} saved voice chapters
                    </div>
                    <p className="mt-1 text-[13px] text-neutral-500 dark:text-neutral-400">
                      Tap any chapter card to listen directly in the floating dock.
                    </p>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-neutral-400 shrink-0" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Profile Menu Sheet (Back to Timeline + Dark/Light Toggle) */}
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
              <div className="liquid-glass-sheet rounded-[30px] p-5 bg-[#F8F8FA] dark:bg-[#18181B] border border-white/80 dark:border-white/[0.12]">
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-[20px] font-medium">
                    Profile & Atmosphere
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
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(ROUTES.TIMELINE);
                    }}
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center gap-3 text-[14px] font-medium cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Community Feed</span>
                  </button>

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
                    className="w-full min-h-[50px] px-4 rounded-2xl bg-white dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] flex items-center gap-3 text-[14px] font-medium cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#7476F2]" />
                    <span>Replay Onboarding</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subtle Toast */}
      {feedbackToast && (
        <div className="pointer-events-none fixed top-24 inset-x-0 z-50 flex justify-center">
          <div className="px-4 py-2 rounded-full backdrop-blur-xl bg-neutral-900/85 dark:bg-white/90 text-white dark:text-neutral-900 text-[12.5px] font-medium shadow-lg">
            {feedbackToast}
          </div>
        </div>
      )}

      {/* Persistent Floating Liquid Glass Mini-Player + Bottom Nav Dock */}
      <FloatingDock
        activeTab="community"
        onSelectTab={handleDockTab}
        activeStory={activeStory}
        isPlaying={isPlaying}
        isStoryLiked={isStoryLiked}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onToggleStoryLike={() => setIsStoryLiked((l) => !l)}
        onOpenUserProfile={() => {}}
        onOpenStoryDiscussion={() =>
          navigate(getPostDiscussionRoute(displayPosts[0]?.id || 'post-2'))
        }
      />
    </motion.main>
  );
};
