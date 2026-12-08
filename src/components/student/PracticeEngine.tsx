import React, { useState, useEffect, useMemo } from 'react';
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
  ArrowLeft,
  Filter,
  RefreshCw,
  BookOpen,
  Award,
  Loader2,
  AlertCircle,
  Layers,
  X,
} from 'lucide-react';
import { QuestionDifficulty, QuestionType, GradeLevel } from '../../types';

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
  const [filterType, setFilterType] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);

  // Sync initialFilter prop if it updates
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

  // Active answer state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [shortAnswerInput, setShortAnswerInput] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showMemo, setShowMemo] = useState(false);

  // AI Marking state
  const [isAiMarking, setIsAiMarking] = useState(false);
  const [aiMarkingResult, setAiMarkingResult] = useState<MarkingResponse | null>(null);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      // If a topic practice filter is active, enforce all criteria strictly
      if (topicFilter) {
        if (topicFilter.grade !== undefined && q.grade !== topicFilter.grade) {
          return false;
        }
        if (topicFilter.subjectId && q.subjectId !== topicFilter.subjectId) {
          return false;
        }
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
        if (topicFilter.topicId && q.topicId !== topicFilter.topicId) {
          return false;
        }
        if (topicFilter.subtopic) {
          if (!q.subtopic || q.subtopic.toLowerCase() !== topicFilter.subtopic.toLowerCase()) {
            return false;
          }
        }
      } else {
        // Normal mode: filter by selectedSubjectId
        const matchesSubject = selectedSubjectId ? q.subjectId === selectedSubjectId : true;
        if (!matchesSubject) return false;
      }

      const matchesDifficulty = filterDifficulty === 'all' || q.difficulty === filterDifficulty;
      const matchesType = filterType === 'all' || q.questionType === filterType;
      return matchesDifficulty && matchesType;
    });
  }, [questions, topicFilter, selectedSubjectId, filterDifficulty, filterType]);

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
        ? (selectedOption !== null && currentQ.options ? currentQ.options[selectedOption] : 'No option selected')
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
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            CAPS Question Bank
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Adaptive Practice Engine</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Test yourself with step-by-step marking rubrics, immediate hints, and CAPS cognitive level standards.
          </p>
        </div>

        {/* Subject Filter Pills */}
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
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Practice Filter Active Banner */}
      {topicFilter && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap font-bold text-indigo-950">
                <span className="uppercase text-[10px] tracking-wider text-indigo-600 font-extrabold">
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
                    <span className="text-indigo-700 underline underline-offset-2">
                      {topicFilter.topic}
                    </span>
                  </>
                )}
                {topicFilter.subtopic && (
                  <>
                    <span>•</span>
                    <span className="text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md font-semibold">
                      {topicFilter.subtopic}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-indigo-700/80 mt-0.5">
                Practice bank restricted strictly to this topic. Showing{' '}
                {filteredQuestions.length} practice question
                {filteredQuestions.length === 1 ? '' : 's'}.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setTopicFilter(undefined);
              onClearFilter?.();
            }}
            className="self-start sm:self-center px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100/50 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-2xs"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Topic Filter</span>
          </button>
        </div>
      )}

      {/* Filter bar */}
      <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-stone-400" />
          <span className="font-bold text-stone-700">Difficulty:</span>
          {['all', 'Easy', 'Medium', 'Hard', 'Challenging'].map((d) => (
            <button
              key={d}
              onClick={() => {
                setFilterDifficulty(d);
                setCurrentIndex(0);
              }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                filterDifficulty === d
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {d === 'all' ? 'All Levels' : d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-stone-500">
          <span>
            Question {filteredQuestions.length > 0 ? currentIndex + 1 : 0} of {filteredQuestions.length}
          </span>
          <button
            onClick={handleNext}
            className="p-1 rounded-lg hover:bg-stone-100 text-stone-700"
            title="Next Question"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Question Card */}
      {currentQ ? (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
          {/* Question Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                {currentQ.capsTag}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  currentQ.difficulty === 'Easy'
                    ? 'bg-emerald-100 text-emerald-800'
                    : currentQ.difficulty === 'Medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {currentQ.difficulty}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                Grade {currentQ.grade}
              </span>
              {currentQ.paperNumber && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                  Paper {currentQ.paperNumber}
                </span>
              )}
              {currentQ.topic && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100/70 text-indigo-800">
                  {currentQ.topic}
                </span>
              )}
              {currentQ.subtopic && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                  {currentQ.subtopic}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                [{currentQ.marks} Marks]
              </span>
            </div>
          </div>

          {/* Question Text */}
          <div className="text-sm sm:text-base font-semibold text-stone-900 leading-relaxed whitespace-pre-line font-sans">
            {currentQ.questionText}
          </div>

          {/* Formula Reference Tag if any */}
          {currentQ.formulaReference && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-50 border border-stone-200 font-mono text-xs text-stone-700">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Reference: {currentQ.formulaReference}</span>
            </div>
          )}

          {/* Answer Interaction */}
          <div className="space-y-3 pt-2">
            {currentQ.questionType === 'multiple_choice' ? (
              <div className="space-y-2">
                {currentQ.options?.map((opt, oidx) => {
                  let borderClass = 'border-stone-200 hover:border-indigo-400 bg-stone-50/50';

                  if (hasSubmitted) {
                    if (oidx === currentQ.correctAnswer) {
                      borderClass = 'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-bold';
                    } else if (selectedOption === oidx) {
                      borderClass = 'border-rose-500 bg-rose-50/80 text-rose-950';
                    } else {
                      borderClass = 'border-stone-200 opacity-50 bg-stone-50';
                    }
                  } else if (selectedOption === oidx) {
                    borderClass = 'border-indigo-600 bg-indigo-50/80 font-bold text-indigo-950';
                  }

                  return (
                    <button
                      key={oidx}
                      onClick={() => handleSelectOption(oidx)}
                      disabled={hasSubmitted}
                      className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm transition-all flex items-start justify-between gap-3 ${borderClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-md bg-stone-200/80 text-stone-800 font-bold flex items-center justify-center shrink-0 text-xs">
                          {String.fromCharCode(65 + oidx)}
                        </span>
                        <span className="mt-0.5">{opt}</span>
                      </div>

                      {hasSubmitted && oidx === currentQ.correctAnswer && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      {hasSubmitted && selectedOption === oidx && oidx !== currentQ.correctAnswer && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-stone-700">Your Working & Final Answer:</label>
                  <span className="text-[11px] text-stone-400">Include intermediate calculations and reasoning</span>
                </div>
                <textarea
                  rows={3}
                  disabled={hasSubmitted}
                  placeholder="Enter your solution, calculations, or steps (e.g. Factor out common factor 2x, apply zero product property...)"
                  value={shortAnswerInput}
                  onChange={(e) => setShortAnswerInput(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>

          {/* Verification Feedback Banner */}
          {hasSubmitted && !aiMarkingResult && (
            <div
              className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>
                  {isCorrect
                    ? `Correct! Full +${currentQ.marks} marks awarded.`
                    : `Incorrect. Review the official CAPS memorandum below to understand the step.`}
                </span>
              </div>
              <button
                onClick={() => setShowMemo(true)}
                className="font-extrabold underline text-indigo-700 shrink-0"
              >
                View Marking Rubric
              </button>
            </div>
          )}

          {/* AI Marking Detailed Evaluation Result */}
          {aiMarkingResult && (
            <div className="p-5 sm:p-6 rounded-3xl bg-purple-50/60 border border-purple-200 text-xs space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-stone-900 text-sm">AI Examiner Mark & Rubric Evaluation</h4>
                    <p className="text-[11px] text-purple-700 font-semibold">
                      Evaluated against the South African CAPS memorandum criteria
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-purple-900 text-white font-mono font-black text-xs">
                    Score: {aiMarkingResult.awardedMarks} / {aiMarkingResult.totalMarks} Marks (
                    {Math.round((aiMarkingResult.awardedMarks / aiMarkingResult.totalMarks) * 100)}%)
                  </span>
                </div>
              </div>

              {/* Feedback text */}
              <div className="space-y-1">
                <span className="font-bold text-stone-900">Examiner Evaluation:</span>
                <p className="text-stone-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-purple-100">
                  {aiMarkingResult.feedback}
                </p>
              </div>

              {/* Strengths & Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {aiMarkingResult.strengths && aiMarkingResult.strengths.length > 0 && (
                  <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-1">
                    <span className="font-bold text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Key Strengths Demonstrated:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-emerald-900 font-medium">
                      {aiMarkingResult.strengths.map((st, sidx) => (
                        <li key={sidx}>{st}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiMarkingResult.improvements && aiMarkingResult.improvements.length > 0 && (
                  <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-1">
                    <span className="font-bold text-amber-950 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      Areas for Improvement:
                    </span>
                    <ul className="list-disc list-inside space-y-1 text-amber-900 font-medium">
                      {aiMarkingResult.improvements.map((imp, iidx) => (
                        <li key={iidx}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Non-infallibility disclaimer */}
              <p className="text-[10px] text-stone-500 italic pt-1">
                * Note: AI marking provides formative educational feedback aligned with CAPS rubrics. Always cross-verify final answers against formal teacher assessments and official memoranda.
              </p>
            </div>
          )}

          {/* Action Control Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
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
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition-all"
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
                    className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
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
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Socratic Hint Button */}
              {currentQ.hints && currentQ.hints.length > 0 && (
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                </button>
              )}

              {/* Toggle Memorandum */}
              <button
                onClick={() => setShowMemo(!showMemo)}
                className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <FileCheck className="w-3.5 h-3.5 text-stone-600" />
                <span>{showMemo ? 'Hide Rubric' : 'Marking Rubric'}</span>
              </button>
            </div>

            {/* AI Tutor Assistant Trigger */}
            <button
              onClick={() => {
                onNavigate('tutor');
                if (onAskAIAboutQuestion) {
                  onAskAIAboutQuestion(currentQ.questionText, activeSubject.name);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Ask AI Tutor to Explain</span>
            </button>
          </div>

          {/* Expandable Socratic Hint Box */}
          {showHint && currentQ.hints && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 animate-in fade-in">
              <div className="flex items-center gap-2 font-bold mb-1 text-amber-900">
                <Lightbulb className="w-4 h-4 text-amber-600" />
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
            <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-800 space-y-2 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="font-extrabold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-indigo-600" />
                  <span>Official CAPS Marking Memorandum Solution</span>
                </span>
                <span className="font-mono text-indigo-600 font-bold">Total: {currentQ.marks} Marks</span>
              </div>
              <p className="whitespace-pre-line leading-relaxed text-stone-700 font-sans mt-2">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-12 sm:p-16 rounded-3xl border border-stone-200 text-center shadow-xs max-w-lg mx-auto my-6 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mx-auto shadow-2xs">
            <HelpCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-stone-900">
              Oops! Nothing here!
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
              We couldn't find anything matching your filters. Try adjusting your filters to find what you're looking for.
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
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-transform active:scale-95 inline-flex items-center gap-2"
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
