import crypto from 'crypto';
import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import {
  PaidBillingCycle,
  PaidPlanId,
  PaystackPaymentMethodId,
  PaystackServiceError,
  StoredUserRecord,
  isSubscriptionExpired,
  resolvePaystackChannels,
} from './paystack';

export const FREE_TRIAL_DAYS = 7;

const PLAN_NAMES: Record<PaidPlanId, string> = {
  advanced: 'Advanced Learner',
  ultimate: 'Ultimate Distinction',
};

const METHOD_LABELS: Record<PaystackPaymentMethodId, string> = {
  apple_pay: 'Apple Pay',
  amex: 'American Express',
  visa: 'Visa',
  mastercard: 'Mastercard (Credit & Debit)',
  google_pay: 'Google Pay',
};

export interface FreeTrialOrderRecord {
  orderId: string;
  uid: string;
  clientName: string;
  clientEmail: string;
  country: string;
  planId: PaidPlanId;
  planName: string;
  billingCycle: PaidBillingCycle;
  currency: string;
  amount: number;
  paymentStatus: 'trial_active';
  paymentReference: string;
  gatewayProvider: 'free_trial';
  gatewaySessionId: PaystackPaymentMethodId;
  subscriptionExpiresAt: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreeTrialTransactionContext {
  getUser(uid: string): Promise<StoredUserRecord | null>;
  hasUsedFreeTrial(uid: string): Promise<boolean>;
  setTrialOrder(orderId: string, data: FreeTrialOrderRecord): Promise<void>;
  activateUserTrial(
    uid: string,
    updates: {
      name: string;
      country: string;
      subscriptionTier: PaidPlanId;
      subscriptionExpiresAt: string;
      activeOrderId: string;
    }
  ): Promise<void>;
}

export interface FreeTrialStore {
  runTransaction<T>(fn: (tx: FreeTrialTransactionContext) => Promise<T>): Promise<T>;
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp)?.toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (val instanceof Date) return val.toISOString();
  return new Date().toISOString();
}

export function createFirestoreFreeTrialStore(db: Firestore): FreeTrialStore {
  return {
    async runTransaction<T>(fn: (txCtx: FreeTrialTransactionContext) => Promise<T>): Promise<T> {
      return db.runTransaction(async (tx) => {
        const txCtx: FreeTrialTransactionContext = {
          async getUser(uid) {
            const snap = await tx.get(db.collection('users').doc(uid));
            if (!snap.exists) return null;
            const d = snap.data() as Record<string, any>;
            return {
              uid,
              ...d,
              subscriptionExpiresAt: d.subscriptionExpiresAt
                ? toIso(d.subscriptionExpiresAt)
                : null,
            };
          },
          async hasUsedFreeTrial(uid) {
            const snap = await tx.get(
              db
                .collection('subscriptions')
                .where('uid', '==', uid)
                .where('gatewayProvider', '==', 'free_trial')
                .limit(1)
            );
            return !snap.empty;
          },
          async setTrialOrder(orderId, data) {
            tx.set(db.collection('subscriptions').doc(orderId), data);
          },
          async activateUserTrial(uid, updates) {
            tx.set(
              db.collection('users').doc(uid),
              {
                name: updates.name,
                country: updates.country,
                subscriptionTier: updates.subscriptionTier,
                subscriptionExpiresAt: updates.subscriptionExpiresAt,
                activeOrderId: updates.activeOrderId,
                updatedAt: new Date(),
              },
              { merge: true }
            );
          },
        };
        return fn(txCtx);
      });
    },
  };
}

export interface StartFreeTrialInput {
  uid: string;
  email: string;
  emailVerified: boolean;
  clientName?: string;
  country?: string;
  planId: string;
  billingCycle?: string;
  currency?: string;
  preferredMethod?: string;
  notes?: string;
}

export interface StartFreeTrialResult {
  activated: true;
  order: FreeTrialOrderRecord;
  trialDays: number;
  preferredMethod: PaystackPaymentMethodId;
  preferredMethodLabel: string;
  subscriptionTier: PaidPlanId;
  subscriptionExpiresAt: string;
}

