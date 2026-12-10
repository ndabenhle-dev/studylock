import React from 'react';
import { Check, Lock, ShieldCheck } from 'lucide-react';
import { GlobalPaymentMethodId } from '../../types';
import { GLOBAL_PAYMENT_METHODS, GlobalPaymentMethodMeta } from '../../services/payments';
import { LiquidCard } from '../common/MotionPrimitives';

export const PaymentMethodLogo: React.FC<{ id: GlobalPaymentMethodId }> = ({ id }) => {
  switch (id) {
    case 'apple_pay':
      return (
        <span
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-stone-950 text-white border border-stone-800 dark:border-white/20 text-[11px] font-bold tracking-tight shrink-0"
          aria-hidden="true"
        >
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
            <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
          </svg>
          <span>Pay</span>
        </span>
      );
    case 'amex':
      return (
        <span
          className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-[#006FCF] text-white text-[10px] font-black tracking-wider uppercase shrink-0"
          aria-hidden="true"
        >
          AMEX
        </span>
      );
    case 'visa':
      return (
        <span
          className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-[#1A1F71] text-white text-[11px] font-black italic tracking-wider shrink-0"
          aria-hidden="true"
        >
          VISA
        </span>
      );
    case 'mastercard':
      return (
        <span
          className="inline-flex items-center justify-center px-2 py-1 rounded-lg bg-stone-900 dark:bg-stone-950 border border-stone-700/60 shrink-0"
          aria-hidden="true"
        >
          <svg className="w-6 h-3.5" viewBox="0 0 36 22">
            <circle cx="13" cy="11" r="8" fill="#EB001B" />
            <circle cx="23" cy="11" r="8" fill="#F79E1B" fillOpacity="0.9" />
          </svg>
        </span>
      );
    case 'google_pay':
      return (
        <span
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg bg-white text-stone-800 border border-stone-300 text-[11px] font-bold tracking-tight shrink-0"
          aria-hidden="true"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Pay</span>
        </span>
      );
  }
};

interface PaymentMethodsShowcaseProps {
  selectedMethod: GlobalPaymentMethodId;
  onSelectMethod: (method: GlobalPaymentMethodId) => void;
  paystackReady: boolean;
  paystackMode: 'test' | 'live';
}

export const PaymentMethodsShowcase: React.FC<PaymentMethodsShowcaseProps> = ({
  selectedMethod,
  onSelectMethod,
  paystackReady,
  paystackMode,
}) => {
  return (
    <LiquidCard className="p-6 sm:p-8 mb-10 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
            Global Plans Checkout Options
          </span>
          <h2 className="font-display font-black text-lg sm:text-xl text-stone-900 dark:text-white mt-0.5">
            Supported Payment Methods
          </h2>
          <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
            Select your preferred card or express digital wallet. Payments redirect securely via Paystack South Africa Hosted Checkout (ZAR).
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold border self-start sm:self-center shrink-0 ${
            paystackReady
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>
            {paystackReady
              ? paystackMode === 'live'
                ? 'Hosted Checkout Active'
                : 'Hosted Checkout (Test Mode)'
              : 'Pending Merchant Activation (Dev)'}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {GLOBAL_PAYMENT_METHODS.map((method: GlobalPaymentMethodMeta) => {
          const isSelected = selectedMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.id)}
              aria-pressed={isSelected}
              className={`text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15 shadow-xs'
                  : 'border-stone-200/80 dark:border-white/10 bg-white/60 dark:bg-white/[0.03] hover:border-indigo-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <PaymentMethodLogo id={method.id} />
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
              <div>
                <p className="text-xs font-extrabold text-stone-900 dark:text-white">
                  {method.name}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400 mt-0.5">
                  {method.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] text-stone-500 dark:text-zinc-400 flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        <span>
          Card numbers, CVVs, and wallet credentials are never entered or stored in StudyLock—checkout is handled securely on Paystack Hosted Checkout once merchant verification completes.
        </span>
      </p>
    </LiquidCard>
  );
};

interface PaymentMethodSelectorProps {
  selectedMethod: GlobalPaymentMethodId;
  onSelectMethod: (method: GlobalPaymentMethodId) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-stone-700 dark:text-zinc-300">
          Choose Payment Method
        </span>
        <span className="text-[10px] font-mono text-stone-500 dark:text-zinc-400">
          Hosted Redirect (ZAR)
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {GLOBAL_PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => onSelectMethod(method.id)}
              aria-pressed={isSelected}
              className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2.5 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/15 dark:bg-indigo-500/20'
                  : 'border-stone-200 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] hover:border-indigo-400/50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <PaymentMethodLogo id={method.id} />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-stone-900 dark:text-white truncate">
                    {method.name}
                  </p>
                  <p className="text-[10px] text-stone-500 dark:text-zinc-400 truncate">
                    {method.subtitle}
                  </p>
                </div>
              </div>
              {isSelected && (
                <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
