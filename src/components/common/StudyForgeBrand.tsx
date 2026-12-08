import React from 'react';
import { motion } from 'motion/react';
import { StudyForgeLogo } from './StudyForgeLogo';

interface StudyForgeBrandProps {
  className?: string;
  showSlogan?: boolean;
  showCapsNsc?: boolean;
  logoSize?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'auto';
  onClick?: () => void;
}

export const StudyForgeBrand: React.FC<StudyForgeBrandProps> = ({
  className = '',
  showSlogan = false,
  showCapsNsc = false,
  logoSize = 'md',
  variant = 'auto',
  onClick,
}) => {
  const forceDark = variant === 'dark';

  const logoDimension = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7 sm:w-8 sm:h-8',
    lg: 'w-9 h-9 sm:w-11 sm:h-11',
  }[logoSize];

  return (
    <motion.div
      whileHover={onClick ? { scale: 1.02 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* iOS Glassy Squircle Emblem */}
      <div
        className={`relative flex items-center justify-center rounded-[13px] overflow-hidden shrink-0 transition-transform ${
          forceDark
            ? 'bg-gradient-to-br from-indigo-500/30 via-indigo-600/20 to-cyan-500/25 p-1.5 border border-white/15 text-white shadow-[0_8px_22px_-6px_rgba(99,102,241,0.55)]'
            : 'bg-gradient-to-br from-indigo-500/15 via-white to-cyan-500/15 dark:from-indigo-500/30 dark:via-indigo-600/20 dark:to-cyan-500/25 p-1.5 border border-stone-200 dark:border-white/15 text-stone-900 dark:text-white shadow-sm dark:shadow-[0_8px_22px_-6px_rgba(99,102,241,0.55)]'
        }`}
        style={{
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3)',
        }}
      >
        <StudyForgeLogo className={`${logoDimension} shrink-0`} />
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-2">
          <span
            className={`font-display font-black tracking-tight leading-none ${
              logoSize === 'sm'
                ? 'text-sm'
                : logoSize === 'lg'
                ? 'text-xl sm:text-2xl'
                : 'text-base sm:text-lg'
            } ${forceDark ? 'text-white' : 'text-stone-900 dark:text-white'}`}
          >
            Study<span className="bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent">Lock</span>
          </span>

          {showCapsNsc && (
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black tracking-wider uppercase leading-none ${
                forceDark
                  ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/30'
                  : 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-400/30'
              }`}
            >
              CAPS • NSC
            </span>
          )}
        </div>

        {showSlogan && (
          <p
            className={`text-[10.5px] sm:text-[11px] font-medium tracking-tight mt-1 leading-none ${
              forceDark ? 'text-zinc-400' : 'text-stone-500 dark:text-zinc-400'
            }`}
          >
            Lock in your focus. Master your exams.
          </p>
        )}
      </div>
    </motion.div>
  );
};
