import crypto from 'crypto';
import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import {
  FetchLike,
  PaidBillingCycle,
  PaidPlanId,
  PaystackServiceError,
  isValidReferenceFormat,
} from './paystack';

export type MtnMomoMode = 'test' | 'live';
export type MtnMomoTxStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'amount_mismatch'
  | 'currency_mismatch';

export interface MtnMomoRuntimeConfig {
  enabled: boolean;
  mode: MtnMomoMode;
  baseUrl: string;
  targetEnvironment: 'sandbox' | 'mtnswaziland';
  currency: 'EUR' | 'SZL';
  subscriptionKey: string;
  apiUser: string;
  apiKey: string;
  callbackUrl: string | null;
  saSettlementConfirmed: boolean;
  configured: boolean;
  ready: boolean;
  configError: string | null;
}

export const MTN_MOMO_RECURRING_POLICY = {
  enabled: false,
  reason:
    'MTN MoMo Eswatini is disabled until merchant onboarding, MTN approval, and South African bank settlement eligibility are confirmed.',
} as const;

export function readMtnMomoConfig(
  env: Record<string, string | undefined> = process.env
): MtnMomoRuntimeConfig {
  const enabled = String(env.MTN_MOMO_ENABLED || 'false').trim().toLowerCase() === 'true';
  const rawMode = String(env.MTN_MOMO_MODE || 'test').trim().toLowerCase();
  const mode: MtnMomoMode = rawMode === 'live' ? 'live' : 'test';

  const subscriptionKey = String(env.MTN_MOMO_SUBSCRIPTION_KEY || '').trim();
  const apiUser = String(env.MTN_MOMO_API_USER || '').trim();
  const apiKey = String(env.MTN_MOMO_API_KEY || '').trim();
  const callbackUrl = String(env.MTN_MOMO_CALLBACK_URL || '').trim() || null;
  const saSettlementConfirmed =
    String(env.MTN_MOMO_SA_SETTLEMENT_CONFIRMED || 'false').trim().toLowerCase() === 'true';

  const baseUrl =
    mode === 'live' ? 'https://momoapi.mtn.com' : 'https://sandbox.momodeveloper.mtn.com';
  const targetEnvironment: 'sandbox' | 'mtnswaziland' =
    mode === 'live' ? 'mtnswaziland' : 'sandbox';
  const currency: 'EUR' | 'SZL' = mode === 'live' ? 'SZL' : 'EUR';

  const hasAllCreds = Boolean(subscriptionKey && apiUser && apiKey);

  let configError: string | null = null;
  if (!hasAllCreds) {
    configError =
      'MTN MoMo API credentials (MTN_MOMO_SUBSCRIPTION_KEY, MTN_MOMO_API_USER, MTN_MOMO_API_KEY) are not configured on the server.';
  } else if (mode === 'live' && !saSettlementConfirmed) {
    configError =
      'MTN MoMo live processing requires confirmation that the South African merchant payout account is eligible under MTN Eswatini settlement rules.';
  } else if (!enabled) {
    configError =
      'MTN MoMo Eswatini is disabled (MTN_MOMO_ENABLED=false) pending adult merchant onboarding, MTN approval, and settlement confirmation.';
  }

  return {
    enabled,
    mode,
    baseUrl,
    targetEnvironment,
    currency,
    subscriptionKey,
    apiUser,
    apiKey,
    callbackUrl,
    saSettlementConfirmed,
    configured: hasAllCreds,
    ready: enabled && hasAllCreds && (mode === 'test' || saSettlementConfirmed),
    configError,
  };
}

// Authoritative MTN MoMo plan amounts (EUR in MTN sandbox, SZL parity 1:1 with ZAR in Eswatini live)
const MTN_PLAN_AMOUNTS: Record<
  PaidPlanId,
  { name: string; monthlyAmount: number; annualAmount: number }
> = {
  advanced: { name: 'Advanced Learner', monthlyAmount: 89, annualAmount: 828 },
  ultimate: { name: 'Ultimate Distinction', monthlyAmount: 149, annualAmount: 1428 },
};

