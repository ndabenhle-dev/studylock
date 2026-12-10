// Comprehensive TypeScript definitions for StudyForge (South African CAPS/NSC Platform)

export type UserRole =
  | 'student'
  | 'parent'
  | 'teacher'
  | 'school_admin'
  | 'content_editor'
  | 'admin'
  | 'super_admin';

export type GradeLevel = 10 | 11 | 12;

export type TermNumber = 1 | 2 | 3 | 4;

export type SubjectCategory =
  | 'Sciences'
  | 'Mathematics'
  | 'Languages'
  | 'Commerce'
  | 'Humanities'
  | 'Services & Tech'
  | 'Life Skills'
  | 'All';

export type StudyTaskType =
  | 'practice'
  | 'revision'
  | 'past_paper'
  | 'quiz'
  | 'experiment'
  | 'homework'
  | 'flashcards';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  grade?: GradeLevel;
  curriculum: 'CAPS';
  country?: string;
  province?: string;
  enrolledSubjectIds: string[];
  targetMarks: Record<string, number>; // subjectId -> target percentage
  studyPreferences?: {
    dailyGoalMinutes: number;
    preferredTime: 'morning' | 'afternoon' | 'evening';
    strictLockDefault: boolean;
  };
  subscriptionTier: 'free' | 'advanced' | 'ultimate';
  subscriptionExpiresAt?: string | null;
  activeOrderId?: string | null;
  streakDays: number;
  studyStreakDays?: number;
  totalStudyMinutes: number;
  points: number;
  providerId?: string;
  emailVerified?: boolean;
  createdAt: string;
}

export type PlanId = 'free' | 'advanced' | 'ultimate';
export type BillingCycle = 'monthly' | 'annual' | 'free';
export type PaymentStatus =
  | 'free_active'
  | 'trial_active'
  | 'awaiting_payment'
  | 'checkout_initiated'
  | 'gateway_verified'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'cancelled';

export interface SubscriptionOrder {
  orderId: string;
  uid: string;
  clientName: string;
  clientEmail: string;
  country: string;
  planId: PlanId;
  planName: string;
  billingCycle: BillingCycle;
  currency: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  gatewayProvider?: string;
  gatewaySessionId?: string;
  subscriptionExpiresAt?: string | null;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaystackTxStatus =
  | 'pending'
  | 'checkout_initiated'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'amount_mismatch'
  | 'currency_mismatch';

export interface PaystackTransactionRecord {
  reference: string;
  orderId: string;
  uid: string;
  customerEmail: string;
  clientName: string;
  country: string;
  planId: Exclude<PlanId, 'free'>;
  planName: string;
  billingCycle: Exclude<BillingCycle, 'free'>;
  amountMinorUnits: number;
  amount: number;
  currency: 'ZAR';
  status: PaystackTxStatus;
  gateway: 'paystack';
  mode: 'test' | 'live';
  refundStatus: 'none' | 'pending' | 'processed';
  recurringBilling: boolean;
  failureReason?: string | null;
  paidAt?: string | null;
  subscriptionExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PaymentProviderId = 'paystack' | 'mtn_momo';
export type GlobalPaymentMethodId =
  | 'apple_pay'
  | 'amex'
  | 'visa'
  | 'mastercard'
  | 'google_pay';

export interface PaymentProviderPublicStatus {
  id: PaymentProviderId;
  displayName: string;
  market: string;
  enabled: boolean;
  configured: boolean;
  verified: boolean;
  ready: boolean;
  mode: 'test' | 'live';
  supportedCurrencies: string[];
  checkoutType: 'hosted_redirect' | 'mobile_wallet_push';
  recurringBillingEnabled: boolean;
  recurringStatusReason: string;
  settlementPolicy: string;
  hostedMethodsNotice: string;
  merchantApprovedMethods: string[];
  configError: string | null;
}

export interface PaymentsConfigResponse {
  stripeConfigured: boolean;
  googleCloudProject?: string | null;
  paystack: {
    enabled: boolean;
    configured: boolean;
    mode: 'test' | 'live';
    supportedCurrencies: string[];
    recurringBillingEnabled: boolean;
    recurringStatusReason: string;
    configError?: string | null;
  };
  providers?: Record<PaymentProviderId, PaymentProviderPublicStatus>;
  currencies: {
    code: string;
    symbol: string;
    name: string;
    rateFromUsd: number;
  }[];
}

export interface ContactInquiryRecord {
  inquiryId: string;
  uid: string;
  name: string;
  email: string;
  country: string;
  role: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt: string;
}

export type QuestionDifficulty =
  | 'Easy'
  | 'Medium'
  | 'Hard'
  | 'Foundation'
  | 'Standard'
  | 'Challenging';

export interface SubjectMeta {
  id: string;
  name: string;
  code: string; // e.g., 'MATH', 'PHSC', 'LFSC'
  icon: string;
  category: 'Sciences' | 'Mathematics' | 'Languages' | 'Commerce' | 'Humanities' | 'Services & Tech' | 'Life Skills';
  description: string;
  color: string; // Tailwind color token or hex
  availableGrades: GradeLevel[];
  paperStructure: {
    paper1: string;
    paper2?: string;
    paper3?: string;
  };
  examPapers?: string[];
}

export interface TopicLesson {
  id: string;
  title: string;
  estimatedMinutes: number;
  summary: string;
  isCompleted?: boolean;
}

export interface Topic {
  id: string;
  subjectId: string;
  grade: GradeLevel;
  term: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  learningObjectives: string[];
  difficulty: 'Foundation' | 'Standard' | 'Challenging' | 'Easy' | 'Medium' | 'Hard';
  estimatedHours: number;
  lessons: TopicLesson[];
  notesCount: number;
  questionsCount: number;
  flashcardsCount: number;
  completed?: boolean;
  accuracyRate?: number;
  capsReference?: string;
  summary?: string;
  weightInExam?: number;
}

export interface RevisionNoteSection {
  id: string;
  heading: string;
  content: string; // Rich text / markdown
  formulas?: string[];
  keyDefinitions?: { term: string; definition: string }[];
  examTips?: string[];
  commonMistakes?: string[];
}

export interface RevisionNote {
  id: string;
  subjectId: string;
  topicId: string;
  grade: GradeLevel;
  title: string;
  term: 1 | 2 | 3 | 4;
  summary: string;
  sections: RevisionNoteSection[];
  keyTakeaways?: string[];
  readTimeMinutes?: number;
  isCapsAligned?: boolean;
  isBookmarked?: boolean;
  isCompleted?: boolean;
  lastReadAt?: string;
}

export type QuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'short_answer'
  | 'numerical'
  | 'structured';

export type QuestionPermissionStatus =
  | 'Original'
  | 'Official_Public'
  | 'Licensed'
  | 'External_Reference'
  | 'Educational_Fair_Use'
  | 'Unknown';

export type ExamPeriod =
  | 'November'
  | 'June / Mid-Year'
  | 'Exemplar'
  | 'Preparatory / Prelim'
  | 'March';

export interface PracticeQuestion {
  id: string;
  subjectId: string;
  topicId: string;
  grade: GradeLevel;
  questionType: QuestionType;
  difficulty: QuestionDifficulty;
  marks: number;
  questionText: string;
  options?: string[]; // for multiple choice
  correctAnswer: string | number;
  explanation: string;
  hints: string[];
  examTip?: string;
  capsTag: string; // e.g., "CAPS Physical Sciences 11.2.1"
  formulaReference?: string;

