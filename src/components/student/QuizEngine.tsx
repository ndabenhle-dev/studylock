import React, { useState, useEffect } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  Timer,
  CheckCircle2,
  XCircle,
  Award,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BarChart3,
  BookOpen,
} from 'lucide-react';

interface QuizEngineProps {
  onNavigate: (view: string) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ onNavigate }) => {
  const { questions, subjects, selectedSubjectId, setSelectedSubjectId, recordQuizAttempt } = useStudy();
  const { currentUser, updateProfile } = useAuth();

  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isQuizStarted, setIsQuizStarted] = useState(false);

  // Filter pool by subject
  const currentSubjectQuestions = questions.filter((q) =>
    selectedSubjectId ? q.subjectId === selectedSubjectId : true
  );

  const startNewQuiz = () => {
    // Shuffle and pick 5 questions
    const shuffled = [...currentSubjectQuestions].sort(() => 0.5 - Math.random());
    const subset = shuffled.slice(0, Math.min(5, shuffled.length));
    setQuizQuestions(subset);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setQuizCompleted(false);
    setSecondsElapsed(0);
    setIsQuizStarted(true);
  };

  useEffect(() => {
    let timer: any = null;
    if (isQuizStarted && !quizCompleted) {
      timer = setInterval(() => {
        setSecondsElapsed((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isQuizStarted, quizCompleted]);

  const handleSelectAnswer = (optionIdx: number) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentIndex]: optionIdx,
    });
  };

  const handleNext = () => {
    if (currentIndex < quizQuestions.length - 1) {
      setCurrentIndex((c) => c + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setQuizCompleted(true);
    let correct = 0;
    let earnedMarks = 0;
    let totalMarks = 0;

    quizQuestions.forEach((q, idx) => {
      totalMarks += q.marks;
      if (selectedAnswers[idx] === q.correctAnswer) {
        correct += 1;
        earnedMarks += q.marks;
      }
    });

    const percentage = Math.round((earnedMarks / totalMarks) * 100) || 0;

    recordQuizAttempt({
      subjectId: selectedSubjectId || 'math',
      topicId: quizQuestions[0]?.topicId || 'general',
      grade: currentUser.grade || 10,
      totalQuestions: quizQuestions.length,
      correctCount: correct,
      totalMarks,
      earnedMarks,
      percentage,
      timeSpentSeconds: secondsElapsed,
      userAnswers: Object.entries(selectedAnswers).map(([k, v]) => {
        const q = quizQuestions[Number(k)];
        const isCorrect = v === q?.correctAnswer;
        return {
          questionId: q?.id || '',
          givenAnswer: v,
          isCorrect,
          marksAwarded: isCorrect ? (q?.marks || 1) : 0,
        };
      }),
    });

    // Reward points to student
    updateProfile({
      points: currentUser.points + correct * 10,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Results calculation
  let correctCount = 0;
  let earnedMarks = 0;
  let totalMarks = 0;
  if (quizCompleted) {
    quizQuestions.forEach((q, idx) => {
      totalMarks += q.marks;
      if (selectedAnswers[idx] === q.correctAnswer) {
        correctCount += 1;
        earnedMarks += q.marks;
      }
    });
  }
  const scorePercent = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0;

  const currentQ = quizQuestions[currentIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Diagnostic Testing
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Timed Topic Quizzes</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Evaluate your examination readiness under time pressure with automatic NSC grading.
          </p>
        </div>

        {/* Subject Filter Pills */}
        {!isQuizStarted && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {subjects.slice(0, 5).map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSubjectId(s.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                  selectedSubjectId === s.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quiz Lobby View */}
      {!isQuizStarted && (
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-stone-200 shadow-xs text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
            <Timer className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
              5 Questions • ~6 Minutes
            </span>
            <h2 className="text-xl font-extrabold text-stone-900 mt-2">
              Ready for a Quick Diagnostic Quiz?
            </h2>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Questions are drawn at random from your chosen CAPS curriculum syllabus. Complete the questions to track your mastery.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-left text-xs space-y-2">
            <div className="flex items-center justify-between text-stone-700">
              <span>Subject:</span>
              <strong className="text-stone-900">
                {subjects.find((s) => s.id === selectedSubjectId)?.name || 'Mathematics'}
              </strong>
            </div>
            <div className="flex items-center justify-between text-stone-700">
              <span>Grade:</span>
              <strong className="text-stone-900">Grade {currentUser.grade || 10}</strong>
            </div>
            <div className="flex items-center justify-between text-stone-700">
              <span>Format:</span>
              <strong className="text-stone-900">Multiple Choice & Numerical</strong>
            </div>
          </div>

          <button
            onClick={startNewQuiz}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
          >
            <span>Begin Quiz</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quiz In-Progress View */}
      {isQuizStarted && !quizCompleted && currentQ && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6 max-w-3xl mx-auto">
          {/* Header Bar with Timer & Progress */}
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-900">
                Question {currentIndex + 1} of {quizQuestions.length}
              </span>
              <span className="text-[10px] text-stone-400 font-mono">[{currentQ.capsTag}]</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-800 font-mono text-xs font-bold">
              <Timer className="w-3.5 h-3.5 text-indigo-600" />
              <span>{formatTimer(secondsElapsed)}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <div className="text-sm sm:text-base font-bold text-stone-900 whitespace-pre-line leading-relaxed">
            {currentQ.questionText}
          </div>

          {/* Options */}
          <div className="space-y-2 pt-2">
            {currentQ.options?.map((opt: string, oidx: number) => {
              const isSelected = selectedAnswers[currentIndex] === oidx;
              return (
                <button
                  key={oidx}
                  onClick={() => handleSelectAnswer(oidx)}
                  className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/80 text-indigo-950 font-bold shadow-2xs'
                      : 'border-stone-200 bg-stone-50/50 hover:bg-stone-50 text-stone-800'
                  }`}
                >
                  <span className="w-5 h-5 rounded-md bg-stone-200 text-stone-800 font-bold flex items-center justify-center shrink-0 text-xs">
                    {String.fromCharCode(65 + oidx)}
                  </span>
                  <span className="mt-0.5">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
            <span className="text-xs text-stone-400">
              {selectedAnswers[currentIndex] !== undefined ? 'Answer recorded' : 'Select an option to proceed'}
            </span>

            <button
              disabled={selectedAnswers[currentIndex] === undefined}
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
            >
              <span>{currentIndex === quizQuestions.length - 1 ? 'Submit & Grade' : 'Next Question'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Quiz Results Screen */}
      {quizCompleted && (
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <Award className="w-7 h-7 text-amber-500" />
            </div>
            <h2 className="text-2xl font-black text-stone-900">Quiz Completed!</h2>
            <p className="text-xs text-stone-500">
              Completed in {formatTimer(secondsElapsed)}
            </p>

            {/* Big Score Box */}
            <div className="p-6 rounded-3xl bg-stone-50 border border-stone-200 inline-block px-10">
              <span className="text-5xl font-black text-indigo-600">{scorePercent}%</span>
              <p className="text-xs font-bold text-stone-600 mt-1">
                {earnedMarks} of {totalMarks} Marks ({correctCount}/{quizQuestions.length} Correct)
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                {scorePercent >= 80 ? 'Level 7 • Outstanding Achievement' : scorePercent >= 70 ? 'Level 6 • Meritorious' : 'Level 5 • Substantial'}
              </span>
            </div>
          </div>

          {/* Breakdown Review of Questions */}
          <div className="space-y-3 pt-4 border-t border-stone-100">
            <h3 className="font-extrabold text-sm text-stone-900">Question Review</h3>
            {quizQuestions.map((q, idx) => {
              const userAns = selectedAnswers[idx];
              const isRight = userAns === q.correctAnswer;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-2 ${
                    isRight ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-stone-900">{q.questionText}</p>
                    {isRight ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="text-[11px] text-stone-600 space-y-0.5">
                    <p>
                      <strong>Your Answer:</strong> {q.options?.[userAns] || 'No answer'}
                    </p>
                    {!isRight && (
                      <p className="text-emerald-700 font-bold">
                        <strong>Correct Answer:</strong> {q.options?.[q.correctAnswer]}
                      </p>
                    )}
                  </div>

                  <p className="text-[11px] text-stone-500 pt-1 border-t border-stone-200/60 leading-relaxed">
                    <strong>Memo:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Next Steps */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={startNewQuiz}
              className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
