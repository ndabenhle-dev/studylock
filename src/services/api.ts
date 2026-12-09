// Client-side API service to communicate with authenticated backend Express endpoints
import { auth, firebaseConfigError, isFirebaseConfigured } from '../firebase';

export interface TutorResponse {
  reply: string;
  isAiGenerated: boolean;
  error?: string;
}

export interface QuestionGenResponse {
  questions: any[];
  isAiGenerated: boolean;
  error?: string;
}

export interface MarkingResponse {
  awardedMarks: number;
  totalMarks: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  isAiGenerated: boolean;
  error?: string;
}

export interface ApiAuthSession {
  authenticated: boolean;
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
  providerId: string;
  projectId: string | null;
  issuedAt: string;
  expiresAt: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const currentUser = auth?.currentUser;
  if (currentUser) {
    const token = await currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (error) {
    return { status: 'offline', error };
  }
}

export async function verifyApiAuthSession(): Promise<ApiAuthSession | null> {
  try {
    if (!isFirebaseConfigured || !auth?.currentUser) return null;
    const headers = await getAuthHeaders();
    const res = await fetch('/api/auth/me', { headers });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function askAITutor(params: {
  message: string;
  grade?: number;
  subject?: string;
  topic?: string;
  mode?: string;
}): Promise<TutorResponse> {
  try {
    if (!isFirebaseConfigured || !auth) {
      return {
        reply: firebaseConfigError || 'Firebase is not configured.',
        isAiGenerated: false,
        error: firebaseConfigError || 'Firebase not configured',
      };
    }
    if (!auth.currentUser) {
      return {
        reply: 'Please sign in or register an account to access the StudyLock AI Tutor.',
        isAiGenerated: false,
        error: 'Authentication required',
      };
    }
    const headers = await getAuthHeaders();
    const res = await fetch('/api/gemini/tutor', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    if (res.status === 401) {
      return {
        reply: 'Your session needs authentication. Please sign in to continue using the StudyLock AI Tutor.',
        isAiGenerated: false,
        error: 'Unauthorized',
      };
    }
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    return {
      reply: 'Unable to reach the StudyLock AI Tutor service. Please check your connection.',
      isAiGenerated: false,
      error: err.message,
    };
  }
}

export async function generateAIQuestions(params: {
  grade?: number;
  subject?: string;
  topic?: string;
  count?: number;
  difficulty?: string;
}): Promise<QuestionGenResponse> {
  try {
    if (!isFirebaseConfigured || !auth) {
      return {
        questions: [],
        isAiGenerated: false,
        error: firebaseConfigError || 'Firebase is not configured.',
      };
    }
    if (!auth.currentUser) {
      return {
        questions: [],
        isAiGenerated: false,
        error: 'Please sign in to generate AI practice questions.',
      };
    }
    const headers = await getAuthHeaders();
    const res = await fetch('/api/gemini/generate-questions', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error || `Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    return {
      questions: [],
      isAiGenerated: false,
      error: err.message,
    };
  }
}

export async function askGeminiTutor(params: {
  prompt?: string;
  message?: string;
  grade?: number;
  subject?: string;
  topic?: string;
  context?: string;
  conversationHistory?: any[];
}): Promise<TutorResponse> {
  return askAITutor({
    message: params.prompt || params.message || '',
    grade: params.grade,
    subject: params.subject,
    topic: params.topic || params.context,
  });
}

export const generateQuestionsWithAI = generateAIQuestions;

export async function markAnswerWithAI(params: {
  questionText: string;
  studentAnswer: string;
  modelAnswer: string;
  totalMarks?: number;
  subject?: string;
  grade?: number;
}): Promise<MarkingResponse> {
  try {
    if (!isFirebaseConfigured || !auth) {
      return {
        awardedMarks: 0,
        totalMarks: params.totalMarks || 5,
        feedback: firebaseConfigError || 'Firebase is not configured.',
        strengths: [],
        improvements: [],
        isAiGenerated: false,
        error: firebaseConfigError || 'Firebase not configured',
      };
    }
    if (!auth.currentUser) {
      return {
        awardedMarks: 0,
        totalMarks: params.totalMarks || 5,
        feedback: 'Please sign in to use AI answer marking.',
        strengths: [],
        improvements: [],
        isAiGenerated: false,
        error: 'Authentication required',
      };
    }
    const headers = await getAuthHeaders();
    const res = await fetch('/api/gemini/mark-answer', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    return {
      awardedMarks: 0,
      totalMarks: params.totalMarks || 5,
      feedback: 'Could not connect to AI marking service.',
      strengths: [],
      improvements: [],
      isAiGenerated: false,
      error: err.message,
    };
  }
}
