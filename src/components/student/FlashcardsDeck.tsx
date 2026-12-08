import React, { useState } from 'react';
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
  Bookmark,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface FlashcardsDeckProps {
  onNavigate: (view: string) => void;
}

export const FlashcardsDeck: React.FC<FlashcardsDeckProps> = ({ onNavigate }) => {
  const { flashcards, subjects, selectedSubjectId, setSelectedSubjectId, updateFlashcardMastery, addFlashcard } = useStudy();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New card form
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
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Spaced Repetition Engine
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">CAPS Active Recall Flashcards</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Memorize critical definitions, scientific laws, and high-yield math formulas.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Create Card</span>
          </button>
        </div>
      </div>

      {/* Subject and Category Filter Bar */}
      <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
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
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {['all', 'Definition', 'Formula', 'Law', 'Concept'].map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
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
          <div className="flex items-center justify-between text-xs text-stone-500 font-semibold px-2">
            <span>
              Card {currentIndex + 1} of {filteredCards.length}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                currentCard.masteryLevel === 'mastered'
                  ? 'bg-emerald-100 text-emerald-800'
                  : currentCard.masteryLevel === 'review'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-indigo-100 text-indigo-800'
              }`}
            >
              {currentCard.masteryLevel === 'mastered'
                ? 'Mastered'
                : currentCard.masteryLevel === 'review'
                ? 'Needs Review'
                : 'Learning'}
            </span>
          </div>

          {/* Interactive Flip Card Box */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[300px] p-8 rounded-3xl bg-white border-2 border-stone-200 hover:border-indigo-400 cursor-pointer shadow-md flex flex-col justify-between transition-all select-none relative group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                {currentCard.category}
              </span>
              <span className="text-[11px] text-stone-400 font-bold flex items-center gap-1">
                <RotateCw className="w-3 h-3 group-hover:rotate-180 transition-transform duration-300" />
                <span>Click to Flip</span>
              </span>
            </div>

            <div className="my-auto text-center py-6">
              <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                {isFlipped ? 'Memorandum Solution / Answer' : 'Question / Concept'}
              </p>
              <h3 className="text-lg sm:text-xl font-black text-stone-900 leading-relaxed font-sans">
                {isFlipped ? currentCard.back : currentCard.front}
              </h3>
            </div>

            <div className="text-center text-[10px] text-stone-400">
              Reviewed {currentCard.timesReviewed} times
            </div>
          </div>

          {/* Card Control Buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handlePrev}
              className="p-3 rounded-2xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 shadow-xs"
              title="Previous Card"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 flex-1">
              <button
                onClick={handleMarkReview}
                className="flex-1 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                <span>Needs Review</span>
              </button>
              <button
                onClick={handleMarkMastered}
                className="flex-1 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Mastered</span>
              </button>
            </div>

            <button
              onClick={handleNext}
              className="p-3 rounded-2xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 shadow-xs"
              title="Next Card"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-stone-200 text-center text-xs text-stone-500">
          <Layers className="w-10 h-10 mx-auto text-stone-300 mb-2" />
          <p className="font-bold text-stone-700">No flashcards found for this subject or filter</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold"
          >
            Create Your First Card
          </button>
        </div>
      )}

      {/* Create Flashcard Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-stone-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-stone-900 text-base">Create Custom Flashcard</h3>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCard} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Front (Question or Concept)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. State the Principle of Conservation of Linear Momentum."
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Back (Solution or Definition)</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. The total linear momentum of an isolated system remains constant..."
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Card Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                  className="px-4 py-2 font-bold text-stone-600 hover:text-stone-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm"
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
