import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import {
  Layers,
  RotateCw,
  CheckCircle,
  HelpCircle,
  Plus,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface FlashcardsDeckProps {
  onNavigate: (view: string) => void;
}

export const FlashcardsDeck: React.FC<FlashcardsDeckProps> = () => {
  const { flashcards, subjects, selectedSubjectId, setSelectedSubjectId, updateFlashcardMastery, addFlashcard } = useStudy();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newCategory, setNewCategory] = useState<'Definition' | 'Formula' | 'Law' | 'Concept' | 'Acronym'>('Definition');

  const filteredCards = flashcards.filter((c) => {
    const matchesSubject = selectedSubjectId ? c.subjectId === selectedSubjectId : true;
    const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
    return matchesSubject && matchesCategory;
  });

  const currentCard = filteredCards[currentIndex] || filteredCards[0];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleMarkMastered = () => {
    if (!currentCard) return;
    updateFlashcardMastery(currentCard.id, 'mastered');
    handleNext();
  };

  const handleMarkReview = () => {
    if (!currentCard) return;
    updateFlashcardMastery(currentCard.id, 'review');
    handleNext();
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;

    addFlashcard({
      subjectId: selectedSubjectId || 'math',
      topicId: 'custom-topic',
      grade: 10 as GradeLevel,
      front: newFront,
      back: newBack,
      category: newCategory,
    });

    setNewFront('');
    setNewBack('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
            Spaced Repetition Engine
          </span>
          <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white mt-1">
            CAPS Active Recall Flashcards
          </h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Memorize critical definitions, scientific laws, and high-yield math formulas.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_20px_-6px_rgba(99,102,241,0.6)] transition-all active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 text-amber-300" />
          <span>Create Card</span>
        </button>
      </div>

      {/* Subject and Category Filter Bar */}
      <div className="ios-glass p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {subjects.slice(0, 5).map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedSubjectId(s.id);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap ${
                selectedSubjectId === s.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                  : 'text-stone-600 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-white/[0.08]'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {['all', 'Definition', 'Formula', 'Law', 'Concept'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-stone-900 dark:bg-indigo-600 text-white'
                  : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
              }`}
            >
              {cat === 'all' ? 'All Types' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Flashcard Display Area */}
      {currentCard ? (
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-zinc-400 font-semibold px-2 tabular-nums">
            <span>
              Card {currentIndex + 1} of {filteredCards.length}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold ${
                currentCard.masteryLevel === 'mastered'
                  ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                  : currentCard.masteryLevel === 'review'
                  ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300'
              }`}
            >
              {currentCard.masteryLevel === 'mastered'
                ? 'Mastered'
                : currentCard.masteryLevel === 'review'
                ? 'Needs Review'
                : 'Learning'}
            </span>
          </div>

          <motion.div
            key={currentCard.id + (isFlipped ? '-back' : '-front')}
            initial={{ rotateX: 12, opacity: 0.7, scale: 0.98 }}
            animate={{ rotateX: 0, opacity: 1, scale: 1 }}
            transition={IOS_SPRING}
            onClick={() => setIsFlipped(!isFlipped)}
            className={`w-full min-h-[300px] p-8 rounded-3xl cursor-pointer flex flex-col justify-between transition-all select-none relative group ${
              isFlipped
                ? 'ios-glass-elevated border-cyan-400/40'
                : 'ios-glass hover:border-indigo-400/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-stone-100 dark:bg-white/[0.08] text-stone-600 dark:text-zinc-300">
                {currentCard.category}
              </span>
              <span className="text-[11px] text-stone-400 dark:text-zinc-500 font-bold flex items-center gap-1">
                <RotateCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-300" />
                <span>Click to Flip</span>
              </span>
            </div>

            <div className="my-auto text-center py-6">
              <p className="text-[11px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider mb-2">
                {isFlipped ? 'Memorandum Solution / Answer' : 'Question / Concept'}
              </p>
              <h3 className="font-display text-lg sm:text-xl font-black text-stone-900 dark:text-white leading-relaxed">
                {isFlipped ? currentCard.back : currentCard.front}
              </h3>
            </div>

            <div className="text-center text-[10px] text-stone-400 dark:text-zinc-500 tabular-nums">
              Reviewed {currentCard.timesReviewed} times
            </div>
          </motion.div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handlePrev}
              className="p-3 rounded-2xl ios-glass text-stone-700 dark:text-zinc-200 hover:bg-white/20 transition-colors"
              title="Previous Card"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 flex-1">
              <button
                onClick={handleMarkReview}
                className="flex-1 py-3 rounded-2xl bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-400/30 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Needs Review</span>
              </button>
              <button
                onClick={handleMarkMastered}
                className="flex-1 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-400/30 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Mastered</span>
              </button>
            </div>

            <button
              onClick={handleNext}
              className="p-3 rounded-2xl ios-glass text-stone-700 dark:text-zinc-200 hover:bg-white/20 transition-colors"
              title="Next Card"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="ios-glass p-12 rounded-3xl text-center text-xs text-stone-500 dark:text-zinc-400 space-y-3">
          <GlassyIcon icon={Layers} tone="indigo" size="lg" className="mx-auto" />
          <p className="font-bold text-stone-700 dark:text-white">No flashcards found for this subject or filter</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-bold"
          >
            Create Your First Card
          </button>
        </div>
      )}

      {/* Create Flashcard Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="ios-glass-elevated w-full max-w-md rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-base">
                Create Custom Flashcard
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCard} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Front (Question or Concept)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. State the Principle of Conservation of Linear Momentum."
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Back (Solution or Definition)</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. The total linear momentum of an isolated system remains constant..."
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Card Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Definition">Definition</option>
                  <option value="Formula">Formula</option>
                  <option value="Law">Scientific Law</option>
                  <option value="Concept">Concept</option>
                  <option value="Acronym">Acronym</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 font-bold text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-sm"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
