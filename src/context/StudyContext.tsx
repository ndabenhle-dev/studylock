import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import {
  SubjectMeta,
  Topic,
  RevisionNote,
  PracticeQuestion,
  QuizAttempt,
  Flashcard,
  PastPaper,
  PracticalExperiment,
  CheatSheet,
  StudyPlannerTask,
  SchoolAssessmentMark,
  GoalItem,
  NotificationItem,
  GradeLevel,
} from '../types';
import { getSubjectUnitsForGrade } from '../data/atpCurriculumData';
import { CAPS_SUBJECTS, CAPS_TOPICS } from '../data/capsCurriculum';
import { SAMPLE_REVISION_NOTES } from '../data/sampleNotes';
import { SAMPLE_PRACTICE_QUESTIONS } from '../data/sampleQuestions';
import { SAMPLE_PAST_PAPERS } from '../data/samplePastPapers';
import {
  GRADE_10_MATH_PAPERS,
  GRADE_10_MATH_P1_QUESTIONS,
  GRADE_10_MATH_P2_QUESTIONS,
  DBE_PHYSICAL_SCIENCES_G10_P1,
  TESTPAPERS_LIFE_SCIENCES_G10_P1,
} from '../data/pastPapersData';
import { SAMPLE_EXPERIMENTS } from '../data/sampleExperiments';
import { SAMPLE_CHEAT_SHEETS } from '../data/sampleCheatSheets';
import {
  DEMO_PLANNER_TASKS,
  DEMO_SCHOOL_MARKS,
  DEMO_GOALS,
  DEMO_FLASHCARDS,
  DEMO_QUIZ_ATTEMPTS,
  DEMO_NOTIFICATIONS,
} from '../data/demoData';

interface StudyContextType {
  subjects: SubjectMeta[];
  topics: Topic[];
  notes: RevisionNote[];
  questions: PracticeQuestion[];
  pastPapers: PastPaper[];
  experiments: PracticalExperiment[];
  cheatSheets: CheatSheet[];
  flashcards: Flashcard[];
  quizAttempts: QuizAttempt[];
  plannerTasks: StudyPlannerTask[];
  schoolMarks: SchoolAssessmentMark[];
  goals: GoalItem[];
  notifications: NotificationItem[];

  // Selection state
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  availableSubjects: SubjectMeta[];
  availableTopics: Topic[];
  availableNotes: RevisionNote[];
  isGradeRefreshing: boolean;
  selectedSubjectId: string;
  setSelectedSubjectId: (id: string) => void;
  selectedTopicId: string | null;
  setSelectedTopicId: (id: string | null) => void;
  selectedSubtopicId: string | null;
  setSelectedSubtopicId: (id: string | null) => void;
  selectedPaperNumber: 1 | 2;
  setSelectedPaperNumber: (paperNum: 1 | 2) => void;
  notesDrawerLevel: 'subjects' | 'units';
  setNotesDrawerLevel: (level: 'subjects' | 'units') => void;
  isNotesDrawerCollapsed: boolean;
  setIsNotesDrawerCollapsed: (collapsed: boolean) => void;
  toggleNotesDrawerCollapsed: () => void;
  isSwitchingSubject: boolean;
  transitionSubject: { id: string; name: string } | null;
  switchSubject: (id: string) => void;

  // Actions
  toggleNoteBookmark: (noteId: string) => void;
  markNoteCompleted: (noteId: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>) => void;
  updateFlashcardMastery: (cardId: string, level: 'learning' | 'review' | 'mastered') => void;
  addFlashcard: (card: Omit<Flashcard, 'id' | 'timesReviewed' | 'masteryLevel'>) => void;
  addPlannerTask: (task: Omit<StudyPlannerTask, 'id' | 'completed'>) => void;
  togglePlannerTask: (taskId: string) => void;
  deletePlannerTask: (taskId: string) => void;
  addSchoolMark: (mark: Omit<SchoolAssessmentMark, 'id'>) => void;
  updateSchoolMark: (id: string, updated: Partial<Omit<SchoolAssessmentMark, 'id'>>) => void;
  deleteSchoolMark: (id: string) => void;
  addGoal: (goal: Omit<GoalItem, 'id' | 'status'>) => void;
  updateGoalProgress: (goalId: string, progress: number) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  addNewQuestion: (question: PracticeQuestion) => void;
  updateQuestion: (questionId: string, updates: Partial<PracticeQuestion>) => void;
  deleteQuestion: (questionId: string) => void;
  addNote: (note: RevisionNote) => void;
  updateNote: (noteId: string, updates: Partial<RevisionNote>) => void;
  deleteNote: (noteId: string) => void;
  addTopic: (topic: Topic) => void;
  updateTopic: (topicId: string, updates: Partial<Topic>) => void;
  deleteTopic: (topicId: string) => void;
  addSubject: (subject: SubjectMeta) => void;
  updateSubject: (subjectId: string, updates: Partial<SubjectMeta>) => void;
  deleteSubject: (subjectId: string) => void;
  deleteFlashcard: (cardId: string) => void;
  getPaperById: (id: string) => PastPaper | undefined;

