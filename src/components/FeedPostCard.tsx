import React from 'react';
import { motion } from 'motion/react';
import {
  Bookmark,
  ChevronRight,
  Headphones,
  Heart,
  MessageSquare,
  MoreHorizontal,
  Share2,
} from 'lucide-react';
import { FeedPost, UserProfile } from '../data/communityData';
import { VerifiedBadge } from './VerifiedBadge';

interface FeedPostCardProps {
  post: FeedPost;
  author: UserProfile;
  isLiked: boolean;
  isBookmarked: boolean;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenComment: (post: FeedPost) => void;
  onShare: (post: FeedPost) => void;
  onSelectAuthor: (author: UserProfile) => void;
  onPlayStory: (post: FeedPost) => void;
}

export const FeedPostCard: React.FC<FeedPostCardProps> = ({
  post,
  author,
  isLiked,
  isBookmarked,
  onToggleLike,
  onToggleBookmark,
  onOpenComment,
  onShare,
  onSelectAuthor,
  onPlayStory,
}) => {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className="w-full rounded-[26px] p-4 bg-white dark:bg-[#18181B] border border-black/[0.05] dark:border-white/[0.06] shadow-[0_2px_18px_rgba(0,0,0,0.03)] dark:shadow-none"
    >
      {/* Author Header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectAuthor(author)}
          className="flex items-center gap-3 text-left min-w-0 cursor-pointer group"
        >
          <img
            src={author.avatar}
            alt={author.name}
            className="w-[42px] h-[42px] rounded-full object-cover shrink-0 ring-1 ring-black/10 dark:ring-white/15 group-active:scale-95 transition-transform"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-white truncate">
                {author.name}
              </span>
              {author.verified && <VerifiedBadge />}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
              <span>{post.timeAgo}</span>
              <span aria-hidden="true">•</span>
              <span className="truncate">{post.reactionSummary}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenComment(post)}
          aria-label={`Open ${author.name} post discussion`}
          className="min-w-[40px] min-h-[40px] -mr-1.5 flex items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Body — clicking opens Post Discussion */}
      <button
        type="button"
        onClick={() => onOpenComment(post)}
        className="mt-3 w-full text-left text-[15px] leading-[1.46] text-neutral-900 dark:text-[#F2F2F6] font-normal cursor-pointer"
      >
        {post.content}
      </button>

      {/* Embedded Audio / Story Card */}
      <div className="mt-3.5 w-full rounded-[18px] p-3 bg-[#F9F9FB] dark:bg-[#222227] border border-black/[0.06] dark:border-white/[0.07] flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => onPlayStory(post)}
          aria-label={`Play ${post.story.title}`}
          className="shrink-0 active:scale-95 transition-transform cursor-pointer"
        >
          <img
            src={post.story.coverUrl}
            alt={post.story.title}
            className="w-[72px] h-[72px] rounded-[11px] object-cover shadow-sm"
          />
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onPlayStory(post)}
            className="w-full text-left cursor-pointer"
          >
            <div className="text-[15px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-white truncate">
              {post.story.title}
            </div>
            <div className="mt-0.5 text-[12.5px] text-neutral-500 dark:text-neutral-400 truncate">
              {post.story.creator}
            </div>
            <div className="mt-0.5 text-[12px] text-neutral-500 dark:text-neutral-400 tabular-nums truncate">
              {post.story.chapterLabel} <span aria-hidden="true">•</span>{' '}
              {post.story.timeRange}
            </div>
          </button>
          <button
            type="button"
            onClick={() => onOpenComment(post)}
            className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium text-[#6C6FF2] dark:text-[#7F82FF] border-b border-[#6C6FF2]/50 dark:border-[#7F82FF]/50 pb-[1px] max-w-full cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{post.story.listeningCount}</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Reaction Pills Row */}
      <div className="mt-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onToggleLike(post.id)}
            className={`min-h-[34px] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-medium tabular-nums transition-colors cursor-pointer ${
              isLiked
                ? 'bg-[#7476F2]/15 text-[#6669F2] dark:bg-[#7476F2]/22 dark:text-[#8E90FF] border border-[#7476F2]/45'
                : 'bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300 border border-transparent'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 transition-transform ${
                isLiked ? 'fill-current scale-110' : ''
              }`}
            />
            <span>{post.likesLabel}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onOpenComment(post)}
            className="min-h-[34px] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-medium tabular-nums bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{post.commentsCount}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onShare(post)}
            className="min-h-[34px] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-medium tabular-nums bg-neutral-100 text-neutral-600 dark:bg-white/[0.07] dark:text-neutral-300 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{post.sharesCount}</span>
          </motion.button>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => onToggleBookmark(post.id)}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark post'}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isBookmarked
              ? 'bg-[#7476F2]/18 text-[#6669F2] dark:text-[#8E90FF]'
              : 'bg-neutral-100 text-neutral-500 dark:bg-white/[0.07] dark:text-neutral-400'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
        </motion.button>
      </div>
    </motion.article>
  );
};
