import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { GradeLevel } from '../../types';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';
import { WORLD_COUNTRIES } from '../../services/payments';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const { completeOnboarding, currentUser } = useAuth();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [grade, setGrade] = useState<GradeLevel>(currentUser.grade || 10);
  const [country, setCountry] = useState<string>(currentUser.country || 'South Africa');
  const [province, setProvince] = useState<string>(currentUser.province || '');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    currentUser.enrolledSubjectIds || ['math', 'phsc', 'lfsc', 'eng', 'cat']
  );
  const [targetMarks, setTargetMarks] = useState<Record<string, number>>(
    currentUser.targetMarks || { math: 80, phsc: 75, lfsc: 85, eng: 75, cat: 80 }
  );

  const toggleSubject = (id: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleFinish = async () => {
    await completeOnboarding({
      grade,
      country,
      province: country === 'South Africa' ? province || 'Gauteng' : province,
      enrolledSubjectIds: selectedSubjects,
      targetMarks,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={IOS_SPRING}
            className="ios-glass-elevated w-full max-w-xl rounded-3xl overflow-hidden"
          >
            {/* Progress bar */}
            <div className="h-1.5 bg-stone-200 dark:bg-white/10 w-full">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>

            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="mb-6">
                <span className="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
                  Step {step} of 3 · Learner Profile Setup
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900 dark:text-white mt-1">
                  {step === 1 && 'Welcome to StudyLock! Set your region & grade'}
                  {step === 2 && 'Select your enrolled subjects'}
                  {step === 3 && 'Set your target exam scores'}
                </h2>
                <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                  {step === 1 && 'We tailor your notes, quizzes, and pricing region to your academic profile.'}
                  {step === 2 && 'Choose the subjects you are focusing on this term.'}
                  {step === 3 && 'Setting clear academic goals keeps your weekly progress focused.'}
                </p>
              </div>

              {/* Step 1: Country, Grade and Region */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-2">
                      Select Your Grade / Level
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {([10, 11, 12] as GradeLevel[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGrade(g)}
                          className={`p-4 rounded-2xl border text-center font-extrabold text-sm transition-all ${
                            grade === g
                              ? 'bg-indigo-600/20 border-indigo-500 text-indigo-700 dark:text-white ring-2 ring-indigo-500/25'
                              : 'border-stone-200 dark:border-white/10 text-stone-700 dark:text-zinc-300 hover:bg-white/[0.04]'
                          }`}
                        >
                          Grade {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-2">
                      Country
                    </label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    >
                      {WORLD_COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {country === 'South Africa' && (
                    <div>
                      <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300 mb-2">
                        Province / Department of Education
                      </label>
                      <select
                        value={province || 'Gauteng'}
                        onChange={(e) => setProvince(e.target.value)}
                        className="w-full px-3 py-2.5 text-xs rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                  )}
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
                          className={`p-3 rounded-2xl border text-left text-xs transition-all relative ${
                            isSelected
                              ? 'bg-indigo-500/15 border-indigo-400/60 text-indigo-800 dark:text-white font-bold ring-1 ring-indigo-500/30'
                              : 'border-stone-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.03] text-stone-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] text-stone-400 dark:text-zinc-500">
                              {s.code}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />}
                          </div>
                          <p className="mt-1 line-clamp-1">{s.name}</p>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                    Selected {selectedSubjects.length} subjects.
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
                      <div
                        key={subId}
                        className="p-3.5 rounded-2xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs font-bold text-stone-900 dark:text-white">
                            {subMeta?.name || subId}
                          </p>
                          <span className="text-[10px] text-stone-500 dark:text-zinc-400">
                            {currentVal >= 80
                              ? 'Level 7 (Distinction)'
                              : currentVal >= 70
                              ? 'Level 6 (Merit)'
                              : 'Level 5 (Substantial)'}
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
                            className="w-24 accent-indigo-500"
                          />
                          <span className="font-mono font-black text-xs text-indigo-700 dark:text-cyan-300 w-10 text-right tabular-nums">
                            {currentVal}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Footer Controls */}
              <div className="mt-8 pt-4 border-t border-stone-200/80 dark:border-white/10 flex items-center justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                    className="px-4 py-2 text-xs font-bold text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white transition-colors"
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
                    className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] transition-all active:scale-95"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-[0_10px_24px_-6px_rgba(16,185,129,0.55)] transition-all active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                    <span>Complete & Start Learning</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