export async function startSevenDayFreeTrial(params: {
  input: StartFreeTrialInput;
  store: FreeTrialStore;
  nowMs?: number;
}): Promise<StartFreeTrialResult> {
  const { input, store, nowMs = Date.now() } = params;

  if (!input.uid || !input.email) {
    throw new PaystackServiceError(
      401,
      'Authenticated user with a valid email is required to start a free trial.',
      'UNAUTHENTICATED'
    );
  }
  if (!input.emailVerified) {
    throw new PaystackServiceError(
      403,
      'Please verify your email address before activating your 7-day free trial.',
      'EMAIL_NOT_VERIFIED'
    );
  }
  if (input.planId !== 'advanced' && input.planId !== 'ultimate') {
    throw new PaystackServiceError(
      400,
      'Free trials are available for Advanced Learner or Ultimate Distinction plans.',
      'INVALID_TRIAL_PLAN'
    );
  }

  const billingCycle: PaidBillingCycle =
    input.billingCycle === 'annual' ? 'annual' : 'monthly';
  const currency = String(input.currency || 'ZAR')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 8) || 'ZAR';
  const cleanName =
    String(input.clientName || 'StudyLock Learner').trim().slice(0, 120) || 'StudyLock Learner';
  const cleanCountry =
    String(input.country || 'South Africa').trim().slice(0, 80) || 'South Africa';
  const cleanUserNote = String(input.notes || '').trim().slice(0, 260);

  const resolvedMethod = resolvePaystackChannels(input.preferredMethod || 'visa');
  const preferredMethod: PaystackPaymentMethodId = resolvedMethod.preferredMethod || 'visa';
  const preferredMethodLabel = METHOD_LABELS[preferredMethod];

  const nowIso = new Date(nowMs).toISOString();
  const expiresAtIso = new Date(nowMs + FREE_TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const orderId = `ord_trial_${nowMs.toString(36)}_${crypto.randomBytes(3).toString('hex')}`;
  const paymentReference = `SL_TRIAL_${nowMs.toString(36).toUpperCase()}_${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const orderNotes = [
    `7-Day Free Trial (No Card Collected) · Preferred payment method: ${preferredMethodLabel}`,
    cleanUserNote ? `Note: ${cleanUserNote}` : '',
  ]
    .filter(Boolean)
    .join(' · ')
    .slice(0, 500);

  const planId: PaidPlanId = input.planId;
  const order: FreeTrialOrderRecord = {
    orderId,
    uid: input.uid,
    clientName: cleanName,
    clientEmail: input.email.trim().slice(0, 200),
    country: cleanCountry,
    planId,
    planName: PLAN_NAMES[planId],
    billingCycle,
    currency,
    amount: 0,
    paymentStatus: 'trial_active',
    paymentReference,
    gatewayProvider: 'free_trial',
    gatewaySessionId: preferredMethod,
    subscriptionExpiresAt: expiresAtIso,
    notes: orderNotes,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await store.runTransaction(async (txCtx) => {
    const existingUser = await txCtx.getUser(input.uid);
    if (
      existingUser &&
      (existingUser.subscriptionTier === 'advanced' || existingUser.subscriptionTier === 'ultimate') &&
      !isSubscriptionExpired(existingUser.subscriptionExpiresAt, nowMs)
    ) {
      throw new PaystackServiceError(
        409,
        'Your account already has an active plan or trial.',
        'ACTIVE_SUBSCRIPTION_EXISTS'
      );
    }

    const usedTrial = await txCtx.hasUsedFreeTrial(input.uid);
    if (usedTrial) {
      throw new PaystackServiceError(
        409,
        'Your 7-day free trial has already been used for this account.',
        'TRIAL_ALREADY_USED'
      );
    }

    await txCtx.setTrialOrder(orderId, order);
    await txCtx.activateUserTrial(input.uid, {
      name: cleanName,
      country: cleanCountry,
      subscriptionTier: planId,
      subscriptionExpiresAt: expiresAtIso,
      activeOrderId: orderId,
    });
  });

  return {
    activated: true,
    order,
    trialDays: FREE_TRIAL_DAYS,
    preferredMethod,
    preferredMethodLabel,
    subscriptionTier: planId,
    subscriptionExpiresAt: expiresAtIso,
  };
}
