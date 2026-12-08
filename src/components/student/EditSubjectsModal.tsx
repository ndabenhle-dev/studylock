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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-stone-900">Enrolled Subjects</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Select the CAPS subjects you are currently studying.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subjects List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-2 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2">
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
                  className={`p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold shadow-xs'
                      : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold truncate">{subject.name}</span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {([10, 11, 12] as const).map((g) => {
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
                    <div className="text-[10px] text-stone-500 uppercase tracking-wider">
                      {subject.code} • {subject.category}
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-stone-300 bg-white'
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
        <div className="p-4 border-t border-stone-100 bg-stone-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedIds(['math', 'lfsc', 'phsc', 'eng', 'lo', 'cat'])}
            className="text-xs font-semibold text-stone-500 hover:text-stone-800 transition-colors"
          >
            Reset to default
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-200/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
