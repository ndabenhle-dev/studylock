import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { GradeLevel } from '../../types';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { Check, ArrowRight, Sparkles } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const { completeOnboarding, currentUser } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [grade, setGrade] = useState<GradeLevel>(currentUser.grade || 10);
  const [province, setProvince] = useState(currentUser.province || 'Gauteng');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    currentUser.enrolledSubjectIds || ['math', 'phsc', 'lfsc', 'eng', 'zulu']
  );
  const [targetMarks, setTargetMarks] = useState<Record<string, number>>(
    currentUser.targetMarks || { math: 80, phsc: 75, lfsc: 85, eng: 75, zulu: 80 }
  );

  if (!isOpen) return null;

  const toggleSubject = (id: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    completeOnboarding({
      grade,
      province,
      enrolledSubjectIds: selectedSubjects,
      targetMarks,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Progress bar */}
        <div className="h-1.5 bg-stone-100 w-full">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="mb-6">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
              Step {step} of 3 • Learner Profile Setup
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 mt-1">
              {step === 1 && 'Welcome to StudyForge! Which grade are you in?'}
              {step === 2 && 'Select your enrolled CAPS subjects'}
              {step === 3 && 'Set your target marks (Matric Level)'}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              {step === 1 && 'We personalize your notes and past papers according to the official South African CAPS syllabus.'}
              {step === 2 && 'Choose the subjects you are taking this year.'}
              {step === 3 && 'Setting clear goals boosts academic performance by up to 20%.'}
            </p>
          </div>

          {/* Step 1: Grade and Province */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2">Select Your Grade</label>
                <div className="grid grid-cols-3 gap-3">
                  {([10, 11, 12] as GradeLevel[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGrade(g)}
                      className={`p-4 rounded-xl border text-center font-extrabold text-sm transition-all ${
                        grade === g
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700 ring-2 ring-indigo-500/20 shadow-xs'
                          : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      Grade {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-2">Province / Department of Education</label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Gauteng">Gauteng (GDE)</option>
                  <option value="Western Cape">Western Cape (WCED)</option>
                  <option value="KwaZulu-Natal">KwaZulu-Natal (KZNDOE)</option>
                  <option value="Eastern Cape">Eastern Cape (ECDOE)</option>
                  <option value="Free State">Free State (FSDoE)</option>
                  <option value="Limpopo">Limpopo (LDOE)</option>
                  <option value="Mpumalanga">Mpumalanga (MPDOE)</option>
                  <option value="North West">North West (NWDOE)</option>
                  <option value="Northern Cape">Northern Cape (NCDOE)</option>
                </select>
              </div>
            </div>
          )}

          {/* Step 2: Subject Selector */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {CAPS_SUBJECTS.map((s) => {
                  const isSelected = selectedSubjects.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleSubject(s.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs transition-all relative ${
                        isSelected
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-900 font-bold'
                          : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] text-stone-400">{s.code}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                      </div>
                      <p className="mt-1 line-clamp-1">{s.name}</p>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-stone-500">
                Selected {selectedSubjects.length} subjects. (Standard CAPS requirement is 7 subjects).
              </p>
            </div>
          )}

          {/* Step 3: Target Marks */}
          {step === 3 && (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {selectedSubjects.map((subId) => {
                const subMeta = CAPS_SUBJECTS.find((s) => s.id === subId);
                const currentVal = targetMarks[subId] || 75;
                return (
                  <div key={subId} className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-stone-900">{subMeta?.name || subId}</p>
                      <span className="text-[10px] text-stone-500">
                        {currentVal >= 80 ? 'Level 7 (Distinction)' : currentVal >= 70 ? 'Level 6 (Merit)' : 'Level 5 (Substantial)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="50"
                        max="100"
                        step="5"
                        value={currentVal}
                        onChange={(e) =>
                          setTargetMarks({
                            ...targetMarks,
                            [subId]: Number(e.target.value),
                          })
                        }
                        className="w-24 accent-indigo-600"
                      />
                      <span className="font-black text-xs text-indigo-700 w-10 text-right">
                        {currentVal}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer Controls */}
          <div className="mt-8 pt-4 border-t border-stone-100 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900"
              >
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Complete & Start Learning</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
