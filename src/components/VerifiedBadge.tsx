import React from 'react';

export const VerifiedBadge: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Verified"
    className={`inline-block shrink-0 ${className}`}
  >
    <circle cx="10" cy="10" r="9" fill="#8B5CF6" />
    <path
      d="M6.4 10.3L8.8 12.7L13.8 7.5"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
