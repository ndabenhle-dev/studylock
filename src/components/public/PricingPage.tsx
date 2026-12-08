import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { LiquidCard, IOS_SPRING } from '../common/MotionPrimitives';
import { GlassyIcon } from '../common/GlassyIcon';

interface PricingPageProps {
  onNavigate: (view: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const plans = [
    {
      name: 'Free Starter',
      audience: 'For getting started',
      priceMonthly: 'R0',
      priceAnnual: 'R0',
      period: 'forever',
      description: 'Essential revision notes and foundational practice for Grades 10–12.',
      cta: 'Get Started Free',
      highlighted: false,
      features: [
        'All Grade 10–12 CAPS revision notes',
        '20 practice questions per day',
        'Recent NSC past papers & memorandums',
        'Formula sheets & key definitions',
        'StudyLock focus timer with brown noise',
      ],
      notIncluded: [
        'Interactive Gemini AI Study Tutor',
        'Full 3-hour NSC exam simulator',
      ],
    },
    {
      name: 'Advanced Learner',
      audience: 'For consistent distinction prep',
      priceMonthly: 'R89',
      priceAnnual: 'R69',
      period: 'per month',
      description: 'Full exam preparation toolkit with AI Tutor support and unlimited testing.',
      cta: 'Start 7-Day Free Trial',
      highlighted: true,
      features: [
        'Everything in Free Starter',
        'Unlimited practice questions with step-by-step hints',
        'Gemini AI Study Tutor (100 queries/day)',
        'Timed topic quizzes with diagnostics',
        'CAPS weighted grade tracker',
        'Custom flashcard decks',
      ],
      notIncluded: ['On-demand AI question generator'],
    },
    {
      name: 'Ultimate Distinction',
      audience: 'For Level 7 (80%+) goals',
      priceMonthly: 'R149',
      priceAnnual: 'R119',
      period: 'per month',
      description: 'Complete Matric mastery suite with unlimited AI and exam simulation.',
      cta: 'Upgrade to Ultimate',
      highlighted: false,
      features: [
        'Everything in Advanced Learner',
        'Unlimited 24/7 Gemini AI Study Tutor',
        'AI Question Generator for any CAPS topic',
        'Automated AI marking & rubric feedback',
        'Full NSC Exam Simulator with timing lock',
        'Linked teacher & parent portals',
      ],
      notIncluded: [],
    },
  ];

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            South African ZAR Pricing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Invest in Your Matric Future
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm sm:text-base mt-3">
            Transparent pricing in South African Rand (ZAR). Cancel anytime.
          </p>

          {/* Animated Billing Cycle Switch */}
          <div className="mt-7 inline-flex items-center p-1 ios-glass rounded-2xl">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`relative px-5 py-2 text-xs font-bold rounded-xl transition-colors ${
                billingCycle === 'monthly'
                  ? 'text-stone-900 dark:text-white'
                  : 'text-stone-500 dark:text-zinc-400'
              }`}
            >
              {billingCycle === 'monthly' && (
                <motion.span
                  layoutId="billingPill"
                  transition={IOS_SPRING}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-indigo-600/80 shadow-xs"
                />
              )}
              <span className="relative z-10">Monthly</span>
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`relative px-5 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-colors ${
                billingCycle === 'annual'
                  ? 'text-stone-900 dark:text-white'
                  : 'text-stone-500 dark:text-zinc-400'
              }`}
            >
              {billingCycle === 'annual' && (
                <motion.span
                  layoutId="billingPill"
                  transition={IOS_SPRING}
                  className="absolute inset-0 rounded-xl bg-white dark:bg-indigo-600/80 shadow-xs"
                />
              )}
              <span className="relative z-10">Annual</span>
              <span className="relative z-10 text-[10px] font-mono bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded font-extrabold">
                -22%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16 items-stretch">
          {plans.map((p, idx) => (
            <LiquidCard
              key={idx}
              className={`p-8 flex flex-col justify-between relative ${
                p.highlighted
                  ? 'border-indigo-500/60 dark:border-indigo-400/50 shadow-[0_24px_60px_-16px_rgba(99,102,241,0.45)]'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {p.audience}
                    </p>
                    <h3 className="font-display font-black text-xl text-stone-900 dark:text-white mt-0.5">
                      {p.name}
                    </h3>
                  </div>
                  {p.highlighted && (
                    <GlassyIcon tone="indigo" size="sm" interactive={false}>
                      <Sparkles className="w-4 h-4" />
                    </GlassyIcon>
                  )}
                </div>
                <p className="text-xs text-stone-600 dark:text-zinc-400 mb-6">{p.description}</p>

                <div className="mb-6 flex items-baseline gap-1.5">
                  <span className="font-mono text-4xl font-black tabular-nums text-stone-900 dark:text-white">
                    {billingCycle === 'monthly' ? p.priceMonthly : p.priceAnnual}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-zinc-400 font-semibold">
                    {p.period}
                  </span>
                </div>

                <div className="space-y-2.5 mb-8">
                  {p.features.map((feat, fidx) => (
                    <div key={fidx} className="flex items-start gap-2.5 text-xs text-stone-700 dark:text-zinc-200">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  {p.notIncluded.map((feat, nidx) => (
                    <div key={nidx} className="flex items-start gap-2.5 text-xs text-stone-400 dark:text-zinc-600 line-through">
                      <span className="w-4 text-center font-bold">×</span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('dashboard')}
                className={`w-full py-3 rounded-2xl font-extrabold text-xs transition-all ${
                  p.highlighted
                    ? 'sheen-hover bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_-6px_rgba(99,102,241,0.7)]'
                    : 'ios-glass text-stone-900 dark:text-white hover:border-indigo-400/40'
                }`}
              >
                {p.cta}
              </motion.button>
            </LiquidCard>
          ))}
        </div>

        <LiquidCard className="p-8 text-center max-w-3xl mx-auto">
          <h3 className="font-display font-black text-base text-stone-900 dark:text-white">
            High Schools & Educational NGOs
          </h3>
          <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1.5 max-w-xl mx-auto">
            Bulk institutional licenses include teacher dashboards, provincial curriculum tracking, and classroom assignments.
          </p>
          <button
            onClick={() => onNavigate('contact')}
            className="mt-4 px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-950 font-extrabold text-xs"
          >
            Request School Quotation
          </button>
        </LiquidCard>
      </div>
    </div>
  );
};
