import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  Timer,
  CheckCircle2,
  XCircle,
  Award,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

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

  const currentSubjectQuestions = questions.filter((q) =>
    selectedSubjectId ? q.subjectId === selectedSubjectId : true
  );

  const startNewQuiz = () => {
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

    updateProfile({
      points: currentUser.points + correct * 10,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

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
          <span className="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
            Diagnostic Testing
          </span>
          <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white mt-1">Timed Topic Quizzes</h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Evaluate your examination readiness under time pressure with automatic NSC grading.
          </p>
        </div>

        {!isQuizStarted && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {subjects.slice(0, 5).map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSubjectId(s.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                  selectedSubjectId === s.id
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                    : 'bg-white dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-white/[0.1]'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quiz Lobby */}
      {!isQuizStarted && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="ios-glass-elevated p-8 sm:p-12 rounded-3xl text-center max-w-xl mx-auto space-y-6"
        >
          <GlassyIcon icon={Timer} tone="indigo" size="xl" className="mx-auto" />

          <div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-400/30">
              5 Questions • ~6 Minutes
            </span>
            <h2 className="font-display text-xl font-extrabold text-stone-900 dark:text-white mt-3">
              Ready for a Quick Diagnostic Quiz?
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Questions are drawn at random from your chosen CAPS curriculum syllabus. Complete the questions to track your mastery.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 text-left text-xs space-y-2">
            <div className="flex items-center justify-between text-stone-700 dark:text-zinc-300">
              <span>Subject:</span>
              <strong className="text-stone-900 dark:text-white">
                {subjects.find((s) => s.id === selectedSubjectId)?.name || 'Mathematics'}
              </strong>
            </div>
            <div className="flex items-center justify-between text-stone-700 dark:text-zinc-300">
              <span>Grade:</span>
              <strong className="text-stone-900 dark:text-white">Grade {currentUser.grade || 10}</strong>
            </div>
            <div className="flex items-center justify-between text-stone-700 dark:text-zinc-300">
              <span>Format:</span>
              <strong className="text-stone-900 dark:text-white">Multiple Choice & Numerical</strong>
            </div>
          </div>

          <button
            onClick={startNewQuiz}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-[0_12px_26px_-6px_rgba(99,102,241,0.65)] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span>Begin Quiz</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* Quiz In-Progress */}
      {isQuizStarted && !quizCompleted && currentQ && (
        <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-6 max-w-3xl mx-auto">
          <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-stone-900 dark:text-white tabular-nums">
                Question {currentIndex + 1} of {quizQuestions.length}
              </span>
              <span className="text-[10px] text-stone-400 dark:text-zinc-500 font-mono">[{currentQ.capsTag}]</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-white/[0.06] border border-stone-200/70 dark:border-white/10 text-stone-800 dark:text-cyan-300 font-mono text-xs font-bold tabular-nums">
              <Timer className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>{formatTimer(secondsElapsed)}</span>
            </div>
          </div>

          <div className="h-1.5 bg-stone-100 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          <div className="text-sm sm:text-base font-bold text-stone-900 dark:text-white whitespace-pre-line leading-relaxed">
            {currentQ.questionText}
          </div>

          <div className="space-y-2.5 pt-2">
            {currentQ.options?.map((opt: string, oidx: number) => {
              const isSelected = selectedAnswers[currentIndex] === oidx;
              return (
                <button
                  key={oidx}
                  onClick={() => handleSelectAnswer(oidx)}
                  className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-500/20 text-indigo-950 dark:text-white font-bold shadow-2xs'
                      : 'border-stone-200 dark:border-white/10 bg-stone-50/50 dark:bg-white/[0.03] hover:bg-stone-50 dark:hover:bg-white/[0.07] text-stone-800 dark:text-zinc-200'
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-stone-200 dark:bg-white/10 text-stone-800 dark:text-white font-bold flex items-center justify-center shrink-0 text-xs">
                    {String.fromCharCode(65 + oidx)}
                  </span>
                  <span className="mt-0.5">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-stone-200/80 dark:border-white/10 flex items-center justify-between">
            <span className="text-xs text-stone-400 dark:text-zinc-500">
              {selectedAnswers[currentIndex] !== undefined ? 'Answer recorded' : 'Select an option to proceed'}
            </span>

            <button
              disabled={selectedAnswers[currentIndex] === undefined}
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
            >
              <span>{currentIndex === quizQuestions.length - 1 ? 'Submit & Grade' : 'Next Question'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Quiz Results Screen */}
      {quizCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={IOS_SPRING}
          className="ios-glass-elevated p-8 rounded-3xl max-w-2xl mx-auto space-y-6"
        >
          <div className="text-center space-y-3">
            <GlassyIcon icon={Award} tone="amber" size="xl" className="mx-auto" />
            <h2 className="font-display text-2xl font-black text-stone-900 dark:text-white">Quiz Completed!</h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Completed in {formatTimer(secondsElapsed)}
            </p>

            <div className="p-6 rounded-3xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 inline-block px-10">
              <span className="font-display text-5xl font-black bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent tabular-nums">
                {scorePercent}%
              </span>
              <p className="text-xs font-bold text-stone-600 dark:text-zinc-300 mt-1 tabular-nums">
                {earnedMarks} of {totalMarks} Marks ({correctCount}/{quizQuestions.length} Correct)
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200">
                {scorePercent >= 80 ? 'Level 7 • Outstanding Achievement' : scorePercent >= 70 ? 'Level 6 • Meritorious' : 'Level 5 • Substantial'}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-stone-200/80 dark:border-white/10">
            <h3 className="font-display font-extrabold text-sm text-stone-900 dark:text-white">Question Review</h3>
            {quizQuestions.map((q, idx) => {
              const userAns = selectedAnswers[idx];
              const isRight = userAns === q.correctAnswer;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-2 ${
                    isRight
                      ? 'bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/25'
                      : 'bg-rose-50/50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-400/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-stone-900 dark:text-white">{q.questionText}</p>
                    {isRight ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="text-[11px] text-stone-600 dark:text-zinc-300 space-y-0.5">
                    <p>
                      <strong>Your Answer:</strong> {q.options?.[userAns] || 'No answer'}
                    </p>
                    {!isRight && (
                      <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                        <strong>Correct Answer:</strong> {q.options?.[q.correctAnswer]}
                      </p>
                    )}
                  </div>

                  <p className="text-[11px] text-stone-500 dark:text-zinc-400 pt-1 border-t border-stone-200/60 dark:border-white/10 leading-relaxed">
                    <strong>Memo:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              onClick={startNewQuiz}
              className="px-5 py-2.5 rounded-xl bg-stone-100 dark:bg-white/[0.07] hover:bg-stone-200 dark:hover:bg-white/[0.12] text-stone-800 dark:text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Quiz</span>
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-sm transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