export function resolveMtnMomoPlanPricing(
  planId: string,
  billingCycle: string,
  currency: string,
  config: MtnMomoRuntimeConfig
): {
  planId: PaidPlanId;
  planName: string;
  billingCycle: PaidBillingCycle;
  amount: number;
  amountFormatted: string;
  currency: 'EUR' | 'SZL';
  durationDays: number;
} {
  if (planId !== 'advanced' && planId !== 'ultimate') {
    throw new PaystackServiceError(400, 'Invalid paid plan selected for MTN MoMo.', 'MTN_INVALID_PLAN');
  }
  if (billingCycle !== 'monthly' && billingCycle !== 'annual') {
    throw new PaystackServiceError(400, 'Invalid billing cycle. Expected monthly or annual.', 'MTN_INVALID_CYCLE');
  }

  const normalizedCurrency = String(currency || '').trim().toUpperCase();
  if (normalizedCurrency !== config.currency) {
    throw new PaystackServiceError(
      400,
      `MTN MoMo (${config.targetEnvironment}) requires currency ${config.currency}, received ${normalizedCurrency || 'unknown'}.`,
      'MTN_INVALID_CURRENCY'
    );
  }

  const meta = MTN_PLAN_AMOUNTS[planId];
  const amount = billingCycle === 'annual' ? meta.annualAmount : meta.monthlyAmount;
  return {
    planId,
    planName: meta.name,
    billingCycle,
    amount,
    amountFormatted: amount.toFixed(2),
    currency: config.currency,
    durationDays: billingCycle === 'annual' ? 365 : 30,
  };
}

export function normalizeEswatiniMsisdn(rawPhone: string): string {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (!/^2687\d{7}$/.test(digits)) {
    throw new PaystackServiceError(
      400,
      'Valid Eswatini MTN MoMo MSISDN required (format: 2687XXXXXXX without +).',
      'MTN_INVALID_MSISDN'
    );
  }
  return digits;
}

export interface StoredMtnMomoTransaction {
  reference: string; // UUIDv4 X-Reference-Id
  orderId: string;
  uid: string;
  customerEmail: string;
  clientName: string;
  payerMsisdn: string;
  planId: PaidPlanId;
  planName: string;
  billingCycle: PaidBillingCycle;
  amount: number;
  amountFormatted: string;
  currency: 'EUR' | 'SZL';
  durationDays: number;
  targetEnvironment: 'sandbox' | 'mtnswaziland';
  status: MtnMomoTxStatus;
  gateway: 'mtn_momo';
  mode: MtnMomoMode;
  financialTransactionId?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
  subscriptionExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MtnMomoTransactionContext {
  getMtnTx(reference: string): Promise<StoredMtnMomoTransaction | null>;
  findMtnTxByOrderId(orderId: string): Promise<StoredMtnMomoTransaction | null>;
  setMtnTx(reference: string, data: StoredMtnMomoTransaction): Promise<void>;
  updateMtnTx(reference: string, updates: Partial<StoredMtnMomoTransaction>): Promise<void>;
  setSubscriptionOrder(orderId: string, data: Record<string, any>): Promise<void>;
  updateSubscriptionOrder(orderId: string, updates: Record<string, any>): Promise<void>;
  updateUserSubscription(
    uid: string,
    updates: {
      subscriptionTier: PaidPlanId | 'free';
      subscriptionExpiresAt: string | null;
      activeOrderId: string | null;
    }
  ): Promise<void>;
  hasWebhookEvent(eventKey: string): Promise<boolean>;
  markWebhookEvent(
    eventKey: string,
    data: { event: string; reference: string; processedAt: string }
  ): Promise<void>;
}

export interface MtnMomoStore {
  runTransaction<T>(fn: (tx: MtnMomoTransactionContext) => Promise<T>): Promise<T>;
  listMtnTransactions(limitCount?: number): Promise<StoredMtnMomoTransaction[]>;
}

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp)?.toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (val instanceof Date) return val.toISOString();
  return new Date().toISOString();
}

