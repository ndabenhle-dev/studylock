import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Plus,
  Clock,
  BookOpen,
  Filter,
  Trash2,
  AlertCircle,
} from 'lucide-react';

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

export const HomeworkView: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { subjects, selectedSubjectId } = useStudy();
  const [items, setItems] = useState<HomeworkItem[]>(() => {
    const saved = localStorage.getItem('studyforge_homework');
    return saved ? JSON.parse(saved) : DEFAULT_HOMEWORK;
  });

  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [showCompleted, setShowCompleted] = useState<boolean>(true);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Homework Form State
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState('math');
  const [newDueDate, setNewDueDate] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const saveItems = (updated: HomeworkItem[]) => {
    setItems(updated);
    localStorage.setItem('studyforge_homework', JSON.stringify(updated));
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
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span>Assignments & Tasks</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            Homework Tracker
          </h1>
          <p className="text-stone-600 text-sm mt-1">
            Keep track of class exercises, lab write-ups, and upcoming school submissions.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 self-start sm:self-auto transition-transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Homework</span>
        </button>
      </div>

      {/* Progress & Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Total Tasks</div>
          <div className="text-2xl font-black text-stone-900 mt-1">{items.length}</div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Pending Tasks</div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {items.length - completedCount}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Completed</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{completedCount}</div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-stone-200 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider mr-1">Subject:</span>
          <button
            onClick={() => setFilterSubject('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filterSubject === 'all'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:bg-stone-100'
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
                    ? 'bg-indigo-600 text-white'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {subObj ? subObj.name : subId}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-stone-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={(e) => setShowCompleted(e.target.checked)}
            className="rounded text-indigo-600 focus:ring-indigo-500"
          />
          <span>Show Completed</span>
        </label>
      </div>

      {/* Homework Items List */}
      <div className="space-y-2.5">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                item.completed
                  ? 'bg-stone-50 border-stone-200 opacity-60'
                  : 'bg-white border-stone-200 hover:border-stone-300 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <button
                  onClick={() => toggleItem(item.id)}
                  className="mt-0.5 text-stone-400 hover:text-indigo-600 transition-colors shrink-0"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-stone-300 hover:text-indigo-600" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {item.subjectName}
                    </span>
                    <span className="text-[11px] text-stone-400 flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3" />
                      {item.dueDate}
                    </span>
                  </div>

                  <h4
                    className={`text-sm font-bold text-stone-900 ${
                      item.completed ? 'line-through text-stone-500' : ''
                    }`}
                  >
                    {item.title}
                  </h4>

                  {item.notes && (
                    <p className="text-xs text-stone-500 mt-1 italic">
                      Tip: {item.notes}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteItem(item.id)}
                className="text-stone-300 hover:text-rose-600 p-1.5 rounded-lg hover:bg-stone-100 transition-colors shrink-0"
                title="Delete homework"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-stone-200">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-stone-800">No pending homework assignments!</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              All caught up, or adjust your subject filters above.
            </p>
          </div>
        )}
      </div>

      {/* Add Homework Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-stone-200 p-6 space-y-4">
            <h3 className="text-base font-bold text-stone-900">Add Homework Assignment</h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Subject
                </label>
                <select
                  value={newSubjectId}
                  onChange={(e) => setNewSubjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:ring-2 focus:ring-indigo-500"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Task / Assignment Description
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Complete Exercise 2.3 Questions 1 to 8"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Due Date
                </label>
                <input
                  type="text"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  placeholder="e.g. Tomorrow, 08:00 or Friday"
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Notes / Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Show all algebraic working in class workbook."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
