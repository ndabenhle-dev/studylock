import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Lock,
  X,
} from 'lucide-react';
import { StudyTaskType } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface StudyPlannerViewProps {
  onNavigate: (view: string) => void;
  onOpenFocusLock: () => void;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  onOpenFocusLock,
}) => {
  const { plannerTasks, togglePlannerTask, addPlannerTask, deletePlannerTask, subjects } = useStudy();
  const { currentUser } = useAuth();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState('math');
  const [newDuration, setNewDuration] = useState(45);
  const [newType, setNewType] = useState<StudyTaskType>('practice');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addPlannerTask({
      subjectId: newSubjectId,
      title: newTitle,
      durationMinutes: newDuration,
      type: newType,
      dueDate: 'Today',
    });

    setNewTitle('');
    setShowAddForm(false);
  };

  const completedCount = plannerTasks.filter((t) => t.completed).length;
  const totalMinutes = plannerTasks.reduce(
    (acc, t) => acc + (t.completed ? t.durationMinutes : 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="indigo" size="md">
            <CalendarIcon className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              CAPS Study Timetable & Routine
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Study Planner & Task Manager
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Organize daily study blocks, revise high-weight topics, and maintain your active streak.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenFocusLock}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_20px_-4px_rgba(244,63,94,0.45)] transition-all"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Engage Focus Lock</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Study Task</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ios-glass p-5 rounded-3xl">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Today's Progress
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {completedCount} / {plannerTasks.length} Tasks
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 block">
            {Math.round((completedCount / (plannerTasks.length || 1)) * 100)}% completed
          </span>
        </div>

        <div className="ios-glass p-5 rounded-3xl">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Study Time Completed
          </span>
          <p className="text-2xl font-black text-indigo-600 dark:text-indigo-300 mt-1 font-mono">
            {totalMinutes} Mins
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 block">
            Target: 90 mins daily
          </span>
        </div>

        <div className="ios-glass p-5 rounded-3xl">
          <span className="text-[10px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Active Study Streak
          </span>
          <p className="text-2xl font-black text-amber-500 mt-1 font-mono">
            {currentUser.streakDays} Days
          </p>
          <span className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 block">
            Next milestone: 14 days
          </span>
        </div>
      </div>

      {/* Task List */}
      <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-3">
          <h2 className="font-extrabold text-slate-900 dark:text-white text-sm">
            Today's Scheduled Study Tasks
          </h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400">
            {plannerTasks.length} Tasks Scheduled
          </span>
        </div>

        <div className="space-y-2.5">
          {plannerTasks.map((task) => {
            const sub = subjects.find((s) => s.id === task.subjectId);
            return (
              <motion.div
                key={task.id}
                layout
                transition={IOS_SPRING}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  task.completed
                    ? 'bg-slate-900/[0.02] dark:bg-white/[0.02] border-slate-200/60 dark:border-white/10 opacity-60'
                    : 'bg-white/70 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10 hover:border-indigo-400/50 dark:hover:border-indigo-500/40'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => togglePlannerTask(task.id)}
                    className="mt-1 w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm font-bold truncate ${
                        task.completed
                          ? 'line-through text-slate-400 dark:text-zinc-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-300">
                        {sub?.name || 'General'}
                      </span>
                      <span>•</span>
                      <span>{task.durationMinutes} minutes</span>
                      <span>•</span>
                      <span className="capitalize">{task.type}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!task.completed && (
                    <button
                      onClick={onOpenFocusLock}
                      className="px-3 py-1.5 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Lock className="w-3 h-3 text-amber-500" />
                      <span>Lock & Focus</span>
                    </button>
                  )}
                  <button
                    onClick={() => deletePlannerTask(task.id)}
                    className="p-2 text-slate-400 dark:text-zinc-500 hover:text-rose-500 rounded-lg transition-colors"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200/70 dark:border-white/10">
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  Add Study Task
                </h3>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Task Title & Topic
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Parabola turning points revision"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Duration (Mins)
                    </label>
                    <select
                      value={newDuration}
                      onChange={(e) => setNewDuration(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value={25}>25 Minutes</option>
                      <option value={45}>45 Minutes</option>
                      <option value={60}>60 Minutes</option>
                      <option value={90}>90 Minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                      Task Type
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as StudyTaskType)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="practice">Practice Questions</option>
                      <option value="revision">Revision Notes</option>
                      <option value="past_paper">Past Exam Paper</option>
                      <option value="quiz">Timed Quiz</option>
                      <option value="experiment">Virtual Lab</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 font-bold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold shadow-sm transition-all"
                  >
                    Schedule Task
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
