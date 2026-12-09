import React, { useState, useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Calculator,
  Dna,
  Atom,
  BookOpen,
  HeartHandshake,
  Laptop,
  Lock,
  ShieldAlert,
  CheckCircle2,
  X,
  Loader2,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudyProvider, useStudy } from './context/StudyContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import {
  AmbientMeshBackground,
  ViewTransition,
  IOS_SPRING,
} from './components/common/MotionPrimitives';
import { GlassyIcon, GlassTone } from './components/common/GlassyIcon';
import {
  PaystackVerifyStatusResponse,
  fetchPaystackTransactionStatus,
  verifyCheckoutReturn,
} from './services/payments';

// Layout
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';

// Public pages
import { LandingPage } from './components/public/LandingPage';
import { FeaturesPage } from './components/public/FeaturesPage';
import { PricingPage } from './components/public/PricingPage';
import { AboutPage } from './components/public/AboutPage';
import { ContactPage } from './components/public/ContactPage';

// Student & Learning views
import { StudentDashboard } from './components/student/StudentDashboard';
import { SubjectsExplorer } from './components/student/SubjectsExplorer';
import { SubjectDetailView } from './components/student/SubjectDetailView';
import { SimpleStudyNotesView } from './components/student/SimpleStudyNotesView';
import { CreateYourOwnView } from './components/student/CreateYourOwnView';
import { HomeworkView } from './components/student/HomeworkView';
import { EditSubjectsModal } from './components/student/EditSubjectsModal';
import { PracticeEngine, TopicPracticeFilter } from './components/student/PracticeEngine';
import { QuizEngine } from './components/student/QuizEngine';
import { FlashcardsDeck } from './components/student/FlashcardsDeck';
import { PastPapersLibrary } from './components/student/PastPapersLibrary';
import { ExamSimulator } from './components/student/ExamSimulator';
import { VirtualLabView } from './components/student/VirtualLabView';
import { CheatSheetsView } from './components/student/CheatSheetsView';
import { GradeTrackerView } from './components/student/GradeTrackerView';
import { AnalyticsView } from './components/student/AnalyticsView';
import { StudyPlannerView } from './components/student/StudyPlannerView';
import { AITutorView } from './components/student/AITutorView';
import { GmailView } from './components/student/GmailView';

// Role Dashboards (Owner & Authorized roles only)
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { ParentDashboard } from './components/parent/ParentDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';

// Modals
import { AuthModal } from './components/modals/AuthModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { GlobalSearchModal } from './components/modals/GlobalSearchModal';
import { FocusLockModal } from './components/modals/FocusLockModal';

function getSubjectVisual(id?: string): { tone: GlassTone; icon: React.ReactNode } {
  switch (id) {
    case 'math':
      return { tone: 'cyan', icon: <Calculator className="w-8 h-8" /> };
    case 'lfsc':
      return { tone: 'emerald', icon: <Dna className="w-8 h-8" /> };
    case 'phsc':
      return { tone: 'amber', icon: <Atom className="w-8 h-8" /> };
    case 'eng':
      return { tone: 'crimson', icon: <BookOpen className="w-8 h-8" /> };
    case 'lo':
      return { tone: 'pink', icon: <HeartHandshake className="w-8 h-8" /> };
    case 'cat':
      return { tone: 'violet', icon: <Laptop className="w-8 h-8" /> };
    default:
      return { tone: 'indigo', icon: <BookOpen className="w-8 h-8" /> };
  }
}

const AUTH_REQUIRED_VIEWS = [
  'dashboard',
  'grades',
  'analytics',
  'planner',
  'homework',
  'create',
  'tutor',
  'gmail',
];

