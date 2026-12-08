import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Lock,
  BarChart3,
  Scroll,
  HelpCircle,
  Timer,
  Award,
  Zap,
  ShieldCheck,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { GlassyIcon, GlassTone } from '../common/GlassyIcon';
import {
  IOS_SPRING,
  LiquidCard,
  StaggerContainer,
  StaggerItem,
} from '../common/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

interface LandingPageProps {
  onNavigate: (view: string) => void;
  onOpenAuth: () => void;
  onOpenFocusLock?: () => void;
}

const SUBJECT_TONES: Record<string, GlassTone> = {
  math: 'cyan',
  phsc: 'amber',
  lfsc: 'emerald',
  eng: 'crimson',
  acct: 'violet',
  bstu: 'indigo',
  econ: 'teal',
  geog: 'blue',
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenAuth,
  onOpenFocusLock,
}) => {
  const { isAuthenticated } = useAuth();
  const [heroGrade, setHeroGrade] = useState<10 | 11 | 12>(12);

  const learningLoop: {
    step: string;
    title: string;
    desc: string;
    tone: GlassTone;
    accentBorder: string;
    icon: React.ReactNode;
  }[] = [
    {
      step: '01',
      title: 'Learn',
      desc: 'Structured CAPS notes, key definitions, and formula sheets aligned term by term.',
      tone: 'cyan',
      accentBorder: 'hover:border-cyan-400/40',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      step: '02',
      title: 'Practise',
      desc: 'Targeted exam questions with Socratic hints and step-by-step marking rubrics.',
      tone: 'amber',
      accentBorder: 'hover:border-amber-400/40',
      icon: <HelpCircle className="w-5 h-5" />,
    },
    {
      step: '03',
      title: 'Test',
      desc: 'Timed topic quizzes and full NSC past papers in a realistic exam environment.',
      tone: 'crimson',
      accentBorder: 'hover:border-rose-400/40',
      icon: <Timer className="w-5 h-5" />,
    },
    {
      step: '04',
      title: 'Analyse',
      desc: 'Pinpoint weak CAPS subtopics immediately with weighted average diagnostics.',
      tone: 'violet',
      accentBorder: 'hover:border-violet-400/40',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      step: '05',
      title: 'Improve',
      desc: 'Ask StudyLock AI Tutor to break down tricky problems or check your working.',
      tone: 'indigo',
      accentBorder: 'hover:border-indigo-400/40',
      icon: <Zap className="w-5 h-5" />,
    },
    {
      step: '06',
      title: 'Lock In',
      desc: 'Enter Focus Lock with brown-noise soundscapes and active recall checkpoints.',
      tone: 'emerald',
      accentBorder: 'hover:border-emerald-400/40',
      icon: <Award className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen text-stone-900 dark:text-zinc-100">
      {/* Hero Section */}
      <section className="relative pt-10 pb-20 sm:pt-16 sm:pb-24 border-b border-stone-200/70 dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & CTA */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={IOS_SPRING}
              className="lg:col-span-7 text-left space-y-6"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl ios-glass text-xs font-bold text-indigo-700 dark:text-indigo-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Global Grades 10–12 STEM & CAPS Workspace</span>
              </div>

              <h1
                className="font-display font-black tracking-tight text-stone-900 dark:text-white leading-[1.03]"
                style={{ fontSize: 'clamp(2.4rem, 4.8vw, 4.1rem)' }}
              >
                Lock in your focus.
                <br />
                <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-rose-400 bg-clip-text text-transparent">
                  Dominate your exams.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-stone-600 dark:text-zinc-400 max-w-xl leading-relaxed">
                Structured study notes, past papers with full marking memorandums, adaptive practice banks, and a 24/7 Gemini AI Study Tutor built for learners worldwide.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isAuthenticated ? (
                  <motion.button
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={IOS_SPRING}
                    onClick={() => onNavigate('dashboard')}
                    className="sheen-hover px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-white font-extrabold text-sm shadow-[0_14px_34px_-8px_rgba(99,102,241,0.75)] border border-indigo-400/35 flex items-center gap-2"
                  >
                    <span>Open Student Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={IOS_SPRING}
                    onClick={onOpenAuth}
                    className="sheen-hover px-6 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 text-white font-extrabold text-sm shadow-[0_14px_34px_-8px_rgba(99,102,241,0.75)] border border-indigo-400/35 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Create Free Account</span>
                  </motion.button>
                )}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={IOS_SPRING}
                  onClick={() => onNavigate('pricing')}
                  className="px-6 py-3.5 rounded-2xl ios-glass hover:border-indigo-400/40 text-stone-800 dark:text-white font-bold text-sm flex items-center gap-2 transition-colors"
                >
                  <span>View Global Plans</span>
                  <ArrowRight className="w-4 h-4 text-cyan-400" />
                </motion.button>
              </div>

              {/* Clean Metric Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                {[
                  { val: '13+', label: 'CAPS Subjects', tone: 'text-cyan-500 dark:text-cyan-400' },
                  { val: '100%', label: 'NSC Aligned', tone: 'text-amber-500 dark:text-amber-400' },
                  { val: '2,500+', label: 'Exam Questions', tone: 'text-emerald-500 dark:text-emerald-400' },
                  { val: '24/7', label: 'AI Tutor', tone: 'text-rose-500 dark:text-rose-400' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="ios-glass rounded-2xl p-3.5"
                  >
                    <p className={`font-mono text-2xl font-black tabular-nums ${stat.tone}`}>
                      {stat.val}
                    </p>
                    <p className="text-[11px] font-semibold text-stone-500 dark:text-zinc-400 mt-0.5">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right Interactive iOS 2026 Liquid Glass Control Deck */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...IOS_SPRING, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="ios-glass-elevated rounded-[28px] p-5 sm:p-6 space-y-5 relative overflow-hidden">
                {/* Ambient corner glow inside widget */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-indigo-500/20 blur-3xl"
                />

                {/* Top iOS Dynamic Bar */}
                <div className="flex items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <GlassyIcon tone="crimson" size="sm">
                      <Lock className="w-4 h-4" />
                    </GlassyIcon>
                    <div>
                      <p className="text-xs font-extrabold text-stone-900 dark:text-white">
                        Focus Timer Engine
                      </p>
                      <p className="text-[10px] font-mono text-stone-500 dark:text-zinc-400">
                        25 / 45 / 60 min Deep Study
                      </p>
                    </div>
                  </div>

                  {/* Interactive Grade Pill */}
                  <div className="flex items-center p-1 rounded-xl bg-stone-200/80 dark:bg-black/40 border border-stone-300/60 dark:border-white/10">
                    {([10, 11, 12] as const).map((g) => (
                      <button
                        key={g}
                        onClick={() => setHeroGrade(g)}
                        className={`relative px-2.5 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                          heroGrade === g
                            ? 'text-stone-900 dark:text-white'
                            : 'text-stone-500 dark:text-zinc-400'
                        }`}
                      >
                        {heroGrade === g && (
                          <motion.span
                            layoutId="heroWidgetGrade"
                            transition={IOS_SPRING}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-indigo-600/80 shadow-xs"
                          />
                        )}
                        <span className="relative z-10">G{g}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Subject Readiness Bento Inside Widget */}
                <div className="grid grid-cols-2 gap-3 relative z-10">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('notes')}
                    className="ios-glass rounded-2xl p-3.5 text-left space-y-2.5 hover:border-cyan-400/40 transition-colors"
                  >
                    <GlassyIcon tone="cyan" size="sm" interactive={false}>
                      <BookOpen className="w-4 h-4" />
                    </GlassyIcon>
                    <div>
                      <p className="text-xs font-extrabold text-stone-900 dark:text-white">
                        Mathematics P1
                      </p>
                      <p className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
                        Gr {heroGrade} · Notes & Formulas
                      </p>
                    </div>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onNavigate('practice')}
                    className="ios-glass rounded-2xl p-3.5 text-left space-y-2.5 hover:border-amber-400/40 transition-colors"
                  >
                    <GlassyIcon tone="amber" size="sm" interactive={false}>
                      <Zap className="w-4 h-4" />
                    </GlassyIcon>
                    <div>
                      <p className="text-xs font-extrabold text-stone-900 dark:text-white">
                        Physical Sciences
                      </p>
                      <p className="text-[10px] font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                        Gr {heroGrade} · Practice Bank
                      </p>
                    </div>
                  </motion.button>
                </div>

                {/* Streak & Focus Launch Footer */}
                <div className="ios-glass rounded-2xl p-3.5 flex items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <GlassyIcon tone="amber" size="xs" interactive={false}>
                      <Flame className="w-3.5 h-3.5" />
                    </GlassyIcon>
                    <div>
                      <p className="text-xs font-extrabold text-stone-900 dark:text-white">
                        Active Recall Ready
                      </p>
                      <p className="text-[10px] text-stone-500 dark:text-zinc-400">
                        Brown noise + question gate
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => (onOpenFocusLock ? onOpenFocusLock() : onNavigate('notes'))}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[11px] font-extrabold shadow-[0_6px_18px_-4px_rgba(244,63,94,0.6)]"
                  >
                    Start Focus Timer
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* The 6-Step Learning Loop */}
      <section className="py-16 sm:py-24 border-b border-stone-200/70 dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                The StudyLock System
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white">
                Built for Level 7 Distinctions
              </h2>
              <p className="text-sm text-stone-600 dark:text-zinc-400 mt-2">
                Move seamlessly from foundational theory to high-pressure NSC examination conditioning.
              </p>
            </div>
          </div>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {learningLoop.map((item) => (
              <StaggerItem key={item.step}>
                <LiquidCard
                  className={`p-6 h-full group cursor-default ${item.accentBorder}`}
                >
                  <div className="flex items-center justify-between mb-5">
                    <GlassyIcon tone={item.tone} size="md">
                      {item.icon}
                    </GlassyIcon>
                    <span className="font-mono text-xs font-extrabold text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400 transition-colors">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-stone-900 dark:text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </LiquidCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Asymmetric Bento Feature Showcase */}
      <section className="py-16 sm:py-24 border-b border-stone-200/70 dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-2">
              Platform Architecture
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white">
              Everything You Need for Grades 10–12
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Marquee Card 1 (Col span 3) */}
            <LiquidCard
              onClick={() => onNavigate('notes')}
              className="md:col-span-3 p-6 sm:p-7 cursor-pointer hover:border-cyan-400/40 flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <GlassyIcon tone="cyan" size="lg">
                  <BookOpen className="w-6 h-6" />
                </GlassyIcon>
                <span className="font-mono text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                  ATP · Term 1–4
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-stone-900 dark:text-white mb-2">
                  Curriculum-Aligned Notes
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                  Structured summaries featuring key definitions, mathematical derivations, visual SVG geometry diagrams, and examiner trap warnings.
                </p>
              </div>
            </LiquidCard>

            {/* Marquee Card 2 (Col span 3) */}
            <LiquidCard
              onClick={() => onNavigate('tutor')}
              className="md:col-span-3 p-6 sm:p-7 cursor-pointer hover:border-violet-400/40 flex flex-col justify-between gap-6"
            >
              <div className="flex items-start justify-between gap-4">
                <GlassyIcon tone="violet" size="lg">
                  <Sparkles className="w-6 h-6" />
                </GlassyIcon>
                <span className="font-mono text-[11px] font-bold text-violet-600 dark:text-violet-400">
                  Gemini Powered
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-stone-900 dark:text-white mb-2">
                  Interactive AI Study Tutor
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                  Switch between Simplify, Step-by-Step, Hint, and Check My Answer modes calibrated to South African NSC marking guidelines.
                </p>
              </div>
            </LiquidCard>

            {/* Card 3 */}
            <LiquidCard
              onClick={() => onNavigate('papers')}
              className="md:col-span-2 p-6 cursor-pointer hover:border-emerald-400/40 space-y-4"
            >
              <GlassyIcon tone="emerald" size="md">
                <Scroll className="w-5 h-5" />
              </GlassyIcon>
              <div>
                <h3 className="font-display text-base font-extrabold text-stone-900 dark:text-white mb-1">
                  Past Papers & Memos
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                  November and June NSC papers organized by subject, year, and paper number.
                </p>
              </div>
            </LiquidCard>

            {/* Card 4 */}
            <LiquidCard
              onClick={() => onOpenFocusLock && onOpenFocusLock()}
              className="md:col-span-2 p-6 cursor-pointer hover:border-rose-400/40 space-y-4"
            >
              <GlassyIcon tone="crimson" size="md">
                <Lock className="w-5 h-5" />
              </GlassyIcon>
              <div>
                <h3 className="font-display text-base font-extrabold text-stone-900 dark:text-white mb-1">
                  StudyLock Focus Engine
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                  Procedural brown noise and active-recall unlock challenges to guard deep focus.
                </p>
              </div>
            </LiquidCard>

            {/* Card 5 */}
            <LiquidCard
              onClick={() => onNavigate('grades')}
              className="md:col-span-2 p-6 cursor-pointer hover:border-amber-400/40 space-y-4"
            >
              <GlassyIcon tone="amber" size="md">
                <BarChart3 className="w-5 h-5" />
              </GlassyIcon>
              <div>
                <h3 className="font-display text-base font-extrabold text-stone-900 dark:text-white mb-1">
                  Grade & APS Diagnostics
                </h3>
                <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                  Log term marks, track weighted CAPS averages, and monitor university targets.
                </p>
              </div>
            </LiquidCard>
          </div>
        </div>
      </section>

      {/* Featured CAPS Subjects */}
      <section className="py-16 sm:py-24 border-b border-stone-200/70 dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                Subjects Directory
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-stone-900 dark:text-white">
                Grades 10, 11 & 12 CAPS Subjects
              </h2>
            </div>
            <button
              onClick={() => onNavigate('subjects')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>View all 13 subjects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CAPS_SUBJECTS.slice(0, 8).map((subject) => {
              const tone = SUBJECT_TONES[subject.id] || 'indigo';
              return (
                <LiquidCard
                  key={subject.id}
                  onClick={() => onNavigate('subjects')}
                  className="p-5 cursor-pointer hover:border-indigo-400/40 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <GlassyIcon tone={tone} size="sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </GlassyIcon>
                    <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-300">
                      {subject.code}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
                      {subject.category}
                    </p>
                    <h4 className="font-display font-extrabold text-stone-900 dark:text-white text-sm mt-0.5">
                      {subject.name}
                    </h4>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-1 line-clamp-2">
                      {subject.description}
                    </p>
                  </div>
                </LiquidCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Conversion CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="ios-glass-elevated rounded-[32px] p-8 sm:p-12 text-center relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-indigo-500/25 blur-3xl rounded-full"
            />
            <div className="relative z-10 space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-stone-900 dark:text-white">
                Ready to Lock In Your Exam Preparation?
              </h2>
              <p className="text-stone-600 dark:text-zinc-400 text-sm max-w-xl mx-auto">
                Step into your assessments with structured notes, timed practice, and distraction-free focus anywhere in the world.
              </p>
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => (isAuthenticated ? onNavigate('dashboard') : onOpenAuth())}
                  className="sheen-hover w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-sm shadow-[0_12px_30px_-8px_rgba(245,158,11,0.6)]"
                >
                  {isAuthenticated ? 'Open StudyLock Dashboard' : 'Create Free Account'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('pricing')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-2xl ios-glass text-stone-900 dark:text-white font-bold text-sm"
                >
                  View Global Plans
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
