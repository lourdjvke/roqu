import React, { useEffect, useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform } from 'motion/react';
import { Check, Plus, X } from 'lucide-react';
import { UserProfile } from '../data/communityData';
import { VerifiedBadge } from './VerifiedBadge';
import { ProfileStatRow } from './ProfileStatRow';

interface ProfileSheetModalProps {
  profile: UserProfile;
  isFollowing: boolean;
  onToggleFollow: (id: string) => void;
  onClose: () => void;
  onExpandFullProfile: (profile: UserProfile) => void;
}

export const ProfileSheetModal: React.FC<ProfileSheetModalProps> = ({
  profile,
  isFollowing,
  onToggleFollow,
  onClose,
  onExpandFullProfile,
}) => {
  const [isMorphingOut, setIsMorphingOut] = useState(false);
  const dragY = useMotionValue(0);
  const liquidStretch = useTransform(dragY, [-120, 0, 120], [1.03, 1, 0.97]);
  const backdropOpacity = useTransform(dragY, [-100, 0, 160], [1, 1, 0.35]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const triggerLiquidMorph = () => {
    if (isMorphingOut) return;
    setIsMorphingOut(true);
    window.setTimeout(() => {
      onExpandFullProfile(profile);
    }, 110);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y < -55 || info.velocity.y < -320) {
      triggerLiquidMorph();
    } else if (info.offset.y > 75 || info.velocity.y > 380) {
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.name} profile preview`}
    >
      {/* Liquid Glass Blurred Scrim Backdrop */}
      <motion.div
        style={{ opacity: backdropOpacity }}
        onClick={onClose}
        className="absolute inset-0 bg-black/26 dark:bg-black/60 backdrop-blur-[14px]"
      />

      {/* Layer 1: Slide-up Entrance / Exit Container (never mixes drag or layoutId) */}
      <motion.div
        initial={{ y: '100%', scale: 0.96, opacity: 0.9 }}
        animate={{
          y: isMorphingOut ? -28 : 0,
          scale: isMorphingOut ? 1.03 : 1,
          opacity: 1,
        }}
        exit={{ y: '100%', scale: 0.96, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.8 }}
        className="relative z-10 w-full max-w-[440px] mx-auto px-3 pb-[max(var(--safe-bottom),12px)] origin-bottom"
      >
        {/* Layer 2: Interactive Liquid Drag Physics Wrapper */}
        <motion.div
          style={{ y: dragY, scaleY: liquidStretch }}
          drag="y"
          dragConstraints={{ top: -110, bottom: 180 }}
          dragElastic={{ top: 0.32, bottom: 0.38 }}
          onDragEnd={handleDragEnd}
          className="origin-bottom"
        >
          <div className="liquid-glass-sheet relative overflow-hidden rounded-[34px] bg-white dark:bg-[#0E0E10] border border-white/90 dark:border-white/[0.14] px-5 pt-3 pb-5">
            {/* Top Frosted Atmospheric Cover + Seamless Black/White Mesh Gradient Bleed */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[215px] overflow-hidden"
            >
              <img
                src={profile.avatar}
                alt=""
                className="w-full h-full object-cover scale-125 blur-[24px] saturate-[1.35] opacity-90 dark:opacity-75"
              />
              <div className="absolute inset-0 backdrop-blur-[8px] profile-mesh-light dark:profile-mesh-dark" />
            </div>

            {/* Drag Handle Pill */}
            <div className="relative z-10 flex justify-center">
              <div className="w-9 h-[3.5px] rounded-full bg-white/85 dark:bg-white/45 shadow-xs" />
            </div>

            {/* Liquid Glass Close Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.86 }}
              onClick={onClose}
              aria-label="Close profile preview"
              className="liquid-glass-orb absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full flex items-center justify-center text-neutral-800 dark:text-white cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.3]" />
            </motion.button>

            {/* Centered Avatar + Identity */}
            <div className="relative z-10 mt-3 flex flex-col items-center text-center">
              <motion.div
                layoutId={`profile-avatar-${profile.id}`}
                className="w-[74px] h-[74px] rounded-full p-[2px] bg-white/85 dark:bg-white/25 shadow-lg"
              >
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="w-full h-full rounded-full object-cover"
                />
              </motion.div>

              <motion.div
                layoutId={`profile-identity-${profile.id}`}
                className="mt-2.5 flex flex-col items-center"
              >
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[19px] font-bold tracking-[-0.02em] text-neutral-900 dark:text-white">
                    {profile.name}
                  </h2>
                  {profile.verified && <VerifiedBadge />}
                </div>
                <span className="mt-0.5 text-[12.5px] text-neutral-600 dark:text-neutral-400">
                  {profile.handle}
                </span>
              </motion.div>

              <p className="mt-2.5 text-[13.5px] leading-[1.45] text-neutral-800 dark:text-neutral-200 max-w-[290px]">
                {profile.bio}
              </p>
            </div>

            {/* 4-Column Stat Row */}
            <motion.div
              layoutId={`profile-stats-${profile.id}`}
              className="relative z-10 mt-5"
            >
              <ProfileStatRow stats={profile.stats} />
            </motion.div>

            {/* Mutual Shelfmates Row */}
            <div className="relative z-10 mt-4 flex items-center justify-center gap-2">
              <div className="flex -space-x-2">
                {profile.mutualAvatars.map((src, i) => (
                  <img
                    key={`left-${i}`}
                    src={src}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-[#0E0E10]"
                  />
                ))}
              </div>
              <span className="text-[11.5px] text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                {profile.commonCount} shelfmates in common
              </span>
              <div className="flex -space-x-2">
                {[...profile.mutualAvatars].reverse().map((src, i) => (
                  <img
                    key={`right-${i}`}
                    src={src}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover ring-2 ring-white dark:ring-[#0E0E10]"
                  />
                ))}
              </div>
            </div>

            {/* Dual Action Pills: Liquid Glass View my Profile + Follow */}
            <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={triggerLiquidMorph}
                className="liquid-glass-pill min-h-[48px] px-3.5 rounded-full flex items-center justify-center gap-2 text-[13.5px] font-medium text-neutral-900 dark:text-white cursor-pointer"
              >
                <img
                  src={profile.avatar}
                  alt=""
                  className="relative z-10 w-6 h-6 rounded-full object-cover shrink-0"
                />
                <span className="relative z-10 whitespace-nowrap">View my Profile</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onToggleFollow(profile.id)}
                className={`min-h-[48px] px-4 rounded-full flex items-center justify-center gap-1.5 text-[14px] font-semibold transition-colors cursor-pointer ${
                  isFollowing
                    ? 'bg-neutral-900 text-white dark:bg-white/15 dark:text-white'
                    : 'bg-[#F5E400] text-[#121215] shadow-[0_6px_22px_rgba(245,228,0,0.34)]'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Follow</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
