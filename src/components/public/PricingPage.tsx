import React, { useState } from 'react';
import { Check, HelpCircle } from 'lucide-react';

interface PricingPageProps {
  onNavigate: (view: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: 'Free Starter',
      badge: 'Always Free',
      priceMonthly: 'R0',
      priceAnnual: 'R0',
      period: 'forever',
      description: 'Essential revision notes and basic practice for South African high school learners.',
      cta: 'Get Started Free',
      highlighted: false,
      features: [
        'Access to all Grade 10–12 CAPS revision notes',
        '20 practice questions per day',
        'Recent NSC past papers & memorandums',
        'Formula sheets and key definitions',
        'Basic study planner with task checklist',
        'StudyForge focus timer with ambient soundscapes',
      ],
      notIncluded: [
        'Interactive Gemini AI Study Tutor',
        'Unlimited question practice',
        'Full 3-hour NSC exam simulator',
        'AI answer marking & rubric feedback',
      ],
    },
    {
      name: 'Advanced Learner',
      badge: 'Most Popular',
      priceMonthly: 'R89',
      priceAnnual: 'R69',
      period: 'per month',
      description: 'Comprehensive exam preparation toolkit with AI Tutor support and unlimited testing.',
      cta: 'Start 7-Day Free Trial',
      highlighted: true,
      features: [
        'Everything in Free Starter',
        'Unlimited practice questions with step-by-step hints',
        'Gemini AI Study Tutor (up to 100 queries/day)',
        'Timed topic quizzes with instant diagnostics',
        'Personalized weak-topic analysis',
        'CAPS weighted school assessment grade tracker',
        'Custom flashcard deck creation',
      ],
      notIncluded: [
        'Automated AI marking for open-ended questions',
        'On-demand AI question generator',
      ],
    },
    {
      name: 'Ultimate Distinction',
      badge: 'For Level 7 (80%+) Goals',
      priceMonthly: 'R149',
      priceAnnual: 'R119',
      period: 'per month',
      description: 'The definitive Matric preparation package with on-demand AI and full exam simulation.',
      cta: 'Upgrade to Ultimate',
      highlighted: false,
      features: [
        'Everything in Advanced Learner',
        'Unlimited 24/7 Gemini AI Study Tutor',
        'AI Question Generator for any CAPS topic',
        'Automated AI Marking for long-form answers',
        'Full NSC Exam Simulator with timing enforcement',
        'Priority teacher and parent linked accounts',
        'Direct email exam coach support',
      ],
      notIncluded: [],
    },
  ];

  return (
    <div className="bg-stone-50 min-h-screen py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Affordable South African Pricing</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-900 mt-2">
            Invest in Your Matric Future
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-3">
            Priced affordably in South African Rand (ZAR). No long contracts; cancel anytime.
          </p>

          {/* Billing Cycle Switch */}
          <div className="mt-6 inline-flex items-center p-1 bg-stone-200 rounded-xl">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
                billingCycle === 'monthly' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                billingCycle === 'annual' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              <span>Annual Billing</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-extrabold">
                SAVE 22%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16 items-stretch">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-8 flex flex-col justify-between transition-all ${
                p.highlighted
                  ? 'bg-white border-2 border-indigo-600 shadow-xl relative'
                  : 'bg-white border border-stone-200 shadow-xs'
              }`}
            >
              {p.highlighted && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider shadow-sm">
                  {p.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-extrabold text-lg text-stone-900">{p.name}</h3>
                  {!p.highlighted && (
                    <span className="text-[10px] font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                      {p.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600 mb-6">{p.description}</p>

                <div className="mb-6 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-stone-900">
                    {billingCycle === 'monthly' ? p.priceMonthly : p.priceAnnual}
                  </span>
                  <span className="text-xs text-stone-500 font-semibold">{p.period}</span>
                </div>

                <div className="space-y-2.5 mb-8">
                  <p className="text-[11px] font-bold text-stone-900 uppercase tracking-wider">Features included:</p>
                  {p.features.map((feat, fidx) => (
                    <div key={fidx} className="flex items-start gap-2 text-xs text-stone-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  {p.notIncluded.map((feat, nidx) => (
                    <div key={nidx} className="flex items-start gap-2 text-xs text-stone-400 line-through">
                      <span className="w-3.5 text-center font-bold text-stone-300">✕</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onNavigate('dashboard')}
                className={`w-full py-3 rounded-xl font-bold text-xs transition-all ${
                  p.highlighted
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-800'
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>

        {/* School & Bulk inquiries */}
        <div className="p-8 rounded-2xl bg-white border border-stone-200 text-center max-w-3xl mx-auto shadow-xs">
          <h3 className="font-extrabold text-base text-stone-900">Are you a High School or Educational NGO?</h3>
          <p className="text-xs text-stone-600 mt-1 max-w-xl mx-auto">
            We offer bulk institutional licenses with teacher dashboards, provincial curriculum reporting, and classroom assignment tools for South African public and independent schools.
          </p>
          <button
            onClick={() => onNavigate('contact')}
            className="mt-4 px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs"
          >
            Request Institutional Quotation
          </button>
        </div>
      </div>
    </div>
  );
};
