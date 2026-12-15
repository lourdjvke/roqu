import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Moon, Sparkles, Sun, Users } from 'lucide-react';
import { NEARBY_PROFILES, UserProfile } from '../data/communityData';
import { useTheme } from '../context/ThemeContext';

type NearbyFilter = 'all' | 'online' | 'fresh' | 'looking';

interface NearbyGridViewProps {
  onSelectProfile: (profile: UserProfile) => void;
  onOpenContacts: () => void;
  searchQuery?: string;
  bumpedIds?: Record<string, boolean>;
  fireworkedIds?: Record<string, boolean>;
  connectedContactsCount?: number;
}

const FILTER_CHIPS: Array<{ id: NearbyFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'online', label: 'Online' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'looking', label: 'Looking' },
];

export const NearbyGridView: React.FC<NearbyGridViewProps> = ({
  onSelectProfile,
  onOpenContacts,
  searchQuery = '',
  bumpedIds = {},
  fireworkedIds = {},
  connectedContactsCount = 0,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const [activeFilter, setActiveFilter] = useState<NearbyFilter>('all');

  const filteredProfiles = useMemo(() => {
    let list = NEARBY_PROFILES;

    if (activeFilter === 'online') {
      list = list.filter((p) => p.isOnline);
    } else if (activeFilter === 'fresh') {
      list = list.filter((p) => p.isFresh);
    } else if (activeFilter === 'looking') {
      list = list.filter((p) => p.isLooking);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.handle.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return list;
  }, [activeFilter, searchQuery]);

  return (
    <div className="w-full max-w-[460px] mx-auto font-tight text-[#14151a] dark:text-[#f5f6fa]">
      {/* Exact Spark Top Header + Contacts & Theme Controls */}
      <header className="pt-[calc(var(--safe-top)+2px)] px-[18px] pb-[8px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-[28px] font-bold tracking-[-0.03em] leading-none text-[#14151a] dark:text-white">
            Nearby
          </h1>
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="relative overflow-hidden bg-[#f6f600] rounded-full px-[11px] py-[6px] font-semibold text-[12px] text-[#14151a] flex items-center gap-1.5 shadow-[0_6px_18px_rgba(246,246,0,0.28)] shrink-0"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-liquid-shimmer"
            />
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14151a] opacity-45" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#14151a]" />
            </span>
            <span className="relative">1,204</span>
          </motion.div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenContacts}
            aria-label="Open contacts sheet"
            className="liquid-glass-orb relative w-9 h-9 rounded-full flex items-center justify-center text-[#14151a] dark:text-white cursor-pointer"
          >
            <Users className="w-[17px] h-[17px]" />
            {connectedContactsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#f6f600] text-[#14151a] text-[9.5px] font-bold flex items-center justify-center shadow-sm">
                {connectedContactsCount}
              </span>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="liquid-glass-orb w-9 h-9 rounded-full flex items-center justify-center text-[#14151a] dark:text-white cursor-pointer"
          >
            {isDark ? (
              <Sun className="w-[17px] h-[17px] text-[#f6f600]" />
            ) : (
              <Moon className="w-[17px] h-[17px]" />
            )}
          </motion.button>
        </div>
      </header>

      {/* Filter Chips Row */}
      <div className="flex items-center gap-[8px] px-[18px] pt-[6px] pb-[12px] overflow-x-auto no-scrollbar">
        {FILTER_CHIPS.map(({ id, label }) => {
          const isActive = activeFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveFilter(id)}
              className={`relative px-[13px] py-[7px] rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'text-white dark:text-[#14151a]'
                  : 'bg-white dark:bg-[#181920] text-[#14151a] dark:text-[#d7dae5] shadow-[0_1px_0_#e6e6ea,0_4px_12px_#0000000a] dark:shadow-none dark:border dark:border-white/[0.08]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nearby-chip-active"
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#14151a] dark:bg-white"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Column Grindr-Style Square Grid + Magic Touch Portrait Depth */}
      <div className="grid grid-cols-3 gap-[3px] px-[3px]">
        {filteredProfiles.map((person, index) => {
          const isBumped = Boolean(bumpedIds[person.id]);
          const isFireworked = Boolean(fireworkedIds[person.id]);
          return (
            <motion.button
              key={person.id}
              type="button"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 340,
                damping: 26,
                delay: Math.min(index * 0.015, 0.2),
              }}
              whileTap={{ scale: 0.955 }}
              onClick={() => onSelectProfile(person)}
              className={`group relative aspect-square rounded-[14px] overflow-hidden flex items-end p-[8px] text-left text-white font-semibold text-[13px] cursor-pointer ${
                isFireworked
                  ? 'ring-2 ring-[#25c7a8] shadow-[0_0_20px_rgba(37,199,168,0.4)]'
                  : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)]'
              }`}
              style={{
                background: `linear-gradient(150deg, ${person.tileGradient[0]}, ${person.tileGradient[1]})`,
              }}
            >
              <img
                src={person.avatar}
                alt={person.name}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-45 mix-blend-soft-light pointer-events-none"
                style={{
                  background: `linear-gradient(150deg, ${person.tileGradient[0]}, ${person.tileGradient[1]})`,
                }}
              />

              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[56%] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(16,17,24,0.28) 46%, rgba(12,13,18,0.82) 100%)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-inset ring-white/35 dark:ring-white/20"
              />

              {person.isOnline && (
                <i
                  aria-label="Online"
                  className="absolute top-[8px] right-[8px] w-[9px] h-[9px] rounded-full bg-[#3ddc68] shadow-[0_0_0_2px_#fff] dark:shadow-[0_0_0_2px_#111216]"
                />
              )}

              {(isBumped || isFireworked) && (
                <span
                  className={`absolute top-[7px] left-[7px] w-5 h-5 rounded-full flex items-center justify-center shadow-sm ${
                    isFireworked
                      ? 'bg-[#25c7a8] text-white'
                      : 'bg-[#f6f600] text-[#14151a]'
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5 stroke-[2.6]" />
                </span>
              )}

              <div className="relative z-10 leading-[1.15]">
                <span className="block drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  {person.name}
                </span>
                <small className="block font-normal opacity-85 text-[11px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                  {person.distanceKm}
                </small>
              </div>
            </motion.button>
          );
        })}
      </div>

      {filteredProfiles.length === 0 && (
        <div className="mt-10 mx-[18px] rounded-[22px] bg-white dark:bg-[#191b22] p-6 text-center shadow-[0_2px_0_#ececf0] dark:shadow-none dark:border dark:border-white/[0.08]">
          <p className="text-[15px] font-semibold text-[#14151a] dark:text-white">
            No one matches right now
          </p>
          <p className="mt-1 text-[13px] text-[#8d8f9a] dark:text-[#989ca9]">
            Try clearing your search or switching back to All.
          </p>
        </div>
      )}
    </div>
  );
};
