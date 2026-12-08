import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import {
  Clock,
  CheckCircle2,
  Award,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface ParentDashboardProps {
  onNavigate: (view: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { calculateOverallAverage, calculateSubjectAverage, subjects, quizAttempts } = useStudy();

  const overallAvg = calculateOverallAverage();
  const enrolledSubjects = subjects.filter((s) =>
    currentUser.enrolledSubjectIds?.includes(s.id)
  );
  const studyHours = Math.round((currentUser.totalStudyMinutes || 0) / 60);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="ios-glass-elevated rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <GlassyIcon tone="indigo" size="lg" className="hidden sm:inline-flex mt-0.5">
            <Shield className="w-6 h-6" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
              Guardian Progress Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Progress Summary for {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl">
              Grade {currentUser.grade || 10} · {currentUser.country || 'Global'} · Live Account Activity
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl ios-glass text-center">
            <span className="text-lg font-black text-amber-500 font-mono">
              {currentUser.streakDays} Days
            </span>
            <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-bold">
              Daily Streak
            </span>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-center">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-300 font-mono">
              {overallAvg}%
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-bold">
              Overall Average
            </span>
          </div>
        </div>
      </div>

      {/* Real Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="emerald" size="sm" interactive={false}>
            <Clock className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Logged Focus Time
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {studyHours} Hours
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 block">
            {currentUser.totalStudyMinutes} total minutes recorded
          </span>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="indigo" size="sm" interactive={false}>
            <CheckCircle2 className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Completed Quiz Attempts
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {quizAttempts.length}
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 block">
            Synced with active Grade Tracker
          </span>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="amber" size="sm" interactive={false}>
            <Award className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Earned Study Points
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            {currentUser.points}
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 block">
            Plan Tier: <strong className="capitalize">{currentUser.subscriptionTier}</strong>
          </span>
        </motion.div>
      </div>

      {/* Live Subject Summary */}
      <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
            Enrolled Subject Averages
          </h3>
          <button
            onClick={() => onNavigate('grades')}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline flex items-center gap-1"
          >
            <span>Open Grade Tracker</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-3">
          {enrolledSubjects.map((s) => {
            const avg = calculateSubjectAverage(s.id);
            const target = currentUser.targetMarks?.[s.id] || 80;
            const met = avg >= target;
            return (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Grade {currentUser.grade || 10} · Target {target}%
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                      {avg}%
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-bold ${
                      met
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25'
                    }`}
                  >
                    {met ? 'Target Met' : 'In Progress'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
