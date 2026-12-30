import React from 'react';
import { getInitials, resolveMediaUrl } from '../utils/format';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-16 h-16 text-lg',
  xl: 'w-24 h-24 md:w-28 md:h-28 text-2xl',
};

const palette = [
  'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
];

export const Avatar: React.FC<AvatarProps> = ({ src, name, size = 'md', className = '' }) => {
  const [imgError, setImgError] = React.useState(false);
  const resolved = resolveMediaUrl(src);
  const colorIdx = (name || 'A').charCodeAt(0) % palette.length;

  React.useEffect(() => {
    setImgError(false);
  }, [src]);

  if (resolved && !imgError) {
    return (
      <img
        src={resolved}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClasses[size]} rounded-full object-cover shrink-0 bg-slate-100 dark:bg-slate-800 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} ${palette[colorIdx]} rounded-full font-display font-bold flex items-center justify-center shrink-0 select-none ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
};
