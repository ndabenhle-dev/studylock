import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

export const IOS_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 30,
  mass: 0.85,
};

export const IOS_SNAPPY = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 30,
};

export const IOS_FLUID = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const AmbientMeshBackground: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
  >
    {/* Subtle technical hairline grid */}
    <div className="absolute inset-0 obsidian-grid opacity-60" />

    {/* Obsidian Electric Indigo Aurora Orb */}
    <div className="absolute -top-[18%] -left-[12%] w-[55vw] h-[55vw] max-w-[780px] max-h-[780px] rounded-full bg-indigo-600/15 dark:bg-indigo-600/18 blur-[120px] animate-aurora-a" />

    {/* Crimson Danger Accent Glow */}
    <div className="absolute top-[28%] -right-[16%] w-[48vw] h-[48vw] max-w-[680px] max-h-[680px] rounded-full bg-rose-600/10 dark:bg-rose-600/14 blur-[130px] animate-aurora-b" />

    {/* Deep Cyan Floor Highlight */}
    <div className="absolute -bottom-[22%] left-[25%] w-[52vw] h-[44vw] max-w-[740px] max-h-[620px] rounded-full bg-cyan-500/10 dark:bg-cyan-500/12 blur-[130px] animate-aurora-a" />
  </div>
);

interface LiquidCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  hoverLift?: boolean;
  className?: string;
}

export const LiquidCard: React.FC<LiquidCardProps> = ({
  children,
  hoverLift = true,
  className = '',
  ...props
}) => {
  return (
    <motion.div
      whileHover={hoverLift ? { y: -4, scale: 1.008 } : undefined}
      whileTap={props.onClick ? { scale: 0.985 } : undefined}
      transition={IOS_SPRING}
      className={`ios-glass ios-card-glow rounded-3xl transition-colors duration-200 will-change-transform ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const StaggerContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}> = ({ children, className = '', staggerDelay = 0.045 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 16, scale: 0.975 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: IOS_SPRING,
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const ViewTransition: React.FC<{
  viewKey: string;
  children: React.ReactNode;
  className?: string;
}> = ({ viewKey, children, className = '' }) => (
  <motion.div
    key={viewKey}
    initial={{ opacity: 0, y: 12, scale: 0.992 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -8, scale: 0.992 }}
    transition={IOS_FLUID}
    className={className}
  >
    {children}
  </motion.div>
);
