import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Sparkles,
  Globe,
  ShieldCheck,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
  CreditCard,
  Lock,
} from 'lucide-react';
import { LiquidCard, IOS_SPRING } from '../common/MotionPrimitives';
import { GlassyIcon } from '../common/GlassyIcon';
import { useAuth } from '../../context/AuthContext';
import { BillingCycle, GlobalPaymentMethodId, PlanId, SubscriptionOrder } from '../../types';
import {
  CurrencyMeta,
  ExtendedPaymentsConfig,
  GLOBAL_CURRENCIES,
  GLOBAL_PAYMENT_METHODS,
  WORLD_COUNTRIES,
  PLAN_USD_CATALOG,
  PaystackVerifyStatusResponse,
  computePlanPrice,
  createSubscriptionOrderInCloud,
  detectCurrencyForCountry,
  fetchPaymentsConfig,
  fetchPaystackTransactionStatus,
  formatMoney,
  initializePaystackCheckout,
  startSevenDayFreeTrial,
} from '../../services/payments';
import { PaymentMethodsShowcase, PaymentMethodSelector } from './PaymentMethodBadges';

interface PricingPageProps {
  onNavigate: (view: string) => void;
  onOpenAuth?: () => void;
  paystackReturnStatus?: PaystackVerifyStatusResponse | null;
  onUpdatePaystackReturnStatus?: (next: PaystackVerifyStatusResponse | null) => void;
}

interface PlanDisplay {
  id: PlanId;
  name: string;
  audience: string;
  description: string;
  cta: string;
  highlighted: boolean;
  features: string[];
  notIncluded: string[];
}

const PLANS: PlanDisplay[] = [
  {
    id: 'free',
    name: 'Free Starter',
    audience: 'For getting started',
    description: 'Essential revision notes and foundational practice for Grades 10–12 worldwide.',
    cta: 'Start Free Account',
    highlighted: false,
    features: [
      'All Grade 10–12 CAPS & STEM revision notes',
      '20 practice questions per day',
      'Recent NSC past papers & memorandums',
      'Formula sheets & key definitions',
      'StudyLock focus timer with brown noise',
    ],
    notIncluded: [
      'Interactive Gemini AI Study Tutor',
      'Full 3-hour exam simulator',
    ],
  },
  {
    id: 'advanced',
    name: 'Advanced Learner',
    audience: 'For consistent distinction prep',
    description: 'Full exam preparation toolkit with AI Tutor support and unlimited testing.',
    cta: 'Start 7-Day Free Trial',
    highlighted: true,
    features: [
      'Everything in Free Starter',
      'Unlimited practice questions with step-by-step hints',
      'Gemini AI Study Tutor (100 queries/day)',
      'Timed topic quizzes with diagnostics',
      'Weighted grade & target tracker',
      'Custom flashcard decks',
    ],
    notIncluded: ['On-demand AI question generator'],
  },
  {
    id: 'ultimate',
    name: 'Ultimate Distinction',
    audience: 'For top 80%+ distinction goals',
    description: 'Complete mastery suite with unlimited AI tutoring, question synthesis, and exam simulation.',
    cta: 'Start 7-Day Free Trial',
    highlighted: false,
    features: [
      'Everything in Advanced Learner',
      'Unlimited 24/7 Gemini AI Study Tutor',
      'AI Question Generator for any curriculum topic',
      'Automated AI marking & rubric feedback',
      'Full 3-hour Exam Simulator with timing lock',
      'Priority cloud progress & email study digests',
    ],
    notIncluded: [],
  },
];

