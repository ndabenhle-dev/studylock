import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { X, Check, BookOpen, Plus, Sparkles, CheckCircle2 } from 'lucide-react';

interface EditSubjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EditSubjectsModal: React.FC<EditSubjectsModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile } = useAuth();
  const { setSelectedSubjectId, selectedGrade } = useStudy();

  const [selectedIds, setSelectedIds] = useState<string[]>(
    currentUser?.enrolledSubjectIds || ['math', 'lfsc', 'phsc', 'eng', 'lo', 'cat']
  );

  if (!isOpen) return null;

  const toggleSubject = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev; // Keep at least one subject
        return prev.filter((s) => s !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSave = () => {
    updateProfile({ enrolledSubjectIds: selectedIds });
    if (!selectedIds.includes(currentUser?.enrolledSubjectIds?.[0] || 'math')) {
      setSelectedSubjectId(selectedIds[0]);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="ios-glass-elevated w-full max-w-lg rounded-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200/70 dark:border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base sm:text-lg font-black text-stone-900 dark:text-white">Enrolled Subjects</h3>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
              Select the CAPS subjects you are currently studying.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subjects List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-zinc-500 mb-2">
            Selected: {selectedIds.length} Subjects
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CAPS_SUBJECTS.map((subject) => {
              const isSelected = selectedIds.includes(subject.id);
              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => toggleSubject(subject.id)}
                  className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all ${
                    isSelected
                      ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-950 dark:text-white font-semibold'
                      : 'border-stone-200 dark:border-white/10 hover:bg-white/[0.04] text-stone-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold truncate">{subject.name}</span>
                      <span className="text-[9px] font-mono font-bold px-1 py-0.5 rounded bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                        G{selectedGrade}
                      </span>
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-zinc-400 uppercase tracking-wider">
                      {subject.code} · {subject.category}
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'border-stone-300 dark:border-white/20 bg-transparent'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-stone-200/70 dark:border-white/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedIds(['math', 'lfsc', 'phsc', 'eng', 'lo', 'cat'])}
            className="text-xs font-semibold text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-white transition-colors"
          >
            Reset to default
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-600 dark:text-zinc-300 hover:bg-white/10 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl shadow-[0_8px_20px_-6px_rgba(99,102,241,0.65)] transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
