import React from 'react';
import { StudyForgeLogo } from './StudyForgeLogo';

interface StudyForgeBrandProps {
  className?: string;
  showSlogan?: boolean;
  showCapsNsc?: boolean;
  logoSize?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
  onClick?: () => void;
}

export const StudyForgeBrand: React.FC<StudyForgeBrandProps> = ({
  className = '',
  showSlogan = false,
  showCapsNsc = false,
  logoSize = 'md',
  variant = 'light',
  onClick,
}) => {
  const isDark = variant === 'dark';

  const logoDimension = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8 sm:w-9 sm:h-9',
    lg: 'w-10 h-10 sm:w-12 sm:h-12',
  }[logoSize];

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Official Study Forge Logo Icon */}
      <div
        className={`flex items-center justify-center rounded-xl transition-transform shrink-0 ${
          isDark
            ? 'bg-white/10 p-1.5 border border-white/10'
            : 'bg-white p-1 rounded-xl border border-stone-200/80 shadow-2xs'
        }`}
      >
        <StudyForgeLogo className={`${logoDimension} shrink-0`} />
      </div>

      {/* Brand Name - vertically centered in the middle next to the logo */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-2">
          <span
            className={`font-black tracking-tight leading-none ${
              logoSize === 'sm'
                ? 'text-sm'
                : logoSize === 'lg'
                ? 'text-xl sm:text-2xl'
                : 'text-lg sm:text-xl'
            } ${isDark ? 'text-white' : 'text-stone-900'}`}
          >
            Study Forge
          </span>

          {showCapsNsc && (
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black tracking-wider uppercase leading-none ${
                isDark
                  ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-700/60'
                  : 'bg-blue-50 text-blue-800 border border-blue-200/90'
              }`}
            >
              CAPS • NSC
            </span>
          )}
        </div>

        {showSlogan && (
          <p
            className={`text-[10.5px] sm:text-[11px] font-medium tracking-tight mt-1 leading-none ${
              isDark ? 'text-stone-400' : 'text-stone-500'
            }`}
          >
            Build your knowledge. Master your exams.
          </p>
        )}
      </div>
    </div>
  );
};
