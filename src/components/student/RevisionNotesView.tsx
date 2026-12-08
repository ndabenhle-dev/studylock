import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Bookmark,
  CheckCircle,
  Sparkles,
  HelpCircle,
  Lightbulb,
  AlertOctagon,
  ChevronRight,
  BookOpen,
} from 'lucide-react';

interface RevisionNotesViewProps {
  onNavigate: (view: string) => void;
  onAskAIAboutTopic?: (topic: string, subject: string) => void;
}

export const RevisionNotesView: React.FC<RevisionNotesViewProps> = ({
  onNavigate,
  onAskAIAboutTopic,
}) => {
  const { notes, subjects, selectedSubjectId, setSelectedSubjectId, toggleNoteBookmark, markNoteCompleted } = useStudy();
  const { currentUser } = useAuth();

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
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            CAPS Revision Library
          </span>
          <h1 className="text-2xl font-black text-stone-900 mt-1">Curriculum Revision Notes</h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Detailed theory, formulas, official exam tips, and common examiner traps for Grades 10–12.
          </p>
        </div>

        {/* Subject Filter Pills */}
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
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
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
        <div className="lg:col-span-4 bg-white p-4 rounded-3xl border border-stone-200 shadow-xs space-y-2">
          <p className="text-[11px] font-bold text-stone-400 uppercase tracking-wider px-2 mb-2">
            Available Notes ({filteredNotes.length})
          </p>
          <div className="space-y-1.5">
            {filteredNotes.map((note) => {
              const isSelected = currentNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => setActiveNoteId(note.id)}
                  className={`p-3 rounded-2xl cursor-pointer text-left transition-all border ${
                    isSelected
                      ? 'bg-indigo-50 border-indigo-500 shadow-xs'
                      : 'border-transparent hover:bg-stone-50 text-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-200/60 text-stone-700">
                      Gr {note.grade} • Term {note.term}
                    </span>
                    {note.isCompleted && (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                        <CheckCircle className="w-3 h-3" />
                        Done
                      </span>
                    )}
                  </div>
                  <h4 className={`text-xs font-bold ${isSelected ? 'text-indigo-950' : 'text-stone-900'}`}>
                    {note.title}
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-1 line-clamp-1">{note.summary}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Note Detail Reader */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
          {currentNote ? (
            <>
              {/* Note Header */}
              <div className="border-b border-stone-100 pb-5">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      Grade {currentNote.grade} CAPS
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600">
                      Term {currentNote.term}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleNoteBookmark(currentNote.id)}
                      className={`p-2 rounded-xl border transition-colors ${
                        currentNote.isBookmarked
                          ? 'bg-amber-50 border-amber-300 text-amber-600'
                          : 'border-stone-200 text-stone-400 hover:text-stone-700'
                      }`}
                      title="Bookmark note"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => markNoteCompleted(currentNote.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        currentNote.isCompleted
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{currentNote.isCompleted ? 'Completed' : 'Mark Done'}</span>
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('tutor');
                        if (onAskAIAboutTopic) {
                          onAskAIAboutTopic(currentNote.title, activeSubject.name);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Ask AI Tutor</span>
                    </button>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-stone-900">{currentNote.title}</h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
                  {currentNote.summary}
                </p>
              </div>

              {/* Sections Breakdown */}
              <div className="space-y-8">
                {currentNote.sections.map((sec) => (
                  <div key={sec.id} className="space-y-4">
                    <h3 className="text-base font-extrabold text-stone-900 border-l-4 border-indigo-600 pl-3">
                      {sec.heading}
                    </h3>

                    {/* Content text */}
                    <div className="text-xs sm:text-sm text-stone-700 whitespace-pre-line leading-relaxed font-sans">
                      {sec.content}
                    </div>

                    {/* Key Formulas Box */}
                    {sec.formulas && sec.formulas.length > 0 && (
                      <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                        <div className="flex items-center gap-2 mb-2 font-bold text-xs text-indigo-900">
                          <BookOpen className="w-4 h-4 text-indigo-600" />
                          <span>Essential Formulas & Equations</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {sec.formulas.map((f, fidx) => (
                            <div
                              key={fidx}
                              className="p-2.5 rounded-xl bg-white border border-indigo-100 font-mono text-xs text-indigo-950 font-bold shadow-2xs"
                            >
                              {f}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Key Definitions Box */}
                    {sec.keyDefinitions && sec.keyDefinitions.length > 0 && (
                      <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                        <p className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-2">
                          Official CAPS Definitions
                        </p>
                        <div className="space-y-2">
                          {sec.keyDefinitions.map((d, didx) => (
                            <div key={didx} className="text-xs text-stone-800">
                              <strong className="text-indigo-900 font-bold">{d.term}:</strong>{' '}
                              <span className="text-stone-600">{d.definition}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Exam Tips and Pitfalls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sec.examTips && sec.examTips.length > 0 && (
                        <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-2">
                            <Lightbulb className="w-4 h-4 text-amber-600" />
                            <span>NSC Exam Tips</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-amber-950">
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
                        <div className="p-4 rounded-2xl bg-rose-50/80 border border-rose-200">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900 mb-2">
                            <AlertOctagon className="w-4 h-4 text-rose-600" />
                            <span>Common Examiner Traps</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-rose-950">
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
              <div className="pt-6 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-stone-500">
                  Ready to test what you learned in this revision note?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onNavigate('practice')}
                    className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Practise Questions</span>
                  </button>
                  <button
                    onClick={() => onNavigate('quizzes')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
                  >
                    Take Quiz
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-stone-400 text-xs">
              <FileText className="w-10 h-10 mx-auto text-stone-300 mb-2" />
              <p className="font-bold text-stone-700">No Revision Note Selected</p>
              <p className="mt-1">Choose a subject or topic from the list to begin reading.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
