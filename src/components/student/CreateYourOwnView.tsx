import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import {
  Sparkles,
  Plus,
  BookOpen,
  HelpCircle,
  Layers,
  Timer,
  CheckCircle2,
  Sliders,
  Award,
  ArrowRight,
} from 'lucide-react';

interface CreateYourOwnViewProps {
  onNavigate: (view: string) => void;
  onLaunchCustomQuiz?: (options: any) => void;
}

export const CreateYourOwnView: React.FC<CreateYourOwnViewProps> = ({
  onNavigate,
  onLaunchCustomQuiz,
}) => {
  const { subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();

  const [activeTab, setActiveTab] = useState<'quiz' | 'flashcards' | 'test'>('quiz');
  const [targetSubject, setTargetSubject] = useState(selectedSubjectId || 'math');
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'standard' | 'challenging' | 'mixed'>('standard');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(20);
  const [createdSuccess, setCreatedSuccess] = useState(false);

  // Flashcard creator fields
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const { addFlashcard } = useStudy();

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
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
          <Sparkles className="w-4 h-4" />
          <span>StudyForge Custom Studio</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
          Create Your Own
        </h1>
        <p className="text-stone-600 text-sm mt-1">
          Build custom CAPS practice quizzes, personalised flashcard decks, or focused topic exam sessions.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'quiz'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>Custom Topic Quiz</span>
        </button>

        <button
          onClick={() => setActiveTab('flashcards')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 ${
            activeTab === 'flashcards'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Custom Flashcards</span>
        </button>
      </div>

      {activeTab === 'quiz' ? (
        <form onSubmit={handleCreateQuiz} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Target Subject
              </label>
              <select
                value={targetSubject}
                onChange={(e) => setTargetSubject(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:ring-2 focus:ring-indigo-500"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="standard">Standard CAPS Level</option>
                <option value="challenging">Challenging / Distinction</option>
                <option value="mixed">Mixed (Standard & Challenging)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Number of Questions
              </label>
              <div className="flex items-center gap-3">
                {[5, 10, 15, 20].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setQuestionCount(count)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors ${
                      questionCount === count
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Timed Session (Minutes)
              </label>
              <div className="flex items-center gap-3">
                {[10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setTimeLimitMinutes(mins)}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl border transition-colors ${
                      timeLimitMinutes === mins
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
            <span className="text-xs text-stone-500">
              Generated from verified CAPS examination question items.
            </span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2"
            >
              <span>Launch Custom Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCreateFlashcard} className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Subject
            </label>
            <select
              value={targetSubject}
              onChange={(e) => setTargetSubject(e.target.value)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:ring-2 focus:ring-indigo-500"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Card Front (Concept, Formula, or Question)
            </label>
            <textarea
              rows={3}
              value={cardFront}
              onChange={(e) => setCardFront(e.target.value)}
              placeholder="e.g. State the definition of a Rational Number in CAPS Mathematics."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
              Card Back (Answer, Explanation, or Solution)
            </label>
            <textarea
              rows={3}
              value={cardBack}
              onChange={(e) => setCardBack(e.target.value)}
              placeholder="e.g. Any number that can be expressed as a fraction a/b where a and b are integers and b ≠ 0."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl text-sm text-stone-900 focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {createdSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Card saved to your deck successfully!</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('flashcards')}
              className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900"
            >
              View Flashcard Deck
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add to My Cards</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
