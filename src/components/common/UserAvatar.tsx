import React, { useState } from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  sizeClass?: string;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  src,
  name,
  sizeClass = 'w-7 h-7',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const initials = (name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (src && !imgError && !src.includes('unsplash.com')) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-white/20 shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-500 via-violet-600 to-rose-500 text-white font-black text-[10px] flex items-center justify-center border border-white/25 shadow-inner shrink-0 ${className}`}
      style={{
        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.4)',
      }}
    >
      {initials || 'SL'}
    </div>
  );
};
