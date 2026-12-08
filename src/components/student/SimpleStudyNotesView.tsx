import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { GradeLevel } from '../../types';
import {
  Sparkles,
  Award,
  CheckCircle2,
  AlertTriangle,
  Info,
  BookOpen,
  Share2,
  Star,
  Check,
  Clock,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import {
  RichSubtopicContent,
  getSubtopicContent,
} from '../../data/simpleStudyNotesData';
import { getSubjectUnitsForGrade } from '../../data/atpCurriculumData';
import { EulerRealNumbersDiagram } from './EulerRealNumbersDiagram';
import { MidpointTheoremDiagram } from './MidpointTheoremDiagram';

interface SimpleStudyNotesViewProps {
  onNavigate: (view: string) => void;
  onTakeQuiz?: (quizTopic: string) => void;
  onAskAI?: (prompt: string, contextSubject: string) => void;
  initialPaper?: 1 | 2;
  initialTopicId?: string;
  initialSubtopicId?: string;
}

// Target keywords for subtle scholarly highlighting in study notes
const KEYWORDS_TO_HIGHLIGHT = [
  'midpoint theorem',
  'mid-point theorem',
  'midpoints',
  'midpoint',
  'converse of the midpoint theorem',
  'converse',
  'parallel to the third side',
  'parallel',
  'half the length',
  'half as long',
  'triangle',
  'triangles',
  'euclidean geometry',
  'real number system',
  'real numbers',
  'non-real numbers',
  'non-real',
  'rational numbers',
  'rational number',
  'irrational numbers',
  'irrational number',
  'repeating pattern',
  'recurring decimals',
  'terminating decimals',
  'natural numbers',
  'whole numbers',
  'integers',
  'ratio of two integers',
  'surds',
  'CAPS',
  'marking guidelines',
  'quadratic sequence',
  'second difference',
  'first difference',
  'general term',
  'cyclic quadrilateral',
  'subtended by the same arc',
  'opposite angles',
  'tangent',
  'radius',
  'momentum',
  'isolated system',
  'conservation of linear momentum',
  'elastic collision',
  'inelastic collision',
  'dna replication',
  'semi-conservative',
  'transcription',
  'translation',
  'mrna',
  'trna',
  'anticodon',
  'codon',
  'first principles',
  'power rule',
  'derivative',
  'tangent line',
  'rate of change',
];

// Highlight component for paragraphs with optimized typography and line height
const HighlightedParagraph: React.FC<{ text: string }> = ({ text }) => {
  const regex = useMemo(() => {
    const escaped = KEYWORDS_TO_HIGHLIGHT.map((k) =>
      k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );
    return new RegExp(`(${escaped.join('|')})`, 'gi');
  }, []);

  const parts = text.split(regex);

  return (
    <p className="text-stone-700 text-sm sm:text-base leading-relaxed sm:leading-7 mb-4 last:mb-0">
      {parts.map((part, i) => {
        const isMatch = KEYWORDS_TO_HIGHLIGHT.some(
          (k) => k.toLowerCase() === part.toLowerCase()
        );
        if (isMatch) {
          return (
            <mark
              key={i}
              className="bg-amber-100/90 text-stone-900 font-semibold px-1.5 py-0.5 rounded border border-amber-200/50 shadow-2xs"
            >
              {part}
            </mark>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
};

// Specialized Callout Card Component
// Important = Amber accents, Note = Blue accents, Definition = Green accents
interface NoteCalloutCardProps {
  type: 'important' | 'note' | 'definition';
  title?: string;
  content: string;
}

const NoteCalloutCard: React.FC<NoteCalloutCardProps> = ({ type, title, content }) => {
  if (type === 'important') {
    return (
      <div className="rounded-2xl border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50/70 p-5 sm:p-6 mb-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2 font-black text-amber-900 text-xs sm:text-sm uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
            <span>{title || 'Important Notice'}</span>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
            Important
          </span>
        </div>
        <p className="text-stone-800 text-sm sm:text-base leading-relaxed sm:leading-7 font-normal">
          {content}
        </p>
      </div>
    );
  }

  if (type === 'definition') {
    return (
      <div className="rounded-2xl border border-emerald-200 border-l-4 border-l-emerald-500 bg-emerald-50/70 p-5 sm:p-6 mb-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2 font-black text-emerald-900 text-xs sm:text-sm uppercase tracking-wider">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
            <span>{title || 'Key Definition'}</span>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
            Definition
          </span>
        </div>
        <p className="text-stone-800 text-sm sm:text-base leading-relaxed sm:leading-7 font-normal">
          {content}
        </p>
      </div>
    );
  }

  // Default: 'note' -> Blue accents
  return (
    <div className="rounded-2xl border border-blue-200 border-l-4 border-l-blue-500 bg-blue-50/70 p-5 sm:p-6 mb-6 shadow-xs">
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 font-black text-blue-900 text-xs sm:text-sm uppercase tracking-wider">
          <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
          <span>{title || 'Curriculum Note'}</span>
        </div>
        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 shrink-0">
          Note
        </span>
      </div>
      <p className="text-stone-800 text-sm sm:text-base leading-relaxed sm:leading-7 font-normal">
        {content}
      </p>
    </div>
  );
};

export const SimpleStudyNotesView: React.FC<SimpleStudyNotesViewProps> = ({
  onNavigate,
  onTakeQuiz,
  onAskAI,
  initialPaper = 1,
  initialTopicId,
  initialSubtopicId,
}) => {
  const {
    selectedGrade,
    setSelectedGrade,
    selectedSubjectId,
    selectedTopicId,
    setSelectedTopicId,
    selectedSubtopicId,
    setSelectedSubtopicId,
    selectedPaperNumber,
    setSelectedPaperNumber,
    notesDrawerLevel,
    setNotesDrawerLevel,
    isNotesDrawerCollapsed,
    setIsNotesDrawerCollapsed,
  } = useStudy();

  const [rated, setRated] = useState(false);
  const [shared, setShared] = useState(false);

  // Active Subject Units metadata for active grade
  const currentSubjectData = useMemo(() => {
    return getSubjectUnitsForGrade(selectedSubjectId, selectedGrade);
  }, [selectedSubjectId, selectedGrade]);

  // Synchronize topic and subtopic when switching subjects, and reset scroll to top
  useEffect(() => {
    const subjectData = getSubjectUnitsForGrade(selectedSubjectId, selectedGrade);
    const firstPaper = subjectData.units.paper1;
    if (firstPaper && firstPaper.topics.length > 0) {
      const firstTopic = firstPaper.topics[0];
      setSelectedTopicId(firstTopic.id);
      setSelectedPaperNumber(1);
      if (firstTopic.subtopics.length > 0) {
        setSelectedSubtopicId(firstTopic.subtopics[0].id);
      }
    }

    // Reset scroll position
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubjectId, selectedGrade]);

  // When subtopic changes, scroll smoothly to top
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubtopicId]);

  // Active Subtopic Content with grade awareness
  const noteContent: RichSubtopicContent = useMemo(() => {
    const topicId = selectedTopicId || 'alg_exp';
    const subtopicId = selectedSubtopicId || 'real_rational_irrational';
    return getSubtopicContent(selectedSubjectId, topicId, subtopicId, selectedGrade);
  }, [selectedSubjectId, selectedTopicId, selectedSubtopicId, selectedGrade]);

  // Handle CTA: Take Quiz
  const handleTakeQuizAction = () => {
    const quizTopic = noteContent?.quizTopicName || 'Core Topic Quiz';
    if (onTakeQuiz) {
      onTakeQuiz(quizTopic);
    } else {
      onNavigate('quizzes');
    }
  };

  // Handle CTA: + Ask AI
  const handleAskAIAction = () => {
    const prompt = `I am studying "${noteContent.subtopicTitle}" in Grade ${selectedGrade} CAPS ${noteContent.subjectName} (${noteContent.topicTitle}). Can you explain the core exam concepts, common traps, and provide a practice problem with step-by-step solution?`;
    if (onAskAI) {
      onAskAI(prompt, noteContent.subjectName);
    } else {
      onNavigate('tutor');
    }
  };

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto space-y-6">
      {/* ------------------------------------------------------------- */}
      {/* TOP HEADER: Breadcrumbs, Grade Switcher, & Action Bar         */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Collapsed Pill OR Breadcrumbs & Title */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {isNotesDrawerCollapsed ? (
              <button
                onClick={() => setIsNotesDrawerCollapsed(false)}
                className="inline-flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 rounded-full px-4 py-1.5 text-xs font-bold transition-all group"
                title="Click to open topics drawer"
              >
                <span>{noteContent.subtopicTitle}</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-600 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider flex-wrap">
                <button
                  onClick={() => setNotesDrawerLevel('subjects')}
                  className="hover:text-indigo-600 transition-colors flex items-center gap-1"
                >
                  <span>{noteContent.subjectName}</span>
                </button>
                <span className="text-stone-300">›</span>
                <span>Paper {noteContent.paperNumber}</span>
                <span className="text-stone-300">›</span>
                <span className="text-stone-800">{noteContent.topicTitle}</span>
              </div>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
            {noteContent.subtopicTitle}
          </h1>

          <div className="flex items-center gap-3 text-xs text-stone-500 pt-0.5 flex-wrap">
            {/* Grade Switcher in Header */}
            <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200">
              {([10, 11, 12] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`px-2.5 py-0.5 text-xs font-bold rounded-md transition-all ${
                    selectedGrade === g
                      ? 'bg-white text-indigo-700 shadow-2xs font-extrabold'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Grade {g}
                </button>
              ))}
            </div>

            <span className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>CAPS ATP Aligned</span>
            </span>

            <span className="flex items-center gap-1.5 font-medium text-stone-500">
              <Clock className="w-3.5 h-3.5 text-stone-400" />
              <span>12 min read</span>
            </span>
          </div>
        </div>

        {/* Right: Primary CTAs ([ Take Quiz ] and [ + Ask AI ]) */}
        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          {/* Take Quiz Primary CTA */}
          <button
            onClick={handleTakeQuizAction}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xs flex items-center gap-2 transition-transform active:scale-95"
          >
            <Award className="w-4 h-4" />
            <span>Take Quiz</span>
          </button>

          {/* + Ask AI CTA */}
          <button
            onClick={handleAskAIAction}
            className="px-3.5 py-2.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-indigo-700 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>+ Ask AI</span>
          </button>

          {/* Rating & Share icons */}
          <div className="flex items-center gap-1 pl-2 border-l border-stone-200">
            <button
              onClick={() => setRated((prev) => !prev)}
              className={`p-2 rounded-lg hover:bg-stone-100 transition-colors ${
                rated ? 'text-amber-500' : 'text-stone-400 hover:text-stone-700'
              }`}
              title="Bookmark note"
            >
              <Star className="w-4 h-4" fill={rated ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={() => {
                setShared(true);
                setTimeout(() => setShared(false), 2000);
              }}
              className={`p-2 rounded-lg hover:bg-stone-100 transition-colors ${
                shared ? 'text-emerald-600' : 'text-stone-400 hover:text-stone-700'
              }`}
              title="Share note"
            >
              {shared ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* QUICK IN-PAGE NAVIGATION STRIP                                */}
      {/* ------------------------------------------------------------- */}
      {noteContent.sections && noteContent.sections.length > 1 && (
        <div className="bg-white border border-stone-200 rounded-xl px-4 py-3 flex items-center gap-2 overflow-x-auto text-xs font-bold text-stone-600 select-none shadow-xs">
          <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 shrink-0">
            Sections:
          </span>
          {noteContent.sections.map((sec, idx) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3 py-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 text-stone-700 hover:text-stone-900 border border-stone-200 shrink-0 transition-colors"
            >
              {idx + 1}. {sec.heading.split(':')[0]}
            </a>
          ))}
          <a
            href="#key-points"
            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 shrink-0 transition-colors font-extrabold"
          >
            Key Points
          </a>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MAIN NOTE CONTENT CARD                                        */}
      {/* ------------------------------------------------------------- */}
      <motion.article
        key={`note-card-${selectedSubjectId}-${selectedGrade}-${noteContent.subtopicId}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 lg:p-10 shadow-xs text-stone-800"
      >
        {/* Main Note Title & CAPS Accent Underline */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              Grade {selectedGrade} • {noteContent.subjectName}
            </span>
            <span className="text-[11px] font-semibold text-stone-400">
              Paper {noteContent.paperNumber}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 tracking-tight leading-tight mb-3">
            {noteContent.subtopicTitle}
          </h1>
          <div className="h-1 bg-indigo-600 w-24 sm:w-32 rounded-full" />
        </div>

        {/* Intro Callout Container (Note Box with Blue Accents) */}
        {noteContent.introCallout && (
          <div className="rounded-2xl border border-blue-200 border-l-4 border-l-blue-500 bg-blue-50/70 p-5 sm:p-6 mb-8 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2 font-black text-blue-900 text-xs sm:text-sm uppercase tracking-wider">
                <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
                <span>{noteContent.introCallout.title || 'Curriculum Overview'}</span>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 shrink-0">
                Note
              </span>
            </div>
            <p className="text-stone-800 text-sm sm:text-base leading-relaxed sm:leading-7 font-normal">
              {noteContent.introCallout.content}
            </p>
          </div>
        )}

        {/* Content Sections */}
        <div className="space-y-10">
          {noteContent.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <div className="mb-4">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight inline-block pb-1.5 border-b-2 border-indigo-600">
                  {section.heading}
                </h2>
              </div>

              {/* Paragraphs with Optimized Typography, Line Height & Margins */}
              <div className="mb-6">
                {section.paragraphs.map((p, idx) => (
                  <HighlightedParagraph key={idx} text={p} />
                ))}
              </div>

              {/* Diagram Blocks (Interactive SVG Diagrams) */}
              {section.diagramType === 'euler_real_numbers' && (
                <div className="mb-6 border border-stone-200 rounded-2xl bg-stone-50/50 p-5 sm:p-6 shadow-xs">
                  <EulerRealNumbersDiagram />
                </div>
              )}

              {section.diagramType === 'midpoint_theorem_triangle' && (
                <div className="mb-6 border border-stone-200 rounded-2xl bg-stone-50/50 p-5 sm:p-6 shadow-xs">
                  <MidpointTheoremDiagram />
                </div>
              )}

              {/* Math Blocks */}
              {section.mathBlocks && section.mathBlocks.length > 0 && (
                <div className="bg-stone-900 text-indigo-300 border border-stone-800 p-5 rounded-2xl font-mono text-xs sm:text-sm leading-relaxed space-y-2 mb-6 shadow-xs overflow-x-auto">
                  {section.mathBlocks.map((block, idx) => (
                    <div key={idx} className="tracking-wide">
                      {block}
                    </div>
                  ))}
                </div>
              )}

              {/* Callout Containers Styled with Purposeful Accents */}
              {/* Important = Amber accents, Note = Blue accents, Definition = Green accents */}
              {section.callouts?.map((callout, idx) => (
                <NoteCalloutCard
                  key={idx}
                  type={callout.type}
                  title={callout.title}
                  content={callout.content}
                />
              ))}

              {/* Worked Examples: Step-by-Step Containers */}
              {section.workedExamples?.map((example, eIdx) => (
                <div
                  key={eIdx}
                  className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 sm:p-6 space-y-4 mb-6 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                    <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-stone-800">
                      {example.title}
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                      CAPS Worked Example
                    </span>
                  </div>

                  <div className="bg-white p-4 rounded-xl border border-stone-200 text-xs sm:text-sm text-stone-800 shadow-2xs">
                    <span className="text-stone-500 uppercase tracking-wider text-[10px] font-bold block mb-1.5">
                      Problem Statement:
                    </span>
                    <p className="font-semibold text-stone-900 leading-relaxed">
                      {example.problem}
                    </p>
                  </div>

                  {/* Step-by-Step Breakdown */}
                  <div className="space-y-3 pt-1">
                    {example.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        className="bg-white p-4 rounded-xl border border-stone-200 text-xs sm:text-sm space-y-2 shadow-2xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-indigo-600 text-white font-black text-[10px] sm:text-xs flex items-center justify-center shrink-0">
                            {step.stepNumber}
                          </span>
                          <span className="font-bold text-stone-800 leading-snug">
                            {step.explanation}
                          </span>
                        </div>
                        {step.mathExpression && (
                          <div className="font-mono text-xs sm:text-sm font-bold text-indigo-700 bg-indigo-50/70 px-3.5 py-2 rounded-lg border border-indigo-100 mt-2">
                            {step.mathExpression}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {example.conclusion && (
                    <div className="pt-2.5 border-t border-stone-200 text-xs sm:text-sm font-bold text-emerald-700 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{example.conclusion}</span>
                    </div>
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>

        {/* ------------------------------------------------------------- */}
        {/* KEY POINTS BOX: Summary Bullet List + Trailing [ Take Quiz ]  */}
        {/* ------------------------------------------------------------- */}
        <div
          id="key-points"
          className="rounded-3xl border border-emerald-200 border-l-4 border-l-emerald-500 bg-emerald-50/70 p-6 sm:p-8 shadow-xs space-y-5 scroll-mt-24 mt-10 mb-8 text-emerald-950"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs font-black shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-emerald-900 uppercase tracking-tight">
                  Key Points & Exam Takeaways
                </h3>
                <p className="text-xs text-emerald-700 font-medium">
                  Review these core CAPS exam takeaways before writing your assessments
                </p>
              </div>
            </div>

            {/* Trailing [ Take Quiz ] CTA Button */}
            <button
              onClick={handleTakeQuizAction}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xs transition-transform active:scale-95 flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Take Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <ul className="space-y-3 pt-2 text-sm sm:text-base font-medium text-stone-700 leading-relaxed sm:leading-7">
            {noteContent.keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mt-2.5 shrink-0 shadow-xs" />
                <span className="flex-1">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Banner */}
        <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-stone-500 font-medium">
            Ready to test your comprehension on this subtopic?
          </div>
          <button
            onClick={handleTakeQuizAction}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider shadow-xs transition-transform active:scale-95 flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            <span>Take Quiz Now</span>
          </button>
        </div>
      </motion.article>
    </div>
  );
};
