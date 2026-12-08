import React from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  HelpCircle,
  Timer,
  Scroll,
  Sparkles,
  Lock,
  CheckCircle,
} from 'lucide-react';
import { GlassyIcon, GlassTone } from '../common/GlassyIcon';
import { LiquidCard, StaggerContainer, StaggerItem } from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

interface FeaturesPageProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: () => void;
}

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onNavigate, onOpenAuth }) => {
  const { isAuthenticated } = useAuth();
  const featureList: {
    icon: React.ReactNode;
    tone: GlassTone;
    title: string;
    subtitle: string;
    description: string;
    bullets: string[];
  }[] = [
    {
      icon: <BookOpen className="w-5 h-5" />,
      tone: 'cyan',
      title: 'CAPS-Aligned Revision Notes',
      subtitle: 'Structured for Grades 10, 11 & 12',
      description:
        'Every topic contains exact CAPS definitions, mathematical formulas, highlighted exam tips, and common examiner traps.',
      bullets: [
        'Organized by Term 1, 2, 3, and 4',
        'Official CAPS cognitive level indicators',
        'Key definitions, formulas, and pitfalls highlighted',
        'One-click bookmarking and note completion tracking',
      ],
    },
    {
      icon: <HelpCircle className="w-5 h-5" />,
      tone: 'amber',
      title: 'Interactive Practice Question Bank',
      subtitle: 'Real Exam Questions with Immediate Hints',
      description:
        'Solve hundreds of questions categorized by difficulty. Check your answer immediately or reveal step-by-step guidance.',
      bullets: [
        'Multiple choice, short answer, and numerical inputs',
        'Socratic hints that guide without spoiling the answer',
        'Complete marking rubrics showing M, A, and CA marks',
        'Linked formula sheets and topic references',
      ],
    },
    {
      icon: <Timer className="w-5 h-5" />,
      tone: 'crimson',
      title: 'Timed Quizzes & Exam Simulator',
      subtitle: 'High-Stakes NSC Test Conditioning',
      description:
        'Take quick 5-question diagnostic quizzes or simulate a full 3-hour Paper 1 / Paper 2 examination with strict time enforcement.',
      bullets: [
        'Customizable question count and timer limits',
        'Question navigator grid with Mark for Review flag',
        'Instant diagnostic score breakdown by topic',
        'Historical score tracking against previous attempts',
      ],
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      tone: 'violet',
      title: 'AI Study Tutor Powered by Gemini',
      subtitle: 'Personalized 24/7 Academic Support',
      description:
        'Stuck on a calculus problem or physics equation? The AI Tutor explains concepts, gives step-by-step solutions, and checks your work.',
      bullets: [
        'Modes: Explain, Simplify, Step-by-Step, Hint, Check Answer',
        'Calibrated to CAPS syllabus and South African terminology',
        'On-demand practice problem generation',
        'Constructive rubric feedback for student responses',
      ],
    },
    {
      icon: <Scroll className="w-5 h-5" />,
      tone: 'emerald',
      title: 'Official Past Papers & Memorandums',
      subtitle: 'November & June NSC Archives',
      description:
        'Access categorized past papers from recent years for all major subjects and compare directly with official memorandums.',
      bullets: [
        'Filter by Subject, Grade, Year, and Paper (P1 or P2)',
        'Full PDF views and interactive digital exam modes',
        'Verified memorandums with alternative methods',
      ],
    },
    {
      icon: <Lock className="w-5 h-5" />,
      tone: 'rose',
      title: 'StudyLock Focus Engine',
      subtitle: 'Deep Work with Procedural Audio',
      description:
        'Eliminate procrastination during crucial sessions with procedural brown noise and active-recall unlock questions.',
      bullets: [
        'Customizable Pomodoro timer (25/45/60 min sessions)',
        'Active recall unlock requirements to guard focus',
        'Streak counter rewarding consistent daily habits',
      ],
    },
  ];

  return (
    <div className="min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Features Overview
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Built from the Ground Up for CAPS Success
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm mt-3">
            Every feature is engineered to eliminate exam anxiety, deepen conceptual mastery, and help learners reach Level 7 distinctions.
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          {featureList.map((f, i) => (
            <StaggerItem key={i}>
              <LiquidCard className="p-7 sm:p-8 h-full">
                <div className="mb-5">
                  <GlassyIcon tone={f.tone} size="lg">
                    {f.icon}
                  </GlassyIcon>
                </div>
                <h3 className="font-display text-lg font-black text-stone-900 dark:text-white">
                  {f.title}
                </h3>
                <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
                  {f.subtitle}
                </p>
                <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed mb-4">
                  {f.description}
                </p>
                <ul className="space-y-2">
                  {f.bullets.map((b, idx) => (
                    <li key={idx} className="text-xs text-stone-700 dark:text-zinc-300 flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </LiquidCard>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="ios-glass-elevated rounded-3xl p-8 text-center max-w-3xl mx-auto">
          <h3 className="font-display text-xl font-black text-stone-900 dark:text-white">
            Experience StudyLock Today
          </h3>
          <p className="text-stone-600 dark:text-zinc-400 text-xs mt-2">
            Start exploring revision notes, practice questions, and past papers right now.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth ? onOpenAuth() : onNavigate('notes'))}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold rounded-xl shadow-[0_8px_22px_-6px_rgba(99,102,241,0.6)]"
            >
              {isAuthenticated ? 'Open Workspace' : 'Create Free Account'}
            </motion.button>
            <button
              onClick={() => onNavigate('pricing')}
              className="px-6 py-2.5 ios-glass text-stone-800 dark:text-white text-xs font-bold rounded-xl"
            >
              View Global Pricing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
