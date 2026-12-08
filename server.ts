import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { getApps, getApp, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth, DecodedIdToken } from 'firebase-admin/auth';

interface AuthenticatedRequest extends Request {
  user?: DecodedIdToken;
}

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed?.projectId || parsed.projectId === 'remixed-project-id') {
      return null;
    }
    return String(parsed.projectId);
  } catch (err) {
    console.error('Failed to read firebase-applet-config.json:', err);
    return null;
  }
}

function getFirebaseAdminAuth() {
  const projectId = loadFirebaseProjectId();
  if (!projectId) return null;
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return getAdminAuth(app);
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    return res.status(503).json({
      error: 'Firebase Authentication is not configured on this server.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to use StudyLock API features.',
    });
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return res.status(401).json({
      error: 'Missing Bearer authentication token.',
    });
  }

  try {
    // verifyIdToken(token) works without IAM on any Firebase / Google Cloud project
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (err: any) {
    console.warn('API Auth verification failed:', err?.code || err?.message);
    return res.status(401).json({
      error: 'Invalid or expired authentication token. Please sign in again.',
    });
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const projectId = loadFirebaseProjectId();

  // Safe server-side Gemini client helper
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // 1. Public Health Check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'StudyLock Server',
      timestamp: new Date().toISOString(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      authConfigured: Boolean(projectId),
      projectId: projectId || null,
    });
  });

  // 2. Verified Auth Identity Endpoint (API Auth Verification)
  app.get('/api/auth/me', requireFirebaseAuth, (req: AuthenticatedRequest, res: Response) => {
    const u = req.user!;
    res.json({
      authenticated: true,
      uid: u.uid,
      email: u.email || null,
      emailVerified: Boolean(u.email_verified),
      name: u.name || null,
      picture: u.picture || null,
      providerId: u.firebase?.sign_in_provider || 'unknown',
      projectId,
      issuedAt: new Date(u.iat * 1000).toISOString(),
      expiresAt: new Date(u.exp * 1000).toISOString(),
    });
  });

  // 3. Protected AI Tutor Endpoint
  app.post('/api/gemini/tutor', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        message,
        grade = 10,
        subject = 'Mathematics',
        topic = 'General CAPS Curriculum',
        mode = 'explain',
      } = req.body;

      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'A valid message is required.' });
      }

      const ai = getGeminiClient();

      if (!ai) {
        const offlineReplies: Record<string, string> = {
          explain: `**StudyLock CAPS Tutor (Offline Mode)**\n\nFor **${subject} (Grade ${grade})** on **${topic}**:\n\n• **Core Concept**: In the South African CAPS syllabus, this topic requires mastering the foundational definitions, identifying the key formulas, and showing every step of your mathematical or scientific working.\n• **CAPS Exam Requirement**: Always state your initial formula, substitute with correct units (SI units), and provide the final answer rounded to 2 decimal places unless stated otherwise.\n\n*Note: To enable live dynamic responses with Gemini, configure your \`GEMINI_API_KEY\` in Settings > Secrets.*`,
          simplify: `**Simplified Breakdown**:\n\nImagine ${topic} like a balance scale. Everything you do to one side, you must do to the other. Break the problem into 3 basic questions: What am I given? What formula connects these? What is the final target variable?`,
          hint: `**Exam Hint**:\n\nLook closely at the given values. Have you checked if all units are in standard SI format? For ${subject}, check if you can factorise or isolate the main variable first!`,
          step_by_step: `**Step-by-Step Method**:\n\n1. Write down all known variables with their units.\n2. Write down the relevant CAPS formula.\n3. Substitute the values into the formula.\n4. Solve algebraically for the unknown.\n5. State the final answer with units and direction (if a vector).`,
        };

        return res.json({
          reply: offlineReplies[mode] || offlineReplies.explain,
          isAiGenerated: false,
        });
      }

      const systemInstruction = `You are the StudyLock AI Study Tutor, an expert South African high school educator specializing in Grades 10–12 CAPS (Curriculum Assessment Policy Statements) and NSC (National Senior Certificate) examinations.
The current student is in Grade ${grade}, studying ${subject} (Topic: ${topic}).
Your current tutoring mode is: "${mode}".
- "explain": Teach the concept deeply with clear definitions, examples, and analogies.
- "simplify": Explain in intuitive, simple terms without overwhelming jargon.
- "hint": Do not give away the solution; provide a Socratic clue guiding the student forward.
- "step_by_step": Provide a numbered, educational walk-through showing all mathematical/scientific steps.
- "quiz_me": Ask the student a challenging CAPS exam-style question and wait for their answer.
- "check_answer": Evaluate the student's attempt, highlighting what was correct, missing steps, and standard marking rubric tips.
- "exam_mode": Give formal exam coaching including mark allocations, common NSC examiner traps, and time management.

Always use clear mathematical notation (e.g. x², √x, ±). Maintain a warm, encouraging, academic tone suitable for South African learners.`;

      const prompt = `Student query: "${message.slice(0, 2000)}"\nMode: ${mode}\nSubject: ${subject} Grade ${grade} - Topic: ${topic}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply: response.text || 'I could not generate a response at this moment. Please try again.',
        isAiGenerated: true,
      });
    } catch (error: any) {
      console.error('Gemini Tutor Error:', error);
      res.status(500).json({
        error: 'AI Tutor service encountered an error',
        details: error.message,
      });
    }
  });

  // 4. Protected AI Question Generator Endpoint
  app.post('/api/gemini/generate-questions', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        grade = 10,
        subject = 'Mathematics',
        topic = 'Algebra',
        count = 3,
        difficulty = 'Medium',
      } = req.body;

      const safeCount = Math.min(10, Math.max(1, Number(count) || 3));
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          questions: [
            {
              id: 'gen-' + Date.now(),
              subjectId: String(subject).toLowerCase().slice(0, 4),
              topicId: 'generated-topic',
              grade,
              questionType: 'multiple_choice',
              difficulty,
              marks: 3,
              questionText: `Sample CAPS Practice Question (${subject} Grade ${grade} - ${topic}): Solve for x in the equation 2x² - 8x = 0.`,
              options: ['x = 0 or x = 4', 'x = 2 or x = -2', 'x = 4 only', 'x = -4 or x = 0'],
              correctAnswer: 0,
              explanation: 'Factor out 2x: 2x(x - 4) = 0. By the zero product property, 2x = 0 => x = 0, or x - 4 = 0 => x = 4.',
              hints: ['Extract the common factor 2x first.'],
              capsTag: `CAPS ${subject} Grade ${grade}`,
            },
          ],
          isAiGenerated: false,
        });
      }

      const prompt = `Generate ${safeCount} original South African CAPS/NSC examination questions for Grade ${grade} ${subject} on the topic "${topic}" at "${difficulty}" difficulty level.