export function createFirestoreMtnMomoStore(db: Firestore): MtnMomoStore {
  return {
    async runTransaction<T>(fn: (txCtx: MtnMomoTransactionContext) => Promise<T>): Promise<T> {
      return db.runTransaction(async (tx) => {
        const txCtx: MtnMomoTransactionContext = {
          async getMtnTx(reference) {
            const snap = await tx.get(db.collection('mtn_momo_transactions').doc(reference));
            if (!snap.exists) return null;
            const d = snap.data() as Record<string, any>;
            return {
              ...(d as StoredMtnMomoTransaction),
              reference: d.reference || reference,
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
              paidAt: d.paidAt ? toIsoString(d.paidAt) : null,
              subscriptionExpiresAt: d.subscriptionExpiresAt
                ? toIsoString(d.subscriptionExpiresAt)
                : null,
            };
          },
          async findMtnTxByOrderId(orderId) {
            const snap = await tx.get(
              db.collection('mtn_momo_transactions').where('orderId', '==', orderId).limit(1)
            );
            if (snap.empty) return null;
            const d = snap.docs[0].data() as Record<string, any>;
            return {
              ...(d as StoredMtnMomoTransaction),
              reference: d.reference || snap.docs[0].id,
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
            };
          },
          async setMtnTx(reference, data) {
            tx.set(db.collection('mtn_momo_transactions').doc(reference), data);
          },
          async updateMtnTx(reference, updates) {
            tx.update(db.collection('mtn_momo_transactions').doc(reference), updates);
          },
          async setSubscriptionOrder(orderId, data) {
            tx.set(db.collection('subscriptions').doc(orderId), data);
          },
          async updateSubscriptionOrder(orderId, updates) {
            tx.update(db.collection('subscriptions').doc(orderId), updates);
          },
          async updateUserSubscription(uid, updates) {
            tx.set(
              db.collection('users').doc(uid),
              {
                subscriptionTier: updates.subscriptionTier,
                subscriptionExpiresAt: updates.subscriptionExpiresAt,
                activeOrderId: updates.activeOrderId,
                updatedAt: new Date(),
              },
              { merge: true }
            );
          },
          async hasWebhookEvent(eventKey) {
            const snap = await tx.get(db.collection('mtn_momo_webhook_events').doc(eventKey));
            return snap.exists;
          },
          async markWebhookEvent(eventKey, data) {
            tx.set(db.collection('mtn_momo_webhook_events').doc(eventKey), data);
          },
        };
        return fn(txCtx);
      });
    },

    async listMtnTransactions(limitCount = 100): Promise<StoredMtnMomoTransaction[]> {
      const snap = await db
        .collection('mtn_momo_transactions')
        .orderBy('createdAt', 'desc')
        .limit(Math.min(200, Math.max(1, limitCount)))
        .get();
      return snap.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, any>;
        return {
          ...(d as StoredMtnMomoTransaction),
          reference: d.reference || docSnap.id,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
          paidAt: d.paidAt ? toIsoString(d.paidAt) : null,
          subscriptionExpiresAt: d.subscriptionExpiresAt
            ? toIsoString(d.subscriptionExpiresAt)
            : null,
        };
      });
    },
  };
}

export async function fetchMtnMomoAccessToken(params: {
  config: MtnMomoRuntimeConfig;
  fetchImpl?: FetchLike;
}): Promise<string> {
  const { config, fetchImpl = fetch as unknown as FetchLike } = params;
  const basicAuth = Buffer.from(`${config.apiUser}:${config.apiKey}`, 'utf8').toString('base64');

  const res = await fetchImpl(`${config.baseUrl}/collection/token/`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Ocp-Apim-Subscription-Key': config.subscriptionKey,
      'X-Target-Environment': config.targetEnvironment,
    },
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.access_token) {
    throw new PaystackServiceError(
      502,
      'Unable to obtain MTN MoMo Collections access token.',
      'MTN_TOKEN_ERROR'
    );
  }
  return String(body.access_token);
}

export interface MtnMomoInitializeResult {
  reference: string;
  orderId: string;
  status: 'pending';
  amount: number;
  currency: 'EUR' | 'SZL';
  mode: MtnMomoMode;
  targetEnvironment: 'sandbox' | 'mtnswaziland';
  message: string;
}

