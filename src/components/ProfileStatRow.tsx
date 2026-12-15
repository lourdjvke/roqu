import React from 'react';
import { motion } from 'motion/react';

export interface ProfileCtaBarProps {
  isBumped: boolean;
  isFireworked: boolean;
  isRequested: boolean;
  onBump: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onFireworks: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onRequest: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const ProfileStatRow: React.FC<ProfileCtaBarProps> = ({
  isBumped,
  isFireworked,
  isRequested,
  onBump,
  onFireworks,
  onRequest,
}) => {
  const actions = [
    {
      id: 'request',
      label: isRequested ? 'Requested' : 'Request',
      subLabel: isRequested ? 'Sent' : 'Message',
      bg: '#f5589e',
      activeRing: 'ring-[#f5589e]/35',
      active: isRequested,
      onClick: onRequest,
      icon: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="#fff" aria-hidden="true">
          <path d="M3 4.5A2.5 2.5 0 015.5 2h9A2.5 2.5 0 0117 4.5v6a2.5 2.5 0 01-2.5 2.5H9l-3.5 3v-3A2.5 2.5 0 013 10.5z" />
          <path d="M10 5.5v5M7.5 8h5" stroke="#f5589e" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      id: 'bump',
      label: isBumped ? 'Bumped' : 'Bump',
      subLabel: isBumped ? 'Rippled' : 'Send wave',
      bg: '#fb8a2e',
      activeRing: 'ring-[#fb8a2e]/40',
      active: isBumped,
      onClick: onBump,
      icon: (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="#fff" aria-hidden="true">
          <circle cx="7" cy="10" r="4.8" />
          <circle cx="13" cy="10" r="4.8" fillOpacity=".72" />
        </svg>
      ),
    },
    {
      id: 'fireworks',
      label: isFireworked ? 'Spotlight' : 'Fireworks',
      subLabel: isFireworked ? 'Front row' : 'Stand out',
      bg: '#25c7a8',
      activeRing: 'ring-[#25c7a8]/40',
      active: isFireworked,
      onClick: onFireworks,
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          aria-hidden="true"
        >
          <path d="M10 2v4M10 14v4M2 10h4M14 10h4M4.5 4.5l2.8 2.8M12.7 12.7l2.8 2.8M15.5 4.5l-2.8 2.8M7.3 12.7l-2.8 2.8" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-full grid grid-cols-3 gap-[10px] mt-[18px] text-center">
      {actions.map(({ id, label, subLabel, bg, activeRing, active, onClick, icon }) => (
        <motion.button
          key={id}
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onClick}
          className={`group flex flex-col items-center justify-center rounded-[20px] py-[11px] px-2 transition-all cursor-pointer bg-white/85 dark:bg-white/[0.07] border border-black/[0.04] dark:border-white/[0.09] shadow-[0_3px_12px_rgba(0,0,0,0.04)] dark:shadow-none ${
            active ? `ring-2 ${activeRing}` : 'hover:bg-white dark:hover:bg-white/[0.11]'
          }`}
        >
          <div
            className="w-[38px] h-[38px] rounded-[12px] mx-auto grid place-items-center shadow-[0_6px_14px_rgba(0,0,0,0.12)] transition-transform group-hover:scale-105"
            style={{ background: bg }}
          >
            {icon}
          </div>
          <div className="mt-[8px] text-[14.5px] font-semibold leading-none tracking-[-0.015em] text-[#14151a] dark:text-white">
            {label}
          </div>
          <div className="mt-[4px] text-[11.5px] font-normal text-[#8d8f9a] dark:text-[#989ca9]">
            {subLabel}
          </div>
        </motion.button>
      ))}
    </div>
  );
};