Return strictly valid JSON in an array format matching this JSON structure:
[
  {
    "questionText": "Question description...",
    "questionType": "multiple_choice",
    "difficulty": "${difficulty}",
    "marks": 3,
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Detailed explanation showing step-by-step CAPS marking rubric...",
    "hints": ["Helpful hint 1"],
    "capsTag": "CAPS ${subject} Gr ${grade} - ${topic}"
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      let parsed = [];
      try {
        parsed = JSON.parse(response.text || '[]');
      } catch {
        parsed = [];
      }

      res.json({
        questions: parsed,
        isAiGenerated: true,
      });
    } catch (error: any) {
      console.error('Question Generation Error:', error);
      res.status(500).json({ error: 'Failed to generate questions', details: error.message });
    }
  });

  // 5. Protected AI Marking & Feedback Endpoint
  app.post('/api/gemini/mark-answer', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    const {
      questionText,
      studentAnswer,
      modelAnswer,
      totalMarks = 5,
      subject = 'Mathematics',
      grade = 10,
    } = req.body;

    try {
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          awardedMarks: Math.min(totalMarks, Math.max(1, Math.round(totalMarks * 0.75))),
          totalMarks,
          feedback: 'Good attempt. You demonstrated understanding of the core concept. Ensure you show all intermediate working steps and write down exact units in final answers according to CAPS NSC marking criteria.',
          strengths: ['Addressed the main question requirements', 'Correct general approach'],
          improvements: ['Include full mathematical reasoning or scientific units'],
          isAiGenerated: false,
        });
      }

      const prompt = `You are a South African NSC examiner for Grade ${grade} ${subject}.
Evaluate the student's answer against the question and model answer.

Question:
"${String(questionText || '').slice(0, 2000)}"

Model Solution / Marking Guidelines:
"${String(modelAnswer || '').slice(0, 2000)}"

Student's Submitted Answer:
"${String(studentAnswer || '').slice(0, 4000)}"

Total Available Marks: ${totalMarks}

Provide an educational marking assessment in strictly valid JSON:
{
  "awardedMarks": number (between 0 and ${totalMarks}),
  "totalMarks": ${totalMarks},
  "feedback": "Overall constructive feedback explaining the mark...",
  "strengths": ["Point 1", "Point 2"],
  "improvements": ["Point 1", "Point 2"],
  "modelComparison": "Brief explanation of how the student answer compares to the ideal NSC memo solution"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      let evaluation = null;
      try {
        evaluation = JSON.parse(response.text || '{}');
      } catch {
        evaluation = {
          awardedMarks: Math.round(totalMarks / 2),
          totalMarks,
          feedback: response.text,
          strengths: [],
          improvements: [],
        };
      }

      res.json({ ...evaluation, isAiGenerated: true });
    } catch (error: any) {
      console.error('Marking Error, using fallback:', error);
      res.json({
        awardedMarks: Math.min(totalMarks, Math.max(1, Math.round(totalMarks * 0.7))),
        totalMarks,
        feedback: 'Your answer demonstrates understanding of the subject matter. Ensure that you clearly state each algebraic or scientific step, show calculations, and verify units per CAPS NSC criteria.',
        strengths: ['Addressed the question prompt', 'Logical progression shown'],
        improvements: ['Elaborate on intermediate reasoning steps and final conclusions'],
        isAiGenerated: false,
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Express v5 syntax
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyLock Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
});
