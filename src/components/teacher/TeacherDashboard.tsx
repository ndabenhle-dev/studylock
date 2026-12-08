import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { generateQuestionsWithAI } from '../../services/api';
import {
  GraduationCap,
  Users,
  Sparkles,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Download,
  BookOpen,
  FileCheck,
} from 'lucide-react';
import { GradeLevel } from '../../types';

interface TeacherDashboardProps {
  onNavigate: (view: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const { subjects } = useStudy();

  const [activeTab, setActiveTab] = useState<'roster' | 'ai_generator' | 'analytics'>('roster');

  // AI Question Generator states
  const [genSubject, setGenSubject] = useState('Mathematics');
  const [genTopic, setGenTopic] = useState('Quadratic Equations and Parabola');
  const [genGrade, setGenGrade] = useState<GradeLevel>(10);
  const [genDifficulty, setGenDifficulty] = useState('Medium');
  const [genCount, setGenCount] = useState(3);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);

  // Sample class roster
  const sampleStudents = [
    { id: 'st1', name: 'Sibusiso Dlamini', grade: 10, mathAvg: 85, phscAvg: 80, streak: 12, status: 'On Track' },
    { id: 'st2', name: 'Zanele Khumalo', grade: 10, mathAvg: 92, phscAvg: 88, streak: 15, status: 'Distinction' },
    { id: 'st3', name: 'Liam van der Merwe', grade: 10, mathAvg: 64, phscAvg: 70, streak: 5, status: 'Needs Help' },
    { id: 'st4', name: 'Aaliyah Patel', grade: 10, mathAvg: 78, phscAvg: 76, streak: 9, status: 'On Track' },
    { id: 'st5', name: 'Kagiso Mokoena', grade: 10, mathAvg: 58, phscAvg: 62, streak: 3, status: 'Needs Help' },
    { id: 'st6', name: 'Naledi Sithole', grade: 10, mathAvg: 88, phscAvg: 84, streak: 14, status: 'Distinction' },
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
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
    } catch (err) {
      alert('Error generating questions. Please ensure your backend is accessible.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Teacher Header */}
      <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            Educator & Classroom Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2">
            Welcome, {currentUser.name}
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-xl">
            Manage Grade 10 & 11 CAPS classes, review student task submissions, and generate custom test questions with official marking memorandums.
          </p>
        </div>

        {/* Quick Teacher Metrics */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-center">
            <span className="text-lg font-black text-white">{sampleStudents.length}</span>
            <span className="text-[10px] text-stone-400 block font-bold">Enrolled Students</span>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-white/10 border border-white/10 text-center">
            <span className="text-lg font-black text-emerald-400">77.8%</span>
            <span className="text-[10px] text-stone-400 block font-bold">Class Average</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('roster')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'roster'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Class Roster & Progress</span>
        </button>

        <button
          onClick={() => setActiveTab('ai_generator')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'ai_generator'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>AI CAPS Question Generator</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Diagnostic Weak Areas</span>
        </button>
      </div>

      {/* TAB 1: CLASS ROSTER */}
      {activeTab === 'roster' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-stone-900 text-base">Grade 10A Mathematics & Physical Sciences</h2>
              <p className="text-xs text-stone-500">Track individual study streaks, averages, and interventions.</p>
            </div>
            <button
              onClick={() => alert('Student invitation link copied to clipboard.')}
              className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Invite Students</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-stone-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-700 font-bold border-b border-stone-200">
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
              <tbody className="divide-y divide-stone-100 text-stone-800 font-medium">
                {sampleStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-stone-50">
                    <td className="p-3 font-bold text-stone-900">{st.name}</td>
                    <td className="p-3 text-center">Grade {st.grade}</td>
                    <td className="p-3 text-center font-mono font-bold text-indigo-700">{st.mathAvg}%</td>
                    <td className="p-3 text-center font-mono font-bold text-indigo-700">{st.phscAvg}%</td>
                    <td className="p-3 text-center">
                      <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                        🔥 {st.streak}d
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          st.status === 'Distinction'
                            ? 'bg-emerald-100 text-emerald-800'
                            : st.status === 'On Track'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {st.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => alert(`Viewing detailed portfolio for ${st.name}`)}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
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
          {/* Generator Form (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div>
              <h3 className="font-extrabold text-stone-900 text-base flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>AI CAPS Question Generator</span>
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Produce custom test and exam questions aligned to South African CAPS curriculum specifications with complete marking memorandums.
              </p>
            </div>

            <form onSubmit={handleGenerate} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Subject</label>
                <select
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physical Sciences">Physical Sciences</option>
                  <option value="Life Sciences">Life Sciences</option>
                  <option value="Accounting">Accounting</option>
                  <option value="Geography">Geography</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">CAPS Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Euclidean Geometry, Newton's Laws, Meiosis"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Grade</label>
                  <select
                    value={genGrade}
                    onChange={(e) => setGenGrade(Number(e.target.value) as GradeLevel)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={10}>Grade 10</option>
                    <option value={11}>Grade 11</option>
                    <option value={12}>Grade 12</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Difficulty</label>
                  <select
                    value={genDifficulty}
                    onChange={(e) => setGenDifficulty(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Easy">Easy (L1/L2)</option>
                    <option value="Medium">Medium (L3)</option>
                    <option value="Hard">Hard (L4)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Count</label>
                  <select
                    value={genCount}
                    onChange={(e) => setGenCount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-indigo-500"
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
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-indigo-100 flex items-center justify-center gap-1.5 transition-all mt-2"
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

          {/* Generated Questions Output (7 cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-extrabold text-stone-900 text-sm">
                Generated Questions & Marking Guidelines
              </h3>
              {generatedQuestions.length > 0 && (
                <button
                  onClick={() => alert('Questions copied to clipboard in printable format.')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Test Paper</span>
                </button>
              )}
            </div>

            {generatedQuestions.length === 0 ? (
              <div className="py-16 text-center text-stone-400 text-xs">
                <BookOpen className="w-10 h-10 mx-auto text-stone-300 mb-2" />
                <p className="font-bold text-stone-700">No generated questions yet</p>
                <p className="mt-1">Fill out the topic and difficulty form on the left and click "Generate".</p>
              </div>
            ) : (
              <div className="space-y-4">
                {generatedQuestions.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                    <div className="flex items-center justify-between font-bold text-stone-900">
                      <span>Question {idx + 1}</span>
                      <span className="text-indigo-600">[{q.marks} Marks]</span>
                    </div>

                    <p className="text-stone-800 font-semibold whitespace-pre-line leading-relaxed">
                      {q.questionText}
                    </p>

                    {q.options && q.options.length > 0 && (
                      <div className="space-y-1 pt-1">
                        {q.options.map((opt: string, oidx: number) => (
                          <div key={oidx} className="p-2 rounded-lg bg-white border border-stone-200">
                            {String.fromCharCode(65 + oidx)}. {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 space-y-1 mt-2">
                      <p className="font-bold text-emerald-800 flex items-center gap-1">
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
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          <div>
            <h2 className="font-extrabold text-stone-900 text-base">Classroom Topic Mastery Diagnostics</h2>
            <p className="text-xs text-stone-500">
              Aggregated across all student quiz and practice attempts to identify topics requiring teacher intervention.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-rose-900">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Critical Intervention Needed: Trigonometry (48% avg)</span>
              </div>
              <p className="text-rose-950 leading-relaxed">
                60% of students struggle with reductions in the 2nd and 3rd quadrants ($180^\circ \pm \theta$) and solving general solutions. Recommended: Dedicated revision session.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Moderate Review Needed: Newton's Laws Free Body Diagrams (62% avg)</span>
              </div>
              <p className="text-amber-950 leading-relaxed">
                Common error: Students include the applied force on a body after it has left contact, and forget friction direction on inclined planes.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strong Mastery: Euclidean Geometry Theorems (84% avg)</span>
              </div>
              <p className="text-emerald-950 leading-relaxed">
                Class exhibits high confidence in circle geometry chord bisection and angle subtended at center theorems.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strong Mastery: Organic Chemistry Nomenclature (86% avg)</span>
              </div>
              <p className="text-emerald-950 leading-relaxed">
                IUPAC naming of alkanes, alkenes, esters, and alcohols is consistently accurate.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
