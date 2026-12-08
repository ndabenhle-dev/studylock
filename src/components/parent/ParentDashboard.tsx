import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import {
  Heart,
  Clock,
  Flame,
  Award,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Send,
} from 'lucide-react';

interface ParentDashboardProps {
  onNavigate: (view: string) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { calculateOverallAverage, subjects } = useStudy();

  const childName = 'Sibusiso Dlamini';
  const childGrade = 10;
  const overallAvg = calculateOverallAverage();

  return (
    <div className="space-y-6">
      {/* Parent Header */}
      <div className="rounded-3xl bg-indigo-950 text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-400/20 text-indigo-300 border border-indigo-400/30">
            Guardian & Parent Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2">
            Weekly Progress for {childName}
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-xl">
            Grade {childGrade} CAPS • Gauteng Department of Education (GDE) • Term 2 Academic Cycle
          </p>
        </div>

        {/* Quick Guardian Badges */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-center">
            <span className="text-lg font-black text-amber-400">12 Days</span>
            <span className="text-[10px] text-indigo-200 block font-bold">Daily Streak</span>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-center">
            <span className="text-lg font-black text-emerald-400">{overallAvg}%</span>
            <span className="text-[10px] text-indigo-200 block font-bold">Overall Average</span>
          </div>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <Clock className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
            Time Dedicated This Week
          </span>
          <p className="text-2xl font-black text-stone-900">7 Hours 45 Mins</p>
          <span className="text-xs text-emerald-700 font-semibold block">
            ↑ 25% more study time than last week
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
            Completed CAPS Tasks
          </span>
          <p className="text-2xl font-black text-stone-900">18 Quizzes & Notes</p>
          <span className="text-xs text-stone-500 block">
            Passed all diagnostic quizzes with 70%+
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            <Calendar className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
            Next Major Assessment
          </span>
          <p className="text-lg font-black text-stone-900">Physical Sciences P1</p>
          <span className="text-xs text-amber-800 font-semibold block">
            Mid-Year Exam in 14 Days
          </span>
        </div>
      </div>

      {/* Detailed Subject Summary & Encouragement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-stone-900 text-base">Subject Mastery Overview</h3>
          <div className="space-y-3">
            {subjects.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-stone-900">{s.name}</p>
                  <span className="text-[10px] text-stone-500">Grade 10 CAPS Curriculum</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-mono font-black text-sm text-stone-900">82%</span>
                    <span className="text-[10px] text-emerald-700 font-bold block">Level 7</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Target Met
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-xs">
            <Heart className="w-4 h-4 fill-rose-500" />
            <span>Send Encouragement</span>
          </div>

          <p className="text-xs text-stone-600 leading-relaxed">
            Parental encouragement boosts learner motivation and study consistency by over 30%.
          </p>

          <button
            onClick={() => alert(`Encouraging notification sent to ${childName}'s student device!`)}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send "Proud of your streak!" Notice</span>
          </button>
        </div>
      </div>
    </div>
  );
};
