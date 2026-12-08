// Client-side API service to communicate with backend Express server endpoints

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

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (error) {
    return { status: 'offline', error };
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
    const res = await fetch('/api/gemini/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    return await res.json();
  } catch (err: any) {
    return {
      reply: 'Unable to reach the StudyForge AI Tutor service. Please check your connection.',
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
    const res = await fetch('/api/gemini/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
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
    const res = await fetch('/api/gemini/mark-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