  // Calculators
  calculateSubjectAverage: (subjectId: string) => number;
  calculateOverallAverage: () => number;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [subjects, setSubjects] = useState<SubjectMeta[]>(() => {
    const saved = localStorage.getItem('studyforge_subjects');
    return saved ? JSON.parse(saved) : CAPS_SUBJECTS;
  });
  const [topics, setTopics] = useState<Topic[]>(() => {
    const saved = localStorage.getItem('studyforge_topics');
    return saved ? JSON.parse(saved) : CAPS_TOPICS;
  });

  const [notes, setNotes] = useState<RevisionNote[]>(() => {
    const saved = localStorage.getItem('studyforge_notes');
    return saved ? JSON.parse(saved) : SAMPLE_REVISION_NOTES;
  });

  const [questions, setQuestions] = useState<PracticeQuestion[]>(() => {
    const saved = localStorage.getItem('studyforge_questions');
    const existingList: PracticeQuestion[] = saved ? JSON.parse(saved) : SAMPLE_PRACTICE_QUESTIONS;
    const existingIds = new Set(existingList.map((q) => q.id));
    const newQuestions = [...GRADE_10_MATH_P1_QUESTIONS, ...GRADE_10_MATH_P2_QUESTIONS].filter(
      (q) => !existingIds.has(q.id)
    );
    return [...existingList, ...newQuestions];
  });

