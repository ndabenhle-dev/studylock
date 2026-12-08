import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import {
  Sparkles,
  Plus,
  Layers,
  Timer,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING, IOS_SNAPPY } from '../common/MotionPrimitives';

interface CreateYourOwnViewProps {
  onNavigate: (view: string) => void;
  onLaunchCustomQuiz?: (options: any) => void;
}

export const CreateYourOwnView: React.FC<CreateYourOwnViewProps> = ({
  onNavigate,
  onLaunchCustomQuiz,
}) => {
  const { subjects, selectedSubjectId, setSelectedSubjectId, addFlashcard } = useStudy();

  const [activeTab, setActiveTab] = useState<'quiz' | 'flashcards'>('quiz');
  const [targetSubject, setTargetSubject] = useState(selectedSubjectId || 'math');
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'standard' | 'challenging' | 'mixed'>('standard');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(20);
  const [createdSuccess, setCreatedSuccess] = useState(false);

  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedSubjectId(targetSubject);
    if (onLaunchCustomQuiz) {
      onLaunchCustomQuiz({
        subjectId: targetSubject,
        questionCount,
        difficulty,
        timeLimitMinutes,
      });
    } else {
      onNavigate('quizzes');
    }
  };

  const handleCreateFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardFront.trim() || !cardBack.trim()) return;

    addFlashcard({
      subjectId: targetSubject,
      topicId: `${targetSubject}-custom`,
      front: cardFront.trim(),
      back: cardBack.trim(),
      grade: 10,
    });

    setCardFront('');
    setCardBack('');
    setCreatedSuccess(true);
    setTimeout(() => setCreatedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <GlassyIcon tone="violet" size="md">
          <Sparkles className="w-5 h-5" />
        </GlassyIcon>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            StudyLock Custom Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
            Create Your Own
          </h1>
          <p className="text-slate-600 dark:text-zinc-400 text-xs sm:text-sm mt-0.5">
            Build custom CAPS practice quizzes, personalised flashcard decks, or focused topic exam sessions.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3">
        <button
          onClick={() => setActiveTab('quiz')}
          className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'quiz'
              ? 'text-white'
              : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {activeTab === 'quiz' && (
            <motion.span
              layoutId="customStudioTab"
              transition={IOS_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
            />
          )}
          <Timer className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Custom Topic Quiz</span>
        </button>

        <button
          onClick={() => setActiveTab('flashcards')}
          className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'flashcards'
              ? 'text-white'
              : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {activeTab === 'flashcards' && (
            <motion.span
              layoutId="customStudioTab"
              transition={IOS_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
            />
          )}
          <Layers className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Custom Flashcards</span>
        </button>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={IOS_SPRING}
      >
        {activeTab === 'quiz' ? (
          <form onSubmit={handleCreateQuiz} className="ios-glass-elevated rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Target Subject
                </label>
                <select
                  value={targetSubject}
                  onChange={(e) => setTargetSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0F121D] border border-slate-200 dark:border-white/15 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'standard' | 'challenging' | 'mixed')}
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0F121D] border border-slate-200 dark:border-white/15 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="standard">Standard CAPS Level</option>
                  <option value="challenging">Challenging / Distinction</option>
                  <option value="mixed">Mixed (Standard & Challenging)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Number of Questions
                </label>
                <div className="flex items-center gap-2.5">
                  {[5, 10, 15, 20].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-colors ${
                        questionCount === count
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Timed Session (Minutes)
                </label>
                <div className="flex items-center gap-2.5">
                  {[10, 15, 20, 30].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setTimeLimitMinutes(mins)}
                      className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-colors ${
                        timeLimitMinutes === mins
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-700 dark:text-indigo-200'
                          : 'border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                Generated from verified CAPS examination question items.
              </span>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] flex items-center justify-center gap-2 transition-all"
              >
                <span>Launch Custom Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateFlashcard} className="ios-glass-elevated rounded-3xl p-6 sm:p-8 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Subject
              </label>
              <select
                value={targetSubject}
                onChange={(e) => setTargetSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#0F121D] border border-slate-200 dark:border-white/15 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Card Front (Concept, Formula, or Question)
              </label>
              <textarea
                rows={3}
                value={cardFront}
                onChange={(e) => setCardFront(e.target.value)}
                placeholder="e.g. State the definition of a Rational Number in CAPS Mathematics."
                className="w-full p-3.5 bg-white/80 dark:bg-black/40 border border-slate-200 dark:border-white/15 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Card Back (Answer, Explanation, or Solution)
              </label>
              <textarea
                rows={3}
                value={cardBack}
                onChange={(e) => setCardBack(e.target.value)}
                placeholder="e.g. Any number that can be expressed as a fraction a/b where a and b are integers and b ≠ 0."
                className="w-full p-3.5 bg-white/80 dark:bg-black/40 border border-slate-200 dark:border-white/15 rounded-2xl text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {createdSuccess && (
              <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Card saved to your deck successfully!</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onNavigate('flashcards')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
              >
                View Flashcard Deck
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs uppercase tracking-wider shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] flex items-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add to My Cards</span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
