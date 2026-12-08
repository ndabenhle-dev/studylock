import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { generateQuestionsWithAI } from '../../services/api';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Sparkles,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Download,
  BookOpen,
  FileCheck,
  GraduationCap,
  X,
} from 'lucide-react';
import { GradeLevel } from '../../types';
import { GlassyIcon } from '../common/GlassyIcon';
import { IOS_SPRING, IOS_SNAPPY } from '../common/MotionPrimitives';

interface TeacherDashboardProps {
  onNavigate: (view: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = () => {
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'roster' | 'ai_generator' | 'analytics'>('roster');
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [selectedPortfolioStudent, setSelectedPortfolioStudent] = useState<{
    id: string;
    name: string;
    grade: number;
    mathAvg: number;
    phscAvg: number;
    streak: number;
    status: string;
  } | null>(null);

  // AI Question Generator states
  const [genSubject, setGenSubject] = useState('Mathematics');
  const [genTopic, setGenTopic] = useState('Quadratic Equations and Parabola');
  const [genGrade, setGenGrade] = useState<GradeLevel>(10);
  const [genDifficulty, setGenDifficulty] = useState('Medium');
  const [genCount, setGenCount] = useState(3);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);

  const sampleStudents = [
    { id: 'st1', name: 'Sibusiso Dlamini', grade: 10, mathAvg: 85, phscAvg: 80, streak: 12, status: 'On Track' },
    { id: 'st2', name: 'Zanele Khumalo', grade: 10, mathAvg: 92, phscAvg: 88, streak: 15, status: 'Distinction' },
    { id: 'st3', name: 'Liam van der Merwe', grade: 10, mathAvg: 64, phscAvg: 70, streak: 5, status: 'Needs Help' },
    { id: 'st4', name: 'Aaliyah Patel', grade: 10, mathAvg: 78, phscAvg: 76, streak: 9, status: 'On Track' },
    { id: 'st5', name: 'Kagiso Mokoena', grade: 10, mathAvg: 58, phscAvg: 62, streak: 3, status: 'Needs Help' },
    { id: 'st6', name: 'Naledi Sithole', grade: 10, mathAvg: 88, phscAvg: 84, streak: 14, status: 'Distinction' },
  ];

  const showToast = (msg: string) => {
    setErrorBanner(null);
    setNoticeBanner(msg);
    setTimeout(() => setNoticeBanner(null), 3500);
  };

  const handleInviteStudents = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/?join=grade10a`);
    showToast('Student invitation link copied to clipboard.');
  };

  const handleExportQuestions = () => {
    const printable = generatedQuestions
      .map(
        (q, i) =>
          `Q${i + 1} [${q.marks} Marks]: ${q.questionText}\nMemo: ${q.explanation}`
      )
      .join('\n\n---\n\n');
    navigator.clipboard?.writeText(printable);
    showToast('Generated questions & memos copied to clipboard in printable format.');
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
      {/* Inline Feedback Banners */}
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

      {/* Teacher Header */}
      <div className="ios-glass-elevated rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <GlassyIcon tone="emerald" size="lg" className="hidden sm:inline-flex mt-0.5">
            <GraduationCap className="w-6 h-6" />
          </GlassyIcon>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
              Educator & Classroom Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2 tracking-tight">
              Welcome, {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 max-w-xl">
              Manage Grade 10 & 11 CAPS classes, review student task submissions, and generate custom test questions with official marking memorandums.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl ios-glass text-center">
            <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
              {sampleStudents.length}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-zinc-400 block font-bold">
              Enrolled Students
            </span>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-center">
            <span className="text-lg font-black text-emerald-600 dark:text-emerald-300 font-mono">
              77.8%
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-bold">
              Class Average
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/70 dark:border-white/10 pb-3 overflow-x-auto">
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
          <span className="relative z-10">Class Roster & Progress</span>
        </button>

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
          <span className="relative z-10">AI CAPS Question Generator</span>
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
          <span className="relative z-10">Diagnostic Weak Areas</span>
        </button>
      </div>

      {/* TAB 1: CLASS ROSTER */}
      {activeTab === 'roster' && (
        <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
                Grade 10A Mathematics & Physical Sciences
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Track individual study streaks, averages, and interventions.
              </p>
            </div>
            <button
              onClick={handleInviteStudents}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Invite Students</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200/70 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/[0.04] dark:bg-white/[0.05] text-slate-700 dark:text-zinc-300 font-bold border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="p-3">Learner Name</th>
                  <th className="p-3 text-center">Grade</th>
                  <th className="p-3 text-center">Math Mark</th>
                  <th className="p-3 text-center">Physics Mark</th>
                  <th className="p-3 text-center">Active Streak</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/10 text-slate-800 dark:text-zinc-200 font-medium">
                {sampleStudents.map((st) => (
                  <tr
                    key={st.id}
                    className="hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{st.name}</td>
                    <td className="p-3 text-center">Grade {st.grade}</td>
                    <td className="p-3 text-center font-mono font-bold text-indigo-600 dark:text-indigo-300">
                      {st.mathAvg}%
                    </td>
                    <td className="p-3 text-center font-mono font-bold text-indigo-600 dark:text-indigo-300">
                      {st.phscAvg}%
                    </td>
                    <td className="p-3 text-center">
                      <span className="inline-flex items-center gap-1 text-amber-500 font-bold font-mono">
                        {st.streak}d
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${
                          st.status === 'Distinction'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                            : st.status === 'On Track'
                            ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25'
                        }`}
                      >
                        {st.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setSelectedPortfolioStudent(st)}
                        className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline"
                      >
                        View Portfolio
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: AI QUESTION GENERATOR */}
      {activeTab === 'ai_generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 ios-glass p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <GlassyIcon tone="amber" size="sm" interactive={false}>
                <Sparkles className="w-4 h-4" />
              </GlassyIcon>
              <div>
                <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                  AI CAPS Question Generator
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
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Life Sciences">Life Sciences</option>
                  <option value="Accounting">Accounting</option>
                  <option value="Geography">Geography</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-zinc-300 mb-1">
                  CAPS Topic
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
                  <span>Synthesizing CAPS Questions...</span>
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
                  <span>Export Test Paper</span>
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
                  Fill out the topic and difficulty form on the left and click "Generate".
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
                        <span>Official Marking Guideline:</span>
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

      {/* TAB 3: DIAGNOSTIC WEAK AREAS */}
      {activeTab === 'analytics' && (
        <div className="ios-glass-elevated p-6 sm:p-8 rounded-3xl space-y-4">
          <div>
            <h2 className="font-extrabold text-slate-900 dark:text-white text-base">
              Classroom Topic Mastery Diagnostics
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Aggregated across all student quiz and practice attempts to identify topics requiring teacher intervention.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Critical Intervention Needed: Trigonometry (48% avg)</span>
              </div>
              <p className="text-rose-950 dark:text-rose-100/90 leading-relaxed">
                60% of students struggle with reductions in the 2nd and 3rd quadrants (180° ± θ) and solving general solutions. Recommended: Dedicated revision session.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Moderate Review Needed: Newton's Laws Free Body Diagrams (62% avg)</span>
              </div>
              <p className="text-amber-950 dark:text-amber-100/90 leading-relaxed">
                Common error: Students include the applied force on a body after it has left contact, and forget friction direction on inclined planes.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Strong Mastery: Euclidean Geometry Theorems (84% avg)</span>
              </div>
              <p className="text-emerald-950 dark:text-emerald-100/90 leading-relaxed">
                Class exhibits high confidence in circle geometry chord bisection and angle subtended at center theorems.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Strong Mastery: Organic Chemistry Nomenclature (86% avg)</span>
              </div>
              <p className="text-emerald-950 dark:text-emerald-100/90 leading-relaxed">
                IUPAC naming of alkanes, alkenes, esters, and alcohols is consistently accurate.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Student Portfolio Quick Modal */}
      <AnimatePresence>
        {selectedPortfolioStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-md rounded-3xl p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-white/10 pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Learner Portfolio • Grade {selectedPortfolioStudent.grade}
                  </span>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {selectedPortfolioStudent.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedPortfolioStudent(null)}
                  className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                  <span className="text-lg font-black text-indigo-600 dark:text-indigo-300 font-mono">
                    {selectedPortfolioStudent.mathAvg}%
                  </span>
                  <span className="text-[10px] block text-slate-500 dark:text-zinc-400 font-bold">
                    Mathematics
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                  <span className="text-lg font-black text-cyan-600 dark:text-cyan-300 font-mono">
                    {selectedPortfolioStudent.phscAvg}%
                  </span>
                  <span className="text-[10px] block text-slate-500 dark:text-zinc-400 font-bold">
                    Physical Sci
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-slate-900/[0.04] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10">
                  <span className="text-lg font-black text-amber-500 font-mono">
                    {selectedPortfolioStudent.streak}d
                  </span>
                  <span className="text-[10px] block text-slate-500 dark:text-zinc-400 font-bold">
                    Streak
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                Current standing: <strong>{selectedPortfolioStudent.status}</strong>. Consistent quiz practice in algebraic manipulation and mechanics graphs over the past 14 days.
              </p>

              <button
                onClick={() => setSelectedPortfolioStudent(null)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold"
              >
                Close Portfolio
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
