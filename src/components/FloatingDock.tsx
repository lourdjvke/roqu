import React from 'react';
import { motion } from 'motion/react';
import { Heart, Home, Pause, Play, Search, Users } from 'lucide-react';
import { AudioStory, CURRENT_USER, UserProfile } from '../data/communityData';

export type DockTab = 'home' | 'search' | 'community';

interface FloatingDockProps {
  activeTab: DockTab;
  onSelectTab: (tab: DockTab) => void;
  activeStory: AudioStory;
  isPlaying: boolean;
  isStoryLiked: boolean;
  onTogglePlay: () => void;
  onToggleStoryLike: () => void;
  onOpenUserProfile: (user: UserProfile) => void;
  onOpenStoryDiscussion?: (story: AudioStory) => void;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  activeTab,
  onSelectTab,
  activeStory,
  isPlaying,
  isStoryLiked,
  onTogglePlay,
  onToggleStoryLike,
  onOpenUserProfile,
  onOpenStoryDiscussion,
}) => {
  const navItems: Array<{ id: DockTab; label: string; Icon: typeof Home }> = [
    { id: 'home', label: 'Home', Icon: Home },
    { id: 'search', label: 'Discover', Icon: Search },
    { id: 'community', label: 'Community', Icon: Users },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-[var(--safe-bottom)] px-4">
      {/* Soft atmospheric gradient wash bleeding behind the liquid glass dock */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[150px] bg-gradient-to-t from-[#F6F6F8] via-[#F6F6F8]/78 to-transparent dark:from-[#0E0E10] dark:via-[#0E0E10]/82 dark:to-transparent"
      />

      <div className="relative z-10 w-full max-w-[460px] mx-auto flex flex-col items-stretch gap-3">
        {/* Layer 1: Floating Liquid Glass Mini-Player Pill */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="pointer-events-auto liquid-glass-pill liquid-glass-refract mx-5 h-[56px] rounded-full px-2.5 flex items-center gap-2.5 overflow-hidden"
        >
          {/* Ambient soft color glow bleeding from album art into frosted liquid glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-2 -bottom-5 w-44 h-16 rounded-full blur-xl opacity-75 dark:opacity-55 transition-colors duration-500"
            style={{ backgroundColor: activeStory.glowColor }}
          />

          <button
            type="button"
            onClick={() => onOpenStoryDiscussion?.(activeStory)}
            className="relative z-10 min-w-0 flex-1 flex items-center gap-2.5 text-left cursor-pointer"
          >
            <motion.img
              key={activeStory.id}
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              src={activeStory.coverUrl}
              alt={activeStory.title}
              className="w-[38px] h-[38px] rounded-[10px] object-cover shrink-0 shadow-sm ring-1 ring-black/10 dark:ring-white/20"
            />

            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-white truncate">
                {activeStory.title}
              </div>
              <div className="text-[11.5px] text-neutral-700/85 dark:text-neutral-200/80 truncate flex items-center gap-1.5">
                <span>{activeStory.chapterLabel}</span>
                {isPlaying && (
                  <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
                    <span className="w-[2px] h-2 bg-current rounded-full animate-pulse" />
                    <span className="w-[2px] h-2.5 bg-current rounded-full animate-pulse [animation-delay:150ms]" />
                    <span className="w-[2px] h-1.5 bg-current rounded-full animate-pulse [animation-delay:300ms]" />
                  </span>
                )}
              </div>
            </div>
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={onToggleStoryLike}
            aria-label={isStoryLiked ? 'Unlike audio' : 'Like audio'}
            className="relative z-10 min-w-[36px] min-h-[36px] flex items-center justify-center text-neutral-800 dark:text-neutral-100 cursor-pointer"
          >
            <Heart
              className={`w-[18px] h-[18px] transition-colors ${
                isStoryLiked
                  ? 'fill-[#7476F2] text-[#7476F2]'
                  : 'text-neutral-800 dark:text-neutral-100'
              }`}
            />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="relative z-10 w-[38px] h-[38px] rounded-full flex items-center justify-center bg-black/45 dark:bg-white/25 text-white backdrop-blur-md border border-white/30 shadow-inner cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </motion.button>
        </motion.div>

        {/* Layer 2: 3 Floating Liquid Glass Orbs + Right User Avatar Orb */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onSelectTab(id)}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative w-[54px] h-[54px] rounded-full flex items-center justify-center transition-all cursor-pointer liquid-glass-orb ${
                    isActive
                      ? 'liquid-glass-orb-active text-neutral-900 dark:text-white'
                      : 'text-neutral-500 dark:text-neutral-400'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-orb-glow"
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                      className="pointer-events-none absolute inset-[3px] rounded-full bg-gradient-to-b from-white/55 to-white/10 dark:from-white/[0.14] dark:to-transparent"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-[21px] h-[21px] ${
                      isActive ? 'stroke-[2.2]' : 'stroke-[1.85]'
                    }`}
                  />
                </motion.button>
              );
            })}
          </div>

          {/* Floating Bottom-Right User Avatar Orb */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onOpenUserProfile(CURRENT_USER)}
            aria-label="Open your profile"
            className="relative w-[54px] h-[54px] rounded-full p-[2.5px] liquid-glass-orb cursor-pointer"
          >
            <img
              src={CURRENT_USER.avatar}
              alt={CURRENT_USER.name}
              className="w-full h-full rounded-full object-cover"
            />
          </motion.button>
        </nav>
      </div>
    </div>
  );
};
