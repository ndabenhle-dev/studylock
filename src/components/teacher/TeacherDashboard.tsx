import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { generateQuestionsWithAI } from '../../services/api';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Sparkles,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Download,
  BookOpen,
  FileCheck,
  GraduationCap,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SNAPPY } from '../common/MotionPrimitives';

interface TeacherDashboardProps {
  onNavigate: (view: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { subjects, topics, questions } = useStudy();

  const [activeTab, setActiveTab] = useState<'ai_generator' | 'roster' | 'analytics'>('ai_generator');
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // AI Question Generator states
  const [genSubject, setGenSubject] = useState('Mathematics');
  const [genTopic, setGenTopic] = useState('Quadratic Equations and Parabola');
  const [genGrade, setGenGrade] = useState<GradeLevel>(10);
  const [genDifficulty, setGenDifficulty] = useState('Medium');
  const [genCount, setGenCount] = useState(3);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);

  const showToast = (msg: string) => {
    setErrorBanner(null);
    setNoticeBanner(msg);
    setTimeout(() => setNoticeBanner(null), 3500);
  };

  const handleExportQuestions = () => {
    const printable = generatedQuestions
      .map(
        (q, i) =>
          `Q${i + 1} [${q.marks} Marks]: ${q.questionText}\nMemo: ${q.explanation}`
      )
      .join('\n\n---\n\n');
    navigator.clipboard?.writeText(printable);
    showToast('Generated questions & memorandums copied to clipboard.');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setErrorBanner(null);
    try {
      const res = await generateQuestionsWithAI({
        subject: genSubject,
        topic: genTopic,
        grade: genGrade,
        count: genCount,
        difficulty: genDifficulty,
      });

      if (res.questions) {
        setGeneratedQuestions(res.questions);
      }
    } catch {
      setErrorBanner('Unable to reach the question generator service. Please verify your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {noticeBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{noticeBanner}</span>
          </motion.div>
        )}
        {errorBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorBanner}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Educator Header */}
      <div className="ios-glass-elevated rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <GlassyIcon tone="emerald" size="lg" className="hidden sm:inline-flex mt-0.5">
            <GraduationCap className="w-6 h-6" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              Educator Workspace
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl">
              Generate Grades 10–12 exam questions with full marking memorandums and inspect curriculum topic coverage.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl ios-glass text-center">
            <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {subjects.length}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-bold">
              Subjects
            </span>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-center">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-300 font-mono">
              {questions.length}
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-bold">
              Bank Items
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab('ai_generator')}
          className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'ai_generator'
              ? 'text-white'
              : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {activeTab === 'ai_generator' && (
            <motion.span
              layoutId="teacherPortalTab"
              transition={IOS_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
            />
          )}
          <Sparkles className="w-3.5 h-3.5 text-amber-400 relative z-10" />
          <span className="relative z-10">AI Question Generator</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'text-white'
              : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {activeTab === 'analytics' && (
            <motion.span
              layoutId="teacherPortalTab"
              transition={IOS_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
            />
          )}
          <BarChart3 className="w-3.5 h-3.5 relative z-10" />
          <span className="relative z-10">Curriculum Coverage</span>
        </button>

        <button
          onClick={() => setActiveTab('roster')}
          className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'roster'
              ? 'text-white'
              : 'ios-glass text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          {activeTab === 'roster' && (
            <motion.span
              layoutId="teacherPortalTab"
              transition={IOS_SNAPPY}
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.5)]"
            />
          )}
          <Users className="w-3.5 h-3.5 relative z-10" />
          <span className="relative z-10">Classroom Links</span>
        </button>
      </div>

      {/* TAB 1: AI QUESTION GENERATOR */}
      {activeTab === 'ai_generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 ios-glass p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <GlassyIcon tone="amber" size="sm" interactive={false}>
                <Sparkles className="w-4 h-4" />
              </GlassyIcon>
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  AI Exam Question Generator
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Custom questions & marking memorandums
                </p>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  Subject
                </label>
                <select
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  Topic
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Euclidean Geometry, Newton's Laws, Meiosis"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-black/40 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Grade
                  </label>
                  <select
                    value={genGrade}
                    onChange={(e) => setGenGrade(Number(e.target.value) as GradeLevel)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                    <option value={12}>Grade 12</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Easy">Easy (L1/L2)</option>
                    <option value="Medium">Medium (L3)</option>
                    <option value="Hard">Hard (L4)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                    Count
                  </label>
                  <select
                    value={genCount}
                    onChange={(e) => setGenCount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={2}>2 Questions</option>
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white font-bold text-xs shadow-[0_8px_20px_-4px_rgba(99,102,241,0.5)] flex items-center justify-center gap-1.5 transition-all mt-2"
              >
                {isGenerating ? (
                  <span>Generating Exam Questions...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Generate Test Questions</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-3">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                Generated Questions & Marking Guidelines
              </h3>
              {generatedQuestions.length > 0 && (
                <button
                  onClick={handleExportQuestions}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Copy Test Paper</span>
                </button>
              )}
            </div>

            {generatedQuestions.length === 0 ? (
              <div className="py-16 text-center text-slate-400 dark:text-zinc-400 text-xs">
                <GlassyIcon tone="indigo" size="lg" className="mx-auto mb-3" interactive={false}>
                  <BookOpen className="w-6 h-6" />
                </GlassyIcon>
                <p className="font-bold text-slate-800 dark:text-white text-sm">
                  No generated questions yet
                </p>
                <p className="mt-1">
                  Select a subject, topic, and difficulty on the left to generate custom assessment items.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {generatedQuestions.map((q, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                      <span>Question {idx + 1}</span>
                      <span className="text-indigo-600 dark:text-indigo-300 font-mono">
                        [{q.marks} Marks]
                      </span>
                    </div>

                    <p className="text-slate-800 dark:text-zinc-200 font-semibold whitespace-pre-line leading-relaxed">
                      {q.questionText}
                    </p>

                    {q.options && q.options.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {q.options.map((opt: string, oidx: number) => (
                          <div
                            key={oidx}
                            className="p-2 rounded-lg bg-white/80 dark:bg-black/30 border border-slate-200/70 dark:border-white/10 text-slate-800 dark:text-zinc-200"
                          >
                            {String.fromCharCode(65 + oidx)}. {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-900 dark:text-emerald-100 space-y-1 mt-2">
                      <p className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>Marking Guideline:</span>
                      </p>
                      <p className="font-mono text-[11px] whitespace-pre-line">{q.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CURRICULUM COVERAGE */}
      {activeTab === 'analytics' && (
        <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              Live Curriculum & Question Bank Coverage
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Real-time count of available topics and questions per subject in StudyLock.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {subjects.map((sub) => {
              const tCount = topics.filter((t) => t.subjectId === sub.id).length;
              const qCount = questions.filter((q) => q.subjectId === sub.id).length;
              return (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl bg-slate-900/[0.03] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{sub.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                      {tCount} Topics · {qCount} Questions
                    </p>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                    {sub.code}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CLASSROOM ROSTER EMPTY STATE */}
      {activeTab === 'roster' && (
        <div className="ios-glass-elevated p-8 rounded-3xl text-center space-y-4">
          <GlassyIcon tone="indigo" size="lg" className="mx-auto" interactive={false}>
            <Users className="w-6 h-6" />
          </GlassyIcon>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              No Linked Classroom Cohorts Yet
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              Institutional school rosters are provisioned on request. Submit a school onboarding request if you want dedicated teacher-student class cohorts linked to your institution.
            </p>
          </div>
          <button
            onClick={() => onNavigate('contact')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold"
          >
            Request School Onboarding
          </button>
        </div>
      )}
    </div>
  );
};
