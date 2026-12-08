import React from 'react';
import { motion } from 'motion/react';

export type GlassTone =
  | 'indigo'
  | 'violet'
  | 'cyan'
  | 'emerald'
  | 'amber'
  | 'crimson'
  | 'rose'
  | 'blue'
  | 'pink'
  | 'teal'
  | 'obsidian';

const TONE_MAP: Record<
  GlassTone,
  {
    bg: string;
    border: string;
    glow: string;
    icon: string;
    innerSheen: string;
  }
> = {
  indigo: {
    bg: 'from-indigo-500/35 via-indigo-600/20 to-violet-700/30',
    border: 'border-indigo-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(99,102,241,0.55)]',
    icon: 'text-indigo-600 dark:text-indigo-200',
    innerSheen: 'from-indigo-300/35 to-transparent',
  },
  violet: {
    bg: 'from-violet-500/35 via-purple-600/20 to-fuchsia-700/30',
    border: 'border-violet-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(139,92,246,0.55)]',
    icon: 'text-violet-600 dark:text-violet-200',
    innerSheen: 'from-violet-300/35 to-transparent',
  },
  cyan: {
    bg: 'from-cyan-500/35 via-sky-500/20 to-blue-700/30',
    border: 'border-cyan-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(6,182,212,0.5)]',
    icon: 'text-cyan-600 dark:text-cyan-200',
    innerSheen: 'from-cyan-300/35 to-transparent',
  },
  emerald: {
    bg: 'from-emerald-500/35 via-emerald-600/20 to-teal-700/30',
    border: 'border-emerald-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]',
    icon: 'text-emerald-600 dark:text-emerald-200',
    innerSheen: 'from-emerald-300/35 to-transparent',
  },
  amber: {
    bg: 'from-amber-400/35 via-orange-500/20 to-amber-700/30',
    border: 'border-amber-400/40',
    glow: 'shadow-[0_10px_24px_-6px_rgba(245,158,11,0.5)]',
    icon: 'text-amber-600 dark:text-amber-200',
    innerSheen: 'from-amber-200/40 to-transparent',
  },
  crimson: {
    bg: 'from-rose-500/40 via-red-600/25 to-rose-900/35',
    border: 'border-rose-400/40',
    glow: 'shadow-[0_10px_24px_-6px_rgba(244,63,94,0.55)]',
    icon: 'text-rose-600 dark:text-rose-200',
    innerSheen: 'from-rose-300/35 to-transparent',
  },
  rose: {
    bg: 'from-rose-500/35 via-pink-600/20 to-rose-700/30',
    border: 'border-rose-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(244,63,94,0.5)]',
    icon: 'text-rose-600 dark:text-rose-200',
    innerSheen: 'from-rose-300/35 to-transparent',
  },
  blue: {
    bg: 'from-blue-500/35 via-indigo-500/20 to-blue-700/30',
    border: 'border-blue-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(59,130,246,0.5)]',
    icon: 'text-blue-600 dark:text-blue-200',
    innerSheen: 'from-blue-300/35 to-transparent',
  },
  pink: {
    bg: 'from-pink-500/35 via-fuchsia-500/20 to-rose-700/30',
    border: 'border-pink-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(236,72,153,0.5)]',
    icon: 'text-pink-600 dark:text-pink-200',
    innerSheen: 'from-pink-300/35 to-transparent',
  },
  teal: {
    bg: 'from-teal-500/35 via-cyan-600/20 to-emerald-700/30',
    border: 'border-teal-400/35',
    glow: 'shadow-[0_10px_24px_-6px_rgba(20,184,166,0.5)]',
    icon: 'text-teal-600 dark:text-teal-200',
    innerSheen: 'from-teal-300/35 to-transparent',
  },
  obsidian: {
    bg: 'from-zinc-700/50 via-zinc-800/40 to-black/60',
    border: 'border-white/20',
    glow: 'shadow-[0_10px_24px_-6px_rgba(0,0,0,0.65)]',
    icon: 'text-zinc-100',
    innerSheen: 'from-white/25 to-transparent',
  },
};

interface GlassyIconProps {
  children?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: GlassTone;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GlassyIconProps['size']>, string> = {
  xs: 'w-7 h-7 rounded-[10px]',
  sm: 'w-9 h-9 rounded-[12px]',
  md: 'w-11 h-11 rounded-[14px]',
  lg: 'w-13 h-13 rounded-[17px]',
  xl: 'w-16 h-16 rounded-[20px]',
};

const ICON_SIZE_CLASSES: Record<NonNullable<GlassyIconProps['size']>, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-6 h-6',
  xl: 'w-7 h-7',
};

export const GlassyIcon: React.FC<GlassyIconProps> = ({
  children,
  icon: IconComponent,
  tone = 'indigo',
  size = 'md',
  interactive = true,
  className = '',
}) => {
  const t = TONE_MAP[tone];

  return (
    <motion.div
      whileHover={interactive ? { scale: 1.07, rotate: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 460, damping: 26 }}
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-gradient-to-br ${t.bg} border ${t.border} ${t.glow} backdrop-blur-xl shadow-inner ${SIZE_CLASSES[size]} ${t.icon} ${className}`}
      style={{
        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.38), inset 0 -1px 2px rgba(0,0,0,0.28)',
      }}
    >
      {/* Top specular iOS lens arc */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b ${t.innerSheen} opacity-65`}
      />
      <span className="relative z-10 flex items-center justify-center">
        {IconComponent ? <IconComponent className={ICON_SIZE_CLASSES[size]} /> : children}
      </span>
    </motion.div>
  );
};