function AppContent() {
  const {
    isAuthenticated,
    authReady,
    isOwnerAdmin,
    firebaseUser,
    currentUser,
    cloudSyncStatus,
    resendVerificationEmail,
    refreshVerificationStatus,
    refreshProfileFromCloud,
  } = useAuth();
  const {
    setSelectedSubjectId,
    isSwitchingSubject,
    transitionSubject,
  } = useStudy();

  const [currentView, setCurrentView] = useState<string>('landing');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewingSubjectDetailId, setViewingSubjectDetailId] = useState<string | null>(null);
  const [verifyBannerLoading, setVerifyBannerLoading] = useState(false);
  const [verifyBannerStatus, setVerifyBannerStatus] = useState<string | null>(null);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFocusLockOpen, setIsFocusLockOpen] = useState(false);
  const [isEditSubjectsOpen, setIsEditSubjectsOpen] = useState(false);

  const [checkoutBanner, setCheckoutBanner] = useState<{
    type: 'success' | 'cancelled';
    message: string;
  } | null>(null);
  const [paystackReturnStatus, setPaystackReturnStatus] =
    useState<PaystackVerifyStatusResponse | null>(null);

  const [tutorContext, setTutorContext] = useState<{ topic?: string; subject?: string }>({});
  const [activeSimulatorPaperId, setActiveSimulatorPaperId] = useState<string | undefined>();
  const [activePracticeFilter, setActivePracticeFilter] = useState<TopicPracticeFilter | undefined>();

  // Handle Stripe & Paystack Checkout Return URL query parameters cleanly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get('checkout');
    const sessionId = params.get('session_id');
    const orderId = params.get('order_id');
    const psRef = (params.get('reference') || params.get('trxref') || '').trim();
    const psState = params.get('state');

    if (checkoutState === 'paystack_return' || (!checkoutState && psRef)) {
      if (psState === 'invalid_reference' || !psRef) {
        setCheckoutBanner({
          type: 'cancelled',
          message: 'Paystack return did not include a valid transaction reference.',
        });
        setCurrentView('pricing');
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (!authReady) return;

      if (!firebaseUser) {
        setCheckoutBanner({
          type: 'cancelled',
          message: `Sign in with your StudyLock account to view verification status for reference ${psRef}.`,
        });
        setCurrentView('pricing');
        return;
      }

      fetchPaystackTransactionStatus(psRef, true)
        .then(async (res) => {
          setPaystackReturnStatus(res);
          if (res.verified) {
            await refreshProfileFromCloud();
            setCheckoutBanner({
              type: 'success',
              message: `Paystack payment verified (${res.reference}). Your ${res.planId} plan is active.`,
            });
          } else if (res.status === 'pending' || res.status === 'checkout_initiated') {
            setCheckoutBanner({
              type: 'cancelled',
              message: `Payment ${res.reference} is still pending confirmation from Paystack.`,
            });
          } else if (res.status === 'cancelled') {
            setCheckoutBanner({
              type: 'cancelled',
              message: 'Paystack checkout was cancelled before payment completed.',
            });
          } else {
            setCheckoutBanner({
              type: 'cancelled',
              message: res.failureReason || `Payment verification returned ${res.status}.`,
            });
          }
          setCurrentView('pricing');
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .catch((err: any) => {
          setCheckoutBanner({
            type: 'cancelled',
            message: err?.message || `Unable to verify Paystack transaction ${psRef}.`,
          });
          setCurrentView('pricing');
        });
      return;
    }

    if (checkoutState === 'cancelled') {
      setCheckoutBanner({
        type: 'cancelled',
        message: 'Checkout was cancelled. Your registration details are saved under Plans & Billing.',
      });
      setCurrentView('pricing');
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (checkoutState === 'success' && sessionId && firebaseUser) {
      verifyCheckoutReturn(sessionId, orderId)
        .then((res) => {
          setCheckoutBanner({
            type: res.verified ? 'success' : 'cancelled',
            message: res.verified
              ? `Payment verified for order ${res.orderId || orderId || ''}. Recorded in Google Cloud!`
              : 'Checkout completed and awaiting final confirmation.',
          });
          setCurrentView('pricing');
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .catch(() => {
          // Leave params or notify politely
        });
    }
  }, [authReady, firebaseUser, refreshProfileFromCloud]);

  // Keyboard shortcut listener for Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const publicViews = ['landing', 'features', 'pricing', 'about', 'contact'];
  const isPublic = publicViews.includes(currentView);

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleNavigate = (view: string) => {
    if (view === 'admin' && !isOwnerAdmin) {
      setCurrentView('landing');
      return;
    }
    if ((view === 'teacher' || view === 'parent') && !isOwnerAdmin && currentUser.role !== view) {
      setCurrentView('landing');
      return;
    }
    if (view === 'subjects') {
      setViewingSubjectDetailId(null);
    }
    setCurrentView(view);
    setIsSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskAIAboutTopic = (topic: string, subject?: string) => {
    setTutorContext({ topic, subject });
    handleNavigate('tutor');
  };

  const handleAskAIAboutQuestion = (qText: string, subject: string) => {
    setTutorContext({
      topic: `Can you guide me step-by-step through solving this question:\n"${qText}"?`,
      subject,
    });
    handleNavigate('tutor');
  };

  const transitionVisual = getSubjectVisual(transitionSubject?.id);

  const renderAuthGate = () => (
    <div className="ios-glass-elevated rounded-3xl p-8 sm:p-12 max-w-lg mx-auto my-10 text-center space-y-5">
      <GlassyIcon icon={Lock} tone="indigo" size="xl" className="mx-auto" />
      <div className="space-y-2">
        <h2 className="font-display text-2xl font-black text-stone-900 dark:text-white">
          Sign in to access your StudyLock workspace
        </h2>
        <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed max-w-md mx-auto">
          Create a free account or sign in with Google or Email to save your grades, focus streak, study planner, and use the Gemini AI Tutor.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => handleOpenAuth('register')}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold text-xs shadow-[0_10px_24px_-6px_rgba(99,102,241,0.65)]"
        >
          Create Free Account
        </motion.button>
        <button
          onClick={() => handleOpenAuth('login')}
          className="px-6 py-2.5 rounded-xl ios-glass text-stone-800 dark:text-white font-bold text-xs"
        >
          Sign In
        </button>
      </div>
    </div>
  );

  const renderRestrictedGate = () => (
    <div className="ios-glass-elevated rounded-3xl p-8 sm:p-12 max-w-lg mx-auto my-10 text-center space-y-4">
      <GlassyIcon icon={ShieldAlert} tone="amber" size="xl" className="mx-auto" />
      <h2 className="font-display text-xl font-black text-stone-900 dark:text-white">
        Restricted Area
      </h2>
      <p className="text-xs text-stone-600 dark:text-zinc-400">
        This management console is private and restricted to the verified StudyLock owner account.
      </p>
      <button
        onClick={() => handleNavigate('landing')}
        className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs"
      >
        Return Home
      </button>
    </div>
  );

  const requiresAuth = !isAuthenticated && AUTH_REQUIRED_VIEWS.includes(currentView);

  return (
    <div className="min-h-screen relative flex flex-col font-sans bg-[#F6F7FB] dark:bg-[#050509] text-stone-900 dark:text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200 transition-colors duration-300">
      <AmbientMeshBackground />

      {/* Global Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenAuth={(mode) => handleOpenAuth(mode || 'login')}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenFocusLock={() => setIsFocusLockOpen(true)}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      {isAuthenticated && cloudSyncStatus === 'needs_verification' && (
        <div className="relative z-30 bg-amber-50/90 dark:bg-amber-950/50 backdrop-blur-xl border-b border-amber-200 dark:border-amber-500/25 px-4 py-2 text-xs text-amber-900 dark:text-amber-200">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div>
              <span>
                Verify your email address (<strong>{currentUser.email}</strong>) to sync your profile and subscription records to Cloud Firestore.
              </span>
              {verifyBannerStatus && (
                <span className="block text-[11px] font-semibold mt-0.5 text-amber-800 dark:text-amber-300">
                  {verifyBannerStatus}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={verifyBannerLoading}
                onClick={async () => {
                  setVerifyBannerLoading(true);
                  setVerifyBannerStatus(null);
                  try {
                    const verified = await refreshVerificationStatus();
                    if (!verified) {
                      setVerifyBannerStatus('Not verified yet. Please click the link in your inbox first.');
                    }
                  } catch (err: any) {
                    setVerifyBannerStatus(err?.message || 'Unable to check verification status.');
                  } finally {
                    setVerifyBannerLoading(false);
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white font-bold transition-colors"
              >
                {verifyBannerLoading ? 'Checking...' : "I've Verified — Sync Now"}
              </button>
              <button
                disabled={verifyBannerLoading}
                onClick={async () => {
                  setVerifyBannerLoading(true);
                  setVerifyBannerStatus(null);
                  try {
                    await resendVerificationEmail();
                    setVerifyBannerStatus('Verification email resent.');
                  } catch (err: any) {
                    setVerifyBannerStatus(err?.message || 'Could not resend email right now.');
                  } finally {
                    setVerifyBannerLoading(false);
                  }
                }}
                className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-500/30 bg-white/80 dark:bg-white/10 text-amber-900 dark:text-amber-200 font-semibold hover:bg-amber-100 dark:hover:bg-white/15 disabled:opacity-60 transition-colors"
              >
                Resend Email
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutBanner && (
        <div
          className={`relative z-30 px-4 py-2.5 text-xs border-b backdrop-blur-xl ${
            checkoutBanner.type === 'success'
              ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{checkoutBanner.message}</span>
            </span>
            <button
              onClick={() => setCheckoutBanner(null)}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10"
              aria-label="Dismiss payment notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Body */}
      <div className="relative z-10 flex-1 flex flex-col">
        {isPublic ? (
          <main className="flex-1">
            <AnimatePresence mode="wait">
              <ViewTransition viewKey={currentView}>
                {currentView === 'landing' && (
                  <LandingPage
                    onNavigate={handleNavigate}
                    onOpenAuth={() => handleOpenAuth('register')}
                    onOpenFocusLock={() => setIsFocusLockOpen(true)}
                  />
                )}
                {currentView === 'features' && (
                  <FeaturesPage onNavigate={handleNavigate} onOpenAuth={() => handleOpenAuth('register')} />
                )}
                {currentView === 'pricing' && (
                  <PricingPage
                    onNavigate={handleNavigate}
                    onOpenAuth={() => handleOpenAuth('register')}
                    paystackReturnStatus={paystackReturnStatus}
                    onUpdatePaystackReturnStatus={setPaystackReturnStatus}
                  />
                )}
                {currentView === 'about' && (
                  <AboutPage onNavigate={handleNavigate} onOpenAuth={() => handleOpenAuth('register')} />
                )}
                {currentView === 'contact' && (
                  <ContactPage onNavigate={handleNavigate} />
                )}
              </ViewTransition>
            </AnimatePresence>
          </main>
        ) : (
          <div className="flex-1 flex max-w-[1600px] w-full mx-auto px-3 sm:px-4 lg:px-6 py-5 gap-5">
            <Sidebar
              currentView={currentView}
              onNavigate={handleNavigate}
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              onOpenFocusLock={() => setIsFocusLockOpen(true)}
              onOpenEditSubjects={() => setIsEditSubjectsOpen(true)}
            />

            <main className="flex-1 min-w-0 relative">
              <AnimatePresence>
                {isSwitchingSubject && (
                  <motion.div
                    key="subject-transition-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="absolute inset-0 z-50 bg-stone-100/80 dark:bg-[#050509]/80 backdrop-blur-xl rounded-3xl flex flex-col items-center justify-start pt-28 sm:pt-36 p-6 select-none pointer-events-none"
                  >
                    <motion.div
                      initial={{ scale: 0.92, y: 12 }}
                      animate={{ scale: 1, y: 0 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      transition={IOS_SPRING}
                      className="ios-glass-elevated rounded-3xl p-8 max-w-sm w-full flex flex-col items-center text-center space-y-4"
                    >
                      <GlassyIcon tone={transitionVisual.tone} size="xl" interactive={false}>
                        <motion.div
                          animate={{ scale: [0.9, 1.12, 1], rotate: [0, -6, 6, 0] }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                        >
                          {transitionVisual.icon}
                        </motion.div>
                      </GlassyIcon>

                      <div className="space-y-1">
                        <h3 className="text-lg font-black tracking-tight text-stone-900 dark:text-white">
                          Entering {transitionSubject?.name || 'Subject'}...
                        </h3>
                        <p className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                          Loading curriculum units & examination archive
                        </p>
                      </div>

                      <div className="w-full h-1.5 bg-stone-200 dark:bg-white/10 rounded-full overflow-hidden relative">
                        <motion.div
                          className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 rounded-full"
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 0.38, ease: 'easeOut' }}
                        />
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <ViewTransition viewKey={`${currentView}-${viewingSubjectDetailId || ''}-${!authReady && AUTH_REQUIRED_VIEWS.includes(currentView) ? 'loading' : requiresAuth ? 'gate' : 'ok'}`}>
                  {!authReady && AUTH_REQUIRED_VIEWS.includes(currentView) ? (
                    <div className="ios-glass-elevated rounded-3xl p-12 max-w-md mx-auto my-12 text-center space-y-3">
                      <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mx-auto" />
                      <p className="text-xs font-bold text-stone-600 dark:text-zinc-300">
                        Checking your Firebase session...
                      </p>
                    </div>
                  ) : requiresAuth ? (
                    renderAuthGate()
                  ) : (
                    <>
                      {currentView === 'dashboard' && (
                        <StudentDashboard
                          onNavigate={handleNavigate}
                          onOpenFocusLock={() => setIsFocusLockOpen(true)}
                        />
                      )}

                      {currentView === 'subjects' &&
                        (viewingSubjectDetailId ? (
                          <SubjectDetailView
                            subjectId={viewingSubjectDetailId}
                            onBack={() => setViewingSubjectDetailId(null)}
                            onNavigate={handleNavigate}
                          />
                        ) : (
                          <SubjectsExplorer
                            onSelectSubject={(subId) => {
                              setSelectedSubjectId(subId);
                              handleNavigate('notes');
                            }}
                            onViewDetails={(subId) => {
                              setViewingSubjectDetailId(subId);
                            }}
                          />
                        ))}

                      {currentView === 'notes' && (
                        <SimpleStudyNotesView
                          onNavigate={handleNavigate}
                          onTakeQuiz={() => handleNavigate('quizzes')}
                          onAskAI={handleAskAIAboutQuestion}
                        />
                      )}

                      {currentView === 'practice' && (
                        <PracticeEngine
                          onNavigate={handleNavigate}
                          onAskAIAboutQuestion={handleAskAIAboutQuestion}
                          initialFilter={activePracticeFilter}
                          onClearFilter={() => setActivePracticeFilter(undefined)}
                        />
                      )}

                      {currentView === 'quizzes' && (
                        <QuizEngine onNavigate={handleNavigate} />
                      )}

                      {currentView === 'flashcards' && (
                        <FlashcardsDeck onNavigate={handleNavigate} />
                      )}

                      {currentView === 'papers' && (
                        <PastPapersLibrary
                          onNavigate={handleNavigate}
                          onLaunchExam={(paperId) => {
                            setActiveSimulatorPaperId(paperId);
                            handleNavigate('simulator');
                          }}
                          onLaunchTopicPractice={(filter) => {
                            setActivePracticeFilter(filter);
                            handleNavigate('practice');
                          }}
                          onAskAIAboutQuestion={handleAskAIAboutQuestion}
                        />
                      )}

                      {currentView === 'simulator' && (
                        <ExamSimulator
                          onNavigate={handleNavigate}
                          initialPaperId={activeSimulatorPaperId}
                          onBackToLibrary={() => handleNavigate('papers')}
                        />
                      )}

                      {currentView === 'labs' && (
                        <VirtualLabView onNavigate={handleNavigate} />
                      )}

                      {currentView === 'cheatsheets' && (
                        <CheatSheetsView onNavigate={handleNavigate} />
                      )}

                      {currentView === 'grades' && (
                        <GradeTrackerView onNavigate={handleNavigate} />
                      )}

                      {currentView === 'analytics' && (
                        <AnalyticsView
                          onNavigate={handleNavigate}
                          onAskAIAboutTopic={handleAskAIAboutTopic}
                        />
                      )}

                      {currentView === 'planner' && (
                        <StudyPlannerView
                          onNavigate={handleNavigate}
                          onOpenFocusLock={() => setIsFocusLockOpen(true)}
                        />
                      )}

                      {currentView === 'tutor' && (
                        <AITutorView
                          initialTopic={tutorContext.topic}
                          initialSubject={tutorContext.subject}
                        />
                      )}

                      {currentView === 'create' && (
                        <CreateYourOwnView
                          onNavigate={handleNavigate}
                          onLaunchCustomQuiz={() => handleNavigate('quizzes')}
                        />
                      )}

                      {currentView === 'gmail' && <GmailView />}

                      {currentView === 'homework' && (
                        <HomeworkView onNavigate={handleNavigate} />
                      )}

                      {currentView === 'teacher' &&
                        (isOwnerAdmin || currentUser.role === 'teacher' ? (
                          <TeacherDashboard onNavigate={handleNavigate} />
                        ) : (
                          renderRestrictedGate()
                        ))}

                      {currentView === 'parent' &&
                        (isOwnerAdmin || currentUser.role === 'parent' ? (
                          <ParentDashboard onNavigate={handleNavigate} />
                        ) : (
                          renderRestrictedGate()
                        ))}

                      {currentView === 'admin' &&
                        (isOwnerAdmin ? (
                          <AdminDashboard onNavigate={handleNavigate} />
                        ) : (
                          renderRestrictedGate()
                        ))}
                    </>
                  )}
                </ViewTransition>
              </AnimatePresence>
            </main>
          </div>
        )}
      </div>

      <Footer onNavigate={handleNavigate} onOpenFocusLock={() => setIsFocusLockOpen(true)} />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
      />

      <FocusLockModal
        isOpen={isFocusLockOpen}
        onClose={() => setIsFocusLockOpen(false)}
      />

      <EditSubjectsModal
        isOpen={isEditSubjectsOpen}
        onClose={() => setIsEditSubjectsOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <StudyProvider>
              <AppContent />
            </StudyProvider>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
