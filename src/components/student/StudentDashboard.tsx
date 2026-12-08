import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { GradeLevel } from '../../types';
import {
  Flame,
  Clock,
  Award,
  BookOpen,
  HelpCircle,
  Timer,
  Scroll,
  ArrowRight,
  AlertTriangle,
  Lock,
  Plus,
} from 'lucide-react';
import { GlassyIcon, GlassTone } from '../common/GlassyIcon';
import {
  IOS_SPRING,
  LiquidCard,
  StaggerContainer,
  StaggerItem,
} from '../common/MotionPrimitives';

interface StudentDashboardProps {
  onNavigate: (view: string) => void;
  onOpenFocusLock: () => void;
}

const SUBJECT_TONE: Record<string, GlassTone> = {
  math: 'cyan',
  lfsc: 'emerald',
  phsc: 'amber',
  eng: 'crimson',
  lo: 'pink',
  cat: 'violet',
};

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  onNavigate,
  onOpenFocusLock,
}) => {
  const { currentUser } = useAuth();
  const {
    subjects,
    selectedGrade,
    plannerTasks,
    togglePlannerTask,
    quizAttempts,
    calculateSubjectAverage,
    calculateOverallAverage,
    setSelectedSubjectId,
  } = useStudy();

  const overallAverage = calculateOverallAverage();
  const enrolledSubjects = subjects.filter((s) =>
    currentUser.enrolledSubjectIds?.includes(s.id)
  );

  const launchpad = [
    {
      label: 'Practice Bank',
      sub: 'Solve CAPS questions',
      tone: 'amber' as GlassTone,
      icon: <HelpCircle className="w-4 h-4" />,
      action: () => onNavigate('practice'),
      hoverBorder: 'hover:border-amber-400/45',
    },
    {
      label: 'Revision Notes',
      sub: 'Key formulas & tips',
      tone: 'cyan' as GlassTone,
      icon: <BookOpen className="w-4 h-4" />,
      action: () => onNavigate('notes'),
      hoverBorder: 'hover:border-cyan-400/45',
    },
    {
      label: 'Timed Quizzes',
      sub: 'Test under pressure',
      tone: 'rose' as GlassTone,
      icon: <Timer className="w-4 h-4" />,
      action: () => onNavigate('quizzes'),
      hoverBorder: 'hover:border-rose-400/45',
    },
    {
      label: 'Past Papers',
      sub: 'Official NSC memos',
      tone: 'emerald' as GlassTone,
      icon: <Scroll className="w-4 h-4" />,
      action: () => onNavigate('papers'),
      hoverBorder: 'hover:border-emerald-400/45',
    },
    {
      label: 'Focus Lock',
      sub: 'Deep focus session',
      tone: 'crimson' as GlassTone,
      icon: <Lock className="w-4 h-4" />,
      action: onOpenFocusLock,
      hoverBorder: 'hover:border-rose-400/55',
      spanTwoMobile: true,
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={IOS_SPRING}
        className="ios-glass-elevated rounded-[28px] p-6 sm:p-8 relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-56 rounded-full bg-rose-500/12 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5 text-[11px] font-bold">
              <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/30 uppercase tracking-wider">
                Grade {currentUser.grade || 10} CAPS
              </span>
              <span className="text-stone-500 dark:text-zinc-400">
                {currentUser.country || currentUser.province || 'Global'}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-stone-900 dark:text-white">
              Welcome back, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 mt-1.5 max-w-xl">
              You’re pacing at an overall{' '}
              <span className="font-mono font-extrabold text-indigo-600 dark:text-cyan-300 tabular-nums">
                {overallAverage}%
              </span>{' '}
              average. Lock in today’s study priorities.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 w-full lg:w-auto">
            <div className="ios-glass rounded-2xl px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-amber-500 dark:text-amber-400">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span className="font-mono text-lg font-black tabular-nums">{currentUser.streakDays}</span>
              </div>
              <span className="text-[10px] text-stone-500 dark:text-zinc-400 font-semibold">Day Streak</span>
            </div>

            <div className="ios-glass rounded-2xl px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-emerald-500 dark:text-emerald-400">
                <Clock className="w-4 h-4" />
                <span className="font-mono text-lg font-black tabular-nums">
                  {Math.round(currentUser.totalStudyMinutes / 60)}h
                </span>
              </div>
              <span className="text-[10px] text-stone-500 dark:text-zinc-400 font-semibold">Study Time</span>
            </div>

            <div className="ios-glass rounded-2xl px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1.5 text-indigo-500 dark:text-indigo-300">
                <Award className="w-4 h-4" />
                <span className="font-mono text-lg font-black tabular-nums">{currentUser.points}</span>
              </div>
              <span className="text-[10px] text-stone-500 dark:text-zinc-400 font-semibold">Points</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* iOS Glassy Launchpad */}
      <StaggerContainer className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {launchpad.map((item) => (
          <StaggerItem
            key={item.label}
            className={item.spanTwoMobile ? 'col-span-2 sm:col-span-1' : ''}
          >
            <motion.button
              whileHover={{ y: -3, scale: 1.015 }}
              whileTap={{ scale: 0.96 }}
              transition={IOS_SPRING}
              onClick={item.action}
              className={`w-full h-full p-4 rounded-2xl ios-glass text-left group transition-colors ${item.hoverBorder}`}
            >
              <div className="mb-3">
                <GlassyIcon tone={item.tone} size="sm" interactive={false}>
                  {item.icon}
                </GlassyIcon>
              </div>
              <p className="text-xs font-extrabold text-stone-900 dark:text-white">{item.label}</p>
              <p className="text-[10px] text-stone-500 dark:text-zinc-400 mt-0.5">{item.sub}</p>
            </motion.button>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Main 2-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Subject Progress & Weak Areas */}
        <div className="lg:col-span-2 space-y-6">
          <LiquidCard hoverLift={false} className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display font-black text-base text-stone-900 dark:text-white">
                  Enrolled CAPS Subjects
                </h3>
                <p className="text-xs text-stone-500 dark:text-zinc-400">
                  Current average vs Matric target mark
                </p>
              </div>
              <button
                onClick={() => onNavigate('grades')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Grade Tracker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {enrolledSubjects.map((sub) => {
                const avg = calculateSubjectAverage(sub.id);
                const target = currentUser.targetMarks?.[sub.id] || 80;
                const isTargetMet = avg >= target;
                const tone = SUBJECT_TONE[sub.id] || 'indigo';

                return (
                  <motion.div
                    key={sub.id}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.99 }}
                    transition={IOS_SPRING}
                    onClick={() => {
                      setSelectedSubjectId(sub.id);
                      onNavigate('subjects');
                    }}
                    className="p-3.5 rounded-2xl bg-stone-100/70 dark:bg-white/[0.04] hover:bg-indigo-500/10 cursor-pointer border border-stone-200/80 dark:border-white/[0.08] hover:border-indigo-400/35 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <GlassyIcon tone={tone} size="xs" interactive={false}>
                          <BookOpen className="w-3.5 h-3.5" />
                        </GlassyIcon>
                        <span className="font-bold text-stone-900 dark:text-white">{sub.name}</span>
                        <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500 font-semibold">
                          {sub.code}
                        </span>
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                          G{selectedGrade}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-black text-stone-900 dark:text-white tabular-nums">
                          {avg}%
                        </span>
                        <span className="font-mono text-[11px] text-stone-500 dark:text-zinc-400 tabular-nums">
                          Target {target}%
                        </span>
                        {isTargetMet ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/25">
                            On Track
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/25 tabular-nums">
                            -{target - avg}%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="h-2 w-full bg-stone-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, avg)}%` }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${
                          avg >= 80
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                            : avg >= 70
                            ? 'bg-gradient-to-r from-cyan-500 to-indigo-500'
                            : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                        }`}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </LiquidCard>

          {/* Diagnostic Insight (Derived from real quiz attempts) */}
          {(() => {
            const lowAttempt = [...quizAttempts]
              .sort((a, b) => a.percentage - b.percentage)
              .find((a) => a.percentage < 75);
            const lowSub = lowAttempt ? subjects.find((s) => s.id === lowAttempt.subjectId) : null;
            return (
              <div className="ios-glass rounded-3xl p-5 border-amber-500/30 bg-amber-500/[0.08] flex items-start gap-3.5">
                <GlassyIcon tone="amber" size="sm" interactive={false}>
                  <AlertTriangle className="w-4 h-4" />
                </GlassyIcon>
                <div className="flex-1">
                  <h4 className="text-xs font-extrabold text-amber-950 dark:text-amber-200">
                    {lowSub
                      ? `Focus Recommendation: ${lowSub.name} (${lowAttempt?.percentage}%)`
                      : 'Keep Momentum Going with Targeted Revision'}
                  </h4>
                  <p className="text-xs text-amber-900/90 dark:text-zinc-300 mt-1 leading-relaxed">
                    {lowSub
                      ? `Your latest ${lowSub.name} quiz scored ${lowAttempt?.percentage}%. Reviewing the revision notes and asking the AI Tutor for step-by-step hints will strengthen this subject fastest.`
                      : 'Take a timed diagnostic quiz or ask the AI Tutor to walk through challenging past-paper problems to sharpen exam speed.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onNavigate('notes')}
                      className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl text-xs font-extrabold transition-colors"
                    >
                      Revise Notes Now
                    </button>
                    <button
                      onClick={() => onNavigate('tutor')}
                      className="px-3.5 py-1.5 ios-glass rounded-xl text-xs font-bold text-stone-900 dark:text-white"
                    >
                      Ask AI Tutor
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Right 1 Col: Study Planner & Recent Quizzes */}
        <div className="space-y-6">
          <LiquidCard hoverLift={false} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-black text-base text-stone-900 dark:text-white">
                  Study Planner
                </h3>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Upcoming tasks</p>
              </div>
              <button
                onClick={() => onNavigate('planner')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5">
              {plannerTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  onClick={() => togglePlannerTask(task.id)}
                  className={`p-3 rounded-2xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                    task.completed
                      ? 'bg-stone-100/50 dark:bg-white/[0.02] border-stone-200/70 dark:border-white/[0.05] opacity-60'
                      : 'bg-white/70 dark:bg-white/[0.05] border-stone-200/80 dark:border-white/[0.08] hover:border-indigo-400/40'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {}}
                    className="mt-0.5 accent-indigo-500 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-bold ${
                        task.completed
                          ? 'line-through text-stone-400 dark:text-zinc-500'
                          : 'text-stone-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-stone-500 dark:text-zinc-400">
                      <span>{task.durationMinutes} mins</span>
                      <span>·</span>
                      <span className="capitalize">{task.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('planner')}
              className="mt-4 w-full py-2.5 rounded-xl bg-stone-200/70 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.1] border border-stone-300/60 dark:border-white/[0.08] text-stone-800 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Study Task</span>
            </button>
          </LiquidCard>

          <LiquidCard hoverLift={false} className="p-6">
            <h3 className="font-display font-black text-base text-stone-900 dark:text-white mb-1">
              Recent Quiz Results
            </h3>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mb-4">Latest diagnostic scores</p>

            <div className="space-y-2.5">
              {quizAttempts.slice(0, 3).map((attempt) => (
                <div
                  key={attempt.id}
                  className="p-3 rounded-2xl bg-stone-100/70 dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-stone-900 dark:text-white uppercase tracking-wider text-[11px]">
                      {attempt.subjectId} · Gr {attempt.grade}
                    </p>
                    <p className="font-mono text-[10px] text-stone-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                      {attempt.correctCount} / {attempt.totalQuestions} correct
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-black tabular-nums ${
                      attempt.percentage >= 80
                        ? 'text-emerald-500 dark:text-emerald-400'
                        : attempt.percentage >= 60
                        ? 'text-indigo-500 dark:text-cyan-300'
                        : 'text-rose-500 dark:text-rose-400'
                    }`}
                  >
                    {attempt.percentage}%
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('quizzes')}
              className="mt-4 w-full py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold transition-colors"
            >
              Take a Quick Quiz
            </button>
          </LiquidCard>
        </div>
      </div>
    </div>
  );
};
