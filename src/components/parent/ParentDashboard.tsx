import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import {
  Heart,
  Clock,
  Calendar,
  CheckCircle2,
  Send,
  Shield,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface ParentDashboardProps {
  onNavigate: (view: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = () => {
  const { calculateOverallAverage, subjects } = useStudy();
  const [encouragementSent, setEncouragementSent] = useState(false);

  const childName = 'Sibusiso Dlamini';
  const childGrade = 10;
  const overallAvg = calculateOverallAverage();

  const handleSendEncouragement = () => {
    setEncouragementSent(true);
    setTimeout(() => setEncouragementSent(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Parent Header */}
      <div className="ios-glass-elevated rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <GlassyIcon tone="indigo" size="lg" className="hidden sm:inline-flex mt-0.5">
            <Shield className="w-6 h-6" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
              Guardian & Parent Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Weekly Progress for {childName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl">
              Grade {childGrade} CAPS • Gauteng Department of Education (GDE) • Term 2 Academic Cycle
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl ios-glass text-center">
            <span className="text-lg font-black text-amber-500 font-mono">12 Days</span>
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

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="emerald" size="sm" interactive={false}>
            <Clock className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Time Dedicated This Week
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            7 Hours 45 Mins
          </p>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block">
            ↑ 25% more study time than last week
          </span>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="indigo" size="sm" interactive={false}>
            <CheckCircle2 className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Completed CAPS Tasks
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
            18 Quizzes & Notes
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 block">
            Passed all diagnostic quizzes with 70%+
          </span>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={IOS_SPRING} className="ios-glass p-6 rounded-3xl space-y-2">
          <GlassyIcon tone="amber" size="sm" interactive={false}>
            <Calendar className="w-4 h-4" />
          </GlassyIcon>
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block pt-1">
            Next Major Assessment
          </span>
          <p className="text-lg font-black text-slate-900 dark:text-white">
            Physical Sciences P1
          </p>
          <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold block">
            Mid-Year Exam in 14 Days
          </span>
        </motion.div>
      </div>

      {/* Detailed Subject Summary & Encouragement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
            Subject Mastery Overview
          </h3>
          <div className="space-y-3">
            {subjects.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Grade 10 CAPS Curriculum
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                      82%
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                      Level 7
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[10px] font-bold">
                    Target Met
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 ios-glass p-6 rounded-3xl space-y-4">
          <div className="flex items-center gap-2.5">
            <GlassyIcon tone="rose" size="xs" interactive={false}>
              <Heart className="w-3.5 h-3.5" />
            </GlassyIcon>
            <span className="text-rose-600 dark:text-rose-300 font-bold text-xs">
              Send Encouragement
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
            Parental encouragement boosts learner motivation and study consistency by over 30%.
          </p>

          {encouragementSent ? (
            <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Encouraging notification sent to {childName}'s device!</span>
            </div>
          ) : (
            <button
              onClick={handleSendEncouragement}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] flex items-center justify-center gap-2 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send "Proud of your streak!" Notice</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
