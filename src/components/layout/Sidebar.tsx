import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStudy } from '../../context/StudyContext';
import { useAuth } from '../../context/AuthContext';
import { StudyForgeLogo } from '../common/StudyForgeLogo';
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
  ChevronDown,
  Calculator,
  LayoutDashboard,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar,
  GraduationCap,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import {
  getSubjectUnitsForGrade,
  getTopicsInAtpOrder,
  TopicUnit,
} from '../../data/atpCurriculumData';
import { ENROLLED_SUBJECTS_UNITS } from '../../data/simpleStudyNotesData';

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
    subjects,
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

  // Tier 2 Accordion State for Papers & Topics
  const [expandedPapers, setExpandedPapers] = useState<Record<number, boolean>>({
    1: true,
    2: false,
  });
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({
    alg_exp: true,
  });
  // Grouping mode: 'atp' (By Term 1-4) or 'paper' (Paper 1 & 2)
  const [unitsGroupingMode, setUnitsGroupingMode] = useState<'atp' | 'paper'>('atp');

  // Toggle paper accordion
  const togglePaper = (paperNumber: 1 | 2) => {
    setExpandedPapers((prev) => ({
      ...prev,
      [paperNumber]: !prev[paperNumber],
    }));
  };

  // Toggle topic accordion
  const toggleTopic = (topicId: string) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicId]: !prev[topicId],
    }));
  };

  // 1. PRIMARY NAVIGATION BAR (FAR LEFT)
  // Exact 9 items matching the user requirements
  const primaryNavItems = [
    { id: 'dashboard', label: 'Student Space', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'notes', label: 'Notes', icon: <FileText className="w-4 h-4" /> },
    { id: 'quizzes', label: 'Quizzes', icon: <Timer className="w-4 h-4" /> },
    { id: 'practice', label: 'Questions by Topic', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'tutor', label: 'StudyForge AI', icon: <Sparkles className="w-4 h-4" />, badge: 'AI' },
    { id: 'papers', label: 'Past Papers', icon: <Scroll className="w-4 h-4" /> },
    { id: 'simulator', label: 'Exam Builder', icon: <PenTool className="w-4 h-4" /> },
    { id: 'create', label: 'Create Your Own', icon: <PlusCircle className="w-4 h-4" /> },
    { id: 'homework', label: 'Homework', icon: <CalendarCheck className="w-4 h-4" /> },
  ];

  // 6 ENROLLED SUBJECTS SPECIFIED IN CAPS REQUIREMENT
  const enrolledSubjectList = [
    { id: 'math', name: 'Mathematics', code: 'MATH', icon: <Calculator className="w-4 h-4 text-blue-600" /> },
    { id: 'lfsc', name: 'Life Sciences', code: 'LFSC', icon: <Dna className="w-4 h-4 text-emerald-600" /> },
    { id: 'phsc', name: 'Physical Sciences', code: 'PHSC', icon: <Atom className="w-4 h-4 text-amber-600" /> },
    { id: 'eng', name: 'English FAL', code: 'ENGL', icon: <BookOpen className="w-4 h-4 text-rose-600" /> },
    { id: 'lo', name: 'Life Orientation', code: 'LIFE', icon: <HeartHandshake className="w-4 h-4 text-pink-600" /> },
    { id: 'cat', name: 'CAT', code: 'CATP', icon: <Laptop className="w-4 h-4 text-indigo-600" /> },
  ];

  // Auto-expand current selected topic when changed
  useEffect(() => {
    if (selectedTopicId) {
      setExpandedTopics((prev) => ({ ...prev, [selectedTopicId]: true }));
    }
  }, [selectedTopicId]);

  // Current Subject Units Data for the active Grade
  const currentSubjectUnits = getSubjectUnitsForGrade(selectedSubjectId, selectedGrade);

  // Handle grade change
  const handleGradeChange = (newGrade: GradeLevel) => {
    setSelectedGrade(newGrade);
    const newSubjectData = getSubjectUnitsForGrade(selectedSubjectId, newGrade);
    const firstPaper = newSubjectData.units.paper1;
    if (firstPaper && firstPaper.topics.length > 0) {
      const firstTopic = firstPaper.topics[0];
      setSelectedTopicId(firstTopic.id);
      setSelectedPaperNumber(1);
      setExpandedTopics({ [firstTopic.id]: true });
      if (firstTopic.subtopics.length > 0) {
        setSelectedSubtopicId(firstTopic.subtopics[0].id);
      }
    }
  };

  // Handle subject selection from SUBJECTS drawer
  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setNotesDrawerLevel('units');

    // Auto-select first topic & subtopic of the new subject for the active grade
    const newSubjectData = getSubjectUnitsForGrade(subjectId, selectedGrade);
    const firstPaper = newSubjectData.units.paper1;
    if (firstPaper && firstPaper.topics.length > 0) {
      const firstTopic = firstPaper.topics[0];
      setSelectedTopicId(firstTopic.id);
      setSelectedPaperNumber(1);
      setExpandedTopics({ [firstTopic.id]: true });
      if (firstTopic.subtopics.length > 0) {
        setSelectedSubtopicId(firstTopic.subtopics[0].id);
      }
    }
  };

  // Handle subtopic click
  const handleSelectSubtopic = (paperNum: 1 | 2, topicId: string, subtopicId: string) => {
    setSelectedPaperNumber(paperNum);
    setSelectedTopicId(topicId);
    setSelectedSubtopicId(subtopicId);
    if (currentView !== 'notes') {
      onNavigate('notes');
    }
    if (onClose) onClose();
  };

  // Whether Secondary Context Drawer should be displayed adjacent to Primary Bar
  const isContextView = currentView === 'notes' || currentView === 'papers';

  // Render Tier 1: Primary Navigation Bar
  const renderPrimaryNav = () => (
    <div className="w-56 flex flex-col h-full shrink-0 select-none bg-white border-r border-stone-200/80">
      {/* Top Header with Study Forge Logo */}
      <div className="p-3 border-b border-stone-100 bg-white flex items-center justify-between">
        <div
          className="flex items-center gap-2.5 cursor-pointer select-none"
          onClick={() => onNavigate('dashboard')}
        >
          <div className="p-1 rounded-lg bg-stone-50 border border-stone-200/80 shadow-2xs">
            <StudyForgeLogo className="w-7 h-7 shrink-0" />
          </div>
          <span className="text-sm font-black tracking-tight leading-none text-stone-900">
            Study Forge
          </span>
        </div>
      </div>

      {/* Global Grade Selector */}
      <div className="px-3 py-2.5 bg-stone-50/80 border-b border-stone-200/70">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>Grade Filter</span>
          </span>
          <span className="text-[9px] font-extrabold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
            CAPS
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-stone-200/70 rounded-xl">
          {([10, 11, 12] as GradeLevel[]).map((g) => {
            const isSelected = selectedGrade === g;
            return (
              <button
                key={g}
                onClick={() => handleGradeChange(g)}
                className={`py-1 text-xs font-bold rounded-lg transition-all text-center ${
                  isSelected
                    ? 'bg-white text-indigo-700 shadow-2xs font-black ring-1 ring-stone-900/5'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-white/50'
                }`}
                title={`Filter curriculum and study notes for Grade ${g}`}
              >
                Gr {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* 9 Primary Nav Links */}
      <div className="p-2 space-y-1 flex-1 overflow-y-auto">
        <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
          Main Menu
        </div>
        {primaryNavItems.map((item) => {
          const isActive =
            currentView === item.id ||
            (item.id === 'simulator' && (currentView === 'simulator' || currentView === 'exams'));
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                if (item.id === 'notes') {
                  if (!selectedSubjectId) setNotesDrawerLevel('subjects');
                }
                if (!isContextView && onClose) onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 font-semibold'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={isActive ? 'text-white' : 'text-stone-500'}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-indigo-800 text-white' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer controls */}
      <div className="p-2 border-t border-stone-200 bg-stone-50/80 space-y-1">
        <button
          onClick={() => {
            if (onOpenFocusLock) onOpenFocusLock();
            else onNavigate('studylock');
            if (onClose) onClose();
          }}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-600 hover:bg-stone-200/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-indigo-600" />
            <span>StudyLock</span>
          </span>
          <span className="text-[10px] font-medium text-stone-400">
            CAPS
          </span>
        </button>

        <button
          onClick={() => {
            onNavigate('settings');
            if (onClose) onClose();
          }}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-600 hover:bg-stone-200/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5 text-stone-500" />
            <span>Preferences</span>
          </span>
          <span className="text-[10px] font-mono text-stone-400">
            ZAR
          </span>
        </button>
      </div>
    </div>
  );

  // Render Tier 2: Secondary Context Drawer
  const renderSecondaryDrawer = () => {
    // A. PAST PAPERS MODE: SUBJECTS DRAWER
    if (currentView === 'papers') {
      return (
        <motion.div
          key="papers-subjects-drawer"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="w-64 sm:w-72 bg-stone-50/95 border-r border-stone-200 flex flex-col h-full shrink-0 select-none"
        >
          <div className="p-3 border-b border-stone-200 bg-white flex items-center justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-stone-700 block">
                SUBJECTS
              </span>
              <span className="text-[10px] font-semibold text-stone-400">
                Grade {selectedGrade} Past Papers
              </span>
            </div>
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full uppercase">
              CAPS
            </span>
          </div>

          {/* Grade Selector for Papers */}
          <div className="px-3 pt-2.5 pb-1">
            <div className="grid grid-cols-3 gap-1 p-1 bg-stone-200/80 rounded-xl">
              {([10, 11, 12] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  onClick={() => handleGradeChange(g)}
                  className={`py-1 text-xs font-bold rounded-lg transition-all ${
                    selectedGrade === g
                      ? 'bg-white text-stone-900 shadow-2xs font-extrabold ring-1 ring-stone-900/5'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Gr {g}
                </button>
              ))}
            </div>
          </div>

          <div className="p-2 space-y-1 flex-1 overflow-y-auto">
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
                      ? 'bg-white text-indigo-900 border border-indigo-200 shadow-xs ring-1 ring-indigo-500/20'
                      : 'text-stone-700 hover:bg-white/80 hover:text-stone-900'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{sub.icon}</span>
                    <span className="truncate">{sub.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <div className="flex items-center gap-0.5">
                      {([10, 11, 12] as GradeLevel[]).map((g) => {
                        const isCurrent = selectedGrade === g;
                        return (
                          <span
                            key={g}
                            className={`text-[8px] font-black px-1 py-0.5 rounded leading-none transition-all ${
                              isCurrent
                                ? 'bg-indigo-600 text-white shadow-2xs font-extrabold'
                                : 'bg-stone-200/70 text-stone-500'
                            }`}
                            title={`Grade ${g}${isCurrent ? ' (Active Filter)' : ''}`}
                          >
                            G{g}
                          </span>
                        );
                      })}
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-stone-200 bg-white">
            <button
              onClick={() => {
                if (onOpenEditSubjects) onOpenEditSubjects();
              }}
              className="w-full py-2 px-3 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 text-indigo-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Edit subjects</span>
            </button>
          </div>
        </motion.div>
      );
    }

    // B & C: NOTES MODE (SUBJECTS <-> UNITS with 200ms slide/fade)
    return (
      <AnimatePresence mode="wait" initial={false}>
        {notesDrawerLevel === 'subjects' ? (
          <motion.div
            key="notes-subjects-drawer"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-64 sm:w-72 flex flex-col h-full shrink-0 select-none bg-stone-50/95 border-r border-stone-200"
          >
            <div className="p-3 border-b border-stone-200 bg-white flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-stone-700 block">
                  SUBJECTS
                </span>
                <span className="text-[10px] font-semibold text-stone-400">
                  Select Grade & Subject
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                Gr {selectedGrade}
              </span>
            </div>

            {/* Prominent Grade Selector Pill */}
            <div className="px-3 pt-3 pb-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                  Choose Grade
                </span>
                <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
                  ATP Aligned
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-stone-200/80 rounded-xl">
                {([10, 11, 12] as GradeLevel[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => handleGradeChange(g)}
                    className={`py-1 text-xs font-bold rounded-lg transition-all ${
                      selectedGrade === g
                        ? 'bg-white text-stone-900 shadow-2xs font-extrabold ring-1 ring-stone-900/5'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2 space-y-1 flex-1 overflow-y-auto">
              {enrolledSubjectList.map((sub) => {
                const isSelected = selectedSubjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => handleSelectSubject(sub.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${
                      isSelected
                        ? 'bg-white text-indigo-900 border border-indigo-200 shadow-xs ring-1 ring-indigo-500/20'
                        : 'text-stone-700 hover:bg-white/80 hover:text-stone-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0">{sub.icon}</span>
                      <span className="truncate">{sub.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <div className="flex items-center gap-0.5">
                        {([10, 11, 12] as GradeLevel[]).map((g) => {
                          const isCurrent = selectedGrade === g;
                          return (
                            <span
                              key={g}
                              className={`text-[8px] font-black px-1 py-0.5 rounded leading-none transition-all ${
                                isCurrent
                                  ? 'bg-indigo-600 text-white shadow-2xs font-extrabold'
                                  : 'bg-stone-200/70 text-stone-500'
                              }`}
                              title={`Grade ${g}${isCurrent ? ' (Active Filter)' : ''}`}
                            >
                              G{g}
                            </span>
                          );
                        })}
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0 text-stone-400" />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-3 border-t border-stone-200 bg-white">
              <button
                onClick={() => {
                  if (onOpenEditSubjects) onOpenEditSubjects();
                }}
                className="w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 text-indigo-700 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Edit subjects</span>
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
            className="w-72 sm:w-80 flex flex-col h-full shrink-0 select-none bg-stone-50/95 border-r border-stone-200"
          >
            {/* Top Header with Back arrow to return to SUBJECTS and Grade pill */}
            <div className="p-3 border-b border-stone-200 bg-white flex items-center justify-between">
              <button
                onClick={() => setNotesDrawerLevel('subjects')}
                title="Back to Subjects"
                className="flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="uppercase tracking-wide">SUBJECTS</span>
              </button>

              <div className="flex items-center gap-1">
                {/* Grade switch pills inside units view */}
                <div className="flex items-center bg-stone-100 p-0.5 rounded-lg">
                  {([10, 11, 12] as GradeLevel[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => handleGradeChange(g)}
                      className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                        selectedGrade === g
                          ? 'bg-white text-indigo-700 shadow-2xs font-extrabold'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                      title={`Switch to Grade ${g}`}
                    >
                      Gr {g}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setIsNotesDrawerCollapsed(true)}
                  title="Collapse topics sidebar"
                  className="p-1 rounded-lg hover:bg-stone-100 text-stone-500 transition-colors ml-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TOPICS Header & Arrangement Selector (ATP Term vs Paper) */}
            <div className="px-3 pt-3 pb-2 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 block">
                    CURRICULUM TOPICS
                  </span>
                  <span className="text-[10px] font-semibold text-stone-400">
                    Grade {selectedGrade} • {currentSubjectUnits.subjectName}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    {([10, 11, 12] as GradeLevel[]).map((g) => {
                      const isCurrent = selectedGrade === g;
                      return (
                        <span
                          key={g}
                          className={`text-[8px] font-black px-1 py-0.5 rounded leading-none ${
                            isCurrent
                              ? 'bg-indigo-600 text-white font-extrabold'
                              : 'bg-stone-200/70 text-stone-500'
                          }`}
                          title={`Grade ${g}${isCurrent ? ' (Active Filter)' : ''}`}
                        >
                          G{g}
                        </span>
                      );
                    })}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {currentSubjectUnits.code}
                  </span>
                </div>
              </div>

              {/* View arrangement switcher: ATP (By Term) vs By Paper */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl text-xs font-bold bg-stone-200/70 border border-stone-200">
                <button
                  onClick={() => setUnitsGroupingMode('atp')}
                  className={`py-1 rounded-lg transition-all flex items-center justify-center gap-1 ${
                    unitsGroupingMode === 'atp'
                      ? 'bg-white text-stone-900 shadow-2xs font-black'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Calendar className="w-3 h-3" />
                  <span>ATP (By Term)</span>
                </button>
                <button
                  onClick={() => setUnitsGroupingMode('paper')}
                  className={`py-1 rounded-lg transition-all ${
                    unitsGroupingMode === 'paper'
                      ? 'bg-white text-stone-900 shadow-2xs font-black'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  By Paper
                </button>
              </div>

              {/* If in By Paper mode, show Paper 1 / Paper 2 selector */}
              {unitsGroupingMode === 'paper' && (
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg text-[11px] font-bold bg-stone-100">
                  <button
                    onClick={() => setSelectedPaperNumber(1)}
                    className={`py-0.5 rounded transition-all ${
                      selectedPaperNumber === 1
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Paper 1
                  </button>
                  <button
                    onClick={() => setSelectedPaperNumber(2)}
                    className={`py-0.5 rounded transition-all ${
                      selectedPaperNumber === 2
                        ? 'bg-white text-indigo-700 shadow-2xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    Paper 2
                  </button>
                </div>
              )}
            </div>

            {/* Topics Body */}
            <div className="p-3 space-y-3 flex-1 overflow-y-auto text-xs">
              {(() => {
                // If ATP Mode: Group all topics by Term 1-4
                if (unitsGroupingMode === 'atp') {
                  const atpTopics = getTopicsInAtpOrder(selectedSubjectId, selectedGrade);
                  const terms = [1, 2, 3, 4] as const;

                  return terms.map((termNum) => {
                    const termTopics = atpTopics.filter((t) => (t.term || 1) === termNum);
                    if (termTopics.length === 0) return null;

                    const termTitles: Record<number, string> = {
                      1: 'Term 1 • Weeks 1–11',
                      2: 'Term 2 • Weeks 1–11',
                      3: 'Term 3 • Weeks 1–11',
                      4: 'Term 4 • Revision & Exams',
                    };

                    return (
                      <div key={`term-${termNum}`} className="space-y-1.5">
                        {/* Term Header */}
                        <div className="flex items-center justify-between px-1 pt-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">
                            {termTitles[termNum]}
                          </span>
                          <span className="text-[9px] font-bold text-stone-400">
                            {termTopics.length} {termTopics.length === 1 ? 'Topic' : 'Topics'}
                          </span>
                        </div>

                        {/* Topics in this term */}
                        <div className="space-y-1.5">
                          {termTopics.map((topic) => {
                            const isTopicActive = selectedTopicId === topic.id;

                            if (isTopicActive) {
                              return (
                                <div
                                  key={topic.id}
                                  className="border-2 border-indigo-600 rounded-2xl bg-indigo-50/50 p-3 space-y-2.5 shadow-xs"
                                >
                                  {/* Active Topic Header */}
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs tracking-tight text-indigo-950">
                                      {topic.title}
                                    </span>
                                    <div className="flex items-center gap-1 shrink-0">
                                      {topic.paperNumber && (
                                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                                          P{topic.paperNumber}
                                        </span>
                                      )}
                                      {topic.atpWeeks && (
                                        <span className="text-[9px] font-semibold text-stone-500 hidden sm:inline">
                                          {topic.atpWeeks.split('•')[1] || topic.atpWeeks}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Progress Bar */}
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-stone-200">
                                      <div
                                        className="h-full rounded-full transition-all duration-300 bg-indigo-600"
                                        style={{ width: `${topic.completionPercentage}%` }}
                                      />
                                    </div>
                                    <span className="text-[10px] font-bold shrink-0 text-stone-500">
                                      {topic.completionPercentage}%
                                    </span>
                                  </div>

                                  {/* Subtopics List */}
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
                                              : 'text-stone-700 hover:bg-stone-100 font-medium'
                                          }`}
                                        >
                                          <span className="truncate pr-2">{subtopic.title}</span>
                                          {subtopic.completed && (
                                            <CheckCircle2
                                              className={`w-3.5 h-3.5 shrink-0 ${
                                                isSubActive ? 'text-white' : 'text-emerald-600'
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
                                className="w-full text-left p-2.5 rounded-xl flex items-center justify-between font-bold text-xs transition-all bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 shadow-2xs"
                              >
                                <div className="min-w-0 pr-2">
                                  <span className="truncate block">{topic.title}</span>
                                  {topic.atpWeeks && (
                                    <span className="text-[10px] font-normal text-stone-500 block truncate">
                                      {topic.atpWeeks}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {topic.paperNumber && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                                      P{topic.paperNumber}
                                    </span>
                                  )}
                                  <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                }

                // If Paper Mode: Show Paper 1 or Paper 2 topics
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
                        className="border-2 border-indigo-600 rounded-2xl bg-indigo-50/50 p-3.5 space-y-3 shadow-xs"
                      >
                        {/* Active Topic Header */}
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm tracking-tight text-indigo-950">
                            {topic.title}
                          </span>
                          {topic.term && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                              Term {topic.term}
                            </span>
                          )}
                        </div>

                        {/* Progress Bar */}
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden bg-stone-200">
                            <div
                              className="h-full rounded-full transition-all duration-300 bg-indigo-600"
                              style={{ width: `${topic.completionPercentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold shrink-0 text-stone-500">
                            {topic.completionPercentage}%
                          </span>
                        </div>

                        {/* Subtopics List */}
                        <div className="space-y-1 pt-1">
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
                                    : 'text-stone-700 hover:bg-stone-100 font-medium'
                                }`}
                              >
                                <span className="truncate pr-2">{subtopic.title}</span>
                                {subtopic.completed && (
                                  <CheckCircle2
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSubActive ? 'text-white' : 'text-emerald-600'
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
                      className="w-full text-left p-3.5 rounded-2xl flex items-center justify-between font-bold text-xs transition-all bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 shadow-2xs"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="truncate block">{topic.title}</span>
                        {topic.atpWeeks && (
                          <span className="text-[10px] font-normal text-stone-500 block truncate">
                            {topic.atpWeeks}
                          </span>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 shrink-0 text-stone-400" />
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
      {/* DESKTOP TWO-TIER DUAL-DRAWER */}
      <aside className="hidden md:flex shrink-0 sticky top-16 h-[calc(100vh-4rem)] rounded-2xl overflow-hidden shadow-xs border border-stone-200/80 bg-white">
        {/* Tier 1: Primary Bar */}
        {renderPrimaryNav()}

        {/* Tier 2: Secondary Context Drawer */}
        {isContextView &&
          (!isNotesDrawerCollapsed || currentView !== 'notes') &&
          renderSecondaryDrawer()}
      </aside>

      {/* MOBILE DRAWER MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div className="relative max-w-[90vw] h-full shadow-2xl z-10 flex animate-in slide-in-from-left duration-200 overflow-hidden bg-white">
            {renderPrimaryNav()}
            {isContextView &&
              (!isNotesDrawerCollapsed || currentView !== 'notes') &&
              renderSecondaryDrawer()}
          </div>
        </div>
      )}
    </>
  );
};
