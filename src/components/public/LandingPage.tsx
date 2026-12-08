import React from 'react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lock,
  BarChart3,
  Scroll,
  HelpCircle,
  Timer,
  Layers,
  Award,
  Zap,
  Users,
} from 'lucide-react';
import { CAPS_SUBJECTS } from '../../data/capsCurriculum';

interface LandingPageProps {
  onNavigate: (view: string) => void;
  onOpenAuth: () => void;
  onOpenFocusLock?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenAuth,
  onOpenFocusLock,
}) => {
  const learningLoop = [
    { step: '1', title: 'LEARN', desc: 'Curriculum-aligned CAPS revision notes, formulas, and visual concept breakdowns.', icon: <BookOpen className="w-5 h-5" /> },
    { step: '2', title: 'PRACTISE', desc: 'Targeted exam questions with step-by-step mark schemes and immediate hints.', icon: <HelpCircle className="w-5 h-5" /> },
    { step: '3', title: 'TEST', desc: 'Timed topic quizzes and full NSC past papers in the realistic Exam Simulator.', icon: <Timer className="w-5 h-5" /> },
    { step: '4', title: 'ANALYSE', desc: 'AI-driven diagnostics pinpointing exact weak topics and diagnostic trends.', icon: <BarChart3 className="w-5 h-5" /> },
    { step: '5', title: 'IMPROVE', desc: 'Tailored study sessions and interactive AI Tutor guidance to master tricky points.', icon: <Zap className="w-5 h-5" /> },
    { step: '6', title: 'REPEAT', desc: 'Build daily study streaks and secure Level 7 marks for your Matric certificate.', icon: <Award className="w-5 h-5" /> },
  ];

  return (
    <div className="bg-stone-50 min-h-screen text-stone-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>South Africa’s Modern CAPS & NSC High-School Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-stone-900 max-w-4xl mx-auto leading-tight sm:leading-none">
            Study smarter. <br />
            <span className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-amber-600 bg-clip-text text-transparent">
              Master your exams.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            The complete educational revision suite for Grades 10–12 learners. Comprehensive CAPS notes, past papers with memorandums, practice questions, and an interactive Gemini AI Study Tutor.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-200 flex items-center justify-center gap-2 transition-all"
            >
              <span>Start Learning Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('subjects')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-stone-100 text-stone-800 font-bold text-sm border border-stone-300 shadow-xs flex items-center justify-center gap-2 transition-all"
            >
              <span>Explore CAPS Subjects</span>
            </button>
          </div>

          {/* Highlights pills */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-left">
            <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
              <p className="text-2xl font-extrabold text-indigo-600">13+</p>
              <p className="text-xs text-stone-600 font-semibold">CAPS Subjects</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
              <p className="text-2xl font-extrabold text-amber-600">100%</p>
              <p className="text-xs text-stone-600 font-semibold">NSC Aligned</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
              <p className="text-2xl font-extrabold text-emerald-600">2,500+</p>
              <p className="text-xs text-stone-600 font-semibold">Practice Questions</p>
            </div>
            <div className="p-3 bg-white rounded-xl border border-stone-200 shadow-xs">
              <p className="text-2xl font-extrabold text-indigo-800">24/7</p>
              <p className="text-xs text-stone-600 font-semibold">AI Study Tutor</p>
            </div>
          </div>
        </div>
      </section>

      {/* The 6-Step Learning Loop */}
      <section className="py-16 sm:py-24 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">The StudyForge System</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              A Proven Educational Framework for Matric Success
            </h2>
            <p className="text-sm text-stone-600 mt-2">
              Move seamlessly from understanding basic theory to mastering high-pressure NSC final exam questions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningLoop.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-stone-50 border border-stone-200 hover:border-indigo-300 transition-all shadow-xs group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    {item.icon}
                  </div>
                  <span className="text-xs font-black text-stone-300 group-hover:text-indigo-600 transition-colors">
                    PHASE 0{item.step}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-stone-900 mb-1">{item.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 sm:py-24 bg-stone-50 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">Platform Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              Everything You Need to Ace Grades 10–12
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4 font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Curriculum-Aligned Notes</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Structured summaries featuring key definitions, mathematical equations, exam tips, and common examiner traps.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4 font-bold">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Adaptive Practice Bank</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Filter by grade, topic, and difficulty. Get instant feedback with hints and step-by-step marking guidelines.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4 font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Gemini AI Study Tutor</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Ask questions anytime. Modes include Simplify, Step-by-Step, Give me a hint, and Check My Answer.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 font-bold">
                <Scroll className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Past Papers & Memorandums</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Official NSC past papers organized by subject, year, and paper number with official marking guidelines.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-stone-900 text-white flex items-center justify-center mb-4 font-bold">
                <Lock className="w-5 h-5 text-amber-400" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">StudyForge Focus Engine</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Block distractions with procedural soundscapes and active recall unlock quizzes during deep work.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-4 font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-stone-900 mb-2">Grade Tracker & Diagnostics</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Log term test marks, calculate weighted CAPS averages, and track difference from your university entrance targets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured CAPS Subjects */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">Subjects Directory</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
                Grades 10, 11 & 12 CAPS Subjects
              </h2>
            </div>
            <button
              onClick={() => onNavigate('subjects')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View all 13 subjects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CAPS_SUBJECTS.slice(0, 8).map((subject) => (
              <div
                key={subject.id}
                onClick={() => onNavigate('subjects')}
                className="p-4 rounded-xl border border-stone-200 hover:border-indigo-400 cursor-pointer transition-all bg-stone-50 hover:bg-white shadow-xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-200 text-stone-800">
                    {subject.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-indigo-600">{subject.code}</span>
                </div>
                <h4 className="font-extrabold text-stone-900 text-sm">{subject.name}</h4>
                <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">{subject.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-indigo-900 via-slate-900 to-stone-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to Master Your CAPS Examinations?</h2>
          <p className="text-stone-300 text-sm mt-3 max-w-xl mx-auto">
            Join thousands of South African learners stepping into their tests with clarity, practice, and confidence.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-sm shadow-lg transition-all"
            >
              Open StudyForge Dashboard
            </button>
            <button
              onClick={() => onNavigate('pricing')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
            >
              View ZAR Pricing
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
