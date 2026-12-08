import React, { useState } from 'react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  HelpCircle,
  Timer,
  Scroll,
  Zap,
  Sparkles,
  ChevronRight,
  Clock,
  Layers,
} from 'lucide-react';
import { TermNumber } from '../../types';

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

  // Filter topics for this subject and grade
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
        className="flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Subjects Directory</span>
      </button>

      {/* Subject Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                Grade {grade} CAPS
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                {subject.category}
              </span>
              <span className="font-mono text-xs font-bold text-stone-400">{subject.code}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900">{subject.name}</h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed">
              {subject.description}
            </p>
          </div>

          {/* Quick subject action buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('papers');
              }}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Scroll className="w-3.5 h-3.5 text-emerald-600" />
              <span>Past Papers</span>
            </button>
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('cheatsheets');
              }}
              className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Formula Sheet</span>
            </button>
            <button
              onClick={() => {
                setSelectedSubjectId(subject.id);
                onNavigate('tutor');
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Exam Structure Breakdown */}
        <div className="mt-6 pt-6 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {subject.paperStructure.paper1 && (
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
              <span className="font-bold text-stone-900 block mb-1">Paper 1</span>
              <p className="text-[11px] text-stone-500 leading-relaxed">{subject.paperStructure.paper1}</p>
            </div>
          )}
          {subject.paperStructure.paper2 && (
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
              <span className="font-bold text-stone-900 block mb-1">Paper 2</span>
              <p className="text-[11px] text-stone-500 leading-relaxed">{subject.paperStructure.paper2}</p>
            </div>
          )}
          {subject.paperStructure.paper3 && (
            <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
              <span className="font-bold text-stone-900 block mb-1">Paper 3</span>
              <p className="text-[11px] text-stone-500 leading-relaxed">{subject.paperStructure.paper3}</p>
            </div>
          )}
        </div>
      </div>

      {/* Term Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto">
        {([1, 2, 3, 4] as TermNumber[]).map((t) => (
          <button
            key={t}
            onClick={() => setSelectedTerm(t)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedTerm === t
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Term {t} Syllabus
          </button>
        ))}
      </div>

      {/* Topics for Selected Term */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-stone-900 text-sm">
          Term {selectedTerm} CAPS Topics ({termTopics.length})
        </h3>

        {termTopics.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-stone-200 text-center text-xs text-stone-500">
            <BookOpen className="w-8 h-8 mx-auto text-stone-300 mb-2" />
            <p className="font-bold text-stone-700">No registered topics for Term {selectedTerm}</p>
            <p className="mt-1">Check Term 1 or Term 2 for available core topics and practice questions.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {termTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-indigo-300 shadow-xs transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        {topic.capsReference || 'CAPS'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          topic.difficulty === 'Easy' || topic.difficulty === 'Foundation'
                            ? 'bg-emerald-100 text-emerald-800'
                            : topic.difficulty === 'Medium' || topic.difficulty === 'Standard'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {topic.difficulty}
                      </span>
                      <span className="text-[10px] text-stone-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {topic.estimatedHours} Hours
                      </span>
                    </div>

                    <h4 className="font-extrabold text-stone-900 text-base">{topic.title}</h4>
                    <p className="text-xs text-stone-500 mt-1 leading-relaxed">{topic.summary || topic.description}</p>

                    {/* Learning objectives pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {topic.learningObjectives.map((obj, oidx) => (
                        <span
                          key={oidx}
                          className="text-[10px] font-medium bg-stone-50 text-stone-600 px-2 py-0.5 rounded border border-stone-200"
                        >
                          ✓ {obj}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenNotes(topic.id)}
                      className="w-full px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Revision Notes</span>
                    </button>
                    <button
                      onClick={() => handleOpenPractice(topic.id)}
                      className="w-full px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Practice</span>
                    </button>
                    <button
                      onClick={() => handleOpenQuiz(topic.id)}
                      className="w-full px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <Timer className="w-3.5 h-3.5 text-rose-600" />
                      <span>Quiz</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