  // Past Paper Intelligence System metadata
  paperNumber?: 1 | 2 | 3;
  paper?: 1 | 2 | 3;
  paperId?: string;
  paperName?: string;
  year?: number;
  province?: string; // e.g., 'National', 'Gauteng', 'Western Cape', 'KwaZulu-Natal'
  examPeriod?: ExamPeriod;
  questionNumber?: string; // e.g. "1.1", "1.2", "2.1", "3.1.2"
  section?: string; // e.g., "Section A", "Section B"
  topic?: string; // Canonical topic name, e.g. "Algebra", "Euclidean Geometry"
  subtopic?: string; // Specific subtopic, e.g. "Factorisation", "Quadrilaterals"
  sourceName?: string; // e.g. "StudyForge", "DBE NSC"
  sourceUrl?: string;
  copyrightOwner?: string; // e.g. "StudyForge", "Department of Basic Education"
  licence?: string; // e.g. "Creative Commons BY-NC-SA 4.0", "Open Educational Resource"
  permissionStatus?: QuestionPermissionStatus;
  redistributionAllowed?: boolean;
}

export interface QuestionFilterCriteria {
  grade?: GradeLevel;
  subjectId?: string;
  paperNumber?: 1 | 2 | 3;
  year?: number;
  province?: string;
  examPeriod?: ExamPeriod;
  topic?: string;
  topicId?: string;
  subtopic?: string;
  difficulty?: QuestionDifficulty;
  questionType?: QuestionType;
  minMarks?: number;
  maxMarks?: number;
  sourceName?: string;
  permissionStatus?: QuestionPermissionStatus;
  redistributionAllowed?: boolean;
}

export interface QuizAttempt {
  id: string;
  quizId?: string;
  quizTitle?: string;
  score?: number;
  weakTopics?: string[];
  subjectId: string;
  topicId?: string;
  grade: GradeLevel;
  totalQuestions: number;
  correctCount: number;
  totalMarks: number;
  earnedMarks: number;
  percentage: number;
  timeSpentSeconds: number;
  timestamp: string;
  userAnswers: {
    questionId: string;
    givenAnswer: string | number;
    isCorrect: boolean;
    marksAwarded: number;
  }[];
}

export interface Flashcard {
  id: string;
  subjectId: string;
  topicId: string;
  grade: GradeLevel;
  front: string;
  back: string;
  category?: string;
  masteryLevel: 'learning' | 'review' | 'mastered';
  timesReviewed: number;
  lastReviewed?: string;
}

export type PaperSourceType =
  | 'Official Government / DBE'
  | 'Provincial Education Department / Common Paper'
  | 'School Examination Paper'
  | 'Teacher-Made Paper'
  | 'Educational Organisation / Publisher Practice Paper'
  | 'Exemplar / Revision Paper'
  | 'StudyForge Original';

export interface PastPaper {
  id: string;
  subjectId: string;
  subjectName?: string;
  grade: GradeLevel;
  year: number;
  province?: string; // e.g., 'National', 'Gauteng', 'Western Cape'
  examPeriod?: ExamPeriod;
  session: 'November' | 'June / Mid-Year' | 'Exemplar' | 'Preparatory / Prelim' | 'March';
  paperNumber: 1 | 2 | 3;
  paperName?: string;
  title: string;
  durationMinutes: number;
  totalMarks: number;
  questionCount: number;
  instructions?: string[];
  sections?: { id: string; name: string; marks: number }[];
  paperType: PaperSourceType;
  sourceName?: string;
  sourceUrl?: string;
  copyrightOwner?: string;
  licence?: string;
  permissionStatus?: QuestionPermissionStatus;
  redistributionAllowed?: boolean;
  questions?: PracticeQuestion[]; // Questions in original paper sequence
  sampleQuestions: PracticeQuestion[]; // Kept for complete backwards compatibility
  filePdfUrl?: string;
  memoPdfUrl?: string;
  pages?: PastPaperDocumentPage[];
  questionMappings?: PaperQuestionMapping[];
}

export interface PaperQuestionMapping {
  questionNumber: string; // e.g. "1", "2", "3"
  displayTitle: string; // e.g. "QUESTION 1"
  pageNumber: number; // e.g. 2
  sectionName?: string;
  topic: string;
  subtopic?: string;
  marks: number;
  difficulty?: QuestionDifficulty;
  capsTag?: string;
  questionExcerpt?: string;
  memoSummary: string;
  memoSteps: {
    subQuestion: string; // e.g. "1.1.1"
    stepDetails: string;
    ticks: string[];
    marks: number;
  }[];
}

export interface PastPaperDocumentPage {
  pageNumber: number;
  totalPages: number;
  pageType: 'cover' | 'questions' | 'formula_sheet';
  headerText?: string;
  footerText?: string;
  questionsOnPage?: string[]; // e.g. ["QUESTION 1"]
  rawDocumentContent?: string;
}

export interface PracticalExperiment {
  id: string;
  subjectId: string;
  grade: GradeLevel;
  title: string;
  aim: string;
  hypothesis: string;
  variables: {
    independent: string;
    dependent: string;
    controlled: string[];
  };
  apparatus: string[];
  method: string[];
  safetyNotes: string[];
  expectedObservations: string;
  conclusion: string;
  typicalExamQuestions: {
    question: string;
    answer: string;
    marks: number;
  }[];
  isCompleted?: boolean;
}

export interface CheatSheet {
  id: string;
  subjectId: string;
  grade: GradeLevel;
  title: string;
  keyDefinitions?: { term: string; definition: string }[];
  essentialFormulas?: { name: string; formula: string; units?: string; description?: string }[];
  goldenRules?: string[];
  topExamMistakes?: string[];
  categories?: { name: string; formulas: { name: string; formula: string; description?: string }[] }[];
  constants?: { name: string; symbol: string; value: string }[];
}

export interface StudyPlannerTask {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string;
  durationMinutes: number;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  type: StudyTaskType;
}

export interface SchoolAssessmentMark {
  id: string;
  subjectId: string;
  term: 1 | 2 | 3 | 4;
  assessmentName: string; // e.g., 'Term 1 Control Test', 'Mid-Year Exam'
  markObtained: number;
  totalMarks: number;
  weightPercentage: number;
  date: string;
}

export interface GoalItem {
  id: string;
  subjectId?: string;
  title: string;
  targetMetric: string; // e.g. "80% in Math Paper 1", "Complete 15 Quizzes"
  currentProgress: number; // 0 to 100
  deadline: string;
  status: 'active' | 'completed';
}

export interface AIMessage {
  id: string;
  sender: 'user' | 'tutor';
  text: string;
  timestamp: string;
  mode?: 'explain' | 'simplify' | 'hint' | 'step_by_step' | 'quiz_me' | 'check_answer' | 'exam_mode';
  structuredParts?: {
    concept?: string;
    steps?: string[];
    equation?: string;
    tip?: string;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'study_reminder' | 'achievement' | 'quiz' | 'exam' | 'system';
  timestamp: string;
  read: boolean;
}
