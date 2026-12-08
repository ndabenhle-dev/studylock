import React from 'react';
import {
  BookOpen,
  HelpCircle,
  Timer,
  Scroll,
  Layers,
  Sparkles,
  BarChart3,
  Calendar,
  Lock,
  Award,
  FlaskConical,
  CheckCircle,
} from 'lucide-react';

interface FeaturesPageProps {
  onNavigate: (view: string) => void;
}

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onNavigate }) => {
  const featureList = [
    {
      icon: <BookOpen className="w-6 h-6 text-indigo-600" />,
      title: 'CAPS-Aligned Revision Notes',
      subtitle: 'Structured for Grades 10, 11 & 12',
      description:
        'Every single topic contains exact CAPS definitions, essential mathematical formulas, highlighted exam tips, and common examiner traps. Written in clear, accessible English with terminology explanations.',
      bullets: [
        'Organized by Term 1, 2, 3, and 4',
        'Official CAPS cognitive level indicators',
        'Key definitions, formulas, and common pitfalls highlighted',
        'One-click bookmarking and note completion tracking',
      ],
    },
    {
      icon: <HelpCircle className="w-6 h-6 text-amber-600" />,
      title: 'Interactive Practice Question Bank',
      subtitle: 'Real Exam Questions with Immediate Hints',
      description:
        'Solve hundreds of questions categorized by difficulty (Easy, Medium, Hard, Challenging). Check your answer immediately or reveal step-by-step guidance.',
      bullets: [
        'Multiple choice, short answer, and numerical inputs',
        'Socratic hints that guide without spoiling the answer',
        'Complete marking rubrics showing every method mark (M), accuracy mark (A), and consistency mark (CA)',
        'Linked formula sheets and topic references',
      ],
    },
    {
      icon: <Timer className="w-6 h-6 text-rose-600" />,
      title: 'Timed Quizzes & Exam Simulator',
      subtitle: 'High-Stakes NSC Test Conditioning',
      description:
        'Train yourself under the clock. Take quick 5-question diagnostic quizzes or simulate a full 3-hour Paper 1 / Paper 2 examination with strict time enforcement.',
      bullets: [
        'Customizable question count and timer limits',
        'Question navigator grid with "Mark for Review" flag',
        'Instant diagnostic score breakdown by topic',
        'Historical score tracking against previous attempts',
      ],
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-600" />,
      title: 'AI Study Tutor Powered by Gemini',
      subtitle: 'Personalized 24/7 Academic Support',
      description:
        'Stuck on a tricky calculus problem or physics equation? The AI Tutor explains concepts, gives step-by-step solutions, checks your work, or generates customized mock questions.',
      bullets: [
        'Modes: Explain, Simplify, Step-by-Step, Hint, Quiz Me, Check My Answer, Exam Mode',
        'Understands the CAPS syllabus and South African examiner terminology',
        'AI question generator creates customized practice problems on demand',
        'Automated marking evaluates student responses and provides constructive feedback',
      ],
    },
    {
      icon: <Scroll className="w-6 h-6 text-emerald-600" />,
      title: 'Official Past Papers & Memorandums',
      subtitle: 'November & June NSC Archives',
      description:
        'Access categorized past papers from recent years for all major subjects. Compare your answers side-by-side with official government memorandums.',
      bullets: [
        'Filter by Subject, Grade, Year, and Paper (P1 or P2)',
        'Full PDF views and interactive digital exam modes',
        'Verified memorandums with alternative solution methods',
      ],
    },
    {
      icon: <Lock className="w-6 h-6 text-stone-900" />,
      title: 'StudyForge Focus Blocker',
      subtitle: 'Deep Work with Ambient Audio',
      description:
        'Prevent procrastination during crucial study sessions. Lock down distracting tabs, play soothing procedural brown noise or lo-fi audio, and unlock only after answering active-recall questions.',
      bullets: [
        'Customizable Pomodoro timer (25/45/60 min sessions)',
        'Active recall unlock requirements to ensure focus',
        'Streak counter rewarding consistent daily habits',
      ],
    },
  ];

  return (
    <div className="bg-stone-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Features Overview</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900 mt-2">
            Built from the Ground Up for CAPS Success
          </h1>
          <p className="text-stone-600 text-sm mt-3">
            Every feature is designed to reduce exam anxiety, build genuine conceptual mastery, and help learners attain Level 6 and 7 NSC distinctions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {featureList.map((f, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-stone-100 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-lg font-extrabold text-stone-900">{f.title}</h3>
              <p className="text-xs font-semibold text-indigo-600 mb-2">{f.subtitle}</p>
              <p className="text-xs text-stone-600 leading-relaxed mb-4">{f.description}</p>
              <ul className="space-y-2">
                {f.bullets.map((b, idx) => (
                  <li key={idx} className="text-xs text-stone-700 flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-indigo-900 text-white rounded-2xl p-8 text-center max-w-3xl mx-auto">
          <h3 className="text-xl font-bold">Experience the StudyForge Platform Today</h3>
          <p className="text-stone-300 text-xs mt-2">
            Start exploring revision notes, practice questions, and past papers right now.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold rounded-xl transition-all"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => onNavigate('pricing')}
              className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-all"
            >
              See Pricing (ZAR)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
