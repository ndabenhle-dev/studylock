import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { Search, X, BookOpen, FileText, HelpCircle, Scroll, ArrowRight } from 'lucide-react';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { subjects, topics, notes, questions, pastPapers, setSelectedSubjectId, setSelectedTopicId } = useStudy();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const cleanQuery = query.toLowerCase().trim();

  const matchedSubjects = cleanQuery
    ? subjects.filter(
        (s) =>
          s.name.toLowerCase().includes(cleanQuery) ||
          s.code.toLowerCase().includes(cleanQuery) ||
          s.category.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedTopics = cleanQuery
    ? topics.filter(
        (t) =>
          t.title.toLowerCase().includes(cleanQuery) ||
          (t.capsReference && t.capsReference.toLowerCase().includes(cleanQuery))
      )
    : [];

  const matchedNotes = cleanQuery
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(cleanQuery) ||
          n.summary.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedQuestions = cleanQuery
    ? questions.filter(
        (q) =>
          q.questionText.toLowerCase().includes(cleanQuery) ||
          q.capsTag.toLowerCase().includes(cleanQuery)
      )
    : [];

  const matchedPapers = cleanQuery
    ? pastPapers.filter(
        (p) =>
          p.title.toLowerCase().includes(cleanQuery) ||
          String(p.year).includes(cleanQuery)
      )
    : [];

  const totalResults =
    matchedSubjects.length +
    matchedTopics.length +
    matchedNotes.length +
    matchedQuestions.length +
    matchedPapers.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 bg-black/70 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={IOS_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="ios-glass-elevated w-full max-w-2xl rounded-3xl overflow-hidden"
          >
            <div className="p-4 border-b border-stone-200/70 dark:border-white/10 flex items-center gap-3">
              <Search className="w-5 h-5 text-indigo-500 dark:text-cyan-400 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search topics, notes, questions, formulas, or past papers..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-sm font-medium bg-transparent focus:outline-hidden text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-zinc-500"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="p-1 rounded-md text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="text-[10px] bg-stone-200/70 dark:bg-white/10 text-stone-500 dark:text-zinc-400 px-2 py-0.5 rounded-md border border-stone-300 dark:border-white/10 font-mono">
                ESC
              </kbd>
            </div>

            <div className="max-h-96 overflow-y-auto p-4 space-y-4 divide-y divide-stone-200/60 dark:divide-white/[0.08]">
              {!cleanQuery ? (
                <div className="py-8 text-center text-stone-400 dark:text-zinc-400 text-xs">
                  <p className="font-semibold text-stone-600 dark:text-zinc-200">Quick Curriculum Search</p>
                  <p className="mt-1">Try searching for: "Parabola", "Newton", "Mitosis", "Ohm's Law", or "Calculus"</p>
                </div>
              ) : totalResults === 0 ? (
                <div className="py-8 text-center text-stone-400 dark:text-zinc-400 text-xs">
                  <p className="font-semibold text-stone-600 dark:text-zinc-200">No matching resources found</p>
                  <p className="mt-1">Check spelling or search for concepts like "Trig" or "Algebra".</p>
                </div>
              ) : (
                <>
                  {matchedSubjects.length > 0 && (
                    <div className="pt-2 first:pt-0">
                      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">Subjects</p>
                      <div className="space-y-1">
                        {matchedSubjects.map((s) => (
                          <div
                            key={s.id}
                            onClick={() => {
                              setSelectedSubjectId(s.id);
                              onNavigate('subjects');
                              onClose();
                            }}
                            className="p-2.5 rounded-xl hover:bg-indigo-500/15 cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <BookOpen className="w-4 h-4 text-cyan-400" />
                              <span className="text-xs font-bold text-stone-900 dark:text-white group-hover:text-indigo-500 dark:group-hover:text-cyan-300">
                                {s.name}
                              </span>
                              <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">
                                ({s.code})
                              </span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedTopics.length > 0 && (
                    <div className="pt-3">
                      <p className="text-[10px] font-bold text-stone-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                        Curriculum Topics
                      </p>
                      <div className="space-y-1">
                        {matchedTopics.map((t) => (
                          <div
                            key={t.id}
                            onClick={() => {
                              setSelectedSubjectId(t.subjectId);
                              setSelectedTopicId(t.id);
                              onNavigate('subjects');
                              onClose();
                            }}
                            className="p-2.5 rounded-xl hover:bg-indigo-500/15 cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <FileText className="w-4 h-4 text-amber-400" />
                              <div>
                                <span className="text-xs font-bold text-stone-900 dark:text-white">{t.title}</span>
                                <span className="text-[10px] font-mono text-stone-400 dark:text-zinc-500 ml-2">
                                  Gr {t.grade} · Term {t.term}
                                </span>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedNotes.length > 0 && (
                    <div className="pt-3">
                      <p className="text-[10px] font-bold text-stone-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                        Revision Notes
                      </p>
                      <div className="space-y-1">
                        {matchedNotes.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => {
                              setSelectedSubjectId(n.subjectId);
                              onNavigate('notes');
                              onClose();
                            }}
                            className="p-2.5 rounded-xl hover:bg-indigo-500/15 cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <FileText className="w-4 h-4 text-emerald-400" />
                              <div>
                                <p className="text-xs font-bold text-stone-900 dark:text-white">{n.title}</p>
                                <p className="text-[11px] text-stone-500 dark:text-zinc-400 line-clamp-1">
                                  {n.summary}
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedQuestions.length > 0 && (
                    <div className="pt-3">
                      <p className="text-[10px] font-bold text-stone-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                        Practice Questions
                      </p>
                      <div className="space-y-1">
                        {matchedQuestions.map((q) => (
                          <div
                            key={q.id}
                            onClick={() => {
                              setSelectedSubjectId(q.subjectId);
                              onNavigate('practice');
                              onClose();
                            }}
                            className="p-2.5 rounded-xl hover:bg-indigo-500/15 cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <HelpCircle className="w-4 h-4 text-rose-400" />
                              <div>
                                <p className="text-xs font-bold text-stone-900 dark:text-white line-clamp-1">
                                  {q.questionText}
                                </p>
                                <span className="text-[10px] text-stone-400 dark:text-zinc-500">{q.capsTag}</span>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedPapers.length > 0 && (
                    <div className="pt-3">
                      <p className="text-[10px] font-bold text-stone-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                        Past Papers
                      </p>
                      <div className="space-y-1">
                        {matchedPapers.map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedSubjectId(p.subjectId);
                              onNavigate('papers');
                              onClose();
                            }}
                            className="p-2.5 rounded-xl hover:bg-indigo-500/15 cursor-pointer flex items-center justify-between group transition-colors"
                          >
                            <div className="flex items-center gap-2.5">
                              <Scroll className="w-4 h-4 text-indigo-400" />
                              <span className="text-xs font-bold text-stone-900 dark:text-white">{p.title}</span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 group-hover:text-indigo-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