  const [pastPapers] = useState<PastPaper[]>(() => [
    ...GRADE_10_MATH_PAPERS,
    DBE_PHYSICAL_SCIENCES_G10_P1,
    TESTPAPERS_LIFE_SCIENCES_G10_P1,
    ...SAMPLE_PAST_PAPERS.filter(
      (p) =>
        p.id !== 'paper-math-10-nov-p1' &&
        !GRADE_10_MATH_PAPERS.some((gp) => gp.id === p.id) &&
        p.id !== DBE_PHYSICAL_SCIENCES_G10_P1.id &&
        p.id !== TESTPAPERS_LIFE_SCIENCES_G10_P1.id
    ),
  ]);
  const [experiments] = useState<PracticalExperiment[]>(SAMPLE_EXPERIMENTS);
  const [cheatSheets] = useState<CheatSheet[]>(SAMPLE_CHEAT_SHEETS);

  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => {
    const saved = localStorage.getItem('studyforge_flashcards');
    return saved ? JSON.parse(saved) : DEMO_FLASHCARDS;
  });

  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => {
    const saved = localStorage.getItem('studyforge_quiz_attempts');
    if (!saved) return DEMO_QUIZ_ATTEMPTS;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length >= 6) {
        return parsed;
      }
      return DEMO_QUIZ_ATTEMPTS;
    } catch {
      return DEMO_QUIZ_ATTEMPTS;
    }
  });

  const [plannerTasks, setPlannerTasks] = useState<StudyPlannerTask[]>(() => {
    const saved = localStorage.getItem('studyforge_tasks');
    return saved ? JSON.parse(saved) : DEMO_PLANNER_TASKS;
  });

  const [schoolMarks, setSchoolMarks] = useState<SchoolAssessmentMark[]>(() => {
    const saved = localStorage.getItem('studyforge_marks');
    return saved ? JSON.parse(saved) : DEMO_SCHOOL_MARKS;
  });

  const [goals, setGoals] = useState<GoalItem[]>(() => {
    const saved = localStorage.getItem('studyforge_goals');
    return saved ? JSON.parse(saved) : DEMO_GOALS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('studyforge_notifications');
    return saved ? JSON.parse(saved) : DEMO_NOTIFICATIONS;
  });

  const [isGradeRefreshing, setIsGradeRefreshing] = useState<boolean>(false);

  const [selectedGrade, setSelectedGradeState] = useState<GradeLevel>(() => {
    const saved = localStorage.getItem('studyforge_selected_grade');
    if (saved === '10' || saved === '11' || saved === '12') {
      return parseInt(saved, 10) as GradeLevel;
    }
    return 10;
  });

  const [selectedSubjectId, setSelectedSubjectIdState] = useState<string>('math');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>('alg_exp');
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string | null>('real_rational_irrational');
  const [selectedPaperNumber, setSelectedPaperNumber] = useState<1 | 2>(1);

  // Available subjects dynamically filtered by current selected grade
  const availableSubjects = useMemo(() => {
    return subjects.filter((s) => !s.availableGrades || s.availableGrades.includes(selectedGrade));
  }, [subjects, selectedGrade]);

  // Topics and notes dynamically filtered for the current selected grade
  const availableTopics = useMemo(() => {
    return topics.filter((t) => t.grade === selectedGrade);
  }, [topics, selectedGrade]);

  const availableNotes = useMemo(() => {
    return notes.filter((n) => n.grade === selectedGrade);
  }, [notes, selectedGrade]);

  const setSelectedGrade = (grade: GradeLevel) => {
    setIsGradeRefreshing(true);
    setSelectedGradeState(grade);
    localStorage.setItem('studyforge_selected_grade', grade.toString());

    // Validate that current selected subject is offered in this grade
    const validSubjects = subjects.filter(
      (s) => !s.availableGrades || s.availableGrades.includes(grade)
    );
    let targetSubjectId = selectedSubjectId;
    const isCurrentSubjectValid = validSubjects.some((s) => s.id === selectedSubjectId);
    if (!isCurrentSubjectValid && validSubjects.length > 0) {
      targetSubjectId = validSubjects[0].id;
      setSelectedSubjectIdState(targetSubjectId);
    }

    // Refresh topics & relevant CAPS-aligned study notes for this grade & subject
    try {
      const gradeUnits = getSubjectUnitsForGrade(targetSubjectId, grade);
      const p1Topics = gradeUnits.units.paper1?.topics || [];
      const p2Topics = gradeUnits.units.paper2?.topics || [];

      if (p1Topics.length > 0) {
        setSelectedTopicId(p1Topics[0].id);
        setSelectedPaperNumber(1);
        if (p1Topics[0].subtopics && p1Topics[0].subtopics.length > 0) {
          setSelectedSubtopicId(p1Topics[0].subtopics[0].id);
        } else {
          setSelectedSubtopicId(null);
        }
      } else if (p2Topics.length > 0) {
        setSelectedTopicId(p2Topics[0].id);
        setSelectedPaperNumber(2);
        if (p2Topics[0].subtopics && p2Topics[0].subtopics.length > 0) {
          setSelectedSubtopicId(p2Topics[0].subtopics[0].id);
        } else {
          setSelectedSubtopicId(null);
        }
      }
    } catch (err) {
      console.error('Curriculum refresh error on grade switch:', err);
    }

    setTimeout(() => {
      setIsGradeRefreshing(false);
    }, 250);
  };
  const [notesDrawerLevel, setNotesDrawerLevel] = useState<'subjects' | 'units'>('units');
  const [isNotesDrawerCollapsed, setIsNotesDrawerCollapsed] = useState<boolean>(false);
  const toggleNotesDrawerCollapsed = () => setIsNotesDrawerCollapsed((prev) => !prev);
  const [isSwitchingSubject, setIsSwitchingSubject] = useState<boolean>(false);
  const [transitionSubject, setTransitionSubject] = useState<{ id: string; name: string } | null>(null);
  const transitionTimeoutRef = useRef<any>(null);

  const getSubjectDisplayName = (id: string) => {
    const found = subjects.find((s) => s.id === id);
    if (found) return found.name;
    const enrolledMap: Record<string, string> = {
      math: 'Mathematics',
      lfsc: 'Life Sciences',
      phsc: 'Physical Sciences',
      eng: 'English FAL',
      lo: 'Life Orientation',
      cat: 'CAT',
    };
    return enrolledMap[id] || id;
  };

  const switchSubject = (newSubjectId: string) => {
    if (!newSubjectId) return;
    if (newSubjectId === selectedSubjectId) return;

    const subName = getSubjectDisplayName(newSubjectId);
    setTransitionSubject({ id: newSubjectId, name: subName });
    setIsSwitchingSubject(true);
    setSelectedSubjectIdState(newSubjectId);

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }
    transitionTimeoutRef.current = setTimeout(() => {
      setIsSwitchingSubject(false);
    }, 400);
  };

  const setSelectedSubjectId = (id: string) => {
    if (id && id !== selectedSubjectId) {
      switchSubject(id);
    } else {
      setSelectedSubjectIdState(id);
    }
  };

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('studyforge_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('studyforge_topics', JSON.stringify(topics));
  }, [topics]);

  useEffect(() => {
    localStorage.setItem('studyforge_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('studyforge_questions', JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    localStorage.setItem('studyforge_flashcards', JSON.stringify(flashcards));
  }, [flashcards]);

  useEffect(() => {
    localStorage.setItem('studyforge_quiz_attempts', JSON.stringify(quizAttempts));
  }, [quizAttempts]);

  useEffect(() => {
    localStorage.setItem('studyforge_tasks', JSON.stringify(plannerTasks));
  }, [plannerTasks]);

  useEffect(() => {
    localStorage.setItem('studyforge_marks', JSON.stringify(schoolMarks));
  }, [schoolMarks]);

  useEffect(() => {
    localStorage.setItem('studyforge_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('studyforge_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Actions
  const toggleNoteBookmark = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, isBookmarked: !n.isBookmarked } : n))
    );
  };

  const markNoteCompleted = (noteId: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, isCompleted: true } : n))
    );
  };

  const recordQuizAttempt = (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>) => {
    const newAttempt: QuizAttempt = {
      ...attempt,
      id: 'qa-' + Date.now(),
      timestamp: new Date().toISOString(),
    };
    setQuizAttempts((prev) => [newAttempt, ...prev]);
  };

  const updateFlashcardMastery = (cardId: string, level: 'learning' | 'review' | 'mastered') => {
    setFlashcards((prev) =>
      prev.map((c) =>
        c.id === cardId
          ? {
              ...c,
              masteryLevel: level,
              timesReviewed: c.timesReviewed + 1,
              lastReviewed: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const addFlashcard = (card: Omit<Flashcard, 'id' | 'timesReviewed' | 'masteryLevel'>) => {
    const newCard: Flashcard = {
      ...card,
      id: 'fc-' + Date.now(),
      timesReviewed: 0,
      masteryLevel: 'learning',
    };
    setFlashcards((prev) => [newCard, ...prev]);
  };

  const addPlannerTask = (task: Omit<StudyPlannerTask, 'id' | 'completed'>) => {
    const newTask: StudyPlannerTask = {
      ...task,
      id: 'task-' + Date.now(),
      completed: false,
    };
    setPlannerTasks((prev) => [newTask, ...prev]);
  };

  const togglePlannerTask = (taskId: string) => {
    setPlannerTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const deletePlannerTask = (taskId: string) => {
    setPlannerTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const addSchoolMark = (mark: Omit<SchoolAssessmentMark, 'id'>) => {
    const newMark: SchoolAssessmentMark = {
      ...mark,
      id: 'sm-' + Date.now(),
    };
    setSchoolMarks((prev) => [newMark, ...prev]);
  };

  const updateSchoolMark = (id: string, updated: Partial<Omit<SchoolAssessmentMark, 'id'>>) => {
    setSchoolMarks((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updated } : m))
    );
  };

  const deleteSchoolMark = (id: string) => {
    setSchoolMarks((prev) => prev.filter((m) => m.id !== id));
  };

  const updateQuestion = (questionId: string, updates: Partial<PracticeQuestion>) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, ...updates } : q))
    );
  };

  const deleteQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
  };

  const addNote = (note: RevisionNote) => {
    setNotes((prev) => [note, ...prev]);
  };

  const updateNote = (noteId: string, updates: Partial<RevisionNote>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === noteId ? { ...n, ...updates } : n))
    );
  };

  const deleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  const addTopic = (topic: Topic) => {
    setTopics((prev) => [...prev, topic]);
  };

  const updateTopic = (topicId: string, updates: Partial<Topic>) => {
    setTopics((prev) =>
      prev.map((t) => (t.id === topicId ? { ...t, ...updates } : t))
    );
  };

  const deleteTopic = (topicId: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== topicId));
  };

  const addSubject = (subject: SubjectMeta) => {
    setSubjects((prev) => [...prev, subject]);
  };

  const updateSubject = (subjectId: string, updates: Partial<SubjectMeta>) => {
    setSubjects((prev) =>
      prev.map((s) => (s.id === subjectId ? { ...s, ...updates } : s))
    );
  };

  const deleteSubject = (subjectId: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
  };

  const deleteFlashcard = (cardId: string) => {
    setFlashcards((prev) => prev.filter((c) => c.id !== cardId));
  };

  const addGoal = (goal: Omit<GoalItem, 'id' | 'status'>) => {
    const newGoal: GoalItem = {
      ...goal,
      id: 'g-' + Date.now(),
      status: 'active',
    };
    setGoals((prev) => [newGoal, ...prev]);
  };

  const updateGoalProgress = (goalId: string, progress: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              currentProgress: Math.min(100, Math.max(0, progress)),
              status: progress >= 100 ? 'completed' : 'active',
            }
          : g
      )
    );
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const addNewQuestion = (question: PracticeQuestion) => {
    setQuestions((prev) => [question, ...prev]);
  };

  const getPaperById = (id: string): PastPaper | undefined => {
    return pastPapers.find((p) => p.id === id);
  };

  const calculateSubjectAverage = (subjectId: string): number => {
    const subjectAssessments = schoolMarks.filter((m) => m.subjectId === subjectId);
    if (subjectAssessments.length === 0) return 75; // baseline default
    let totalWeightedScore = 0;
    let totalWeight = 0;
    subjectAssessments.forEach((a) => {
      const percentage = (a.markObtained / a.totalMarks) * 100;
      totalWeightedScore += percentage * a.weightPercentage;
      totalWeight += a.weightPercentage;
    });
    return totalWeight > 0 ? Math.round(totalWeightedScore / totalWeight) : 75;
  };

  const calculateOverallAverage = (): number => {
    const enrolledSubjects = ['math', 'phsc', 'lfsc', 'eng', 'zulu'];
    const avgs = enrolledSubjects.map((s) => calculateSubjectAverage(s));
    const sum = avgs.reduce((acc, v) => acc + v, 0);
    return Math.round(sum / avgs.length);
  };

  return (
    <StudyContext.Provider
      value={{
        subjects,
        topics,
        notes,
        questions,
        pastPapers,
        experiments,
        cheatSheets,
        flashcards,
        quizAttempts,
        plannerTasks,
        schoolMarks,
        goals,
        notifications,
        selectedGrade,
        setSelectedGrade,
        availableSubjects,
        availableTopics,
        availableNotes,
        isGradeRefreshing,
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
        toggleNotesDrawerCollapsed,
        isSwitchingSubject,
        transitionSubject,
        switchSubject,
        toggleNoteBookmark,
        markNoteCompleted,
        recordQuizAttempt,
        updateFlashcardMastery,
        addFlashcard,
        addPlannerTask,
        togglePlannerTask,
        deletePlannerTask,
        addSchoolMark,
        updateSchoolMark,
        deleteSchoolMark,
        addGoal,
        updateGoalProgress,
        markNotificationRead,
        markAllNotificationsRead,
        addNewQuestion,
        updateQuestion,
        deleteQuestion,
        addNote,
        updateNote,
        deleteNote,
        addTopic,
        updateTopic,
        deleteTopic,
        addSubject,
        updateSubject,
        deleteSubject,
        deleteFlashcard,
        getPaperById,
        calculateSubjectAverage,
        calculateOverallAverage,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) throw new Error('useStudy must be used within a StudyProvider');
  return context;
};
