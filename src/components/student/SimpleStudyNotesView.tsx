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
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface SimpleStudyNotesViewProps {
  onNavigate: (view: string) => void;
  onTakeQuiz?: (quizTopic: string) => void;
  onAskAI?: (prompt: string, contextSubject: string) => void;
  initialPaper?: 1 | 2;
  initialTopicId?: string;
  initialSubtopicId?: string;
}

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

const HighlightedParagraph: React.FC<{ text: string }> = ({ text }) => {
  const regex = useMemo(() => {
    const escaped = KEYWORDS_TO_HIGHLIGHT.map((k) =>
      k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );
    return new RegExp(`(${escaped.join('|')})`, 'gi');
  }, []);

  const parts = text.split(regex);

  return (
    <p className="text-stone-700 dark:text-zinc-300 text-sm sm:text-base leading-relaxed sm:leading-7 mb-4 last:mb-0">
      {parts.map((part, i) => {
        const isMatch = KEYWORDS_TO_HIGHLIGHT.some(
          (k) => k.toLowerCase() === part.toLowerCase()
        );
        if (isMatch) {
          return (
            <mark
              key={i}
              className="bg-amber-100/90 dark:bg-amber-400/20 text-stone-900 dark:text-amber-200 font-semibold px-1.5 py-0.5 rounded-md border border-amber-200/60 dark:border-amber-400/30"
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

interface NoteCalloutCardProps {
  type: 'important' | 'note' | 'definition';
  title?: string;
  content: string;
}

const NoteCalloutCard: React.FC<NoteCalloutCardProps> = ({ type, title, content }) => {
  const config =
    type === 'important'
      ? {
          tone: 'amber' as const,
          icon: AlertTriangle,
          defaultTitle: 'Important Notice',
          badge: 'Important',
          surface:
            'border-amber-200 dark:border-amber-400/25 bg-amber-50/75 dark:bg-amber-500/[0.08]',
          heading: 'text-amber-900 dark:text-amber-200',
          tag: 'bg-amber-100 dark:bg-amber-400/20 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-400/30',
        }
      : type === 'definition'
      ? {
          tone: 'emerald' as const,
          icon: BookOpen,
          defaultTitle: 'Key Definition',
          badge: 'Definition',
          surface:
            'border-emerald-200 dark:border-emerald-400/25 bg-emerald-50/75 dark:bg-emerald-500/[0.08]',
          heading: 'text-emerald-900 dark:text-emerald-200',
          tag: 'bg-emerald-100 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-400/30',
        }
      : {
          tone: 'blue' as const,
          icon: Info,
          defaultTitle: 'Curriculum Note',
          badge: 'Note',
          surface:
            'border-blue-200 dark:border-cyan-400/25 bg-blue-50/75 dark:bg-cyan-500/[0.08]',
          heading: 'text-blue-900 dark:text-cyan-200',
          tag: 'bg-blue-100 dark:bg-cyan-400/20 text-blue-800 dark:text-cyan-200 border-blue-200 dark:border-cyan-400/30',
        };

  return (
    <div className={`ios-glass rounded-2xl border p-5 sm:p-6 mb-6 ${config.surface}`}>
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className={`flex items-center gap-2.5 font-black text-xs sm:text-sm uppercase tracking-wider ${config.heading}`}>
          <GlassyIcon icon={config.icon} tone={config.tone} size="sm" />
          <span>{title || config.defaultTitle}</span>
        </div>
        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border shrink-0 ${config.tag}`}>
          {config.badge}
        </span>
      </div>
      <p className="text-stone-800 dark:text-zinc-200 text-sm sm:text-base leading-relaxed sm:leading-7 font-normal">
        {content}
      </p>
    </div>
  );
};

export const SimpleStudyNotesView: React.FC<SimpleStudyNotesViewProps> = ({
  onNavigate,
  onTakeQuiz,
  onAskAI,
}) => {
  const {
    selectedGrade,
    setSelectedGrade,
    selectedSubjectId,
    selectedTopicId,
    setSelectedTopicId,
    selectedSubtopicId,
    setSelectedSubtopicId,
    setSelectedPaperNumber,
    setNotesDrawerLevel,
    isNotesDrawerCollapsed,
    setIsNotesDrawerCollapsed,
  } = useStudy();

  const [rated, setRated] = useState(false);
  const [shared, setShared] = useState(false);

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

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubjectId, selectedGrade]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [selectedSubtopicId]);

  const noteContent: RichSubtopicContent = useMemo(() => {
    const topicId = selectedTopicId || 'alg_exp';
    const subtopicId = selectedSubtopicId || 'real_rational_irrational';
    return getSubtopicContent(selectedSubjectId, topicId, subtopicId, selectedGrade);
  }, [selectedSubjectId, selectedTopicId, selectedSubtopicId, selectedGrade]);

  const handleTakeQuizAction = () => {
    const quizTopic = noteContent?.quizTopicName || 'Core Topic Quiz';
    if (onTakeQuiz) {
      onTakeQuiz(quizTopic);
    } else {
      onNavigate('quizzes');
    }
  };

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
      {/* TOP HEADER */}
      <div className="ios-glass rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {isNotesDrawerCollapsed ? (
              <button
                onClick={() => setIsNotesDrawerCollapsed(false)}
                className="inline-flex items-center gap-2 bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] text-stone-800 dark:text-white border border-stone-200 dark:border-white/15 rounded-xl px-4 py-1.5 text-xs font-bold transition-all group"
                title="Click to open topics drawer"
              >
                <span>{noteContent.subtopicTitle}</span>
                <ChevronRight className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500 dark:text-zinc-400 uppercase tracking-wider flex-wrap">
                <button
                  onClick={() => setNotesDrawerLevel('subjects')}
                  className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors flex items-center gap-1"
                >
                  <span>{noteContent.subjectName}</span>
                </button>
                <span className="text-stone-300 dark:text-zinc-600">›</span>
                <span>Paper {noteContent.paperNumber}</span>
                <span className="text-stone-300 dark:text-zinc-600">›</span>
                <span className="text-stone-800 dark:text-zinc-200">{noteContent.topicTitle}</span>
              </div>
            )}
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight">
            {noteContent.subtopicTitle}
          </h1>

          <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-zinc-400 pt-0.5 flex-wrap">
            <div className="flex items-center bg-stone-100 dark:bg-white/[0.06] p-1 rounded-xl border border-stone-200 dark:border-white/10">
              {([10, 11, 12] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGrade(g)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                    selectedGrade === g
                      ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-2xs font-extrabold'
                      : 'text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-white'
                  }`}
                >
                  Grade {g}
                </button>
              ))}
            </div>

            <span className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>CAPS ATP Aligned</span>
            </span>

            <span className="flex items-center gap-1.5 font-medium text-stone-500 dark:text-zinc-400">
              <Clock className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500" />
              <span>12 min read</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          <button
            onClick={handleTakeQuizAction}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-xs uppercase tracking-wider shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] flex items-center gap-2 transition-transform active:scale-95"
          >
            <Award className="w-4 h-4" />
            <span>Take Quiz</span>
          </button>

          <button
            onClick={handleAskAIAction}
            className="px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-white/[0.06] hover:bg-stone-100 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/15 text-indigo-700 dark:text-cyan-300 font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
            <span>+ Ask AI</span>
          </button>

          <div className="flex items-center gap-1 pl-2 border-l border-stone-200 dark:border-white/10">
            <button
              onClick={() => setRated((prev) => !prev)}
              className={`p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-white/[0.08] transition-colors ${
                rated ? 'text-amber-400' : 'text-stone-400 dark:text-zinc-500 hover:text-stone-700 dark:hover:text-white'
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
              className={`p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-white/[0.08] transition-colors ${
                shared ? 'text-emerald-400' : 'text-stone-400 dark:text-zinc-500 hover:text-stone-700 dark:hover:text-white'
              }`}
              title="Share note"
            >
              {shared ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* QUICK IN-PAGE NAVIGATION STRIP */}
      {noteContent.sections && noteContent.sections.length > 1 && (
        <div className="ios-glass rounded-2xl px-4 py-3 flex items-center gap-2 overflow-x-auto text-xs font-bold text-stone-600 dark:text-zinc-300 select-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 dark:text-zinc-500 shrink-0">
            Sections:
          </span>
          {noteContent.sections.map((sec, idx) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-stone-700 dark:text-zinc-200 hover:text-stone-900 dark:hover:text-white border border-stone-200 dark:border-white/10 shrink-0 transition-colors"
            >
              {idx + 1}. {sec.heading.split(':')[0]}
            </a>
          ))}
          <a
            href="#key-points"
            className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-400/30 shrink-0 transition-colors font-extrabold"
          >
            Key Points
          </a>
        </div>
      )}

      {/* MAIN NOTE CONTENT CARD */}
      <motion.article
        key={`note-card-${selectedSubjectId}-${selectedGrade}-${noteContent.subtopicId}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={IOS_SPRING}
        className="ios-glass rounded-3xl p-6 sm:p-8 lg:p-10 text-stone-800 dark:text-zinc-200"
      >
        {/* Main Note Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-400/30">
              Grade {selectedGrade} • {noteContent.subjectName}
            </span>
            <span className="text-[11px] font-semibold text-stone-400 dark:text-zinc-500">
              Paper {noteContent.paperNumber}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-black text-stone-900 dark:text-white tracking-tight leading-tight mb-3">
            {noteContent.subtopicTitle}
          </h1>
          <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 w-24 sm:w-36 rounded-full" />
        </div>

        {/* Intro Callout */}
        {noteContent.introCallout && (
          <NoteCalloutCard
            type="note"
            title={noteContent.introCallout.title || 'Curriculum Overview'}
            content={noteContent.introCallout.content}
          />
        )}

        {/* Content Sections */}
        <div className="space-y-10">
          {noteContent.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <div className="mb-4">
                <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900 dark:text-white tracking-tight inline-block pb-1.5 border-b-2 border-indigo-500">
                  {section.heading}
                </h2>
              </div>

              <div className="mb-6">
                {section.paragraphs.map((p, idx) => (
                  <HighlightedParagraph key={idx} text={p} />
                ))}
              </div>

              {section.diagramType === 'euler_real_numbers' && (
                <div className="mb-6 border border-stone-200 dark:border-white/10 rounded-2xl bg-stone-50/70 dark:bg-black/40 p-5 sm:p-6">
                  <EulerRealNumbersDiagram />
                </div>
              )}

              {section.diagramType === 'midpoint_theorem_triangle' && (
                <div className="mb-6 border border-stone-200 dark:border-white/10 rounded-2xl bg-stone-50/70 dark:bg-black/40 p-5 sm:p-6">
                  <MidpointTheoremDiagram />
                </div>
              )}

              {section.mathBlocks && section.mathBlocks.length > 0 && (
                <div className="bg-stone-950 dark:bg-black/70 text-cyan-300 border border-stone-800 dark:border-white/15 p-5 rounded-2xl font-mono text-xs sm:text-sm leading-relaxed space-y-2 mb-6 overflow-x-auto">
                  {section.mathBlocks.map((block, idx) => (
                    <div key={idx} className="tracking-wide">
                      {block}
                    </div>
                  ))}
                </div>
              )}

              {section.callouts?.map((callout, idx) => (
                <NoteCalloutCard
                  key={idx}
                  type={callout.type}
                  title={callout.title}
                  content={callout.content}
                />
              ))}

              {section.workedExamples?.map((example, eIdx) => (
                <div
                  key={eIdx}
                  className="rounded-2xl border border-stone-200 dark:border-white/10 bg-stone-50/70 dark:bg-white/[0.03] p-5 sm:p-6 space-y-4 mb-6"
                >
                  <div className="flex items-center justify-between border-b border-stone-200 dark:border-white/10 pb-3">
                    <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-stone-800 dark:text-white">
                      {example.title}
                    </span>
                    <span className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-400/30 px-2.5 py-0.5 rounded-lg">
                      CAPS Worked Example
                    </span>
                  </div>

                  <div className="bg-white dark:bg-black/50 p-4 rounded-xl border border-stone-200 dark:border-white/10 text-xs sm:text-sm text-stone-800 dark:text-zinc-200">
                    <span className="text-stone-500 dark:text-zinc-400 uppercase tracking-wider text-[10px] font-bold block mb-1.5">
                      Problem Statement:
                    </span>
                    <p className="font-semibold text-stone-900 dark:text-white leading-relaxed">
                      {example.problem}
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {example.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        className="bg-white dark:bg-white/[0.04] p-4 rounded-xl border border-stone-200 dark:border-white/10 text-xs sm:text-sm space-y-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-xs flex items-center justify-center shrink-0">
                            {step.stepNumber}
                          </span>
                          <span className="font-bold text-stone-800 dark:text-zinc-100 leading-snug">
                            {step.explanation}
                          </span>
                        </div>
                        {step.mathExpression && (
                          <div className="font-mono text-xs sm:text-sm font-bold text-indigo-700 dark:text-cyan-300 bg-indigo-50/70 dark:bg-indigo-500/15 px-3.5 py-2 rounded-lg border border-indigo-100 dark:border-indigo-400/25 mt-2">
                            {step.mathExpression}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {example.conclusion && (
                    <div className="pt-2.5 border-t border-stone-200 dark:border-white/10 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>{example.conclusion}</span>
                    </div>
                  )}
                </div>
              ))}
            </section>
          ))}
        </div>

        {/* KEY POINTS BOX */}
        <div
          id="key-points"
          className="ios-glass rounded-3xl border border-emerald-200 dark:border-emerald-400/25 bg-emerald-50/70 dark:bg-emerald-500/[0.08] p-6 sm:p-8 space-y-5 scroll-mt-24 mt-10 mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <GlassyIcon icon={CheckCircle2} tone="emerald" size="md" />
              <div>
                <h3 className="font-display text-base font-black text-emerald-900 dark:text-emerald-200 uppercase tracking-tight">
                  Key Points & Exam Takeaways
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300/80 font-medium">
                  Review these core CAPS exam takeaways before writing your assessments
                </p>
              </div>
            </div>

            <button
              onClick={handleTakeQuizAction}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-xs uppercase tracking-wider shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] transition-transform active:scale-95 flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Take Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <ul className="space-y-3 pt-2 text-sm sm:text-base font-medium text-stone-700 dark:text-zinc-200 leading-relaxed sm:leading-7">
            {noteContent.keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 mt-2.5 shrink-0" />
                <span className="flex-1">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Banner */}
        <div className="pt-6 border-t border-stone-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-stone-500 dark:text-zinc-400 font-medium">
            Ready to test your comprehension on this subtopic?
          </div>
          <button
            onClick={handleTakeQuizAction}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black text-xs uppercase tracking-wider shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)] transition-transform active:scale-95 flex items-center gap-2"
          >
            <Award className="w-4 h-4" />
            <span>Take Quiz Now</span>
          </button>
        </div>
      </motion.article>
    </div>
  );
};
