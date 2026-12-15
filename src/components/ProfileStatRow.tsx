import React from 'react';
import { BookOpen, Clock, MessageSquare } from 'lucide-react';
import { UserProfile } from '../data/communityData';

interface ProfileStatRowProps {
  stats: UserProfile['stats'];
  serifNumbers?: boolean;
}

const ShelfmatesGridIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="5.2" cy="5.2" r="2.1" fill="white" />
    <circle cx="10.8" cy="5.2" r="2.1" fill="white" />
    <circle cx="5.2" cy="10.8" r="2.1" fill="white" />
    <circle cx="10.8" cy="10.8" r="2.1" fill="white" />
  </svg>
);

export const ProfileStatRow: React.FC<ProfileStatRowProps> = ({
  stats,
  serifNumbers = false,
}) => {
  const items = [
    {
      label: 'Shelfmates',
      value: stats.shelfmates,
      bg: 'linear-gradient(155deg, #FF70AD 0%, #EE4689 100%)',
      renderIcon: () => <ShelfmatesGridIcon />,
    },
    {
      label: 'My Shelf',
      value: stats.myShelf,
      bg: 'linear-gradient(155deg, #FA9C42 0%, #EA6B1C 100%)',
      renderIcon: () => <BookOpen className="w-[15px] h-[15px] stroke-[2.3] text-white" />,
    },
    {
      label: 'Discussions',
      value: stats.discussions,
      bg: 'linear-gradient(155deg, #4CD7C8 0%, #24B4A5 100%)',
      renderIcon: () => <MessageSquare className="w-[14px] h-[14px] fill-white text-white" />,
    },
    {
      label: 'Listening time',
      value: stats.listeningTime,
      bg: 'linear-gradient(155deg, #5BB8FF 0%, #238AE8 100%)',
      renderIcon: () => <Clock className="w-[15px] h-[15px] stroke-[2.4] text-white" />,
    },
  ];

  return (
    <div className="w-full grid grid-cols-4 gap-2 text-center">
      {items.map(({ label, value, bg, renderIcon }) => (
        <div key={label} className="flex flex-col items-center">
          <div
            className="w-[30px] h-[30px] rounded-[9px] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.45)]"
            style={{ background: bg }}
          >
            {renderIcon()}
          </div>
          <span
            className={`mt-2 text-[19px] leading-none tabular-nums ${
              serifNumbers
                ? 'font-editorial font-normal tracking-[-0.01em]'
                : 'font-semibold tracking-[-0.02em]'
            } text-neutral-900 dark:text-white`}
          >
            {value}
          </span>
          <span className="mt-1.5 text-[11px] leading-tight text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
};
