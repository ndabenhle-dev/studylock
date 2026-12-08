import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import {
  ShieldAlert,
  BookOpen,
  Layers,
  FileText,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  X,
  Users,
} from 'lucide-react';
import { GradeLevel, SubjectMeta, Topic, RevisionNote, PracticeQuestion, QuestionDifficulty, QuestionType } from '../../types';
import { CloudUsersPanel } from './CloudUsersPanel';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING } from '../common/MotionPrimitives';

interface AdminDashboardProps {
  onNavigate: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = () => {
  const { currentRole, switchRole } = useAuth();
  const {
    subjects,
    topics,
    notes,
    questions,
    addSubject,
    updateSubject,
    deleteSubject,
    addTopic,
    updateTopic,
    deleteTopic,
    addNote,
    updateNote,
    deleteNote,
    addNewQuestion,
    updateQuestion,
    deleteQuestion,
  } = useStudy();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'subjects' | 'topics' | 'notes' | 'questions'>('users');

  // Modals
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subjectForm, setSubjectForm] = useState<Partial<SubjectMeta>>({
    id: '',
    name: '',
    code: '',
    category: 'Sciences',
    availableGrades: [10, 11, 12],
    color: '#4F46E5',
    description: '',
  });

  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [topicForm, setTopicForm] = useState<Partial<Topic>>({
    id: '',
    subjectId: 'math',
    grade: 12,
    title: '',
    description: '',
    term: 1,
    weightInExam: 25,
  });

  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteForm, setNoteForm] = useState<Partial<RevisionNote>>({
    id: '',
    subjectId: 'math',
    topicId: '',
    grade: 12,
    title: '',
    summary: '',
    keyTakeaways: [],
    readTimeMinutes: 5,
    isCapsAligned: true,
  });

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionForm, setQuestionForm] = useState<Partial<PracticeQuestion>>({
    id: '',
    subjectId: 'math',
    topicId: '',
    grade: 12,
    difficulty: 'Medium',
    questionType: 'multiple_choice',
    questionText: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: '',
    marks: 4,
  });

  if (currentRole !== 'admin') {
    return (
      <div className="ios-glass-elevated p-8 sm:p-12 rounded-3xl max-w-xl mx-auto text-center space-y-4 my-8">
        <GlassyIcon icon={ShieldAlert} tone="amber" size="xl" className="mx-auto" />
        <h2 className="font-display text-xl font-black text-stone-900 dark:text-white">
          Administrator Access Required
        </h2>
        <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
          You are currently logged in with the <strong>{currentRole.toUpperCase()}</strong> role.
          The Curriculum Management System (CMS) is restricted to platform administrators.
        </p>
        <div className="pt-2">
          <button
            onClick={() => switchRole('admin')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-xs transition-all"
          >
            Switch to Admin Demo Account
          </button>
        </div>
      </div>
    );
  }

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectForm.name || !subjectForm.code) return;

    if (editingSubjectId) {
      updateSubject(editingSubjectId, subjectForm);
    } else {
      const newSub: SubjectMeta = {
        id: subjectForm.id || subjectForm.code?.toLowerCase().replace(/\s+/g, '-') || 'sub-' + Date.now(),
        name: subjectForm.name || '',
        code: subjectForm.code || '',
        icon: 'BookOpen',
        category: (subjectForm.category as any) || 'Sciences',
        availableGrades: subjectForm.availableGrades || [10, 11, 12],
        color: subjectForm.color || '#4F46E5',
        description: subjectForm.description || '',
        paperStructure: {
          paper1: 'Paper 1 - Theory and Foundations',
          paper2: 'Paper 2 - Extended Application',
        },
      };
      addSubject(newSub);
    }
    setIsSubjectModalOpen(false);
  };

  const handleSaveTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicForm.title || !topicForm.subjectId) return;

    if (editingTopicId) {
      updateTopic(editingTopicId, topicForm);
    } else {
      const newTopic: Topic = {
        id: topicForm.id || 'topic-' + Date.now(),
        subjectId: topicForm.subjectId || 'math',
        grade: (topicForm.grade as GradeLevel) || 12,
        title: topicForm.title || '',
        description: topicForm.description || '',
        term: (topicForm.term as 1 | 2 | 3 | 4) || 1,
        learningObjectives: ['Master fundamental CAPS definitions', 'Solve past NSC exam problems'],
        difficulty: 'Standard',
        estimatedHours: 8,
        lessons: [],
        notesCount: 1,
        questionsCount: 1,
        flashcardsCount: 0,
        weightInExam: topicForm.weightInExam || 20,
      };
      addTopic(newTopic);
    }
    setIsTopicModalOpen(false);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title || !noteForm.subjectId) return;

    if (editingNoteId) {
      updateNote(editingNoteId, noteForm);
    } else {
      const newNote: RevisionNote = {
        id: noteForm.id || 'note-' + Date.now(),
        subjectId: noteForm.subjectId || 'math',
        topicId: noteForm.topicId || 't-gen',
        grade: (noteForm.grade as GradeLevel) || 12,
        title: noteForm.title || '',
        summary: noteForm.summary || '',
        term: (noteForm.term as 1 | 2 | 3 | 4) || 1,
        sections: [
          {
            id: 'sec-1',
            heading: 'Core Summary',
            content: noteForm.summary || 'Summary and key exam notes.',
          },
        ],
        keyTakeaways: noteForm.keyTakeaways && noteForm.keyTakeaways.length > 0
          ? noteForm.keyTakeaways
          : ['Master fundamental definitions and formulas.', 'Practice NSC exemplar questions.'],
        readTimeMinutes: noteForm.readTimeMinutes || 5,
        isCapsAligned: true,
      };
      addNote(newNote);
    }
    setIsNoteModalOpen(false);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.questionText || !questionForm.subjectId) return;

    if (editingQuestionId) {
      updateQuestion(editingQuestionId, questionForm);
    } else {
      const newQ: PracticeQuestion = {
        id: questionForm.id || 'q-' + Date.now(),
        subjectId: questionForm.subjectId || 'math',
        topicId: questionForm.topicId || 't-gen',
        grade: (questionForm.grade as GradeLevel) || 12,
        difficulty: (questionForm.difficulty as QuestionDifficulty) || 'Medium',
        questionType: (questionForm.questionType as QuestionType) || 'multiple_choice',
        questionText: questionForm.questionText || '',
        options: questionForm.options?.filter((o) => o.trim().length > 0) || ['Option A', 'Option B', 'Option C', 'Option D'],
        correctAnswer: questionForm.correctAnswer || 'Option A',
        explanation: questionForm.explanation || 'Refer to the CAPS marking memorandum.',
        hints: ['Review core principles', 'Check calculation step by step'],
        capsTag: 'CAPS NSC Aligned',
        marks: questionForm.marks || 4,
      };
      addNewQuestion(newQ);
    }
    setIsQuestionModalOpen(false);
  };

  const tabs: { id: 'users' | 'overview' | 'subjects' | 'topics' | 'notes' | 'questions'; label: string; icon?: React.ReactNode }[] = [
    { id: 'users', label: 'Google Cloud Users', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'overview', label: 'Overview & Health' },
    { id: 'subjects', label: `Subjects (${subjects.length})` },
    { id: 'topics', label: `Topics (${topics.length})` },
    { id: 'notes', label: `Revision Notes (${notes.length})` },
    { id: 'questions', label: `Question Bank (${questions.length})` },
  ];

  const inputClass =
    'w-full border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white rounded-xl px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-indigo-500';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Educational CMS
            </span>
            <span className="px-2 py-0.5 rounded-md bg-stone-900 dark:bg-white/15 text-white font-bold text-[10px]">
              Admin Role Active
            </span>
          </div>
          <h1 className="font-display text-2xl font-black text-stone-900 dark:text-white mt-1">
            StudyLock Curriculum Admin
          </h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
            Manage CAPS subjects, topics, revision notes, and question banks with live synchronization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (activeTab === 'subjects') {
                setEditingSubjectId(null);
                setSubjectForm({
                  id: '',
                  name: '',
                  code: '',
                  category: 'Sciences',
                  availableGrades: [10, 11, 12],
                  color: '#4F46E5',
                  description: '',
                });
                setIsSubjectModalOpen(true);
              } else if (activeTab === 'topics') {
                setEditingTopicId(null);
                setTopicForm({
                  id: '',
                  subjectId: 'math',
                  grade: 12,
                  title: '',
                  description: '',
                  term: 1,
                  weightInExam: 25,
                });
                setIsTopicModalOpen(true);
              } else if (activeTab === 'notes') {
                setEditingNoteId(null);
                setNoteForm({
                  id: '',
                  subjectId: 'math',
                  topicId: topics[0]?.id || '',
                  grade: 12,
                  title: '',
                  summary: '',
                  readTimeMinutes: 5,
                  isCapsAligned: true,
                });
                setIsNoteModalOpen(true);
              } else if (activeTab === 'questions') {
                setEditingQuestionId(null);
                setQuestionForm({
                  id: '',
                  subjectId: 'math',
                  topicId: topics[0]?.id || '',
                  grade: 12,
                  difficulty: 'Medium',
                  questionType: 'multiple_choice',
                  questionText: '',
                  options: ['', '', '', ''],
                  correctAnswer: '',
                  explanation: '',
                  marks: 4,
                });
                setIsQuestionModalOpen(true);
              } else {
                setActiveTab('subjects');
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_8px_20px_-6px_rgba(99,102,241,0.6)] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Content</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 dark:border-white/10 pb-3 overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'text-white'
                  : 'bg-stone-100 dark:bg-white/[0.05] text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/[0.1]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="adminTabPill"
                  transition={IOS_SPRING}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xs"
                />
              )}
              {tab.icon && <span className="relative z-10">{tab.icon}</span>}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="ios-glass p-5 rounded-3xl space-y-2.5">
              <GlassyIcon icon={BookOpen} tone="indigo" size="md" />
              <p className="font-display text-2xl font-black text-stone-900 dark:text-white tabular-nums">{subjects.length}</p>
              <p className="text-xs font-bold text-stone-700 dark:text-zinc-200">CAPS Subjects</p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">Grades 10, 11, and 12</p>
            </div>

            <div className="ios-glass p-5 rounded-3xl space-y-2.5">
              <GlassyIcon icon={Layers} tone="emerald" size="md" />
              <p className="font-display text-2xl font-black text-stone-900 dark:text-white tabular-nums">{topics.length}</p>
              <p className="text-xs font-bold text-stone-700 dark:text-zinc-200">Curriculum Topics</p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">Mapped to official syllabus</p>
            </div>

            <div className="ios-glass p-5 rounded-3xl space-y-2.5">
              <GlassyIcon icon={FileText} tone="amber" size="md" />
              <p className="font-display text-2xl font-black text-stone-900 dark:text-white tabular-nums">{notes.length}</p>
              <p className="text-xs font-bold text-stone-700 dark:text-zinc-200">Revision Notes</p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">Summaries with key takeaways</p>
            </div>

            <div className="ios-glass p-5 rounded-3xl space-y-2.5">
              <GlassyIcon icon={HelpCircle} tone="crimson" size="md" />
              <p className="font-display text-2xl font-black text-stone-900 dark:text-white tabular-nums">{questions.length}</p>
              <p className="text-xs font-bold text-stone-700 dark:text-zinc-200">Practice Questions</p>
              <p className="text-[11px] text-stone-500 dark:text-zinc-400">With memorandums & rubrics</p>
            </div>
          </div>

          <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
              Syllabus Health & Coverage Summary
            </h3>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Ensure all enrolled South African CAPS subjects have adequate question bank items, revision notes, and past exams.
            </p>

            <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                  <tr>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Code</th>
                    <th className="p-3 text-center">Topics</th>
                    <th className="p-3 text-center">Notes</th>
                    <th className="p-3 text-center">Questions</th>
                    <th className="p-3 text-center">Health Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200 font-medium">
                  {subjects.map((sub) => {
                    const subTopics = topics.filter((t) => t.subjectId === sub.id);
                    const subNotes = notes.filter((n) => n.subjectId === sub.id);
                    const subQuestions = questions.filter((q) => q.subjectId === sub.id);

                    return (
                      <tr key={sub.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04] transition-colors">
                        <td className="p-3 font-bold text-stone-900 dark:text-white">{sub.name}</td>
                        <td className="p-3 font-mono text-stone-500 dark:text-zinc-400">{sub.code}</td>
                        <td className="p-3 text-center font-mono font-bold tabular-nums">{subTopics.length}</td>
                        <td className="p-3 text-center font-mono font-bold tabular-nums">{subNotes.length}</td>
                        <td className="p-3 text-center font-mono font-bold tabular-nums">{subQuestions.length}</td>
                        <td className="p-3 text-center">
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-400/30 text-[10px] font-bold">
                            Active ✓
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBJECTS TAB */}
      {activeTab === 'subjects' && (
        <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">Managed CAPS Subjects</h3>
            <button
              onClick={() => {
                setEditingSubjectId(null);
                setSubjectForm({
                  id: '',
                  name: '',
                  code: '',
                  category: 'Sciences',
                  availableGrades: [10, 11, 12],
                  color: '#4F46E5',
                  description: '',
                });
                setIsSubjectModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Subject</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                <tr>
                  <th className="p-3">Subject Name</th>
                  <th className="p-3">Code</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Grades</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200 font-medium">
                {subjects.map((sub) => (
                  <tr key={sub.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                    <td className="p-3 font-bold text-stone-900 dark:text-white">{sub.name}</td>
                    <td className="p-3 font-mono text-stone-600 dark:text-zinc-400">{sub.code}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300 text-[10px] font-semibold">
                        {sub.category}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[11px] text-stone-500 dark:text-zinc-400">Gr 10–12</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingSubjectId(sub.id);
                            setSubjectForm(sub);
                            setIsSubjectModalOpen(true);
                          }}
                          className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-stone-100 dark:hover:bg-white/[0.08] rounded-lg"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteSubject(sub.id)}
                          className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TOPICS TAB */}
      {activeTab === 'topics' && (
        <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">Curriculum Topics ({topics.length})</h3>
            <button
              onClick={() => {
                setEditingTopicId(null);
                setTopicForm({
                  id: '',
                  subjectId: 'math',
                  grade: 12,
                  title: '',
                  description: '',
                  term: 1,
                  weightInExam: 25,
                });
                setIsTopicModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Topic</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                <tr>
                  <th className="p-3">Topic Title</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3 text-center">Term</th>
                  <th className="p-3 text-center">Exam Weight</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200 font-medium">
                {topics.map((t) => {
                  const subMeta = subjects.find((s) => s.id === t.subjectId);
                  return (
                    <tr key={t.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                      <td className="p-3 font-bold text-stone-900 dark:text-white">{t.title}</td>
                      <td className="p-3 text-stone-600 dark:text-zinc-400">{subMeta?.name || t.subjectId}</td>
                      <td className="p-3 text-center font-mono">Gr {t.grade}</td>
                      <td className="p-3 text-center font-mono">Term {t.term}</td>
                      <td className="p-3 text-center font-mono font-bold text-indigo-700 dark:text-cyan-300">{t.weightInExam}%</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditingTopicId(t.id);
                              setTopicForm(t);
                              setIsTopicModalOpen(true);
                            }}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-stone-100 dark:hover:bg-white/[0.08] rounded-lg"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteTopic(t.id)}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* NOTES TAB */}
      {activeTab === 'notes' && (
        <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">Revision Notes ({notes.length})</h3>
            <button
              onClick={() => {
                setEditingNoteId(null);
                setNoteForm({
                  id: '',
                  subjectId: 'math',
                  topicId: topics[0]?.id || '',
                  grade: 12,
                  title: '',
                  summary: '',
                  readTimeMinutes: 5,
                  isCapsAligned: true,
                });
                setIsNoteModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Note</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3 text-center">Read Time</th>
                  <th className="p-3 text-center">CAPS Aligned</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200 font-medium">
                {notes.map((n) => {
                  const subMeta = subjects.find((s) => s.id === n.subjectId);
                  return (
                    <tr key={n.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                      <td className="p-3 font-bold text-stone-900 dark:text-white">{n.title}</td>
                      <td className="p-3 text-stone-600 dark:text-zinc-400">{subMeta?.name || n.subjectId}</td>
                      <td className="p-3 text-center font-mono">Gr {n.grade}</td>
                      <td className="p-3 text-center font-mono">{n.readTimeMinutes} min</td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                          Yes ✓
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditingNoteId(n.id);
                              setNoteForm(n);
                              setIsNoteModalOpen(true);
                            }}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-stone-100 dark:hover:bg-white/[0.08] rounded-lg"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteNote(n.id)}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QUESTIONS TAB */}
      {activeTab === 'questions' && (
        <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">Question Bank ({questions.length})</h3>
            <button
              onClick={() => {
                setEditingQuestionId(null);
                setQuestionForm({
                  id: '',
                  subjectId: 'math',
                  topicId: topics[0]?.id || '',
                  grade: 12,
                  difficulty: 'Medium',
                  questionType: 'multiple_choice',
                  questionText: '',
                  options: ['', '', '', ''],
                  correctAnswer: '',
                  explanation: '',
                  marks: 4,
                });
                setIsQuestionModalOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                <tr>
                  <th className="p-3">Question Preview</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Type</th>
                  <th className="p-3 text-center">Difficulty</th>
                  <th className="p-3 text-center">Marks</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200 font-medium">
                {questions.map((q) => {
                  const subMeta = subjects.find((s) => s.id === q.subjectId);
                  return (
                    <tr key={q.id} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                      <td className="p-3 font-semibold text-stone-900 dark:text-white max-w-sm truncate">
                        {q.questionText}
                      </td>
                      <td className="p-3 text-stone-600 dark:text-zinc-400">{subMeta?.name || q.subjectId}</td>
                      <td className="p-3 text-center font-mono text-[11px] uppercase">
                        {q.questionType}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            q.difficulty === 'Hard' || q.difficulty === 'Challenging'
                              ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300'
                              : q.difficulty === 'Medium' || q.difficulty === 'Standard'
                              ? 'bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-indigo-700 dark:text-cyan-300">{q.marks}m</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditingQuestionId(q.id);
                              setQuestionForm(q);
                              setIsQuestionModalOpen(true);
                            }}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-stone-100 dark:hover:bg-white/[0.08] rounded-lg"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteQuestion(q.id)}
                            className="p-1.5 text-stone-500 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GOOGLE CLOUD USERS TAB */}
      {activeTab === 'users' && <CloudUsersPanel />}

      {/* MODAL: ADD / EDIT SUBJECT */}
      {isSubjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-white/10">
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                {editingSubjectId ? 'Edit Subject' : 'Add New Subject'}
              </h3>
              <button onClick={() => setIsSubjectModalOpen(false)} className="p-1 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSubject} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Subject Name</label>
                <input
                  type="text"
                  value={subjectForm.name || ''}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  placeholder="e.g. Information Technology"
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Code</label>
                  <input
                    type="text"
                    value={subjectForm.code || ''}
                    onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                    placeholder="e.g. INFT"
                    className={`${inputClass} font-mono`}
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Category</label>
                  <select
                    value={subjectForm.category || 'Elective'}
                    onChange={(e) => setSubjectForm({ ...subjectForm, category: e.target.value as any })}
                    className={inputClass}
                  >
                    <option value="Compulsory">Compulsory</option>
                    <option value="Elective">Elective</option>
                    <option value="Language">Language</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSubjectModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 dark:border-white/15 rounded-xl text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT TOPIC */}
      {isTopicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-white/10">
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                {editingTopicId ? 'Edit Topic' : 'Add New Topic'}
              </h3>
              <button onClick={() => setIsTopicModalOpen(false)} className="p-1 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTopic} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Topic Title</label>
                <input
                  type="text"
                  value={topicForm.title || ''}
                  onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                  placeholder="e.g. Euclidean Geometry"
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Subject</label>
                  <select
                    value={topicForm.subjectId || 'math'}
                    onChange={(e) => setTopicForm({ ...topicForm, subjectId: e.target.value })}
                    className={inputClass}
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Grade</label>
                  <select
                    value={topicForm.grade || 12}
                    onChange={(e) => setTopicForm({ ...topicForm, grade: parseInt(e.target.value) as GradeLevel })}
                    className={`${inputClass} font-mono`}
                  >
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                    <option value={12}>Grade 12</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTopicModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 dark:border-white/15 rounded-xl text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Save Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT NOTE */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-white/10">
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                {editingNoteId ? 'Edit Revision Note' : 'Add Revision Note'}
              </h3>
              <button onClick={() => setIsNoteModalOpen(false)} className="p-1 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Note Title</label>
                <input
                  type="text"
                  value={noteForm.title || ''}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                  placeholder="e.g. Momentum & Impulse Summary"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={noteForm.summary || ''}
                  onChange={(e) => setNoteForm({ ...noteForm, summary: e.target.value })}
                  placeholder="Core revision summary..."
                  className={inputClass}
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNoteModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 dark:border-white/15 rounded-xl text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT QUESTION */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="ios-glass-elevated w-full max-w-lg rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-white/10">
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                {editingQuestionId ? 'Edit Practice Question' : 'Add Practice Question'}
              </h3>
              <button onClick={() => setIsQuestionModalOpen(false)} className="p-1 text-stone-400 dark:text-zinc-400 hover:text-stone-700 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveQuestion} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Question Text</label>
                <textarea
                  rows={3}
                  value={questionForm.questionText || ''}
                  onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                  placeholder="Enter full CAPS question statement..."
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Subject</label>
                  <select
                    value={questionForm.subjectId || 'math'}
                    onChange={(e) => setQuestionForm({ ...questionForm, subjectId: e.target.value })}
                    className={inputClass}
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Difficulty</label>
                  <select
                    value={questionForm.difficulty || 'medium'}
                    onChange={(e) => setQuestionForm({ ...questionForm, difficulty: e.target.value as any })}
                    className={inputClass}
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Marks</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={questionForm.marks || 4}
                    onChange={(e) => setQuestionForm({ ...questionForm, marks: parseInt(e.target.value) || 4 })}
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Correct Answer / Solution</label>
                <input
                  type="text"
                  value={questionForm.correctAnswer || ''}
                  onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                  placeholder="e.g. Option B or exact algebraic expression"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">Memorandum Explanation</label>
                <textarea
                  rows={2}
                  value={questionForm.explanation || ''}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Step-by-step marking guidelines..."
                  className={inputClass}
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsQuestionModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 dark:border-white/15 rounded-xl text-stone-700 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
