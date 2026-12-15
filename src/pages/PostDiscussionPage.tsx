import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Headphones,
  Heart,
  MessageSquare,
  MoreHorizontal,
  Pin,
  Plus,
  Send,
  Share2,
  SmilePlus,
  Star,
  X,
} from 'lucide-react';
import {
  CURRENT_USER,
  DiscussionComment,
  INITIAL_FEED_POSTS,
  PROFILES,
} from '../data/communityData';
import { getProfileRoute, ROUTES } from '../routes/routes';
import { useTheme } from '../context/ThemeContext';
import { VerifiedBadge } from '../components/VerifiedBadge';

export const PostDiscussionPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const post =
    INITIAL_FEED_POSTS.find((p) => p.id === postId) || INITIAL_FEED_POSTS[1];
  const story = post.story;
  const author = PROFILES[post.authorId] || CURRENT_USER;

  const [isStoryLiked, setIsStoryLiked] = useState(false);
  const [pinnedLiked, setPinnedLiked] = useState<Record<string, boolean>>({
    'pin-1': true,
    'pin-2': true,
  });
  const [comments, setComments] = useState<DiscussionComment[]>(post.comments);
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({
    'comment-1': true,
  });
  const [thoughtInput, setThoughtInput] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        isDark ? story.headerTintDark : story.headerTintLight
      );
    }
  }, [isDark, story.headerTintDark, story.headerTintLight]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2000);
  };

  const handleClose = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(ROUTES.TIMELINE);
    }
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      handleClose();
    }
  };

  const handleSendThought = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = thoughtInput.trim();
    if (!trimmed) return;

    setComments((prev) => {
      const first = prev[0];
      if (!first) {
        return [
          {
            id: `comment-${Date.now()}`,
            authorId: CURRENT_USER.id,
            authorName: CURRENT_USER.name,
            authorAvatar: CURRENT_USER.avatar,
            verified: CURRENT_USER.verified,
            timeAgo: 'Just now',
            text: trimmed,
            replies: [],
          },
        ];
      }
      return [
        {
          ...first,
          replies: [
            ...first.replies,
            {
              id: `reply-${Date.now()}`,
              authorName: CURRENT_USER.name,
              authorAvatar: CURRENT_USER.avatar,
              text: trimmed,
            },
          ],
        },
        ...prev.slice(1),
      ];
    });
    setExpandedThreads((prev) => ({ ...prev, 'comment-1': true }));
    setThoughtInput('');
    showToast('Thought added to discussion');
  };

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F6F6F8] dark:bg-[#0E0E10] text-neutral-900 dark:text-white">
      {/* Top Blurred "Now Playing" Atmospheric Header Backdrop */}
      <div
        className="relative shrink-0 pt-safe-notch pb-7 px-4 overflow-hidden transition-colors duration-500"
        style={{
          backgroundColor: isDark ? story.headerTintDark : story.headerTintLight,
        }}
      >
        {/* Blurred Artwork Bloom behind Header */}
        <img
          src={story.coverUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-150 blur-[26px] opacity-65 dark:opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/15 dark:from-black/30 dark:to-black/50"
        />

        {/* Out-of-focus Now Playing Strip */}
        <div className="relative z-10 w-full max-w-[460px] mx-auto flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to timeline"
            className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer active:scale-90 transition-transform"
          >
            <ChevronDown className="w-5 h-5 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-2.5 blur-[1.2px] opacity-85 cursor-pointer"
          >
            <img
              src={story.coverUrl}
              alt={story.title}
              className="w-8 h-10 rounded-[7px] object-cover shadow-md"
            />
            <span className="font-editorial text-[21px] font-medium text-neutral-900/90 dark:text-white/90 tracking-[-0.01em]">
              Now Playing
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsStoryLiked((l) => !l)}
            aria-label="Favorite story"
            className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer active:scale-90 transition-transform"
          >
            <Heart
              className={`w-[18px] h-[18px] transition-colors ${
                isStoryLiked ? 'fill-[#7476F2] text-[#7476F2]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Main Community Discussion Liquid-Glass Top Sheet overlapping Now Playing */}
      <motion.section
        initial={{ y: 64, opacity: 0.92 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 140 }}
        dragElastic={{ top: 0.03, bottom: 0.28 }}
        onDragEnd={handleDragEnd}
        className="liquid-glass-sheet relative z-20 -mt-5 flex-1 flex flex-col overflow-hidden rounded-t-[32px] bg-white dark:bg-[#141417] border-t border-white/85 dark:border-white/[0.16]"
      >
        {/* Subtle Liquid Glass Bleed at Top Lip of Sheet */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 opacity-22 dark:opacity-18 blur-xl"
          style={{
            background: `radial-gradient(90% 100% at 50% 0%, ${story.glowColor}, transparent 75%)`,
          }}
        />

        {/* Drag Pill Handle */}
        <div className="relative z-10 pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-[4px] rounded-full bg-black/15 dark:bg-white/25" />
        </div>

        {/* Scrollable Sheet Content */}
        <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar pb-[112px]">
          <div className="w-full max-w-[460px] mx-auto px-4">
            {/* Sheet Title Header */}
            <div className="pt-1.5 flex items-start justify-between gap-3">
              <div>
                <h1 className="text-[21px] font-semibold tracking-[-0.02em] text-neutral-900 dark:text-white leading-tight">
                  Community Discussion
                </h1>
                <div className="mt-1 flex items-center gap-2 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full bg-[#22C55E] shrink-0 shadow-[0_0_8px_rgba(34,197,94,0.65)]"
                  />
                  <span>
                    {post.activeListenersNow} people discussing this story right now
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={handleClose}
                aria-label="Close discussion"
                className="liquid-glass-orb w-10 h-10 rounded-full flex items-center justify-center text-neutral-800 dark:text-white shrink-0 cursor-pointer"
              >
                <X className="w-[18px] h-[18px] stroke-[2.2]" />
              </motion.button>
            </div>

            {/* Embedded Story / Item Card with 2x2 Colored Icon Stat Grid */}
            <div className="mt-4 rounded-[22px] p-3.5 bg-[#F7F7FA] dark:bg-[#1E1E23] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-center gap-3.5">
              <img
                src={story.coverUrl}
                alt={story.title}
                className="w-[78px] h-[112px] rounded-[13px] object-cover shrink-0 shadow-md"
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-white truncate">
                    {story.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => showToast('Story options')}
                    aria-label="Story options"
                    className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-0.5 cursor-pointer shrink-0"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(getProfileRoute(author.id))}
                  className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-neutral-500 dark:text-neutral-400 cursor-pointer"
                >
                  <img
                    src={author.avatar}
                    alt={story.creator}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="truncate">{story.creator}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                </button>

                {/* 2x2 Colored Rounded Square Badges */}
                <div className="mt-3 grid grid-cols-2 gap-x-2.5 gap-y-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center shrink-0 shadow-xs"
                      style={{
                        background:
                          'linear-gradient(155deg, #4FE09F 0%, #27B977 100%)',
                      }}
                    >
                      <Headphones className="w-3.5 h-3.5 text-white stroke-[2.3]" />
                    </span>
                    <span className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 truncate tabular-nums">
                      {story.listenersShort}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center shrink-0 shadow-xs"
                      style={{
                        background:
                          'linear-gradient(155deg, #FCD34D 0%, #EE9E15 100%)',
                      }}
                    >
                      <Star className="w-3.5 h-3.5 fill-white text-white" />
                    </span>
                    <span className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 truncate tabular-nums">
                      {story.rating}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center shrink-0 shadow-xs"
                      style={{
                        background:
                          'linear-gradient(155deg, #8B8DF9 0%, #6164EC 100%)',
                      }}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-white stroke-[2.3]" />
                    </span>
                    <span className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 truncate tabular-nums">
                      {story.chaptersCount}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-[26px] h-[26px] rounded-[8px] flex items-center justify-center shrink-0 shadow-xs"
                      style={{
                        background:
                          'linear-gradient(155deg, #5BB8FF 0%, #238AE8 100%)',
                      }}
                    >
                      <Clock className="w-3.5 h-3.5 text-white stroke-[2.3]" />
                    </span>
                    <span className="text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 truncate tabular-nums">
                      {story.durationTotal}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pinned Discussion Header + Horizontal Scroll Cards */}
            <div className="mt-6">
              <div className="flex items-center gap-2 text-[15.5px] font-semibold text-neutral-900 dark:text-white">
                <Pin className="w-4 h-4 fill-neutral-700 text-neutral-700 dark:fill-white/80 dark:text-white/80 -rotate-12" />
                <span>Pinned Discussion</span>
              </div>

              <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 snap-x">
                {post.pinnedDiscussions.map((item) => {
                  const isItemLiked = Boolean(pinnedLiked[item.id]);
                  return (
                    <article
                      key={item.id}
                      className="snap-start w-[262px] shrink-0 rounded-[22px] p-4 bg-white dark:bg-[#1B1B20] border border-black/[0.06] dark:border-white/[0.08] shadow-[0_6px_22px_rgba(0,0,0,0.04)] dark:shadow-none flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(getProfileRoute(item.authorId))}
                            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                          >
                            <img
                              src={item.authorAvatar}
                              alt={item.authorName}
                              className="w-9 h-9 rounded-full object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="text-[14.5px] font-semibold text-neutral-900 dark:text-white truncate">
                                  {item.authorName}
                                </span>
                                {item.verified && <VerifiedBadge />}
                              </div>
                              <div className="text-[12px] text-neutral-500 dark:text-neutral-400">
                                {item.timeAgo}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => showToast('Pinned highlight')}
                            className="text-neutral-400 p-0.5 cursor-pointer"
                            aria-label="Pinned options"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="mt-2.5 text-[14.5px] leading-[1.42] text-neutral-900 dark:text-[#F0F0F5]">
                          {item.text}
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPinnedLiked((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className="h-[32px] px-3 rounded-full bg-neutral-100 dark:bg-white/[0.08] inline-flex items-center gap-1.5 text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 tabular-nums cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isItemLiked
                                ? 'fill-[#686DF7] text-[#686DF7]'
                                : 'text-neutral-500'
                            }`}
                          />
                          <span>{item.likesLabel}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => showToast(`${item.commentsCount} replies`)}
                          className="h-[32px] px-3 rounded-full bg-neutral-100 dark:bg-white/[0.08] inline-flex items-center gap-1.5 text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 tabular-nums cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 fill-neutral-400 text-neutral-400" />
                          <span>{item.commentsCount}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => showToast('Shared reflection')}
                          className="h-[32px] px-3 rounded-full bg-neutral-100 dark:bg-white/[0.08] inline-flex items-center gap-1.5 text-[12.5px] font-medium text-neutral-600 dark:text-neutral-300 tabular-nums cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                          <span>{item.sharesCount}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Threaded Main Discussion Section */}
            <div className="mt-6 flex flex-col gap-5">
              {comments.map((comment) => {
                const isExpanded = Boolean(expandedThreads[comment.id]);
                return (
                  <div key={comment.id}>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(getProfileRoute(comment.authorId))
                        }
                        className="flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <img
                          src={comment.authorAvatar}
                          alt={comment.authorName}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[14.5px] font-semibold text-neutral-900 dark:text-white">
                            {comment.authorName}
                          </span>
                          {comment.verified && <VerifiedBadge />}
                          <span className="text-[12.5px] text-neutral-500 dark:text-neutral-400 ml-0.5">
                            {comment.timeAgo}
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => showToast('Comment options')}
                        className="text-neutral-400 p-1 cursor-pointer"
                        aria-label="Comment options"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="mt-2.5 text-[14.5px] leading-[1.46] text-neutral-900 dark:text-[#F0F0F5]">
                      {comment.text}
                    </p>

                    {/* Overlapping Mini Avatars + View N Replies ^ */}
                    {comment.replies.length > 0 && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThreads((prev) => ({
                              ...prev,
                              [comment.id]: !prev[comment.id],
                            }))
                          }
                          className="inline-flex items-center gap-2.5 cursor-pointer group"
                        >
                          <div className="flex -space-x-2">
                            {comment.replies.slice(0, 3).map((r) => (
                              <img
                                key={r.id}
                                src={r.authorAvatar}
                                alt={r.authorName}
                                className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-[#141417]"
                              />
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[13px] font-medium text-neutral-500 dark:text-neutral-400 border-b border-black/15 dark:border-white/20 pb-[1px]">
                            <span>View {comment.replies.length} Replies</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </button>

                        {/* Threaded Nested Replies with Tree Connector Lines */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 ml-3 pl-4 border-l border-black/[0.08] dark:border-white/[0.1] flex flex-col gap-3.5 overflow-hidden"
                            >
                              {comment.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  className={`relative flex items-start gap-2.5 ${
                                    reply.isMuted
                                      ? 'opacity-50 dark:opacity-45'
                                      : ''
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="absolute -left-4 top-3.5 w-3 h-px bg-black/[0.08] dark:bg-white/[0.1]"
                                  />
                                  <img
                                    src={reply.authorAvatar}
                                    alt={reply.authorName}
                                    className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                                  />
                                  <p className="text-[14px] leading-[1.42] text-neutral-800 dark:text-neutral-200">
                                    {reply.text}
                                  </p>
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Fixed Bottom Liquid Glass Composer ("Share your thoughts...") */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 pt-6 pb-[max(var(--safe-bottom),12px)] px-4 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#141417] dark:via-[#141417]/95 dark:to-transparent">
          <form
            onSubmit={handleSendThought}
            className="pointer-events-auto w-full max-w-[460px] mx-auto flex items-center gap-2"
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => showToast('Attach voice note or quote')}
              aria-label="Attach to reply"
              className="liquid-glass-orb w-11 h-11 rounded-full flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0 cursor-pointer"
            >
              <Plus className="w-[18px] h-[18px]" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setThoughtInput((t) => `${t} ✨`.trimStart())}
              aria-label="Add mood reaction"
              className="liquid-glass-orb w-11 h-11 rounded-full flex items-center justify-center text-neutral-600 dark:text-neutral-300 shrink-0 cursor-pointer"
            >
              <SmilePlus className="w-[18px] h-[18px]" />
            </motion.button>

            <div className="liquid-glass-pill flex-1 h-[50px] rounded-full pl-4 pr-1.5 flex items-center gap-2">
              <input
                type="text"
                value={thoughtInput}
                onChange={(e) => setThoughtInput(e.target.value)}
                placeholder="Share your thoughts..."
                className="relative z-10 w-full bg-transparent text-[14px] text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 outline-none"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.88 }}
                aria-label="Send thought"
                className="relative z-10 w-[38px] h-[38px] rounded-full bg-[#121215] text-white dark:bg-white dark:text-[#121215] flex items-center justify-center shrink-0 shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4 -ml-0.5 mt-0.5 fill-current" />
              </motion.button>
            </div>
          </form>
        </div>
      </motion.section>

      {/* Subtle Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none fixed top-24 inset-x-0 z-50 flex justify-center px-4"
          >
            <div className="px-4 py-2 rounded-full backdrop-blur-xl bg-neutral-900/90 dark:bg-white/95 text-white dark:text-neutral-900 text-[12.5px] font-medium shadow-lg">
              {toastMsg}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
