import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Plus,
  Clock,
  Trash2,
  X,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface HomeworkItem {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  dueDate: string;
  completed: boolean;
  notes?: string;
}

const DEFAULT_HOMEWORK: HomeworkItem[] = [
  {
    id: 'hw-1',
    subjectId: 'math',
    subjectName: 'Mathematics',
    title: 'Exercise 1.4: Factorising trinomials with leading coefficient a > 1 (Nos. 1-15)',
    dueDate: 'Tomorrow, 08:00',
    completed: false,
    notes: 'Remember to check sign rules and write out common factors first.',
  },
  {
    id: 'hw-2',
    subjectId: 'lfsc',
    subjectName: 'Life Sciences',
    title: 'Draw and label the fluid mosaic model of the cell membrane in practical book',
    dueDate: 'Wednesday, 14:00',
    completed: false,
    notes: 'Include magnification scale, phospholipid bilayer, and integral proteins.',
  },
  {
    id: 'hw-3',
    subjectId: 'phsc',
    subjectName: 'Physical Sciences',
    title: 'Complete vectors worksheet: analytical resultant calculations',
    dueDate: 'Friday, 10:00',
    completed: false,
    notes: 'Use tail-to-head method and verify with Pythagoras and trigonometry.',
  },
  {
    id: 'hw-4',
    subjectId: 'eng',
    subjectName: 'English FAL',
    title: 'Write draft summary of newspaper editorial on renewable energy (70 words)',
    dueDate: 'Thursday, 12:00',
    completed: true,
    notes: 'Keep strictly to point form with one fact per point.',
  },
  {
    id: 'hw-5',
    subjectId: 'cat',
    subjectName: 'CAT',
    title: 'Practical spreadsheet exercise: Nested IF and COUNTIF formulas',
    dueDate: 'Next Monday, 09:00',
    completed: false,
  },
];

export const HomeworkView: React.FC<{ onNavigate: (view: string) => void }> = () => {
  const { subjects } = useStudy();
  const [items, setItems] = useState<HomeworkItem[]>(() => {
    const saved =
      localStorage.getItem('studylock_homework') ||
      localStorage.getItem('studyforge_homework');
    return saved ? JSON.parse(saved) : DEFAULT_HOMEWORK;
  });

  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [showCompleted, setShowCompleted] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState('math');
  const [newDueDate, setNewDueDate] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const saveItems = (updated: HomeworkItem[]) => {
    setItems(updated);
    localStorage.setItem('studylock_homework', JSON.stringify(updated));
  };

  const toggleItem = (id: string) => {
    const updated = items.map((it) => (it.id === id ? { ...it, completed: !it.completed } : it));
    saveItems(updated);
  };

  const deleteItem = (id: string) => {
    const updated = items.filter((it) => it.id !== id);
    saveItems(updated);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const sub = subjects.find((s) => s.id === newSubjectId);
    const newItem: HomeworkItem = {
      id: `hw-${Date.now()}`,
      subjectId: newSubjectId,
      subjectName: sub?.name || 'General',
      title: newTitle.trim(),
      dueDate: newDueDate.trim() || 'This week',
      completed: false,
      notes: newNotes.trim() || undefined,
    };

    saveItems([newItem, ...items]);
    setNewTitle('');
    setNewDueDate('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const filteredItems = items.filter((it) => {
    const matchesSubject = filterSubject === 'all' || it.subjectId === filterSubject;
    const matchesCompleted = showCompleted ? true : !it.completed;
    return matchesSubject && matchesCompleted;
  });

  const completedCount = items.filter((i) => i.completed).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="indigo" size="md">
            <Calendar className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Assignments & Tasks
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
              Homework Tracker
            </h1>
            <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5">
              Keep track of class exercises, lab write-ups, and upcoming school submissions.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] flex items-center gap-2 self-start sm:self-auto transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Homework</span>
        </button>
      </div>

      {/* Progress & Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ios-glass rounded-3xl p-5">
          <div className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Total Tasks
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {items.length}
          </div>
        </div>

        <div className="ios-glass rounded-3xl p-5">
          <div className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Pending Tasks
          </div>
          <div className="text-2xl font-black text-amber-500 mt-1 font-mono">
            {items.length - completedCount}
          </div>
        </div>

        <div className="ios-glass rounded-3xl p-5">
          <div className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">
            Completed
          </div>
          <div className="text-2xl font-black text-emerald-500 mt-1 font-mono">
            {completedCount}
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 ios-glass p-4 rounded-2xl">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider mr-1">
            Subject:
          </span>
          <button
            onClick={() => setFilterSubject('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterSubject === 'all'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
            }`}
          >
            All Subjects
          </button>
          {['math', 'lfsc', 'phsc', 'eng', 'cat'].map((subId) => {
            const subObj = subjects.find((s) => s.id === subId);
            return (
              <button
                key={subId}
                onClick={() => setFilterSubject(subId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  filterSubject === subId
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                }`}
              >
                {subObj ? subObj.name : subId}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={(e) => setShowCompleted(e.target.checked)}
            className="rounded accent-indigo-600"
          />
          <span>Show Completed</span>
        </label>
      </div>

      {/* Homework Items List */}
      <div className="space-y-3">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              transition={IOS_SPRING}
              className={`p-4 sm:p-5 rounded-3xl border transition-all flex items-start justify-between gap-3 ${
                item.completed
                  ? 'ios-glass opacity-60'
                  : 'ios-glass-elevated hover:border-indigo-400/50 dark:hover:border-indigo-500/40'
              }`}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <button
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 text-slate-400 dark:text-zinc-500 hover:text-indigo-500 transition-colors shrink-0"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 dark:text-zinc-600 hover:text-indigo-500" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25">
                      {item.subjectName}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3" />
                      {item.dueDate}
                    </span>
                  </div>

                  <h4
                    className={`text-sm font-bold text-slate-900 dark:text-white ${
                      item.completed ? 'line-through text-slate-500 dark:text-zinc-500' : ''
                    }`}
                  >
                    {item.title}
                  </h4>

                  {item.notes && (
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 italic">
                      Tip: {item.notes}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteItem(item.id)}
                className="text-slate-400 dark:text-zinc-500 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/10 transition-colors shrink-0"
                title="Delete homework"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-16 ios-glass rounded-3xl">
            <GlassyIcon tone="emerald" size="lg" className="mx-auto mb-3" interactive={false}>
              <CheckCircle2 className="w-6 h-6" />
            </GlassyIcon>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              No pending homework assignments!
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              All caught up, or adjust your subject filters above.
            </p>
          </div>
        )}
      </div>

      {/* Add Homework Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Homework Assignment
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Subject
                  </label>
                  <select
                    value={newSubjectId}
                    onChange={(e) => setNewSubjectId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white dark:bg-[#0F121D] border border-slate-200 dark:border-white/15 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Task / Assignment Description
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Complete Exercise 2.3 Questions 1 to 8"
                    className="w-full px-3 py-2.5 bg-white/80 dark:bg-black/40 border border-slate-200 dark:border-white/15 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Due Date
                  </label>
                  <input
                    type="text"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    placeholder="e.g. Tomorrow, 08:00 or Friday"
                    className="w-full px-3 py-2.5 bg-white/80 dark:bg-black/40 border border-slate-200 dark:border-white/15 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1">
                    Notes / Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="e.g. Show all algebraic working in class workbook."
                    className="w-full px-3 py-2.5 bg-white/80 dark:bg-black/40 border border-slate-200 dark:border-white/15 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl shadow-xs transition-all"
                  >
                    Save Task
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
