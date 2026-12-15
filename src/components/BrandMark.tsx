import React from 'react';

interface BrandMarkProps {
  theme: 'light' | 'dark';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ theme }) => {
  const isLightCanvas = theme === 'light';
  const textColor = isLightCanvas ? 'text-[#0F172A]' : 'text-white';
  const primaryMark = isLightCanvas ? '#183563' : '#FFFFFF';
  const secondaryMark = isLightCanvas ? '#2E9484' : 'rgba(255, 255, 255, 0.58)';

  return (
    <div className="inline-flex items-center justify-center gap-2 select-none">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300"
      >
        <path
          d="M4 5.5C4 4.11929 5.11929 3 6.5 3H18.5C19.8807 3 21 4.11929 21 5.5V9.2C17.2 8.4 13.6 10.6 10.8 13.4C8.6 15.6 6.2 16.5 4 16V5.5Z"
          fill={primaryMark}
        />
        <path
          d="M21 12.2V18.5C21 19.8807 19.8807 21 18.5 21H6.5C5.11929 21 4 19.8807 4 18.5V18.2C6.8 18.8 9.8 17.5 12.5 14.8C15.1 12.2 18.1 11.4 21 12.2Z"
          fill={secondaryMark}
        />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-[-0.02em] leading-none whitespace-nowrap transition-colors duration-300 ${textColor}`}
      >
        Kindred
      </span>
    </div>
  );
};