export async function initializeMtnMomoPayment(params: {
  input: {
    uid: string;
    email: string;
    emailVerified: boolean;
    clientName?: string;
    payerMsisdn: string;
    planId: string;
    billingCycle: string;
    currency: string;
    requestedReference?: string;
  };
  config: MtnMomoRuntimeConfig;
  store: MtnMomoStore;
  fetchImpl?: FetchLike;
}): Promise<MtnMomoInitializeResult> {
  const { input, config, store, fetchImpl = fetch as unknown as FetchLike } = params;

  if (!input.uid || !input.email) {
    throw new PaystackServiceError(401, 'Authenticated user required.', 'UNAUTHENTICATED');
  }
  if (!input.emailVerified) {
    throw new PaystackServiceError(403, 'Verified email required before initiating payment.', 'EMAIL_NOT_VERIFIED');
  }
  if (!config.ready) {
    throw new PaystackServiceError(
      503,
      config.configError || 'MTN MoMo Eswatini is not enabled on this server.',
      'MTN_MOMO_DISABLED'
    );
  }

  const msisdn = normalizeEswatiniMsisdn(input.payerMsisdn);
  const pricing = resolveMtnMomoPlanPricing(input.planId, input.billingCycle, input.currency, config);
  const cleanName = String(input.clientName || 'StudyLock Learner').trim().slice(0, 120) || 'StudyLock Learner';
  const reference = input.requestedReference ? input.requestedReference.trim() : crypto.randomUUID();
  if (!isValidReferenceFormat(reference)) {
    throw new PaystackServiceError(400, 'Invalid transaction reference format.');
  }

  const nowIso = new Date().toISOString();
  const orderId = `ord_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;

  await store.runTransaction(async (txCtx) => {
    const existing = await txCtx.getMtnTx(reference);
    if (existing) {
      throw new PaystackServiceError(409, 'Duplicate MTN MoMo reference detected.', 'DUPLICATE_REFERENCE');
    }

    await txCtx.setSubscriptionOrder(orderId, {
      orderId,
      uid: input.uid,
      clientName: cleanName,
      clientEmail: input.email.trim().slice(0, 200),
      country: 'Eswatini',
      planId: pricing.planId,
      planName: pricing.planName,
      billingCycle: pricing.billingCycle,
      currency: pricing.currency,
      amount: pricing.amount,
      paymentStatus: 'checkout_initiated',
      paymentReference: reference,
      gatewayProvider: 'mtn_momo',
      gatewaySessionId: reference,
      subscriptionExpiresAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    await txCtx.setMtnTx(reference, {
      reference,
      orderId,
      uid: input.uid,
      customerEmail: input.email.trim().slice(0, 200),
      clientName: cleanName,
      payerMsisdn: msisdn,
      planId: pricing.planId,
      planName: pricing.planName,
      billingCycle: pricing.billingCycle,
      amount: pricing.amount,
      amountFormatted: pricing.amountFormatted,
      currency: pricing.currency,
      durationDays: pricing.durationDays,
      targetEnvironment: config.targetEnvironment,
      status: 'pending',
      gateway: 'mtn_momo',
      mode: config.mode,
      financialTransactionId: null,
      failureReason: null,
      paidAt: null,
      subscriptionExpiresAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  });

  try {
    const accessToken = await fetchMtnMomoAccessToken({ config, fetchImpl });
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      'X-Reference-Id': reference,
      'Ocp-Apim-Subscription-Key': config.subscriptionKey,
      'X-Target-Environment': config.targetEnvironment,
      'Content-Type': 'application/json',
    };
    if (config.callbackUrl) {
      headers['X-Callback-Url'] = config.callbackUrl;
    }

    const rtpRes = await fetchImpl(`${config.baseUrl}/collection/v1_0/requesttopay`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        amount: pricing.amountFormatted,
        currency: pricing.currency,
        externalId: orderId,
        payer: {
          partyIdType: 'MSISDN',
          partyId: msisdn,
        },
        payerMessage: `StudyLock ${pricing.planName} (${pricing.billingCycle})`,
        payeeNote: `Order ${orderId}`,
      }),
    });

    if (rtpRes.status !== 202 && !rtpRes.ok) {
      throw new PaystackServiceError(502, 'MTN MoMo declined payment initiation.', 'MTN_RTP_DECLINED');
    }
  } catch (err: any) {
    const reason = String(err?.message || 'MTN MoMo initiation failed.').slice(0, 240);
    await store.runTransaction(async (txCtx) => {
      await txCtx.updateMtnTx(reference, {
        status: 'failed',
        failureReason: reason,
        updatedAt: new Date().toISOString(),
      });
      await txCtx.updateSubscriptionOrder(orderId, {
        paymentStatus: 'failed',
        updatedAt: new Date().toISOString(),
      });
    });
    if (err instanceof PaystackServiceError) throw err;
    throw new PaystackServiceError(502, reason, 'MTN_NETWORK_ERROR');
  }

  return {
    reference,
    orderId,
    status: 'pending',
    amount: pricing.amount,
    currency: pricing.currency,
    mode: config.mode,
    targetEnvironment: config.targetEnvironment,
    message: 'Payment request accepted (202). Awaiting customer approval on MTN MoMo mobile wallet.',
  };
}

export interface VerifyMtnMomoResult {
  verified: boolean;
  alreadyVerified: boolean;
  reference: string;
  orderId: string;
  planId: PaidPlanId;
  billingCycle: PaidBillingCycle;
  amount: number;
  currency: 'EUR' | 'SZL';
  status: MtnMomoTxStatus;
  subscriptionExpiresAt: string | null;
  failureReason: string | null;
}

export async function verifyMtnMomoTransaction(params: {
  reference: string;
  config: MtnMomoRuntimeConfig;
  store: MtnMomoStore;
  fetchImpl?: FetchLike;
  requesterUid?: string;
  isAdmin?: boolean;
}): Promise<VerifyMtnMomoResult> {
  const { reference, config, store, fetchImpl = fetch as unknown as FetchLike, requesterUid, isAdmin } = params;

  if (!isValidReferenceFormat(reference)) {
    throw new PaystackServiceError(400, 'Invalid MTN MoMo reference.');
  }

  const initialTx = await store.runTransaction(async (txCtx) => {
    const existing = await txCtx.getMtnTx(reference);
    if (!existing) {
      throw new PaystackServiceError(404, 'MTN MoMo transaction reference not found.', 'TX_NOT_FOUND');
    }
    if (requesterUid && existing.uid !== requesterUid && !isAdmin) {
      throw new PaystackServiceError(403, 'You do not have permission to access this transaction.', 'FORBIDDEN_TX');
    }
    return existing;
  });

  if (initialTx.status === 'paid') {
    return {
      verified: true,
      alreadyVerified: true,
      reference: initialTx.reference,
      orderId: initialTx.orderId,
      planId: initialTx.planId,
      billingCycle: initialTx.billingCycle,
      amount: initialTx.amount,
      currency: initialTx.currency,
      status: 'paid',
      subscriptionExpiresAt: initialTx.subscriptionExpiresAt || null,
      failureReason: null,
    };
  }

  if (!config.ready) {
    throw new PaystackServiceError(
      503,
      config.configError || 'MTN MoMo verification is unavailable while disabled.',
      'MTN_MOMO_DISABLED'
    );
  }

  const accessToken = await fetchMtnMomoAccessToken({ config, fetchImpl });
  const statusRes = await fetchImpl(
    `${config.baseUrl}/collection/v1_0/requesttopay/${encodeURIComponent(reference)}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Ocp-Apim-Subscription-Key': config.subscriptionKey,
        'X-Target-Environment': config.targetEnvironment,
      },
    }
  );
  const body = await statusRes.json().catch(() => ({}));
  if (!statusRes.ok || !body?.status) {
    throw new PaystackServiceError(502, 'Unable to query MTN MoMo transaction status.', 'MTN_STATUS_FAILED');
  }

  const mtnStatus = String(body.status || '').toUpperCase();
  const mtnCurrency = String(body.currency || '').toUpperCase();
  const mtnAmount = Number(body.amount);
  const mtnExternalId = String(body.externalId || '');

  return store.runTransaction(async (txCtx) => {
    const txDoc = await txCtx.getMtnTx(reference);
    if (!txDoc) {
      throw new PaystackServiceError(404, 'MTN MoMo transaction record disappeared.', 'TX_NOT_FOUND');
    }
    if (txDoc.status === 'paid') {
      return {
        verified: true,
        alreadyVerified: true,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'paid',
        subscriptionExpiresAt: txDoc.subscriptionExpiresAt || null,
        failureReason: null,
      };
    }

    const nowIso = new Date().toISOString();

    if (mtnStatus === 'PENDING') {
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'pending',
        subscriptionExpiresAt: null,
        failureReason: null,
      };
    }

    if (mtnStatus !== 'SUCCESSFUL') {
      const reason = String(body.reason || `MTN MoMo returned status: ${mtnStatus || 'FAILED'}`).slice(0, 240);
      await txCtx.updateMtnTx(reference, { status: 'failed', failureReason: reason, updatedAt: nowIso });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, { paymentStatus: 'failed', updatedAt: nowIso });
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'failed',
        subscriptionExpiresAt: null,
        failureReason: reason,
      };
    }

    if (mtnCurrency !== txDoc.currency) {
      const reason = `Currency mismatch: expected ${txDoc.currency}, received ${mtnCurrency || 'unknown'}.`;
      await txCtx.updateMtnTx(reference, { status: 'currency_mismatch', failureReason: reason, updatedAt: nowIso });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, { paymentStatus: 'failed', updatedAt: nowIso });
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'currency_mismatch',
        subscriptionExpiresAt: null,
        failureReason: reason,
      };
    }

    if (!Number.isFinite(mtnAmount) || Math.round(mtnAmount * 100) !== Math.round(txDoc.amount * 100)) {
      const reason = `Amount mismatch: expected ${txDoc.amountFormatted}, received ${body.amount}.`;
      await txCtx.updateMtnTx(reference, { status: 'amount_mismatch', failureReason: reason, updatedAt: nowIso });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, { paymentStatus: 'failed', updatedAt: nowIso });
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'amount_mismatch',
        subscriptionExpiresAt: null,
        failureReason: reason,
      };
    }

    if (mtnExternalId && mtnExternalId !== txDoc.orderId) {
      const reason = 'Order externalId mismatch during MTN MoMo verification.';
      await txCtx.updateMtnTx(reference, { status: 'failed', failureReason: reason, updatedAt: nowIso });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, { paymentStatus: 'failed', updatedAt: nowIso });
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'failed',
        subscriptionExpiresAt: null,
        failureReason: reason,
      };
    }

    const subscriptionExpiresAt = new Date(
      Date.now() + txDoc.durationDays * 24 * 60 * 60 * 1000
    ).toISOString();

    await txCtx.updateMtnTx(reference, {
      status: 'paid',
      financialTransactionId: body.financialTransactionId ? String(body.financialTransactionId) : null,
      failureReason: null,
      paidAt: nowIso,
      subscriptionExpiresAt,
      updatedAt: nowIso,
    });
    await txCtx.updateSubscriptionOrder(txDoc.orderId, {
      paymentStatus: 'paid',
      gatewayProvider: 'mtn_momo',
      gatewaySessionId: reference,
      subscriptionExpiresAt,
      updatedAt: nowIso,
    });
    await txCtx.updateUserSubscription(txDoc.uid, {
      subscriptionTier: txDoc.planId,
      subscriptionExpiresAt,
      activeOrderId: txDoc.orderId,
    });

    return {
      verified: true,
      alreadyVerified: false,
      reference: txDoc.reference,
      orderId: txDoc.orderId,
      planId: txDoc.planId,
      billingCycle: txDoc.billingCycle,
      amount: txDoc.amount,
      currency: txDoc.currency,
      status: 'paid',
      subscriptionExpiresAt,
      failureReason: null,
    };
  });
}

