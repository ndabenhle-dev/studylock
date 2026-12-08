import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Lock,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { StudyTaskType } from '../../types';

interface StudyPlannerViewProps {
  onNavigate: (view: string) => void;
  onOpenFocusLock: () => void;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  onNavigate,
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
  const totalMinutes = plannerTasks.reduce((acc, t) => acc + (t.completed ? t.durationMinutes : 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            CAPS Study Timetable & Routine
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Study Planner & Task Manager</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Organize daily study blocks, revise high-weight topics, and maintain your active streak.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenFocusLock}
            className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Engage Focus Lock</span>
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Study Task</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Today's Progress
          </span>
          <p className="text-2xl font-black text-stone-900 mt-1">
            {completedCount} / {plannerTasks.length} Tasks
          </p>
          <span className="text-xs text-stone-500 mt-0.5 block">
            {Math.round((completedCount / (plannerTasks.length || 1)) * 100)}% completed
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Study Time Completed
          </span>
          <p className="text-2xl font-black text-indigo-600 mt-1">{totalMinutes} Mins</p>
          <span className="text-xs text-stone-500 mt-0.5 block">Target: 90 mins daily</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Active Study Streak
          </span>
          <p className="text-2xl font-black text-amber-500 mt-1">{currentUser.streakDays} Days</p>
          <span className="text-xs text-stone-500 mt-0.5 block">Next milestone: 14 days</span>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="font-extrabold text-stone-900 text-sm">Today's Scheduled Study Tasks</h2>
          <span className="text-xs text-stone-400">{plannerTasks.length} Tasks Scheduled</span>
        </div>

        <div className="space-y-2.5">
          {plannerTasks.map((task) => {
            const sub = subjects.find((s) => s.id === task.subjectId);
            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  task.completed
                    ? 'bg-stone-50 border-stone-200 opacity-60'
                    : 'bg-white border-stone-200 hover:border-indigo-300 shadow-xs'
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
                        task.completed ? 'line-through text-stone-400' : 'text-stone-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-500">
                      <span className="font-semibold text-indigo-700">{sub?.name || 'General'}</span>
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
                      className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3 text-amber-500" />
                      <span>Lock & Focus</span>
                    </button>
                  )}
                  <button
                    onClick={() => deletePlannerTask(task.id)}
                    className="p-2 text-stone-300 hover:text-rose-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
            <h3 className="font-extrabold text-stone-900 text-base mb-4">Add Study Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Task Title & Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Parabola turning points revision"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Subject</label>
                <select
                  value={newSubjectId}
                  onChange={(e) => setNewSubjectId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                  <label className="block font-bold text-stone-700 mb-1">Duration (Mins)</label>
                  <select
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={25}>25 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                    <option value={90}>90 Minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Task Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                  className="px-4 py-2 font-bold text-stone-600 hover:text-stone-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"
                >
                  Schedule Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
