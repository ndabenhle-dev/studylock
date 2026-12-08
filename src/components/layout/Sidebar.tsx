import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { StudyForgeLogo } from '../common/StudyForgeLogo';
import { GlassyIcon, GlassTone } from '../common/GlassyIcon';
import {
  FileText,
  Timer,
  HelpCircle,
  Sparkles,
  Scroll,
  PenTool,
  PlusCircle,
  CalendarCheck,
  Plus,
  BookOpen,
  Atom,
  Dna,
  HeartHandshake,
  Laptop,
  CheckCircle2,
  Lock,
  Settings,
  ChevronRight,
  ChevronLeft,
  Calculator,
  LayoutDashboard,
  Calendar,
  GraduationCap,
  Mail,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import {
  getSubjectUnitsForGrade,
  getTopicsInAtpOrder,
} from '../../data/atpCurriculumData';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  onOpenFocusLock?: () => void;
  onOpenEditSubjects?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpen = false,
  onClose,
  onOpenFocusLock,
  onOpenEditSubjects,
}) => {
  const {
    selectedGrade,
    setSelectedGrade,
    selectedSubjectId,
    setSelectedSubjectId,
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
  const { currentUser } = useAuth();

  const [unitsGroupingMode, setUnitsGroupingMode] = useState<'atp' | 'paper'>('atp');

  const primaryNavItems: {
    id: string;
    label: string;
    icon: React.ReactNode;
    tone: GlassTone;
    badge?: string;
  }[] = [
    { id: 'dashboard', label: 'Student Space', icon: <LayoutDashboard className="w-3.5 h-3.5" />, tone: 'indigo' },
    { id: 'notes', label: 'Notes', icon: <FileText className="w-3.5 h-3.5" />, tone: 'cyan' },
    { id: 'quizzes', label: 'Quizzes', icon: <Timer className="w-3.5 h-3.5" />, tone: 'rose' },
    { id: 'practice', label: 'Questions by Topic', icon: <HelpCircle className="w-3.5 h-3.5" />, tone: 'amber' },
    { id: 'tutor', label: 'StudyLock AI', icon: <Sparkles className="w-3.5 h-3.5" />, tone: 'violet', badge: 'AI' },
    { id: 'papers', label: 'Past Papers', icon: <Scroll className="w-3.5 h-3.5" />, tone: 'emerald' },
    { id: 'simulator', label: 'Exam Builder', icon: <PenTool className="w-3.5 h-3.5" />, tone: 'blue' },
    { id: 'create', label: 'Create Your Own', icon: <PlusCircle className="w-3.5 h-3.5" />, tone: 'pink' },
    { id: 'homework', label: 'Homework', icon: <CalendarCheck className="w-3.5 h-3.5" />, tone: 'teal' },
    { id: 'gmail', label: 'Study Mail', icon: <Mail className="w-3.5 h-3.5" />, tone: 'crimson', badge: 'Gmail' },
  ];

  const enrolledSubjectList: {
    id: string;
    name: string;
    code: string;
    tone: GlassTone;
    icon: React.ReactNode;
  }[] = [
    { id: 'math', name: 'Mathematics', code: 'MATH', tone: 'cyan', icon: <Calculator className="w-3.5 h-3.5" /> },
    { id: 'lfsc', name: 'Life Sciences', code: 'LFSC', tone: 'emerald', icon: <Dna className="w-3.5 h-3.5" /> },
    { id: 'phsc', name: 'Physical Sciences', code: 'PHSC', tone: 'amber', icon: <Atom className="w-3.5 h-3.5" /> },
    { id: 'eng', name: 'English FAL', code: 'ENGL', tone: 'crimson', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'lo', name: 'Life Orientation', code: 'LIFE', tone: 'pink', icon: <HeartHandshake className="w-3.5 h-3.5" /> },
    { id: 'cat', name: 'CAT', code: 'CATP', tone: 'violet', icon: <Laptop className="w-3.5 h-3.5" /> },
  ];

  const currentSubjectUnits = getSubjectUnitsForGrade(selectedSubjectId, selectedGrade);

  const handleGradeChange = (newGrade: GradeLevel) => {
    setSelectedGrade(newGrade);
    const newSubjectData = getSubjectUnitsForGrade(selectedSubjectId, newGrade);
    const firstPaper = newSubjectData.units.paper1;
    if (firstPaper && firstPaper.topics.length > 0) {
      const firstTopic = firstPaper.topics[0];
      setSelectedTopicId(firstTopic.id);
      setSelectedPaperNumber(1);
      if (firstTopic.subtopics.length > 0) {
        setSelectedSubtopicId(firstTopic.subtopics[0].id);
      }
    }
  };

  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setNotesDrawerLevel('units');

    const newSubjectData = getSubjectUnitsForGrade(subjectId, selectedGrade);
    const firstPaper = newSubjectData.units.paper1;
    if (firstPaper && firstPaper.topics.length > 0) {
      const firstTopic = firstPaper.topics[0];
      setSelectedTopicId(firstTopic.id);
      setSelectedPaperNumber(1);
      if (firstTopic.subtopics.length > 0) {
        setSelectedSubtopicId(firstTopic.subtopics[0].id);
      }
    }
  };

  const isContextView = currentView === 'notes' || currentView === 'papers';

  useEffect(() => {
    // Keep selection reactive without extra work
  }, [selectedTopicId]);

  const renderPrimaryNav = () => (
    <div className="w-60 flex flex-col h-full shrink-0 select-none bg-white/75 dark:bg-[#0B0D14]/85 border-r border-stone-200/80 dark:border-white/[0.08]">
      {/* Top Header */}
      <div className="p-3.5 border-b border-stone-200/70 dark:border-white/[0.08] flex items-center justify-between">
        <div
          className="flex items-center gap-2.5 cursor-pointer select-none"
          onClick={() => onNavigate('dashboard')}
        >
          <GlassyIcon tone="indigo" size="xs" interactive={false}>
            <StudyForgeLogo className="w-4.5 h-4.5 shrink-0 text-white" />
          </GlassyIcon>
          <span className="font-display text-sm font-black tracking-tight leading-none text-stone-900 dark:text-white">
            Study<span className="text-indigo-500 dark:text-indigo-400">Lock</span>
          </span>
        </div>
        <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/25">
          CAPS
        </span>
      </div>

      {/* Global Grade Selector */}
      <div className="px-3 py-3 border-b border-stone-200/70 dark:border-white/[0.08]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Active Grade</span>
          </span>
          <span className="text-[10px] font-mono font-bold text-cyan-600 dark:text-cyan-400">
            Gr {selectedGrade}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-stone-200/70 dark:bg-white/[0.05] border border-stone-200/60 dark:border-white/[0.06] rounded-xl">
          {([10, 11, 12] as GradeLevel[]).map((g) => {
            const isSelected = selectedGrade === g;
            return (
              <button
                key={g}
                onClick={() => handleGradeChange(g)}
                className={`relative py-1 text-xs font-bold rounded-lg transition-colors text-center ${
                  isSelected
                    ? 'text-indigo-700 dark:text-white'
                    : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-200'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="sidebarGradePill"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-indigo-600/80 shadow-xs border border-stone-200 dark:border-indigo-400/40"
                  />
                )}
                <span className="relative z-10">Gr {g}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Nav Links */}
      <div className="p-2.5 space-y-1 flex-1 overflow-y-auto">
        <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-400 dark:text-zinc-500">
          Workspace
        </div>
        {primaryNavItems.map((item) => {
          const isActive =
            currentView === item.id ||
            (item.id === 'simulator' && (currentView === 'simulator' || currentView === 'exams'));
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onNavigate(item.id);
                if (item.id === 'notes' && !selectedSubjectId) {
                  setNotesDrawerLevel('subjects');
                }
                if (!isContextView && onClose) onClose();
              }}
              className={`relative w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-xl transition-colors ${
                isActive
                  ? 'text-white font-bold'
                  : 'text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/50 dark:hover:bg-white/[0.05] font-semibold'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_8px_20px_-6px_rgba(99,102,241,0.65)] border border-indigo-400/35"
                />
              )}
              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <GlassyIcon
                  tone={isActive ? 'obsidian' : item.tone}
                  size="xs"
                  interactive={false}
                >
                  {item.icon}
                </GlassyIcon>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`relative z-10 text-[9px] font-black px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/25'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Footer controls */}
      <div className="p-2.5 border-t border-stone-200/70 dark:border-white/[0.08] space-y-1">
        <button
          onClick={() => {
            if (onOpenFocusLock) onOpenFocusLock();
            if (onClose) onClose();
          }}
          className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold text-stone-700 dark:text-zinc-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
            <span>Focus Lock Engine</span>
          </span>
          <span className="text-[9px] font-mono uppercase text-rose-500 dark:text-rose-300">
            Timer
          </span>
        </button>

        <button
          onClick={() => {
            onNavigate('pricing');
            if (onClose) onClose();
          }}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold text-stone-600 dark:text-zinc-400 hover:bg-stone-200/60 dark:hover:bg-white/[0.05] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5" />
            <span>Plans & Billing</span>
          </span>
          <span className="text-[10px] font-mono uppercase text-indigo-500 dark:text-cyan-300">
            {currentUser.subscriptionTier}
          </span>
        </button>
      </div>
    </div>
  );

  const renderSecondaryDrawer = () => {
    if (currentView === 'papers') {
      return (
        <motion.div
          key="papers-subjects-drawer"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-64 sm:w-72 bg-stone-50/85 dark:bg-[#0D1019]/90 border-r border-stone-200/80 dark:border-white/[0.08] flex flex-col h-full shrink-0 select-none"
        >
          <div className="p-3.5 border-b border-stone-200/70 dark:border-white/[0.08] flex items-center justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-stone-800 dark:text-white block">
                Subjects
              </span>
              <span className="text-[10px] font-semibold text-stone-400 dark:text-zinc-400">
                Grade {selectedGrade} Past Papers
              </span>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded-md border border-indigo-400/25 uppercase">
              CAPS
            </span>
          </div>

          <div className="p-2.5 space-y-1.5 flex-1 overflow-y-auto">
            {enrolledSubjectList.map((sub) => {
              const isSelected = selectedSubjectId === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubjectId(sub.id);
                    if (onClose) onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${
                    isSelected
                      ? 'bg-indigo-500/15 text-indigo-900 dark:text-white border border-indigo-400/35 shadow-xs'
                      : 'text-stone-700 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GlassyIcon tone={sub.tone} size="xs" interactive={false}>
                      {sub.icon}
                    </GlassyIcon>
                    <span className="truncate">{sub.name}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-stone-200/70 dark:border-white/[0.08]">
            <button
              onClick={() => {
                if (onOpenEditSubjects) onOpenEditSubjects();
              }}
              className="w-full py-2 px-3 rounded-xl border border-indigo-400/30 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Edit Subjects</span>
            </button>
          </div>
        </motion.div>
      );
    }

    return (
      <AnimatePresence mode="wait" initial={false}>
        {notesDrawerLevel === 'subjects' ? (
          <motion.div
            key="notes-subjects-drawer"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-64 sm:w-72 flex flex-col h-full shrink-0 select-none bg-stone-50/85 dark:bg-[#0D1019]/90 border-r border-stone-200/80 dark:border-white/[0.08]"
          >
            <div className="p-3.5 border-b border-stone-200/70 dark:border-white/[0.08] flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-stone-800 dark:text-white block">
                  Subjects
                </span>
                <span className="text-[10px] font-semibold text-stone-400 dark:text-zinc-400">
                  Select Grade & Subject
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300 bg-indigo-500/15 border border-indigo-400/25 px-2 py-0.5 rounded-md">
                Gr {selectedGrade}
              </span>
            </div>

            <div className="p-2.5 space-y-1.5 flex-1 overflow-y-auto">
              {enrolledSubjectList.map((sub) => {
                const isSelected = selectedSubjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => handleSelectSubject(sub.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${
                      isSelected
                        ? 'bg-indigo-500/15 text-indigo-900 dark:text-white border border-indigo-400/35'
                        : 'text-stone-700 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GlassyIcon tone={sub.tone} size="xs" interactive={false}>
                        {sub.icon}
                      </GlassyIcon>
                      <span className="truncate">{sub.name}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-stone-400 dark:text-zinc-500" />
                  </button>
                );
              })}
            </div>

            <div className="p-3 border-t border-stone-200/70 dark:border-white/[0.08]">
              <button
                onClick={() => {
                  if (onOpenEditSubjects) onOpenEditSubjects();
                }}
                className="w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-indigo-400/30 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Edit Subjects</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="notes-units-drawer"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-72 sm:w-80 flex flex-col h-full shrink-0 select-none bg-stone-50/85 dark:bg-[#0D1019]/90 border-r border-stone-200/80 dark:border-white/[0.08]"
          >
            <div className="p-3 border-b border-stone-200/70 dark:border-white/[0.08] flex items-center justify-between">
              <button
                onClick={() => setNotesDrawerLevel('subjects')}
                title="Back to Subjects"
                className="flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="uppercase tracking-wide">Subjects</span>
              </button>

              <div className="flex items-center gap-1">
                <div className="flex items-center bg-stone-200/70 dark:bg-white/[0.06] p-0.5 rounded-lg">
                  {([10, 11, 12] as GradeLevel[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => handleGradeChange(g)}
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                        selectedGrade === g
                          ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-2xs'
                          : 'text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-white'
                      }`}
                    >
                      Gr {g}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setIsNotesDrawerCollapsed(true)}
                  title="Collapse topics sidebar"
                  className="p-1 rounded-lg hover:bg-stone-200/60 dark:hover:bg-white/10 text-stone-500 dark:text-zinc-400 transition-colors ml-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3 pt-3 pb-2 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 dark:text-zinc-400 block">
                    Curriculum Topics
                  </span>
                  <span className="text-[10px] font-semibold text-stone-400 dark:text-zinc-500">
                    Grade {selectedGrade} · {currentSubjectUnits.subjectName}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-400/25">
                  {currentSubjectUnits.code}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl text-xs font-bold bg-stone-200/70 dark:bg-white/[0.05] border border-stone-200/60 dark:border-white/[0.06]">
                <button
                  onClick={() => setUnitsGroupingMode('atp')}
                  className={`py-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                    unitsGroupingMode === 'atp'
                      ? 'bg-white dark:bg-white/12 text-stone-900 dark:text-white shadow-2xs font-black'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>ATP Term</span>
                </button>
                <button
                  onClick={() => setUnitsGroupingMode('paper')}
                  className={`py-1 rounded-lg transition-all ${
                    unitsGroupingMode === 'paper'
                      ? 'bg-white dark:bg-white/12 text-stone-900 dark:text-white shadow-2xs font-black'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  By Paper
                </button>
              </div>

              {unitsGroupingMode === 'paper' && (
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg text-[11px] font-bold bg-stone-100 dark:bg-white/[0.04]">
                  {[1, 2].map((p) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPaperNumber(p as 1 | 2)}
                      className={`py-0.5 rounded transition-all ${
                        selectedPaperNumber === p
                          ? 'bg-white dark:bg-indigo-600 text-indigo-700 dark:text-white shadow-2xs'
                          : 'text-stone-600 dark:text-zinc-400'
                      }`}
                    >
                      Paper {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 space-y-3 flex-1 overflow-y-auto text-xs">
              {(() => {
                if (unitsGroupingMode === 'atp') {
                  const atpTopics = getTopicsInAtpOrder(selectedSubjectId, selectedGrade);
                  const terms = [1, 2, 3, 4] as const;

                  return terms.map((termNum) => {
                    const termTopics = atpTopics.filter((t) => (t.term || 1) === termNum);
                    if (termTopics.length === 0) return null;

                    const termTitles: Record<number, string> = {
                      1: 'Term 1 · Weeks 1–11',
                      2: 'Term 2 · Weeks 1–11',
                      3: 'Term 3 · Weeks 1–11',
                      4: 'Term 4 · Revision & Exams',
                    };

                    return (
                      <div key={`term-${termNum}`} className="space-y-1.5">
                        <div className="flex items-center justify-between px-1 pt-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                            {termTitles[termNum]}
                          </span>
                          <span className="text-[9px] font-mono text-stone-400 dark:text-zinc-500">
                            {termTopics.length}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {termTopics.map((topic) => {
                            const isTopicActive = selectedTopicId === topic.id;

                            if (isTopicActive) {
                              return (
                                <div
                                  key={topic.id}
                                  className="border border-indigo-500/50 rounded-2xl bg-indigo-500/10 p-3 space-y-2.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs tracking-tight text-indigo-950 dark:text-white">
                                      {topic.title}
                                    </span>
                                    {topic.paperNumber && (
                                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-200">
                                        P{topic.paperNumber}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-stone-200 dark:bg-white/10">
                                      <div
                                        className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-indigo-500 to-cyan-400"
                                        style={{ width: `${topic.completionPercentage}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] font-mono font-bold shrink-0 text-stone-500 dark:text-zinc-300">
                                      {topic.completionPercentage}%
                                    </span>
                                  </div>

                                  <div className="space-y-1 pt-1">
                                    {topic.subtopics.map((subtopic) => {
                                      const isSubActive = selectedSubtopicId === subtopic.id;
                                      return (
                                        <button
                                          key={subtopic.id}
                                          onClick={() => {
                                            setSelectedTopicId(topic.id);
                                            setSelectedSubtopicId(subtopic.id);
                                            if (topic.paperNumber) {
                                              setSelectedPaperNumber(topic.paperNumber);
                                            }
                                          }}
                                          className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-all flex items-center justify-between ${
                                            isSubActive
                                              ? 'bg-indigo-600 text-white font-bold shadow-xs'
                                              : 'text-stone-700 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-white/[0.06] font-medium'
                                          }`}
                                        >
                                          <span className="truncate pr-2">{subtopic.title}</span>
                                          {subtopic.completed && (
                                            <CheckCircle2
                                              className={`w-3.5 h-3.5 shrink-0 ${
                                                isSubActive ? 'text-white' : 'text-emerald-400'
                                              }`}
                                            />
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            }

                            return (
                              <button
                                key={topic.id}
                                onClick={() => {
                                  setSelectedTopicId(topic.id);
                                  if (topic.paperNumber) {
                                    setSelectedPaperNumber(topic.paperNumber);
                                  }
                                  if (topic.subtopics.length > 0) {
                                    setSelectedSubtopicId(topic.subtopics[0].id);
                                  }
                                }}
                                className="w-full text-left p-2.5 rounded-xl flex items-center justify-between font-bold text-xs transition-all bg-white/80 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-stone-200/80 dark:border-white/[0.08] text-stone-800 dark:text-zinc-200"
                              >
                                <div className="min-w-0 pr-2">
                                  <span className="truncate block">{topic.title}</span>
                                  {topic.atpWeeks && (
                                    <span className="text-[10px] font-normal text-stone-500 dark:text-zinc-400 block truncate">
                                      {topic.atpWeeks}
                                    </span>
                                  )}
                                </div>
                                <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                }

                const activePaperData =
                  selectedPaperNumber === 2
                    ? currentSubjectUnits.units.paper2
                    : currentSubjectUnits.units.paper1;

                return activePaperData.topics.map((topic) => {
                  const isTopicActive = selectedTopicId === topic.id;
                  if (isTopicActive) {
                    return (
                      <div
                        key={topic.id}
                        className="border border-indigo-500/50 rounded-2xl bg-indigo-500/10 p-3.5 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm tracking-tight text-indigo-950 dark:text-white">
                            {topic.title}
                          </span>
                          {topic.term && (
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-700 dark:text-indigo-200">
                              Term {topic.term}
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          {topic.subtopics.map((subtopic) => {
                            const isSubActive = selectedSubtopicId === subtopic.id;
                            return (
                              <button
                                key={subtopic.id}
                                onClick={() => {
                                  setSelectedTopicId(topic.id);
                                  setSelectedSubtopicId(subtopic.id);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                                  isSubActive
                                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                                    : 'text-stone-700 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-white/[0.06] font-medium'
                                }`}
                              >
                                <span className="truncate pr-2">{subtopic.title}</span>
                                {subtopic.completed && (
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSubActive ? 'text-white' : 'text-emerald-400'
                                    }`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setSelectedTopicId(topic.id);
                        if (topic.subtopics.length > 0) {
                          setSelectedSubtopicId(topic.subtopics[0].id);
                        }
                      }}
                      className="w-full text-left p-3.5 rounded-2xl flex items-center justify-between font-bold text-xs transition-all bg-white/80 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] border border-stone-200/80 dark:border-white/[0.08] text-stone-800 dark:text-zinc-200"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="truncate block">{topic.title}</span>
                        {topic.atpWeeks && (
                          <span className="text-[10px] font-normal text-stone-500 dark:text-zinc-400 block truncate">
                            {topic.atpWeeks}
                          </span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 shrink-0 text-stone-400 dark:text-zinc-500" />
                    </button>
                  );
                });
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  return (
    <>
      <aside className="hidden md:flex shrink-0 sticky top-20 h-[calc(100vh-6rem)] rounded-3xl overflow-hidden ios-glass">
        {renderPrimaryNav()}
        {isContextView &&
          (!isNotesDrawerCollapsed || currentView !== 'notes') &&
          renderSecondaryDrawer()}
      </aside>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md"
              onClick={onClose}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative max-w-[92vw] h-full z-10 flex overflow-hidden ios-glass-elevated"
            >
              {renderPrimaryNav()}
              {isContextView &&
                (!isNotesDrawerCollapsed || currentView !== 'notes') &&
                renderSecondaryDrawer()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