export const PricingPage: React.FC<PricingPageProps> = ({
  onNavigate,
  onOpenAuth,
  paystackReturnStatus,
  onUpdatePaystackReturnStatus,
}) => {
  const {
    currentUser,
    firebaseUser,
    isAuthenticated,
    signInWithPlatform,
    refreshVerificationStatus,
    resendVerificationEmail,
    refreshProfileFromCloud,
  } = useAuth();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [currencies, setCurrencies] = useState<CurrencyMeta[]>(GLOBAL_CURRENCIES);
  const [paymentsConfig, setPaymentsConfig] = useState<ExtendedPaymentsConfig | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() =>
    detectCurrencyForCountry(currentUser.country || 'South Africa')
  );

  // Checkout Modal State
  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientCountry, setClientCountry] = useState(currentUser.country || 'South Africa');
  const [clientNotes, setClientNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isInitiatingPaystack, setIsInitiatingPaystack] = useState(false);
  const [isCheckingVerify, setIsCheckingVerify] = useState(false);
  const [isRecheckingReturn, setIsRecheckingReturn] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<GlobalPaymentMethodId>('visa');
  const [isStartingTrial, setIsStartingTrial] = useState(false);
  const [trialReceipt, setTrialReceipt] = useState<{
    activated: boolean;
    expiresAt: string | null;
    preferredMethodLabel: string;
  } | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<SubscriptionOrder | null>(null);

  useEffect(() => {
    fetchPaymentsConfig().then((cfg) => {
      setPaymentsConfig(cfg);
      if (cfg.currencies && cfg.currencies.length > 0) {
        setCurrencies(cfg.currencies);
      }
    });
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      if (currentUser.name && currentUser.name !== 'Guest Learner') {
        setClientName(currentUser.name);
      }
      if (currentUser.country && currentUser.country !== 'Global') {
        setClientCountry(currentUser.country);
      }
    }
  }, [isAuthenticated, currentUser.name, currentUser.country]);

  const openPlanCheckout = (planId: PlanId) => {
    setCheckoutError(null);
    setCompletedOrder(null);
    setTrialReceipt(null);
    setCheckoutPlan(planId);
    if (isAuthenticated && currentUser.name && currentUser.name !== 'Guest Learner') {
      setClientName(currentUser.name);
    }
  };

  const handleCountryChange = (newCountry: string) => {
    setClientCountry(newCountry);
    setSelectedCurrency(detectCurrencyForCountry(newCountry));
  };

  const handleConfirmRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan || !firebaseUser) return;

    if (!firebaseUser.emailVerified) {
      setCheckoutError('Please verify your email address first so Google Cloud can record your order securely.');
      return;
    }
    if (!clientName.trim()) {
      setCheckoutError('Please enter your full name for client registration.');
      return;
    }

    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const effectiveCycle: BillingCycle = checkoutPlan === 'free' ? 'free' : billingCycle;
      const pricing = computePlanPrice(checkoutPlan, effectiveCycle, selectedCurrency, currencies);

      const order = await createSubscriptionOrderInCloud({
        uid: firebaseUser.uid,
        clientName: clientName.trim(),
        clientEmail: firebaseUser.email || currentUser.email,
        country: clientCountry,
        planId: checkoutPlan,
        billingCycle: effectiveCycle,
        currency: pricing.currency,
        amount: pricing.amount,
        notes: clientNotes.trim() || undefined,
      });

      if (checkoutPlan === 'free') {
        await refreshProfileFromCloud();
      }
      setCompletedOrder(order);
    } catch (err: any) {
      setCheckoutError(err?.message || 'Unable to save your subscription record. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartFreeTrial = async () => {
    if (!checkoutPlan || checkoutPlan === 'free' || !firebaseUser) return;
    if (!firebaseUser.emailVerified) {
      setCheckoutError('Please verify your email address first before starting your 7-day free trial.');
      return;
    }
    if (!clientName.trim()) {
      setCheckoutError('Please enter your full name to register for the 7-day free trial.');
      return;
    }

    setIsStartingTrial(true);
    setCheckoutError(null);
    try {
      const res = await startSevenDayFreeTrial({
        uid: firebaseUser.uid,
        clientName: clientName.trim(),
        clientEmail: firebaseUser.email || currentUser.email,
        country: clientCountry,
        planId: checkoutPlan,
        billingCycle,
        currency: selectedCurrency,
        preferredMethod: selectedPaymentMethod,
        notes: clientNotes.trim() || undefined,
      });
      if (res.activated) {
        await refreshProfileFromCloud();
      }
      setTrialReceipt({
        activated: res.activated,
        expiresAt: res.subscriptionExpiresAt,
        preferredMethodLabel: res.preferredMethodLabel,
      });
      setCompletedOrder(res.order);
    } catch (err: any) {
      setCheckoutError(err?.message || 'Unable to start 7-day free trial right now.');
    } finally {
      setIsStartingTrial(false);
    }
  };

  const handlePaystackCheckout = async () => {
    if (!checkoutPlan || checkoutPlan === 'free' || !firebaseUser) return;
    if (!firebaseUser.emailVerified) {
      setCheckoutError('Please verify your email address first before paying with Paystack.');
      return;
    }
    if (!clientName.trim()) {
      setCheckoutError('Please enter your full name before proceeding to Paystack.');
      return;
    }
    if (selectedCurrency !== 'ZAR') {
      setCheckoutError('Paystack checkout currently supports ZAR (South African Rand) only.');
      return;
    }

    setIsInitiatingPaystack(true);
    setCheckoutError(null);
    try {
      const result = await initializePaystackCheckout({
        planId: checkoutPlan,
        billingCycle,
        currency: 'ZAR',
        clientName: clientName.trim(),
        country: clientCountry,
        preferredMethod: selectedPaymentMethod,
      });
      window.location.assign(result.authorizationUrl);
    } catch (err: any) {
      setCheckoutError(err?.message || 'Could not initialize Paystack checkout.');
      setIsInitiatingPaystack(false);
    }
  };

  const handleRecheckPaystackReturn = async () => {
    if (!paystackReturnStatus?.reference) return;
    setIsRecheckingReturn(true);
    try {
      const updated = await fetchPaystackTransactionStatus(paystackReturnStatus.reference, true);
      onUpdatePaystackReturnStatus?.(updated);
      if (updated.verified) {
        await refreshProfileFromCloud();
      }
    } catch {
      // Retain existing status display
    } finally {
      setIsRecheckingReturn(false);
    }
  };

  const activeCurrencyMeta = currencies.find((c) => c.code === selectedCurrency) || GLOBAL_CURRENCIES[0];
  const activePaymentMethodMeta =
    GLOBAL_PAYMENT_METHODS.find((m) => m.id === selectedPaymentMethod) || GLOBAL_PAYMENT_METHODS[2];
  const paystackCfg = paymentsConfig?.paystack;
  const isPaystackHostedReady = Boolean(
    paymentsConfig?.backendReachable && paystackCfg?.enabled && paystackCfg?.configured
  );
  const isPaystackReadyForZar = Boolean(isPaystackHostedReady && selectedCurrency === 'ZAR');

  return (
    <div className="min-h-screen py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Global Multi-Currency Pricing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-stone-900 dark:text-white mt-2">
            Study Worldwide. Master Every Exam.
          </h1>
          <p className="text-stone-600 dark:text-zinc-400 text-sm sm:text-base mt-3">
            Available in every country with local currency billing and instant Google Cloud registration.
          </p>

          {/* Controls: Billing Cycle + Currency Switcher */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center p-1 ios-glass rounded-2xl">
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

            <div className="inline-flex items-center gap-2 px-3.5 py-2 ios-glass rounded-2xl">
              <Globe className="w-4 h-4 text-cyan-500" />
              <label htmlFor="currency-select" className="sr-only">
                Billing Currency
              </label>
              <select
                id="currency-select"
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className="bg-transparent text-xs font-bold text-stone-900 dark:text-white focus:outline-hidden cursor-pointer"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code} className="bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white">
                    {c.code} ({c.symbol}) — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Paystack Return Verification Summary Card */}
        {paystackReturnStatus && (
          <LiquidCard className="p-5 mb-10 max-w-3xl mx-auto border-indigo-400/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                    Paystack Payment Verification
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      paystackReturnStatus.status === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : paystackReturnStatus.status === 'pending' ||
                          paystackReturnStatus.status === 'checkout_initiated'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {paystackReturnStatus.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-stone-900 dark:text-white">
                  {paystackReturnStatus.verified
                    ? `${PLAN_USD_CATALOG[paystackReturnStatus.planId].name} (${paystackReturnStatus.billingCycle}) Activated`
                    : paystackReturnStatus.status === 'pending' ||
                      paystackReturnStatus.status === 'checkout_initiated'
                    ? 'Payment is awaiting final confirmation from Paystack'
                    : paystackReturnStatus.status === 'cancelled'
                    ? 'Checkout was cancelled before payment completed'
                    : 'Payment verification failed — subscription was not activated'}
                </p>
                <p className="text-xs text-stone-600 dark:text-zinc-400 font-mono">
                  Ref: {paystackReturnStatus.reference} · {formatMoney(paystackReturnStatus.amount, paystackReturnStatus.currency)} ({paystackReturnStatus.currency})
                  {paystackReturnStatus.subscriptionExpiresAt
                    ? ` · Active until ${new Date(paystackReturnStatus.subscriptionExpiresAt).toLocaleDateString()}`
                    : ''}
                </p>
                {paystackReturnStatus.failureReason && !paystackReturnStatus.verified && (
                  <p className="text-xs text-rose-600 dark:text-rose-300">
                    {paystackReturnStatus.failureReason}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(paystackReturnStatus.status === 'pending' ||
                  paystackReturnStatus.status === 'checkout_initiated') && (
                  <button
                    type="button"
                    disabled={isRecheckingReturn}
                    onClick={handleRecheckPaystackReturn}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRecheckingReturn ? 'animate-spin' : ''}`} />
                    <span>Re-check Status</span>
                  </button>
                )}
                {paystackReturnStatus.verified && (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Open Workspace
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onUpdatePaystackReturnStatus?.(null)}
                  className="p-2 rounded-xl ios-glass text-stone-500 dark:text-zinc-400"
                  aria-label="Dismiss Paystack verification status"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </LiquidCard>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16 items-stretch">
          {PLANS.map((p) => {
            const pricing = computePlanPrice(
              p.id,
              p.id === 'free' ? 'free' : billingCycle,
              selectedCurrency,
              currencies
            );
            const isCurrentTier = isAuthenticated && currentUser.subscriptionTier === p.id;

            return (
              <LiquidCard
                key={p.id}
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
                      <h3 className="font-display font-black text-xl text-stone-900 dark:text-white mt-0.5 flex items-center gap-2">
                        <span>{p.name}</span>
                        {isCurrentTier && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                            Active
                          </span>
                        )}
                      </h3>
                    </div>
                    {p.highlighted && (
                      <GlassyIcon tone="indigo" size="sm" interactive={false}>
                        <Sparkles className="w-4 h-4" />
                      </GlassyIcon>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mb-6">{p.description}</p>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-4xl font-black tabular-nums text-stone-900 dark:text-white">
                        {formatMoney(pricing.monthlyEquivalent, activeCurrencyMeta.code)}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-zinc-400 font-semibold">
                        {p.id === 'free' ? 'forever' : 'per month'}
                      </span>
                    </div>
                    {p.id !== 'free' && billingCycle === 'annual' && (
                      <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                        Billed annually at {formatMoney(pricing.amount, activeCurrencyMeta.code)}
                      </p>
                    )}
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
                  transition={IOS_SPRING}
                  onClick={() => openPlanCheckout(p.id)}
                  className={`w-full py-3 rounded-2xl font-extrabold text-xs transition-all flex items-center justify-center gap-2 ${
                    p.highlighted
                      ? 'sheen-hover bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_10px_28px_-6px_rgba(99,102,241,0.7)]'
                      : 'ios-glass text-stone-900 dark:text-white hover:border-indigo-400/40'
                  }`}
                >
                  <span>{isCurrentTier ? 'Manage or Renew Plan' : p.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </LiquidCard>
            );
          })}
        </div>

        <PaymentMethodsShowcase
          selectedMethod={selectedPaymentMethod}
          onSelectMethod={setSelectedPaymentMethod}
          paystackReady={isPaystackHostedReady}
          paystackMode={paystackCfg?.mode === 'live' ? 'live' : 'test'}
        />

        <LiquidCard className="p-8 text-center max-w-3xl mx-auto">
          <h3 className="font-display font-black text-base text-stone-900 dark:text-white">
            High Schools, Tutors & Educational Organizations Worldwide
          </h3>
          <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1.5 max-w-xl mx-auto">
            Need bulk learner seats or custom school onboarding? Submit an official inquiry to our cloud team.
          </p>
          <button
            onClick={() => onNavigate('contact')}
            className="mt-4 px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-950 font-extrabold text-xs hover:opacity-90 transition-opacity"
          >
            Request Institutional Inquiry
          </button>
        </LiquidCard>
      </div>

      {/* Client Registration & Global Checkout Modal */}
      <AnimatePresence>
        {checkoutPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={IOS_SPRING}
              className="ios-glass-elevated w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b border-stone-200/70 dark:border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                    Global Client Registration & Checkout
                  </span>
                  <h3 className="font-display text-lg font-black text-stone-900 dark:text-white mt-0.5">
                    {PLAN_USD_CATALOG[checkoutPlan].name}
                  </h3>
                </div>
                <button
                  onClick={() => setCheckoutPlan(null)}
                  className="p-1.5 rounded-xl text-stone-400 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-white/[0.08]"
                  aria-label="Close checkout"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {completedOrder ? (
                <div className="py-6 space-y-4 text-center">
                  <GlassyIcon tone="emerald" size="lg" className="mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </GlassyIcon>
                  <div>
                    <h4 className="font-display text-lg font-black text-stone-900 dark:text-white">
                      {completedOrder.planId === 'free'
                        ? 'Registration Confirmed'
                        : trialReceipt?.activated
                        ? '7-Day Free Trial Activated!'
                        : trialReceipt
                        ? 'Trial Registration Saved in Google Cloud'
                        : 'Subscription Record Saved in Firestore'}
                    </h4>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
                      {completedOrder.planId === 'free'
                        ? 'Your free account profile and subscription record are synced to Cloud Firestore.'
                        : trialReceipt?.activated
                        ? `Your 7-day ${completedOrder.planName} trial is active now (${trialReceipt.preferredMethodLabel} saved as your preferred payment method; no card details collected).`
                        : trialReceipt
                        ? `Your details and preferred payment method (${trialReceipt.preferredMethodLabel}) are registered in Google Cloud Firestore for trial activation.`
                        : 'Your selected plan, country, and reference have been saved in Cloud Firestore. Online payment processing is not enabled yet.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-100/80 dark:bg-white/[0.05] border border-stone-200 dark:border-white/10 text-left text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-zinc-400">Client Name</span>
                      <span className="font-bold text-stone-900 dark:text-white">{completedOrder.clientName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-zinc-400">Country</span>
                      <span className="font-bold text-stone-900 dark:text-white">{completedOrder.country}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-zinc-400">Plan & Cycle</span>
                      <span className="font-bold text-stone-900 dark:text-white capitalize">
                        {completedOrder.planName} ({completedOrder.billingCycle})
                      </span>
                    </div>
                    {trialReceipt && (
                      <div className="flex justify-between">
                        <span className="text-stone-500 dark:text-zinc-400">Preferred Method</span>
                        <span className="font-bold text-stone-900 dark:text-white">
                          {trialReceipt.preferredMethodLabel}
                        </span>
                      </div>
                    )}
                    {trialReceipt?.expiresAt && (
                      <div className="flex justify-between">
                        <span className="text-stone-500 dark:text-zinc-400">Trial Ends</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">
                          {new Date(trialReceipt.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-zinc-400">Amount Due Now</span>
                      <span className="font-mono font-black text-indigo-600 dark:text-cyan-300">
                        {formatMoney(completedOrder.amount, completedOrder.currency)} ({completedOrder.currency})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500 dark:text-zinc-400">Payment Reference</span>
                      <span className="font-mono font-bold text-stone-900 dark:text-white">
                        {completedOrder.paymentReference}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        setCheckoutPlan(null);
                        onNavigate('dashboard');
                      }}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs"
                    >
                      Open Workspace
                    </button>
                    <button
                      onClick={() => setCheckoutPlan(null)}
                      className="px-5 py-2.5 rounded-xl ios-glass text-stone-700 dark:text-zinc-200 font-bold text-xs"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : !isAuthenticated ? (
                <div className="py-6 space-y-4">
                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-stone-700 dark:text-zinc-200 leading-relaxed">
                    Sign in or create an account first so we can securely bind your name, country, and plan to your Google Cloud profile.
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        setCheckoutError(null);
                        await signInWithPlatform('google.com', 10, clientCountry);
                      } catch (err: any) {
                        setCheckoutError(err?.message || 'Google Sign-In failed.');
                      }
                    }}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Continue with Google Account</span>
                  </button>

                  {onOpenAuth && (
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutPlan(null);
                        onOpenAuth();
                      }}
                      className="w-full py-3 rounded-2xl ios-glass text-stone-800 dark:text-white font-bold text-xs"
                    >
                      Register or Sign In with Email
                    </button>
                  )}

                  {checkoutError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{checkoutError}</span>
                    </div>
                  )}
                </div>
              ) : !firebaseUser?.emailVerified ? (
                <div className="py-6 space-y-4">
                  <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-2">
                    <p className="font-bold">Email Verification Required</p>
                    <p>
                      Click the verification link sent to <strong>{firebaseUser?.email}</strong> before submitting your order, or sign in with Google for instant verification.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isCheckingVerify}
                      onClick={async () => {
                        setIsCheckingVerify(true);
                        await refreshVerificationStatus();
                        setIsCheckingVerify(false);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isCheckingVerify ? 'animate-spin' : ''}`} />
                      <span>I’ve Verified My Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => resendVerificationEmail()}
                      className="px-4 py-2.5 rounded-xl ios-glass text-xs font-bold text-stone-800 dark:text-zinc-200"
                    >
                      Resend Link
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleConfirmRegistration} className="pt-5 space-y-4 text-xs">
                  {(() => {
                    const cycle: BillingCycle = checkoutPlan === 'free' ? 'free' : billingCycle;
                    const price = computePlanPrice(checkoutPlan, cycle, selectedCurrency, currencies);
                    return (
                      <div className="p-4 rounded-2xl bg-stone-100/80 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold text-stone-500 dark:text-zinc-400 uppercase">
                            Selected Plan · {cycle}
                          </p>
                          <p className="font-display font-black text-sm text-stone-900 dark:text-white">
                            {PLAN_USD_CATALOG[checkoutPlan].name}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-xl font-black text-indigo-600 dark:text-cyan-300">
                            {formatMoney(price.amount, price.currency)}
                          </span>
                          <span className="block text-[10px] font-mono text-stone-500 dark:text-zinc-400">
                            {price.currency}
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {checkoutError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-200 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      Client Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your full legal or display name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      Verified Account Email
                    </label>
                    <input
                      type="email"
                      value={firebaseUser.email || ''}
                      disabled
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-white/10 bg-stone-100 dark:bg-white/[0.03] text-stone-500 dark:text-zinc-400"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">
                        Country
                      </label>
                      <select
                        value={clientCountry}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      >
                        {WORLD_COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">
                        Currency
                      </label>
                      <select
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      >
                        {currencies.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} ({c.symbol})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 dark:text-zinc-300 mb-1">
                      School or Study Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="e.g. Grade 12 NSC Prep / School name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {checkoutPlan !== 'free' && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-2xl border border-indigo-500/25 bg-indigo-500/5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                            <span className="font-bold text-stone-900 dark:text-white">
                              Paystack South Africa (Hosted Checkout · ZAR)
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-stone-200/70 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300">
                            {paystackCfg?.mode === 'live' ? 'Live' : 'Test Mode'}
                          </span>
                        </div>

                        <PaymentMethodSelector
                          selectedMethod={selectedPaymentMethod}
                          onSelectMethod={setSelectedPaymentMethod}
                        />

                        {!paymentsConfig?.backendReachable ? (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                            Online Paystack checkout requires the StudyLock Express backend (unavailable on static hosting). You can still save a manual registration record below.
                          </p>
                        ) : !paystackCfg?.enabled || !paystackCfg?.configured ? (
                          <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                            {paystackCfg?.configError ||
                              'Online Paystack payments are currently disabled during development pending adult merchant onboarding and South African payout bank setup.'}
                          </p>
                        ) : selectedCurrency !== 'ZAR' ? (
                          <div className="space-y-2">
                            <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                              Paystack South Africa currently supports <strong>ZAR (South African Rand)</strong> only. Switch currency to ZAR to continue to Paystack Hosted Checkout, or save a manual registration record below.
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedCurrency('ZAR')}
                              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px]"
                            >
                              Switch Currency to ZAR (R)
                            </button>
                          </div>
                        ) : (
                          <p className="text-[11px] text-stone-600 dark:text-zinc-300 leading-relaxed">
                            Redirects securely to Paystack Hosted Checkout with <strong>{activePaymentMethodMeta.name}</strong> enabled (alongside merchant-approved cards and wallets).
                          </p>
                        )}

                        <p className="text-[10px] text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>
                            No card numbers or PINs are collected now. Start your 7-day free trial immediately—card/wallet checkout opens on Paystack once merchant verification completes.
                          </span>
                        </p>

                        <button
                          type="button"
                          disabled={isStartingTrial || isInitiatingPaystack || isSubmitting}
                          onClick={handleStartFreeTrial}
                          className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                        >
                          {isStartingTrial ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Activating 7-Day Free Trial...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>
                                Start 7-Day Free Trial ({activePaymentMethodMeta.name} Saved · R0 Now)
                              </span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={!isPaystackReadyForZar || isInitiatingPaystack || isSubmitting || isStartingTrial}
                          onClick={handlePaystackCheckout}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all"
                        >
                          {isInitiatingPaystack ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Redirecting to Paystack...</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4" />
                              <span>
                                {paystackCfg?.enabled
                                  ? selectedCurrency === 'ZAR'
                                    ? `Pay ${formatMoney(
                                        computePlanPrice(checkoutPlan, billingCycle, 'ZAR', currencies).amount,
                                        'ZAR'
                                      )} via ${activePaymentMethodMeta.name}`
                                    : `Pay with ${activePaymentMethodMeta.name} (ZAR Only)`
                                  : `Pay with ${activePaymentMethodMeta.name} (Pending Merchant Review)`}
                              </span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Separate MTN MoMo Eswatini Planned Provider Status (No active payment button until verified) */}
                      <div className="px-3.5 py-2.5 rounded-xl border border-stone-200/80 dark:border-white/10 bg-stone-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-2 text-[11px]">
                        <div>
                          <span className="font-bold text-stone-800 dark:text-zinc-200">
                            MTN MoMo Eswatini
                          </span>
                          <p className="text-[10px] text-stone-500 dark:text-zinc-400">
                            Separate planned provider — disabled pending merchant onboarding &amp; South African settlement approval.
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-stone-200/80 dark:bg-white/[0.08] text-stone-600 dark:text-zinc-400 shrink-0">
                          Disabled
                        </span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || isInitiatingPaystack}
                    className={`w-full py-3 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-60 ${
                      checkoutPlan === 'free'
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-[0_10px_28px_-6px_rgba(99,102,241,0.65)]'
                        : 'ios-glass text-stone-800 dark:text-white hover:border-indigo-400/40'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving to Cloud Firestore...</span>
                      </>
                    ) : checkoutPlan === 'free' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Complete Free Registration</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Save Manual Registration Record</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
