import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, className = '' }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill="#2563EB" />
        <circle cx="24" cy="32" r="9" stroke="#FFFFFF" strokeWidth="5" />
        <circle cx="42" cy="22" r="6" fill="#FFFFFF" />
        <circle cx="42" cy="42" r="6" fill="#93C5FD" />
        <path
          d="M31.5 27.5L36.5 24.5M31.5 36.5L36.5 39.5"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="font-display font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
          Connect<span className="text-brand-600 dark:text-brand-400">Hub</span>
        </span>
      )}
    </div>
  );
};
