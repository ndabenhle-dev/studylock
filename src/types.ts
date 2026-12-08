// Re-export all comprehensive domain models
export * from './types/index';

// Legacy types for compatibility
export interface Subject {
  id: string;
  name: string;
  color: string;
  targetMinutes: number;
}

export interface QuizQuestion {
  id: string;
  subjectId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  subjectName: string;
  plannedMinutes: number;
  completedMinutes: number;
  timestamp: string;
  strictMode: boolean;
  unlockedViaQuiz: boolean;
  notes?: string;
}

export interface BlockedItem {
  id: string;
  name: string;
  icon: string;
  category: 'Social' | 'Entertainment' | 'Gaming' | 'Shopping';
  isBlocked: boolean;
}

export type TimerMode = 'study' | 'short_break' | 'long_break';

export interface SoundScape {
  id: string;
  name: string;
  icon: string;
  type: 'rain' | 'whitenoise' | 'binaural' | 'waves';
}
