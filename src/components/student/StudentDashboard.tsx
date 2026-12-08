import React from 'react';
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
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Plus,
} from 'lucide-react';

interface StudentDashboardProps {
  onNavigate: (view: string) => void;
  onOpenFocusLock: () => void;
}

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

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Grade {currentUser.grade || 10} CAPS
              </span>
              <span className="text-xs text-indigo-200">Province: {currentUser.province || 'Gauteng'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {currentUser.name.split(' ')[0]}!
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1 max-w-xl">
              You're currently pacing at an overall <span className="font-bold text-amber-300">{overallAverage}% average</span>. Let's tackle today's study priorities.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center gap-1 text-amber-400">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span className="text-lg font-black">{currentUser.streakDays}</span>
              </div>
              <span className="text-[10px] text-indigo-200 font-semibold">Day Streak</span>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center gap-1 text-emerald-400">
                <Clock className="w-4 h-4" />
                <span className="text-lg font-black">
                  {Math.round(currentUser.totalStudyMinutes / 60)}h
                </span>
              </div>
              <span className="text-[10px] text-indigo-200 font-semibold">Study Time</span>
            </div>

            <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10 text-center">
              <div className="flex items-center justify-center gap-1 text-indigo-300">
                <Award className="w-4 h-4" />
                <span className="text-lg font-black">{currentUser.points}</span>
              </div>
              <span className="text-[10px] text-indigo-200 font-semibold">Points</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Launchpad Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => onNavigate('practice')}
          className="p-4 rounded-2xl bg-white border border-stone-200 hover:border-indigo-400 shadow-xs text-left group transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2 font-bold group-hover:scale-105 transition-transform">
            <HelpCircle className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-stone-900">Practice Bank</p>
          <p className="text-[10px] text-stone-500 mt-0.5">Solve CAPS questions</p>
        </button>

        <button
          onClick={() => onNavigate('notes')}
          className="p-4 rounded-2xl bg-white border border-stone-200 hover:border-indigo-400 shadow-xs text-left group transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-2 font-bold group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-stone-900">Revision Notes</p>
          <p className="text-[10px] text-stone-500 mt-0.5">Key formulas & tips</p>
        </button>

        <button
          onClick={() => onNavigate('quizzes')}
          className="p-4 rounded-2xl bg-white border border-stone-200 hover:border-indigo-400 shadow-xs text-left group transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-2 font-bold group-hover:scale-105 transition-transform">
            <Timer className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-stone-900">Timed Quizzes</p>
          <p className="text-[10px] text-stone-500 mt-0.5">Test under pressure</p>
        </button>

        <button
          onClick={() => onNavigate('papers')}
          className="p-4 rounded-2xl bg-white border border-stone-200 hover:border-indigo-400 shadow-xs text-left group transition-all"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2 font-bold group-hover:scale-105 transition-transform">
            <Scroll className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-stone-900">Past Papers</p>
          <p className="text-[10px] text-stone-500 mt-0.5">Official NSC memos</p>
        </button>

        <button
          onClick={onOpenFocusLock}
          className="p-4 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white shadow-xs text-left group transition-all col-span-2 sm:col-span-1"
        >
          <div className="w-9 h-9 rounded-xl bg-stone-800 text-amber-400 flex items-center justify-center mb-2 font-bold group-hover:scale-105 transition-transform">
            <Lock className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold">Focus Lock</p>
          <p className="text-[10px] text-stone-400 mt-0.5">Deep focus session</p>
        </button>
      </div>

      {/* Main 2-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Subject Progress & Weak Areas */}
        <div className="lg:col-span-2 space-y-6">
          {/* Subject Performance Bars */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-sm text-stone-900">Your Enrolled CAPS Subjects</h3>
                <p className="text-xs text-stone-500">Current average vs Matric Target Mark</p>
              </div>
              <button
                onClick={() => onNavigate('grades')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                <span>Grade Tracker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {enrolledSubjects.map((sub) => {
                const avg = calculateSubjectAverage(sub.id);
                const target = currentUser.targetMarks?.[sub.id] || 80;
                const isTargetMet = avg >= target;

                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setSelectedSubjectId(sub.id);
                      onNavigate('subjects');
                    }}
                    className="p-3.5 rounded-2xl bg-stone-50 hover:bg-indigo-50/50 cursor-pointer border border-stone-200 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-900">{sub.name}</span>
                        <span className="text-[10px] font-mono text-stone-400 font-semibold">{sub.code}</span>
                        <div className="flex items-center gap-0.5">
                          {([10, 11, 12] as GradeLevel[]).map((g) => {
                            const isCurrent = selectedGrade === g;
                            return (
                              <span
                                key={g}
                                className={`text-[8px] font-black px-1 py-0.5 rounded leading-none ${
                                  isCurrent
                                    ? 'bg-indigo-600 text-white font-extrabold'
                                    : 'bg-stone-200/80 text-stone-500'
                                }`}
                                title={`Grade ${g}${isCurrent ? ' (Active Filter)' : ''}`}
                              >
                                G{g}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-stone-900">{avg}%</span>
                        <span className="text-[11px] text-stone-500 font-medium">Target: {target}%</span>
                        {isTargetMet ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            On Track
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            -{target - avg}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          avg >= 80 ? 'bg-emerald-500' : avg >= 70 ? 'bg-teal-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${Math.min(100, avg)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Diagnostic Weak Areas Banner */}
          <div className="p-5 rounded-3xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-amber-950">Study Diagnostic Alert: Target Revision Needed</h4>
              <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                Based on your recent physics and algebra quiz attempts, reviewing <strong>Parabola Turning Points</strong> and <strong>Ohm’s Law Series vs Parallel circuits</strong> will yield the fastest grade improvement.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => onNavigate('notes')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-xs"
                >
                  Revise Topics Now
                </button>
                <button
                  onClick={() => onNavigate('tutor')}
                  className="px-3 py-1.5 bg-white border border-amber-300 text-amber-950 rounded-lg text-xs font-bold hover:bg-amber-100"
                >
                  Ask AI Tutor
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Study Planner & Recent Quizzes */}
        <div className="space-y-6">
          {/* Today's Planner Checklist */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-sm text-stone-900">Study Planner</h3>
                <p className="text-xs text-stone-500">Upcoming tasks</p>
              </div>
              <button
                onClick={() => onNavigate('planner')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5">
              {plannerTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  onClick={() => togglePlannerTask(task.id)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                    task.completed
                      ? 'bg-stone-50 border-stone-200 opacity-60'
                      : 'bg-white border-stone-200 hover:border-indigo-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => {}}
                    className="mt-0.5 accent-indigo-600 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold ${task.completed ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-stone-500">
                      <span>{task.durationMinutes} mins</span>
                      <span>•</span>
                      <span className="capitalize">{task.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('planner')}
              className="mt-4 w-full py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Study Task</span>
            </button>
          </div>

          {/* Recent Quiz Performance */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
            <h3 className="font-extrabold text-sm text-stone-900 mb-1">Recent Quiz Results</h3>
            <p className="text-xs text-stone-500 mb-4">Latest diagnostic scores</p>

            <div className="space-y-2.5">
              {quizAttempts.slice(0, 3).map((attempt) => (
                <div
                  key={attempt.id}
                  className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                      {attempt.subjectId} Gr {attempt.grade}
                    </p>
                    <p className="text-[10px] text-stone-500 mt-0.5">
                      {attempt.correctCount} / {attempt.totalQuestions} correct
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
                        attempt.percentage >= 80
                          ? 'text-emerald-600'
                          : attempt.percentage >= 60
                          ? 'text-indigo-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {attempt.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('quizzes')}
              className="mt-4 w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors"
            >
              Take a Quick Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
