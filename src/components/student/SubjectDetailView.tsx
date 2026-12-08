import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  HelpCircle,
  Timer,
  Scroll,
  Zap,
  Sparkles,
  Clock,
  Check,
} from 'lucide-react';
import { TermNumber } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING, IOS_SNAPPY } from '../common/MotionPrimitives';

interface SubjectDetailViewProps {
  subjectId: string;
  onBack: () => void;
  onNavigate: (view: string) => void;
}

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subjectId,
  onBack,
  onNavigate,
}) => {
  const { subjects, topics, setSelectedTopicId, setSelectedSubjectId } = useStudy();
  const { currentUser } = useAuth();

  const [selectedTerm, setSelectedTerm] = useState<TermNumber>(1);

  const subject = subjects.find((s) => s.id === subjectId) || subjects[0];
  const grade = currentUser.grade || 10;

  const subjectTopics = topics.filter(
    (t) => t.subjectId === subject.id && t.grade === grade
  );

  const termTopics = subjectTopics.filter((t) => t.term === selectedTerm);

  const handleOpenNotes = (topicId?: string) => {
    setSelectedSubjectId(subject.id);
    if (topicId) setSelectedTopicId(topicId);
    onNavigate('notes');
  };

  const handleOpenPractice = (topicId?: string) => {
    setSelectedSubjectId(subject.id);
    if (topicId) setSelectedTopicId(topicId);
    onNavigate('practice');
  };

  const handleOpenQuiz = (topicId?: string) => {
    setSelectedSubjectId(subject.id);
    if (topicId) setSelectedTopicId(topicId);
    onNavigate('quizzes');
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl ios-glass text-xs font-bold text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white transition-all"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Subjects Directory</span>
      </button>

      {/* Subject Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={IOS_SPRING}
        className="ios-glass-elevated p-6 sm:p-8 rounded-3xl relative overflow-hidden"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <GlassyIcon tone="indigo" size="lg" className="hidden sm:inline-flex mt-0.5">
              <BookOpen className="w-6 h-6" />
            </GlassyIcon>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                  Grade {grade} CAPS
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-zinc-300">
                  {subject.category}
                </span>
                <span className="font-mono text-xs font-bold text-slate-400 dark:text-zinc-500">
                  {subject.code}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {subject.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
                {subject.description}
              </p>
            </div>
          </div>

          {/* Quick subject action buttons */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('papers');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-2 transition-all"
            >
              <Scroll className="w-3.5 h-3.5 text-emerald-500" />
              <span>Past Papers</span>
            </button>
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('cheatsheets');
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-zinc-100 text-xs font-bold flex items-center gap-2 transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Formula Sheet</span>
            </button>
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('tutor');
              }}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_10px_24px_-6px_rgba(99,102,241,0.55)] transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Exam Structure Breakdown */}
        <div className="mt-6 pt-6 border-t border-slate-200/60 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {subject.paperStructure.paper1 && (
            <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 text-xs">
              <span className="font-extrabold text-slate-900 dark:text-white block mb-1">
                Paper 1
              </span>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                {subject.paperStructure.paper1}
              </p>
            </div>
          )}
          {subject.paperStructure.paper2 && (
            <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 text-xs">
              <span className="font-extrabold text-slate-900 dark:text-white block mb-1">
                Paper 2
              </span>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                {subject.paperStructure.paper2}
              </p>
            </div>
          )}
          {subject.paperStructure.paper3 && (
            <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 text-xs">
              <span className="font-extrabold text-slate-900 dark:text-white block mb-1">
                Paper 3
              </span>
              <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                {subject.paperStructure.paper3}
              </p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Term Navigation Tabs with sliding spring pill */}
      <div className="flex items-center gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3 overflow-x-auto">
        {([1, 2, 3, 4] as TermNumber[]).map((t) => {
          const active = selectedTerm === t;
          return (
            <button
              key={t}
              onClick={() => setSelectedTerm(t)}
              className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'text-white'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/[0.05]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="subjectTermPill"
                  transition={IOS_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)]"
                />
              )}
              <span className="relative z-10">Term {t} Syllabus</span>
            </button>
          );
        })}
      </div>

      {/* Topics for Selected Term */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
          Term {selectedTerm} CAPS Topics ({termTopics.length})
        </h3>

        {termTopics.length === 0 ? (
          <div className="ios-glass p-10 rounded-3xl text-center text-xs text-slate-500 dark:text-zinc-400">
            <GlassyIcon tone="indigo" size="lg" className="mx-auto mb-3" interactive={false}>
              <BookOpen className="w-6 h-6" />
            </GlassyIcon>
            <p className="font-bold text-slate-800 dark:text-white text-sm">
              No registered topics for Term {selectedTerm}
            </p>
            <p className="mt-1">Check Term 1 or Term 2 for available core topics and practice questions.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {termTopics.map((topic, idx) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...IOS_SPRING, delay: Math.min(idx * 0.04, 0.24) }}
                className="ios-glass p-5 sm:p-6 rounded-3xl hover:border-indigo-400/50 dark:hover:border-indigo-500/40 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-zinc-300">
                        {topic.capsReference || 'CAPS'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${
                          topic.difficulty === 'Easy' || topic.difficulty === 'Foundation'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                            : topic.difficulty === 'Medium' || topic.difficulty === 'Standard'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25'
                        }`}
                      >
                        {topic.difficulty}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {topic.estimatedHours} Hours
                      </span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                      {topic.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      {topic.summary || topic.description}
                    </p>

                    {/* Learning objectives */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topic.learningObjectives.map((obj, oidx) => (
                        <span
                          key={oidx}
                          className="inline-flex items-center gap-1 text-[10px] font-medium bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 px-2.5 py-1 rounded-lg border border-slate-200/70 dark:border-white/10"
                        >
                          <Check className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                          <span>{obj}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-stretch sm:w-36 gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenNotes(topic.id)}
                      className="flex-1 px-3 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/25 text-indigo-700 dark:text-indigo-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Revision Notes</span>
                    </button>
                    <button
                      onClick={() => handleOpenPractice(topic.id)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                      <span>Practice</span>
                    </button>
                    <button
                      onClick={() => handleOpenQuiz(topic.id)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-zinc-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Timer className="w-3.5 h-3.5 text-rose-500" />
                      <span>Quiz</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
