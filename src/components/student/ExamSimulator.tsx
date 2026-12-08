import React, { useState, useEffect, useMemo } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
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
  Zap,
  BookOpen,
  Award,
} from 'lucide-react';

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
  const { pastPapers, subjects } = useStudy();
  const { currentUser } = useAuth();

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
  const [secondsRemaining, setSecondsRemaining] = useState(120 * 60); // 2 hours
  const [currentQIndex, setCurrentQIndex] = useState(0);

  // Student answers and flags
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<number, boolean>>({});

  const activePaper =
    pastPapers.find((p) => p.id === selectedPaperId) || pastPapers[0];

  // Dynamically load questions from the active paper preserving original paper sequence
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

    // Default fallback questions if paper has no questions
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

  // Timer interval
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
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            NSC Strict Examination Mode
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Exam Simulator</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Full-length timed past exam simulation with real-time countdown, question flagging, and rubric self-marking.
          </p>
        </div>

        {isExamStarted && !isExamSubmitted && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-stone-900 text-white font-mono text-sm font-bold shadow-sm">
            <Timer className="w-4 h-4 text-amber-400" />
            <span>{formatTimer(secondsRemaining)}</span>
          </div>
        )}
      </div>

      {/* Simulator Lobby */}
      {!isExamStarted && (
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs max-w-xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-stone-900">Select Exam Paper to Simulate</h2>
            <p className="text-xs text-stone-500 mt-1">
              Simulate actual examination hall conditions. Ensure you have blank paper and a scientific calculator ready.
            </p>
          </div>

          <div className="text-left space-y-3">
            <label className="block text-xs font-bold text-stone-700">Choose Past Paper:</label>
            <select
              value={selectedPaperId}
              onChange={(e) => setSelectedPaperId(e.target.value)}
              className="w-full p-3 rounded-xl border border-stone-300 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {pastPapers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} (Gr {p.grade} • {p.totalMarks} Marks • {p.durationMinutes / 60}h)
                </option>
              ))}
            </select>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-950 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertCircle className="w-4 h-4 text-amber-600" />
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
                className="py-3.5 px-4 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Papers</span>
              </button>
            )}
            <button
              onClick={handleStart}
              className="flex-1 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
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
          {/* Question Navigator Sidebar */}
          <div className="lg:col-span-3 bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <span className="text-xs font-bold text-stone-900">Questions</span>
              <span className="text-[10px] text-stone-500 font-semibold">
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
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    <span>{q.num}</span>
                    {isFlagged && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-1 right-1" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-stone-100 text-[11px] text-stone-500 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Flagged for Review</span>
              </div>
            </div>

            <button
              onClick={handleSubmitExam}
              className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold shadow-xs transition-colors"
            >
              Finish & Submit Paper
            </button>
          </div>

          {/* Active Question Editor Area */}
          <div className="lg:col-span-9 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-stone-900">
                  Question {currentQ.num}
                </span>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                  [{currentQ.marks} Marks]
                </span>
                {currentQ.section && (
                  <span className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                    {currentQ.section}
                  </span>
                )}
                {currentQ.subtopic && (
                  <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                    {currentQ.subtopic}
                  </span>
                )}
              </div>

              <button
                onClick={() => toggleFlag(currentQIndex)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  flaggedQuestions[currentQIndex]
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{flaggedQuestions[currentQIndex] ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            {/* Question Text */}
            <div className="text-sm sm:text-base font-semibold text-stone-900 whitespace-pre-line leading-relaxed">
              {currentQ.text}
            </div>

            {/* Answer Input Workspace */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-stone-700">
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
                className="w-full p-4 text-xs sm:text-sm font-mono rounded-2xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-stone-50/50"
              />
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-stone-100">
              <button
                disabled={currentQIndex === 0}
                onClick={() => setCurrentQIndex((i) => i - 1)}
                className="px-4 py-2 rounded-xl border border-stone-200 disabled:opacity-40 text-stone-700 text-xs font-bold flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <button
                disabled={currentQIndex === examQuestions.length - 1}
                onClick={() => setCurrentQIndex((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submitted Review & Self-Marking Screen */}
      {isExamSubmitted && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2 border-b border-stone-100 pb-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-stone-900">Exam Simulation Finished</h2>
            <p className="text-xs text-stone-500">
              Compare your recorded responses with the official CAPS marking memorandum below.
            </p>
          </div>

          <div className="space-y-6">
            {examQuestions.map((q, idx) => (
              <div key={q.id} className="p-5 rounded-2xl border border-stone-200 space-y-3 bg-stone-50/50">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-stone-900">
                    Question {q.num} ({q.marks} Marks)
                  </span>
                  <span className="text-[11px] font-bold text-stone-500">
                    {studentAnswers[idx]?.trim() ? 'Answered' : 'Not Answered'}
                  </span>
                </div>

                <p className="text-xs font-semibold text-stone-800 whitespace-pre-line">{q.text}</p>

                {/* Student Answer */}
                <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs">
                  <p className="font-bold text-stone-500 text-[10px] uppercase mb-1">Your Submission:</p>
                  <p className="font-mono text-stone-900 whitespace-pre-line">
                    {studentAnswers[idx]?.trim() || 'No answer submitted'}
                  </p>
                </div>

                {/* Official Memorandum */}
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 space-y-1">
                  <p className="font-bold text-emerald-800 text-[10px] uppercase flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Official Marking Guidelines:</span>
                  </p>
                  <p className="font-mono whitespace-pre-line leading-relaxed">{q.officialMemo}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 pt-4 border-t border-stone-100">
            <button
              onClick={handleStart}
              className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Simulator</span>
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
