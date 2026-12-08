import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { motion } from 'motion/react';
import {
  FileText,
  Bookmark,
  CheckCircle,
  Sparkles,
  HelpCircle,
  Lightbulb,
  AlertOctagon,
  BookOpen,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface RevisionNotesViewProps {
  onNavigate: (view: string) => void;
  onAskAIAboutTopic?: (topic: string, subject: string) => void;
}

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  onNavigate,
  onAskAIAboutTopic,
}) => {
  const { notes, subjects, selectedSubjectId, setSelectedSubjectId, toggleNoteBookmark, markNoteCompleted } = useStudy();

  const [activeNoteId, setActiveNoteId] = useState<string>(() => {
    const matched = notes.find((n) => n.subjectId === selectedSubjectId);
    return matched ? matched.id : notes[0]?.id || '';
  });

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  const filteredNotes = notes.filter((n) =>
    selectedSubjectId ? n.subjectId === selectedSubjectId : true
  );

  const currentNote = notes.find((n) => n.id === activeNoteId) || filteredNotes[0] || notes[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <GlassyIcon tone="indigo" size="md">
            <BookOpen className="w-5 h-5" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              CAPS Revision Library
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white mt-0.5 tracking-tight">
              Curriculum Revision Notes
            </h1>
            <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
              Detailed theory, formulas, official exam tips, and common examiner traps for Grades 10–12.
            </p>
          </div>
        </div>

        {/* Subject Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {subjects.slice(0, 5).map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedSubjectId(s.id);
                const firstNote = notes.find((n) => n.subjectId === s.id);
                if (firstNote) setActiveNoteId(firstNote.id);
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-all ${
                selectedSubjectId === s.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)]'
                  : 'ios-glass text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-Panel Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Notes List Sidebar */}
        <div className="lg:col-span-4 ios-glass p-4 rounded-3xl space-y-2">
          <p className="text-[11px] font-bold text-slate-400 dark:text-zinc-500 uppercase tracking-wider px-2 mb-2">
            Available Notes ({filteredNotes.length})
          </p>
          <div className="space-y-1.5">
            {filteredNotes.map((note) => {
              const isSelected = currentNote?.id === note.id;
              return (
                <button
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`w-full p-3.5 rounded-2xl cursor-pointer text-left transition-all border ${
                    isSelected
                      ? 'bg-indigo-500/15 border-indigo-500/45 shadow-sm'
                      : 'border-transparent hover:bg-slate-900/5 dark:hover:bg-white/[0.04] text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900/5 dark:bg-white/10 text-slate-700 dark:text-zinc-300">
                      Gr {note.grade} • Term {note.term}
                    </span>
                    {note.isCompleted && (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <CheckCircle className="w-3 h-3" />
                        Done
                      </span>
                    )}
                  </div>
                  <h4
                    className={`text-xs font-bold ${
                      isSelected
                        ? 'text-indigo-950 dark:text-indigo-200'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {note.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 line-clamp-1">
                    {note.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Note Detail Reader */}
        <motion.div
          key={currentNote?.id || 'empty'}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={IOS_SPRING}
          className="lg:col-span-8 ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-6"
        >
          {currentNote ? (
            <>
              {/* Note Header */}
              <div className="border-b border-slate-200/70 dark:border-white/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                      Grade {currentNote.grade} CAPS
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-zinc-300">
                      Term {currentNote.term}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleNoteBookmark(currentNote.id)}
                      className={`p-2 rounded-xl border transition-colors ${
                        currentNote.isBookmarked
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                          : 'border-slate-200/80 dark:border-white/10 text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                      title="Bookmark note"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => markNoteCompleted(currentNote.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        currentNote.isCompleted
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-zinc-200 hover:bg-slate-900/5 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{currentNote.isCompleted ? 'Completed' : 'Mark Done'}</span>
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('tutor');
                        if (onAskAIAboutTopic) {
                          onAskAIAboutTopic(currentNote.title, activeSubject.name);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Ask AI Tutor</span>
                    </button>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {currentNote.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  {currentNote.summary}
                </p>
              </div>

              {/* Sections Breakdown */}
              <div className="space-y-8">
                {currentNote.sections.map((sec, sidx) => (
                  <div key={sec.id} className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <GlassyIcon tone="indigo" size="xs" interactive={false}>
                        <span className="text-[11px] font-black">{sidx + 1}</span>
                      </GlassyIcon>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {sec.heading}
                      </h3>
                    </div>

                    {/* Content text */}
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed font-sans">
                      {sec.content}
                    </div>

                    {/* Key Formulas Box */}
                    {sec.formulas && sec.formulas.length > 0 && (
                      <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25">
                        <div className="flex items-center gap-2 mb-3 font-bold text-xs text-indigo-900 dark:text-indigo-200">
                          <GlassyIcon tone="indigo" size="xs" interactive={false}>
                            <BookOpen className="w-3.5 h-3.5" />
                          </GlassyIcon>
                          <span>Essential Formulas & Equations</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {sec.formulas.map((f, fidx) => (
                            <div
                              key={fidx}
                              className="p-3 rounded-xl bg-white/80 dark:bg-black/40 border border-indigo-500/20 font-mono text-xs text-indigo-950 dark:text-indigo-200 font-bold"
                            >
                              {f}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Key Definitions Box */}
                    {sec.keyDefinitions && sec.keyDefinitions.length > 0 && (
                      <div className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                        <p className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2.5">
                          Official CAPS Definitions
                        </p>
                        <div className="space-y-2">
                          {sec.keyDefinitions.map((d, didx) => (
                            <div key={didx} className="text-xs text-slate-800 dark:text-zinc-200">
                              <strong className="text-indigo-700 dark:text-indigo-300 font-bold">
                                {d.term}:
                              </strong>{' '}
                              <span className="text-slate-600 dark:text-zinc-400">{d.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Exam Tips and Pitfalls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sec.examTips && sec.examTips.length > 0 && (
                        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25">
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300 mb-2">
                            <Lightbulb className="w-4 h-4 text-amber-500" />
                            <span>NSC Exam Tips</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-amber-950 dark:text-amber-100/90">
                            {sec.examTips.map((tip, tidx) => (
                              <li key={tidx} className="flex items-start gap-1.5">
                                <span className="text-amber-500 font-bold">•</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {sec.commonMistakes && sec.commonMistakes.length > 0 && (
                        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25">
                          <div className="flex items-center gap-2 text-xs font-bold text-rose-800 dark:text-rose-300 mb-2">
                            <AlertOctagon className="w-4 h-4 text-rose-500" />
                            <span>Common Examiner Traps</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-rose-950 dark:text-rose-100/90">
                            {sec.commonMistakes.map((mistake, midx) => (
                              <li key={midx} className="flex items-start gap-1.5">
                                <span className="text-rose-500 font-bold">•</span>
                                <span>{mistake}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Next Step Callout */}
              <div className="pt-6 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  Ready to test what you learned in this revision note?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigate('practice')}
                    className="px-4 py-2 rounded-xl bg-slate-900/5 dark:bg-white/[0.06] hover:bg-slate-900/10 dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Practise Questions</span>
                  </button>
                  <button
                    onClick={() => onNavigate('quizzes')}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)] transition-all"
                  >
                    Take Quiz
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-slate-500 dark:text-zinc-400 text-xs">
              <GlassyIcon tone="indigo" size="lg" className="mx-auto mb-3" interactive={false}>
                <FileText className="w-6 h-6" />
              </GlassyIcon>
              <p className="font-bold text-slate-800 dark:text-white text-sm">No Revision Note Selected</p>
              <p className="mt-1">Choose a subject or topic from the list to begin reading.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