export async function processMtnMomoWebhook(params: {
  payload: Record<string, any>;
  config: MtnMomoRuntimeConfig;
  store: MtnMomoStore;
  fetchImpl?: FetchLike;
}): Promise<{
  received: boolean;
  duplicate?: boolean;
  ignored?: boolean;
  reference?: string;
  verified?: boolean;
}> {
  const { payload, config, store, fetchImpl } = params;

  if (!config.ready) {
    throw new PaystackServiceError(
      503,
      config.configError || 'MTN MoMo callback processing is disabled.',
      'MTN_MOMO_DISABLED'
    );
  }

  const externalId = String(payload?.externalId || '').trim();
  const explicitRef = String(payload?.referenceId || '').trim();

  const resolvedTx = await store.runTransaction(async (txCtx) => {
    if (explicitRef && isValidReferenceFormat(explicitRef)) {
      return txCtx.getMtnTx(explicitRef);
    }
    if (externalId && isValidReferenceFormat(externalId)) {
      return txCtx.findMtnTxByOrderId(externalId);
    }
    return null;
  });

  if (!resolvedTx) {
    return { received: true, ignored: true };
  }

  const reportedStatus = String(payload?.status || 'UNKNOWN').toUpperCase();
  const eventKey = `mtn_${reportedStatus}_${resolvedTx.reference}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);

  const alreadyProcessed = await store.runTransaction(async (txCtx) => {
    return txCtx.hasWebhookEvent(eventKey);
  });
  if (alreadyProcessed) {
    return { received: true, duplicate: true, reference: resolvedTx.reference };
  }

  // Never trust unauthenticated callback payload alone: ALWAYS verify against MTN GET /requesttopay/{reference}
  const verification = await verifyMtnMomoTransaction({
    reference: resolvedTx.reference,
    config,
    store,
    fetchImpl,
  });

  if (verification.status !== 'pending') {
    await store.runTransaction(async (txCtx) => {
      if (!(await txCtx.hasWebhookEvent(eventKey))) {
        await txCtx.markWebhookEvent(eventKey, {
          event: `mtn_${verification.status}`,
          reference: resolvedTx.reference,
          processedAt: new Date().toISOString(),
        });
      }
    });
  }

  return {
    received: true,
    reference: resolvedTx.reference,
    verified: verification.verified,
  };
}
