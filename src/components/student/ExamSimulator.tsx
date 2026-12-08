import React, { useState, useEffect, useMemo } from 'react';
import { useStudy } from '../../context/StudyContext';
import {
  Timer,
  Clock,
  Flag,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  RotateCcw,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';

interface ExamSimulatorProps {
  onNavigate: (view: string) => void;
  initialPaperId?: string;
  onBackToLibrary?: () => void;
}

export const ExamSimulator: React.FC<ExamSimulatorProps> = ({
  onNavigate,
  initialPaperId,
  onBackToLibrary,
}) => {
  const { pastPapers } = useStudy();

  const [selectedPaperId, setSelectedPaperId] = useState(() => {
    if (initialPaperId && pastPapers.some((p) => p.id === initialPaperId)) {
      return initialPaperId;
    }
    return pastPapers[0]?.id || '';
  });

  useEffect(() => {
    if (initialPaperId && pastPapers.some((p) => p.id === initialPaperId)) {
      setSelectedPaperId(initialPaperId);
    }
  }, [initialPaperId, pastPapers]);

  const [isExamStarted, setIsExamStarted] = useState(false);
  const [isExamSubmitted, setIsExamSubmitted] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(120 * 60);
  const [currentQIndex, setCurrentQIndex] = useState(0);

  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});

  const activePaper =
    pastPapers.find((p) => p.id === selectedPaperId) || pastPapers[0];

  const examQuestions = useMemo(() => {
    const rawList = activePaper?.questions || activePaper?.sampleQuestions || [];
    if (rawList.length > 0) {
      return rawList.map((q, idx) => ({
        id: q.id || idx + 1,
        num: q.questionNumber || `${idx + 1}`,
        marks: q.marks,
        text: q.questionText,
        officialMemo: q.explanation || 'Refer to official marking guidelines.',
        section: q.section,
        topic: q.topic,
        subtopic: q.subtopic,
        hints: q.hints || [],
        capsTag: q.capsTag,
      }));
    }

    return [
      {
        id: 1,
        num: '1.1',
        marks: 3,
        text: 'Solve for x:\nx(x - 5) = 6',
        officialMemo: 'x² - 5x - 6 = 0\n(x - 6)(x + 1) = 0\nx = 6 or x = -1\n(3 Marks: Standard form, Factors, Answers)',
        section: 'Section A',
        topic: 'Algebra',
        subtopic: 'Factorisation',
        hints: ['Multiply out and arrange in standard form ax² + bx + c = 0.'],
        capsTag: 'CAPS Math 10.1',
      },
    ];
  }, [activePaper]);

  useEffect(() => {
    let timer: any = null;
    if (isExamStarted && !isExamSubmitted && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((s) => s - 1);
      }, 1000);
    } else if (secondsRemaining === 0 && isExamStarted && !isExamSubmitted) {
      handleSubmitExam();
    }
    return () => clearInterval(timer);
  }, [isExamStarted, isExamSubmitted, secondsRemaining]);

  const handleStart = () => {
    setIsExamStarted(true);
    setIsExamSubmitted(false);
    setSecondsRemaining((activePaper?.durationMinutes || 120) * 60);
    setStudentAnswers({});
    setFlaggedQuestions({});
    setCurrentQIndex(0);
  };

  const toggleFlag = (idx: number) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleSubmitExam = () => {
    setIsExamSubmitted(true);
  };

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQ = examQuestions[currentQIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
            NSC Strict Examination Mode
          </span>
          <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white mt-1">Exam Simulator</h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Full-length timed past exam simulation with real-time countdown, question flagging, and rubric self-marking.
          </p>
        </div>

        {isExamStarted && !isExamSubmitted && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-stone-900 dark:bg-black/70 border border-stone-800 dark:border-white/15 text-white font-mono text-sm font-bold shadow-sm tabular-nums">
            <Timer className="w-4 h-4 text-amber-400" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>
        )}
      </div>

      {/* Simulator Lobby */}
      {!isExamStarted && (
        <div className="ios-glass-elevated p-8 rounded-3xl max-w-xl mx-auto text-center space-y-6">
          <GlassyIcon icon={Clock} tone="crimson" size="xl" className="mx-auto" />

          <div>
            <h2 className="font-display text-xl font-extrabold text-stone-900 dark:text-white">
              Select Exam Paper to Simulate
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
              Simulate actual examination hall conditions. Ensure you have blank paper and a scientific calculator ready.
            </p>
          </div>

          <div className="text-left space-y-2.5">
            <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300">Choose Past Paper:</label>
            <select
              value={selectedPaperId}
              onChange={(e) => setSelectedPaperId(e.target.value)}
              className="w-full p-3 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {pastPapers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} (Gr {p.grade} • {p.totalMarks} Marks • {p.durationMinutes / 60}h)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/25 text-left text-xs text-amber-950 dark:text-amber-100 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Exam Rules:</span>
            </div>
            <p>• Timer counts down continuously once launched.</p>
            <p>• Type your intermediate steps and final answers into the working area.</p>
            <p>• You can flag questions to return to them before submitting.</p>
          </div>

          <div className="flex items-center justify-center gap-3">
            {onBackToLibrary && (
              <button
                onClick={onBackToLibrary}
                className="py-3.5 px-4 rounded-xl border border-stone-300 dark:border-white/15 hover:bg-stone-50 dark:hover:bg-white/[0.06] text-stone-700 dark:text-zinc-200 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Papers</span>
              </button>
            )}
            <button
              onClick={handleStart}
              className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-[0_12px_26px_-6px_rgba(99,102,241,0.65)] flex items-center justify-center gap-2"
            >
              <span>Start Official Exam Simulation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Active Exam Workspace */}
      {isExamStarted && !isExamSubmitted && currentQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3 ios-glass p-4 rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/10 pb-2">
              <span className="text-xs font-bold text-stone-900 dark:text-white">Questions</span>
              <span className="text-[10px] text-stone-500 dark:text-zinc-400 font-semibold tabular-nums">
                {Object.keys(studentAnswers).length} / {examQuestions.length} Answered
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {examQuestions.map((q, idx) => {
                const isCurrent = currentQIndex === idx;
                const isAnswered = studentAnswers[idx]?.trim();
                const isFlagged = flaggedQuestions[idx];

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentQIndex(idx)}
                    className={`h-9 rounded-xl text-xs font-bold relative flex items-center justify-center transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                        : isAnswered
                        ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-400/30'
                        : 'bg-stone-100 dark:bg-white/[0.06] text-stone-700 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    <span>{q.num}</span>
                    {isFlagged && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-1 right-1" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-stone-200/80 dark:border-white/10 text-[11px] text-stone-500 dark:text-zinc-400 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-500/30 border border-emerald-300 dark:border-emerald-400/50" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Flagged for Review</span>
              </div>
            </div>

            <button
              onClick={handleSubmitExam}
              className="w-full py-2.5 rounded-xl bg-stone-900 dark:bg-indigo-600 hover:bg-stone-800 dark:hover:bg-indigo-500 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Finish & Submit Paper
            </button>
          </div>

          <div className="lg:col-span-9 ios-glass p-6 sm:p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-white/10 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-stone-900 dark:text-white">
                  Question {currentQ.num}
                </span>
                <span className="text-xs font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/15 px-2 py-0.5 rounded-md">
                  [{currentQ.marks} Marks]
                </span>
                {currentQ.section && (
                  <span className="text-[11px] font-semibold text-stone-600 dark:text-zinc-300 bg-stone-100 dark:bg-white/[0.08] px-2 py-0.5 rounded-md">
                    {currentQ.section}
                  </span>
                )}
                {currentQ.subtopic && (
                  <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/15 px-2 py-0.5 rounded-md">
                    {currentQ.subtopic}
                  </span>
                )}
              </div>

              <button
                onClick={() => toggleFlag(currentQIndex)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  flaggedQuestions[currentQIndex]
                    ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-400/40'
                    : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flaggedQuestions[currentQIndex] ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            <div className="text-sm sm:text-base font-semibold text-stone-900 dark:text-white whitespace-pre-line leading-relaxed">
              {currentQ.text}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300">
                Working & Solution (Calculations & Final Answer):
              </label>
              <textarea
                rows={6}
                placeholder="Type your steps, intermediate equations, and final answer here..."
                value={studentAnswers[currentQIndex] || ''}
                onChange={(e) =>
                  setStudentAnswers({
                    ...studentAnswers,
                    [currentQIndex]: e.target.value,
                  })
                }
                className="w-full p-4 text-xs sm:text-sm font-mono rounded-2xl border border-stone-300 dark:border-white/15 bg-stone-50/50 dark:bg-black/40 text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-stone-200/80 dark:border-white/10">
              <button
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((i) => i - 1)}
                className="px-4 py-2 rounded-xl border border-stone-200 dark:border-white/15 disabled:opacity-40 text-stone-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                disabled={currentQIndex === examQuestions.length - 1}
                onClick={() => setCurrentQIndex((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submitted Review */}
      {isExamSubmitted && (
        <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2 border-b border-stone-200/80 dark:border-white/10 pb-5">
            <GlassyIcon icon={CheckCircle2} tone="emerald" size="lg" className="mx-auto" />
            <h2 className="font-display text-2xl font-black text-stone-900 dark:text-white">
              Exam Simulation Finished
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Compare your recorded responses with the official CAPS marking memorandum below.
            </p>
          </div>

          <div className="space-y-6">
            {examQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl border border-stone-200 dark:border-white/10 space-y-3 bg-stone-50/50 dark:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-stone-900 dark:text-white">
                    Question {q.num} ({q.marks} Marks)
                  </span>
                  <span className="text-[11px] font-bold text-stone-500 dark:text-zinc-400">
                    {studentAnswers[idx]?.trim() ? 'Answered' : 'Not Answered'}
                  </span>
                </div>

                <p className="text-xs font-semibold text-stone-800 dark:text-zinc-200 whitespace-pre-line">{q.text}</p>

                <div className="p-3 bg-white dark:bg-black/40 rounded-xl border border-stone-200 dark:border-white/10 text-xs">
                  <p className="font-bold text-stone-500 dark:text-zinc-400 text-[10px] uppercase mb-1">Your Submission:</p>
                  <p className="font-mono text-stone-900 dark:text-white whitespace-pre-line">
                    {studentAnswers[idx]?.trim() || 'No answer submitted'}
                  </p>
                </div>

                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-400/25 rounded-xl text-xs text-emerald-950 dark:text-emerald-200 space-y-1">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300 text-[10px] uppercase flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Official Marking Guidelines:</span>
                  </p>
                  <p className="font-mono whitespace-pre-line leading-relaxed">{q.officialMemo}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 pt-4 border-t border-stone-200/80 dark:border-white/10">
            <button
              onClick={handleStart}
              className="px-5 py-2.5 rounded-xl bg-stone-100 dark:bg-white/[0.08] hover:bg-stone-200 dark:hover:bg-white/[0.15] text-stone-800 dark:text-white text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Simulator</span>
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
