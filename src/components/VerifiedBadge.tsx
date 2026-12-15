import React from 'react';

export const VerifiedBadge: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Verified"
    className={`inline-block shrink-0 ${className}`}
  >
    <path
      d="M12 1.5l8.5 4.5v8.2L12 22.5 3.5 14.2V6z"
      fill="#9b4de0"
      stroke="#c9a0f2"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M8 12.2l2.8 2.6L16 9.6"
      fill="none"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
