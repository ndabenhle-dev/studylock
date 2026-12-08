import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { markAnswerWithAI, MarkingResponse } from '../../services/api';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  FileCheck,
  Sparkles,
  ArrowRight,
  Filter,
  RefreshCw,
  BookOpen,
  Loader2,
  AlertCircle,
  Layers,
  X,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

export interface TopicPracticeFilter {
  grade?: GradeLevel;
  subjectId?: string;
  subjectName?: string;
  paperNumber?: 1 | 2 | 3;
  topic?: string;
  topicId?: string;
  subtopic?: string;
  paperName?: string;
}

interface PracticeEngineProps {
  onNavigate: (view: string) => void;
  onAskAIAboutQuestion?: (qText: string, subject: string) => void;
  initialFilter?: TopicPracticeFilter;
  onClearFilter?: () => void;
}

export const PracticeEngine: React.FC<PracticeEngineProps> = ({
  onNavigate,
  onAskAIAboutQuestion,
  initialFilter,
  onClearFilter,
}) => {
  const { questions, subjects, selectedSubjectId, setSelectedSubjectId } = useStudy();

  const [topicFilter, setTopicFilter] = useState<TopicPracticeFilter | undefined>(initialFilter);
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showMemo, setShowMemo] = useState(false);

  const [isAiMarking, setIsAiMarking] = useState(false);
  const [aiMarkingResult, setAiMarkingResult] = useState<MarkingResponse | null>(null);

  useEffect(() => {
    if (initialFilter) {
      setTopicFilter(initialFilter);
      setCurrentIndex(0);
      setHasSubmitted(false);
      setShowHint(false);
      setShowMemo(false);
      setSelectedOption(null);
      setShortAnswerInput('');
    }
  }, [initialFilter]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (topicFilter) {
        if (topicFilter.grade !== undefined && q.grade !== topicFilter.grade) return false;
        if (topicFilter.subjectId && q.subjectId !== topicFilter.subjectId) return false;
        if (
          topicFilter.paperNumber !== undefined &&
          q.paperNumber !== topicFilter.paperNumber &&
          q.paper !== topicFilter.paperNumber
        ) {
          return false;
        }
        if (topicFilter.topic) {
          const nameMatch = q.topic?.toLowerCase() === topicFilter.topic.toLowerCase();
          const idMatch = q.topicId?.toLowerCase() === topicFilter.topic.toLowerCase();
          if (!nameMatch && !idMatch) return false;
        }
        if (topicFilter.topicId && q.topicId !== topicFilter.topicId) return false;
        if (topicFilter.subtopic) {
          if (!q.subtopic || q.subtopic.toLowerCase() !== topicFilter.subtopic.toLowerCase()) {
            return false;
          }
        }
      } else {
        const matchesSubject = selectedSubjectId ? q.subjectId === selectedSubjectId : true;
        if (!matchesSubject) return false;
      }

      return filterDifficulty === 'all' || q.difficulty === filterDifficulty;
    });
  }, [questions, topicFilter, selectedSubjectId, filterDifficulty]);

  const currentQ = filteredQuestions[currentIndex] || filteredQuestions[0];
  const activeSubject = subjects.find((s) => s.id === currentQ?.subjectId) || subjects[0];

  const handleSelectOption = (idx: number) => {
    if (hasSubmitted) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    if (!currentQ) return;
    setHasSubmitted(true);

    if (currentQ.questionType === 'multiple_choice') {
      setIsCorrect(selectedOption === currentQ.correctAnswer);
    } else {
      const cleanUser = shortAnswerInput.trim().toLowerCase().replace(/\s+/g, '');
      const cleanAns = String(currentQ.correctAnswer).trim().toLowerCase().replace(/\s+/g, '');
      setIsCorrect(cleanUser === cleanAns);
    }
  };

  const handleAiMark = async () => {
    if (!currentQ) return;
    const answerText =
      currentQ.questionType === 'multiple_choice'
        ? selectedOption !== null && currentQ.options
          ? currentQ.options[selectedOption]
          : 'No option selected'
        : shortAnswerInput.trim();

    if (!answerText) return;

    setIsAiMarking(true);
    setHasSubmitted(true);

    try {
      const modelSolution = currentQ.explanation || `Correct Answer: ${currentQ.correctAnswer}`;
      const result = await markAnswerWithAI({
        questionText: currentQ.questionText,
        studentAnswer: answerText,
        modelAnswer: modelSolution,
        totalMarks: currentQ.marks || 5,
        subject: activeSubject?.name || 'Mathematics',
        grade: currentQ.grade || 12,
      });

      setAiMarkingResult(result);
      if (currentQ.questionType === 'multiple_choice') {
        setIsCorrect(selectedOption === currentQ.correctAnswer);
      } else {
        setIsCorrect(result.awardedMarks >= Math.ceil((currentQ.marks || 5) * 0.6));
      }
    } catch (err) {
      console.error('AI marking error:', err);
    } finally {
      setIsAiMarking(false);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShortAnswerInput('');
    setHasSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
    setShowMemo(false);
    setAiMarkingResult(null);
    setIsAiMarking(false);
    setCurrentIndex((prev) => (prev + 1) % filteredQuestions.length);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 dark:text-cyan-400 uppercase tracking-wider">
            CAPS Question Bank
          </span>
          <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white mt-1">
            Adaptive Practice Engine
          </h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Test yourself with step-by-step marking rubrics, immediate hints, and CAPS cognitive level standards.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {subjects.slice(0, 5).map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedSubjectId(s.id);
                setCurrentIndex(0);
                setHasSubmitted(false);
                setShowHint(false);
                setShowMemo(false);
              }}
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
      </div>

      {/* Topic Practice Filter Active Banner */}
      {topicFilter && (
        <div className="ios-glass p-4 rounded-2xl border border-indigo-200 dark:border-indigo-400/30 bg-indigo-50/70 dark:bg-indigo-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={Layers} tone="indigo" size="sm" />
            <div>
              <div className="flex items-center gap-1.5 flex-wrap font-bold text-indigo-950 dark:text-white">
                <span className="uppercase text-[10px] tracking-wider text-indigo-600 dark:text-cyan-400 font-extrabold">
                  Topic Practice Mode:
                </span>
                <span>{topicFilter.subjectName || 'Mathematics'}</span>
                <span>•</span>
                <span>Grade {topicFilter.grade || 10}</span>
                {topicFilter.paperNumber && (
                  <>
                    <span>•</span>
                    <span>Paper {topicFilter.paperNumber}</span>
                  </>
                )}
                {topicFilter.topic && (
                  <>
                    <span>•</span>
                    <span className="text-indigo-700 dark:text-cyan-300 underline underline-offset-2">
                      {topicFilter.topic}
                    </span>
                  </>
                )}
                {topicFilter.subtopic && (
                  <>
                    <span>•</span>
                    <span className="text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-500/20 px-2 py-0.5 rounded-md font-semibold">
                      {topicFilter.subtopic}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-indigo-700/80 dark:text-zinc-300 mt-0.5">
                Showing {filteredQuestions.length} practice question{filteredQuestions.length === 1 ? '' : 's'}.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setTopicFilter(undefined);
              onClearFilter?.();
            }}
            className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-white dark:bg-white/10 border border-indigo-200 dark:border-white/15 text-indigo-700 dark:text-white hover:bg-indigo-100/50 dark:hover:bg-white/20 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Topic Filter</span>
          </button>
        </div>
      )}

      {/* Filter bar */}
      <div className="ios-glass p-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
          <span className="font-bold text-stone-700 dark:text-zinc-300">Difficulty:</span>
          {['all', 'Easy', 'Medium', 'Hard', 'Challenging'].map((d) => (
            <button
              key={d}
              onClick={() => {
                setFilterDifficulty(d);
                setCurrentIndex(0);
              }}
              className={`px-2.5 py-1 rounded-xl font-bold transition-all ${
                filterDifficulty === d
                  ? 'bg-stone-900 dark:bg-indigo-600 text-white'
                  : 'bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.12]'
              }`}
            >
              {d === 'all' ? 'All Levels' : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-stone-500 dark:text-zinc-400 tabular-nums">
          <span>
            Question {filteredQuestions.length > 0 ? currentIndex + 1 : 0} of {filteredQuestions.length}
          </span>
          <button
            onClick={handleNext}
            className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-white/[0.08] text-stone-700 dark:text-zinc-200 transition-colors"
            title="Next Question"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      {currentQ ? (
        <motion.div
          key={currentQ.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="ios-glass p-6 sm:p-8 rounded-3xl space-y-6"
        >
          {/* Question Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 dark:border-white/10 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-400/25">
                {currentQ.capsTag}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  currentQ.difficulty === 'Easy'
                    ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                    : currentQ.difficulty === 'Medium'
                    ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300'
                }`}
              >
                {currentQ.difficulty}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300">
                Grade {currentQ.grade}
              </span>
              {currentQ.paperNumber && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-400/25">
                  Paper {currentQ.paperNumber}
                </span>
              )}
              {currentQ.topic && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100/70 dark:bg-cyan-500/15 text-indigo-800 dark:text-cyan-300">
                  {currentQ.topic}
                </span>
              )}
              {currentQ.subtopic && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300">
                  {currentQ.subtopic}
                </span>
              )}
            </div>

            <span className="font-extrabold text-xs text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/60 dark:border-indigo-400/25 px-2.5 py-1 rounded-xl">
              [{currentQ.marks} Marks]
            </span>
          </div>

          <div className="text-sm sm:text-base font-semibold text-stone-900 dark:text-white leading-relaxed whitespace-pre-line font-sans">
            {currentQ.questionText}
          </div>

          {currentQ.formulaReference && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 font-mono text-xs text-stone-700 dark:text-cyan-300">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
              <span>Reference: {currentQ.formulaReference}</span>
            </div>
          )}

          {/* Answer Interaction */}
          <div className="space-y-3 pt-2">
            {currentQ.questionType === 'multiple_choice' ? (
              <div className="space-y-2.5">
                {currentQ.options?.map((opt, oidx) => {
                  let borderClass =
                    'border-stone-200 dark:border-white/10 hover:border-indigo-400 dark:hover:border-indigo-400/60 bg-stone-50/50 dark:bg-white/[0.03] text-stone-800 dark:text-zinc-200';

                  if (hasSubmitted) {
                    if (oidx === currentQ.correctAnswer) {
                      borderClass =
                        'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-200 font-bold';
                    } else if (selectedOption === oidx) {
                      borderClass =
                        'border-rose-500 bg-rose-50/80 dark:bg-rose-500/15 text-rose-950 dark:text-rose-200';
                    } else {
                      borderClass =
                        'border-stone-200 dark:border-white/10 opacity-50 bg-stone-50 dark:bg-white/[0.02] text-stone-500 dark:text-zinc-500';
                    }
                  } else if (selectedOption === oidx) {
                    borderClass =
                      'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-500/20 font-bold text-indigo-950 dark:text-white';
                  }

                  return (
                    <button
                      key={oidx}
                      onClick={() => handleSelectOption(oidx)}
                      disabled={hasSubmitted}
                      className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-3 ${borderClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-stone-200/80 dark:bg-white/10 text-stone-800 dark:text-white font-bold flex items-center justify-center shrink-0 text-xs">
                          {String.fromCharCode(65 + oidx)}
                        </span>
                        <span className="mt-0.5">{opt}</span>
                      </div>

                      {hasSubmitted && oidx === currentQ.correctAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      {hasSubmitted && selectedOption === oidx && oidx !== currentQ.correctAnswer && (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-stone-700 dark:text-zinc-300">
                    Your Working & Final Answer:
                  </label>
                  <span className="text-[11px] text-stone-400 dark:text-zinc-500">
                    Include intermediate calculations and reasoning
                  </span>
                </div>
                <textarea
                  rows={3}
                  disabled={hasSubmitted}
                  placeholder="Enter your solution, calculations, or steps (e.g. Factor out common factor 2x, apply zero product property...)"
                  value={shortAnswerInput}
                  onChange={(e) => setShortAnswerInput(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.04] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          {/* Verification Feedback Banner */}
          {hasSubmitted && !aiMarkingResult && (
            <div
              className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/30 text-emerald-950 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-400/30 text-rose-950 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
                <span>
                  {isCorrect
                    ? `Correct! Full +${currentQ.marks} marks awarded.`
                    : `Incorrect. Review the official CAPS memorandum below to understand the step.`}
                </span>
              </div>
              <button
                onClick={() => setShowMemo(true)}
                className="font-extrabold underline text-indigo-700 dark:text-cyan-300 shrink-0"
              >
                View Marking Rubric
              </button>
            </div>
          )}

          {/* AI Marking Result */}
          {aiMarkingResult && (
            <div className="ios-glass p-5 sm:p-6 rounded-3xl bg-purple-50/60 dark:bg-violet-500/10 border border-purple-200 dark:border-violet-400/30 text-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 dark:border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <GlassyIcon icon={Sparkles} tone="violet" size="sm" />
                  <div>
                    <h4 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                      AI Examiner Mark & Rubric Evaluation
                    </h4>
                    <p className="text-[11px] text-purple-700 dark:text-violet-300 font-semibold">
                      Evaluated against the South African CAPS memorandum criteria
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1.5 rounded-xl bg-purple-900 dark:bg-violet-600 text-white font-mono font-black text-xs tabular-nums">
                  Score: {aiMarkingResult.awardedMarks} / {aiMarkingResult.totalMarks} Marks (
                  {Math.round((aiMarkingResult.awardedMarks / aiMarkingResult.totalMarks) * 100)}%)
                </span>
              </div>

              <div className="space-y-1">
                <span className="font-bold text-stone-900 dark:text-white">Examiner Evaluation:</span>
                <p className="text-stone-700 dark:text-zinc-200 leading-relaxed bg-white/80 dark:bg-black/40 p-3 rounded-xl border border-purple-100 dark:border-white/10">
                  {aiMarkingResult.feedback}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {aiMarkingResult.strengths && aiMarkingResult.strengths.length > 0 && (
                  <div className="p-3 bg-emerald-50/80 dark:bg-emerald-500/10 rounded-2xl border border-emerald-200 dark:border-emerald-400/25 space-y-1">
                    <span className="font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Key Strengths Demonstrated:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-emerald-900 dark:text-emerald-100/80 font-medium">
                      {aiMarkingResult.strengths.map((st, sidx) => (
                        <li key={sidx}>{st}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiMarkingResult.improvements && aiMarkingResult.improvements.length > 0 && (
                  <div className="p-3 bg-amber-50/80 dark:bg-amber-500/10 rounded-2xl border border-amber-200 dark:border-amber-400/25 space-y-1">
                    <span className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      Areas for Improvement:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-amber-900 dark:text-amber-100/80 font-medium">
                      {aiMarkingResult.improvements.map((imp, iidx) => (
                        <li key={iidx}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <p className="text-[10px] text-stone-500 dark:text-zinc-400 italic pt-1">
                * Note: AI marking provides formative educational feedback aligned with CAPS rubrics.
              </p>
            </div>
          )}

          {/* Action Control Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200/80 dark:border-white/10">
            <div className="flex items-center gap-2 flex-wrap">
              {!hasSubmitted ? (
                <>
                  <button
                    disabled={
                      isAiMarking ||
                      (currentQ.questionType === 'multiple_choice'
                        ? selectedOption === null
                        : !shortAnswerInput.trim())
                    }
                    onClick={handleSubmit}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    Check Quick Answer
                  </button>

                  <button
                    disabled={
                      isAiMarking ||
                      (currentQ.questionType === 'multiple_choice'
                        ? selectedOption === null
                        : !shortAnswerInput.trim())
                    }
                    onClick={handleAiMark}
                    className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
                  >
                    {isAiMarking ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Examiner Marking...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Mark with AI Examiner</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {currentQ.hints && currentQ.hints.length > 0 && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-400/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              )}

              <button
                onClick={() => setShowMemo(!showMemo)}
                className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] text-stone-800 dark:text-zinc-200 border border-stone-200/70 dark:border-white/10 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <FileCheck className="w-3.5 h-3.5 text-stone-600 dark:text-zinc-300" />
                <span>{showMemo ? 'Hide Rubric' : 'Marking Rubric'}</span>
              </button>
            </div>

            <button
              onClick={() => {
                onNavigate('tutor');
                if (onAskAIAboutQuestion) {
                  onAskAIAboutQuestion(currentQ.questionText, activeSubject.name);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-cyan-300 border border-indigo-200/60 dark:border-indigo-400/25 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Ask AI Tutor to Explain</span>
            </button>
          </div>

          {/* Expandable Socratic Hint Box */}
          {showHint && currentQ.hints && (
            <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-400/30 text-xs text-amber-950 dark:text-amber-100">
              <div className="flex items-center gap-2 font-bold mb-1 text-amber-900 dark:text-amber-200">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Socratic Clue (Think about this):</span>
              </div>
              <ul className="list-disc list-inside space-y-1 mt-1 font-medium">
                {currentQ.hints.map((h, hidx) => (
                  <li key={hidx}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Expandable Step-by-Step Marking Rubric Box */}
          {showMemo && (
            <div className="p-5 rounded-2xl bg-stone-50 dark:bg-black/50 border border-stone-200 dark:border-white/10 text-xs text-stone-800 dark:text-zinc-200 space-y-2">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-white/10 pb-2">
                <span className="font-extrabold text-stone-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                  <span>Official CAPS Marking Memorandum Solution</span>
                </span>
                <span className="font-mono text-indigo-600 dark:text-cyan-300 font-bold">Total: {currentQ.marks} Marks</span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-stone-700 dark:text-zinc-300 font-sans mt-2">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="ios-glass p-12 sm:p-16 rounded-3xl text-center max-w-lg mx-auto my-6 space-y-4">
          <GlassyIcon icon={HelpCircle} tone="amber" size="xl" className="mx-auto" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-extrabold text-stone-900 dark:text-white">
              No matching questions found
            </h3>
            <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
              Try adjusting your filters to view more CAPS curriculum questions.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={() => {
                setFilterDifficulty('all');
                setTopicFilter(undefined);
                onClearFilter?.();
                setCurrentIndex(0);
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-transform active:scale-95 inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
