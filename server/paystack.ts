import crypto from 'crypto';
import type { Firestore, Timestamp } from 'firebase-admin/firestore';

export type PaidPlanId = 'advanced' | 'ultimate';
export type PaidBillingCycle = 'monthly' | 'annual';
export type PaystackMode = 'test' | 'live';
export type PaystackTxStatus =
  | 'pending'
  | 'checkout_initiated'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'amount_mismatch'
  | 'currency_mismatch';

export type PaystackPaymentMethodId =
  | 'apple_pay'
  | 'amex'
  | 'visa'
  | 'mastercard'
  | 'google_pay';

export const PAYSTACK_METHOD_CHANNELS: Record<PaystackPaymentMethodId, string[]> = {
  apple_pay: ['apple_pay', 'card'],
  amex: ['card'],
  visa: ['card'],
  mastercard: ['card'],
  google_pay: ['card', 'google_pay'],
};

export function resolvePaystackChannels(preferredMethod?: string): {
  preferredMethod: PaystackPaymentMethodId | null;
  channels: string[] | null;
} {
  if (!preferredMethod) {
    return { preferredMethod: null, channels: null };
  }
  const normalized = String(preferredMethod).trim().toLowerCase() as PaystackPaymentMethodId;
  const channels = PAYSTACK_METHOD_CHANNELS[normalized];
  if (!channels) {
    throw new PaystackServiceError(
      400,
      'Unsupported payment method selected. Choose Apple Pay, American Express, Visa, Mastercard, or Google Pay.',
      'INVALID_PAYMENT_METHOD'
    );
  }
  return { preferredMethod: normalized, channels: [...channels] };
}

export interface PaystackPlanPricing {
  planId: PaidPlanId;
  planName: string;
  billingCycle: PaidBillingCycle;
  currency: 'ZAR';
  amount: number;
  amountMinorUnits: number;
  durationDays: number;
}

export const PAYSTACK_SUPPORTED_CURRENCIES = ['ZAR'] as const;

export const PAYSTACK_RECURRING_POLICY = {
  enabled: false,
  providerSupportConfirmed: false,
  reason:
    'Recurring subscriptions are disabled until South African merchant eligibility and Paystack Plan/Subscription support are confirmed by the adult merchant owner.',
} as const;

const ZAR_PLAN_CATALOG: Record<PaidPlanId, { name: string; monthlyZar: number; annualZar: number }> = {
  advanced: { name: 'Advanced Learner', monthlyZar: 89, annualZar: 828 },
  ultimate: { name: 'Ultimate Distinction', monthlyZar: 149, annualZar: 1428 },
};

export interface PaystackRuntimeConfig {
  enabled: boolean;
  mode: PaystackMode;
  secretKey: string;
  webhookSecret: string;
  configured: boolean;
  ready: boolean;
  configError: string | null;
}

export function readPaystackConfig(
  env: Record<string, string | undefined> = process.env
): PaystackRuntimeConfig {
  const enabled = String(env.PAYSTACK_ENABLED || 'false').trim().toLowerCase() === 'true';
  const rawMode = String(env.PAYSTACK_MODE || 'test').trim().toLowerCase();
  const mode: PaystackMode = rawMode === 'live' ? 'live' : 'test';
  const secretKey = String(env.PAYSTACK_SECRET_KEY || '').trim();
  const explicitWebhookSecret = String(env.PAYSTACK_WEBHOOK_SECRET || '').trim();
  const webhookSecret = explicitWebhookSecret || secretKey;

  let configError: string | null = null;
  if (!secretKey) {
    configError = 'PAYSTACK_SECRET_KEY is not configured on the server.';
  } else if (mode === 'test' && secretKey.startsWith('sk_live_')) {
    configError = 'Live Paystack secret key cannot be used while PAYSTACK_MODE=test.';
  } else if (mode === 'live' && secretKey.startsWith('sk_test_')) {
    configError = 'Test Paystack secret key cannot be used while PAYSTACK_MODE=live.';
  } else if (!enabled) {
    configError =
      'Paystack checkout is disabled (PAYSTACK_ENABLED=false) pending adult merchant onboarding and approval.';
  }

  const configured = Boolean(secretKey) && (
    (mode === 'test' && !secretKey.startsWith('sk_live_')) ||
    (mode === 'live' && !secretKey.startsWith('sk_test_'))
  );

  return {
    enabled,
    mode,
    secretKey,
    webhookSecret,
    configured,
    ready: enabled && configured && !configError,
    configError,
  };
}

export function resolvePaystackPlanAmount(
  planId: string,
  billingCycle: string,
  currency: string
): PaystackPlanPricing {
  if (planId !== 'advanced' && planId !== 'ultimate') {
    throw new PaystackServiceError(400, 'Only paid plans (advanced, ultimate) require Paystack checkout.');
  }
  if (billingCycle !== 'monthly' && billingCycle !== 'annual') {
    throw new PaystackServiceError(400, 'Invalid billing cycle. Expected monthly or annual.');
  }
  const normalizedCurrency = String(currency || '').trim().toUpperCase();
  if (normalizedCurrency !== 'ZAR') {
    throw new PaystackServiceError(
      400,
      `Paystack checkout for this South African merchant account currently supports ZAR only (received ${normalizedCurrency || 'unknown'}).`
    );
  }

  const plan = ZAR_PLAN_CATALOG[planId];
  const amount = billingCycle === 'annual' ? plan.annualZar : plan.monthlyZar;
  return {
    planId,
    planName: plan.name,
    billingCycle,
    currency: 'ZAR',
    amount,
    amountMinorUnits: Math.round(amount * 100),
    durationDays: billingCycle === 'annual' ? 365 : 30,
  };
}

export function generatePaystackReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `SL_PS_${ts}_${rand}`;
}

export function isValidReferenceFormat(reference: string): boolean {
  return typeof reference === 'string' && /^[a-zA-Z0-9_-]{8,128}$/.test(reference);
}

export function isSubscriptionExpired(
  subscriptionExpiresAt: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!subscriptionExpiresAt) return false;
  const parsed = Date.parse(subscriptionExpiresAt);
  if (!Number.isFinite(parsed)) return false;
  return parsed <= nowMs;
}

export function verifyPaystackWebhookSignature(
  rawBody: Buffer | string,
  signatureHeader: string | undefined,
  webhookSecret: string
): boolean {
  if (!webhookSecret || !signatureHeader || typeof signatureHeader !== 'string') {
    return false;
  }
  const cleanSig = signatureHeader.trim().toLowerCase();
  if (!/^[a-f0-9]{128}$/.test(cleanSig)) {
    return false;
  }

  const bodyBuf = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody, 'utf8');
  const expectedHex = crypto.createHmac('sha512', webhookSecret).update(bodyBuf).digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const providedBuf = Buffer.from(cleanSig, 'hex');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export class PaystackServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, message: string, code = 'PAYSTACK_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface StoredPaystackTransaction {
  reference: string;
  orderId: string;
  uid: string;
  customerEmail: string;
  clientName: string;
  country: string;
  planId: PaidPlanId;
  planName: string;
  billingCycle: PaidBillingCycle;
  amountMinorUnits: number;
  amount: number;
  currency: 'ZAR';
  durationDays: number;
  status: PaystackTxStatus;
  gateway: 'paystack';
  mode: PaystackMode;
  preferredMethod?: PaystackPaymentMethodId | null;
  accessCode?: string | null;
  authorizationUrl?: string | null;
  paystackTransactionId?: string | number | null;
  channel?: string | null;
  refundStatus: 'none' | 'pending' | 'processed';
  recurringBilling: boolean;
  failureReason?: string | null;
  paidAt?: string | null;
  subscriptionExpiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSubscriptionOrder {
  orderId: string;
  uid: string;
  clientName: string;
  clientEmail: string;
  country: string;
  planId: 'free' | PaidPlanId;
  planName: string;
  billingCycle: 'free' | PaidBillingCycle;
  currency: string;
  amount: number;
  paymentStatus: string;
  paymentReference: string;
  gatewayProvider?: string;
  gatewaySessionId?: string;
  subscriptionExpiresAt?: string | null;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredUserRecord {
  uid: string;
  subscriptionTier?: string;
  subscriptionExpiresAt?: string | null;
  activeOrderId?: string | null;
  updatedAt?: unknown;
}

export interface PaystackTransactionContext {
  getPaystackTx(reference: string): Promise<StoredPaystackTransaction | null>;
  setPaystackTx(reference: string, data: StoredPaystackTransaction): Promise<void>;
  updatePaystackTx(reference: string, updates: Partial<StoredPaystackTransaction>): Promise<void>;
  getSubscriptionOrder(orderId: string): Promise<StoredSubscriptionOrder | null>;
  setSubscriptionOrder(orderId: string, data: StoredSubscriptionOrder): Promise<void>;
  updateSubscriptionOrder(orderId: string, updates: Partial<StoredSubscriptionOrder>): Promise<void>;
  getUser(uid: string): Promise<StoredUserRecord | null>;
  updateUserSubscription(
    uid: string,
    updates: {
      subscriptionTier: 'free' | PaidPlanId;
      subscriptionExpiresAt: string | null;
      activeOrderId: string | null;
    }
  ): Promise<void>;
  hasWebhookEvent(eventKey: string): Promise<boolean>;
  markWebhookEvent(eventKey: string, data: { event: string; reference: string; processedAt: string }): Promise<void>;
}

export interface PaystackStore {
  runTransaction<T>(fn: (tx: PaystackTransactionContext) => Promise<T>): Promise<T>;
  listPaystackTransactions(limitCount?: number): Promise<StoredPaystackTransaction[]>;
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

export function createFirestorePaystackStore(db: Firestore): PaystackStore {
  return {
    async runTransaction<T>(fn: (txCtx: PaystackTransactionContext) => Promise<T>): Promise<T> {
      return db.runTransaction(async (tx) => {
        const txCtx: PaystackTransactionContext = {
          async getPaystackTx(reference) {
            const snap = await tx.get(db.collection('paystack_transactions').doc(reference));
            if (!snap.exists) return null;
            const d = snap.data() as Record<string, any>;
            return {
              ...(d as StoredPaystackTransaction),
              reference: d.reference || reference,
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
              paidAt: d.paidAt ? toIsoString(d.paidAt) : null,
              subscriptionExpiresAt: d.subscriptionExpiresAt ? toIsoString(d.subscriptionExpiresAt) : null,
            };
          },
          async setPaystackTx(reference, data) {
            tx.set(db.collection('paystack_transactions').doc(reference), data);
          },
          async updatePaystackTx(reference, updates) {
            tx.update(db.collection('paystack_transactions').doc(reference), updates);
          },
          async getSubscriptionOrder(orderId) {
            const snap = await tx.get(db.collection('subscriptions').doc(orderId));
            if (!snap.exists) return null;
            const d = snap.data() as Record<string, any>;
            return {
              ...(d as StoredSubscriptionOrder),
              orderId: d.orderId || orderId,
              createdAt: toIsoString(d.createdAt),
              updatedAt: toIsoString(d.updatedAt),
            };
          },
          async setSubscriptionOrder(orderId, data) {
            tx.set(db.collection('subscriptions').doc(orderId), data);
          },
          async updateSubscriptionOrder(orderId, updates) {
            tx.update(db.collection('subscriptions').doc(orderId), updates);
          },
          async getUser(uid) {
            const snap = await tx.get(db.collection('users').doc(uid));
            if (!snap.exists) return null;
            return { uid, ...(snap.data() as Record<string, any>) };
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
            const snap = await tx.get(db.collection('paystack_webhook_events').doc(eventKey));
            return snap.exists;
          },
          async markWebhookEvent(eventKey, data) {
            tx.set(db.collection('paystack_webhook_events').doc(eventKey), data);
          },
        };
        return fn(txCtx);
      });
    },

    async listPaystackTransactions(limitCount = 100): Promise<StoredPaystackTransaction[]> {
      const snap = await db
        .collection('paystack_transactions')
        .orderBy('createdAt', 'desc')
        .limit(Math.min(200, Math.max(1, limitCount)))
        .get();
      return snap.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, any>;
        return {
          ...(d as StoredPaystackTransaction),
          reference: d.reference || docSnap.id,
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
          paidAt: d.paidAt ? toIsoString(d.paidAt) : null,
          subscriptionExpiresAt: d.subscriptionExpiresAt ? toIsoString(d.subscriptionExpiresAt) : null,
        };
      });
    },
  };
}

export type FetchLike = (
  input: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
) => Promise<{ ok: boolean; status: number; json: () => Promise<any> }>;

export interface PaystackInitializeInput {
  uid: string;
  email: string;
  emailVerified: boolean;
  clientName?: string;
  country?: string;
  planId: string;
  billingCycle: string;
  currency: string;
  existingOrderId?: string;
  requestedReference?: string;
  preferredMethod?: string;
  callbackUrl: string;
}

export interface PaystackInitializeResult {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
  orderId: string;
  amount: number;
  amountMinorUnits: number;
  currency: 'ZAR';
  mode: PaystackMode;
  preferredMethod: PaystackPaymentMethodId | null;
  channels: string[] | null;
  recurringBilling: false;
}

export async function initializePaystackCheckout(params: {
  input: PaystackInitializeInput;
  config: PaystackRuntimeConfig;
  store: PaystackStore;
  fetchImpl?: FetchLike;
}): Promise<PaystackInitializeResult> {
  const { input, config, store, fetchImpl = fetch as unknown as FetchLike } = params;

  if (!input.uid || !input.email) {
    throw new PaystackServiceError(401, 'Authenticated Firebase user with a valid email is required.', 'UNAUTHENTICATED');
  }
  if (!input.emailVerified) {
    throw new PaystackServiceError(403, 'Verify your email address before initiating checkout.', 'EMAIL_NOT_VERIFIED');
  }

  if (!config.ready) {
    throw new PaystackServiceError(
      503,
      config.configError || 'Paystack checkout is not currently enabled on this server.',
      'PAYSTACK_NOT_READY'
    );
  }

  const pricing = resolvePaystackPlanAmount(input.planId, input.billingCycle, input.currency);
  const { preferredMethod, channels } = resolvePaystackChannels(input.preferredMethod);
  const cleanName = String(input.clientName || 'StudyLock Learner').trim().slice(0, 120) || 'StudyLock Learner';
  const cleanCountry = String(input.country || 'South Africa').trim().slice(0, 80) || 'South Africa';
  const nowIso = new Date().toISOString();

  const reference = input.requestedReference
    ? input.requestedReference.trim()
    : generatePaystackReference();

  if (!isValidReferenceFormat(reference)) {
    throw new PaystackServiceError(400, 'Invalid transaction reference format.');
  }

  // Step 1: Atomically create or bind pending order & transaction BEFORE calling Paystack
  const { orderId, pendingTx } = await store.runTransaction(async (txCtx) => {
    const existingRef = await txCtx.getPaystackTx(reference);
    if (existingRef) {
      throw new PaystackServiceError(409, 'Duplicate Paystack transaction reference detected.', 'DUPLICATE_REFERENCE');
    }

    let resolvedOrderId =
      input.existingOrderId && isValidReferenceFormat(input.existingOrderId)
        ? input.existingOrderId
        : `ord_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`;

    const existingOrder = input.existingOrderId
      ? await txCtx.getSubscriptionOrder(resolvedOrderId)
      : null;

    if (existingOrder) {
      if (existingOrder.uid !== input.uid) {
        throw new PaystackServiceError(403, 'You cannot pay for another user’s subscription order.', 'FORBIDDEN_ORDER');
      }
      if (existingOrder.paymentStatus === 'paid' || existingOrder.paymentStatus === 'gateway_verified') {
        throw new PaystackServiceError(409, 'This subscription order has already been paid.', 'ORDER_ALREADY_PAID');
      }
      if (existingOrder.paymentStatus === 'cancelled') {
        throw new PaystackServiceError(400, 'Cancelled orders cannot be paid. Please create a new order.', 'ORDER_CANCELLED');
      }
      await txCtx.updateSubscriptionOrder(resolvedOrderId, {
        planId: pricing.planId,
        planName: pricing.planName,
        billingCycle: pricing.billingCycle,
        currency: 'ZAR',
        amount: pricing.amount,
        paymentStatus: 'checkout_initiated',
        paymentReference: reference,
        gatewayProvider: 'paystack',
        gatewaySessionId: reference,
        updatedAt: nowIso,
      });
    } else {
      const newOrder: StoredSubscriptionOrder = {
        orderId: resolvedOrderId,
        uid: input.uid,
        clientName: cleanName,
        clientEmail: input.email.trim().slice(0, 200),
        country: cleanCountry,
        planId: pricing.planId,
        planName: pricing.planName,
        billingCycle: pricing.billingCycle,
        currency: 'ZAR',
        amount: pricing.amount,
        paymentStatus: 'checkout_initiated',
        paymentReference: reference,
        gatewayProvider: 'paystack',
        gatewaySessionId: reference,
        subscriptionExpiresAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await txCtx.setSubscriptionOrder(resolvedOrderId, newOrder);
    }

    const txRecord: StoredPaystackTransaction = {
      reference,
      orderId: resolvedOrderId,
      uid: input.uid,
      customerEmail: input.email.trim().slice(0, 200),
      clientName: cleanName,
      country: cleanCountry,
      planId: pricing.planId,
      planName: pricing.planName,
      billingCycle: pricing.billingCycle,
      amountMinorUnits: pricing.amountMinorUnits,
      amount: pricing.amount,
      currency: 'ZAR',
      durationDays: pricing.durationDays,
      status: 'pending',
      gateway: 'paystack',
      mode: config.mode,
      preferredMethod,
      accessCode: null,
      authorizationUrl: null,
      paystackTransactionId: null,
      channel: null,
      refundStatus: 'none',
      recurringBilling: false,
      failureReason: null,
      paidAt: null,
      subscriptionExpiresAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await txCtx.setPaystackTx(reference, txRecord);

    return { orderId: resolvedOrderId, pendingTx: txRecord };
  });

  // Step 2: Call Paystack Initialize API using server-computed ZAR cents and authenticated email
  let psRes: { ok: boolean; status: number; json: () => Promise<any> };
  let psBody: any;
  try {
    psRes = await fetchImpl('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: pendingTx.customerEmail,
        amount: String(pricing.amountMinorUnits),
        currency: 'ZAR',
        reference,
        callback_url: input.callbackUrl,
        ...(channels ? { channels } : {}),
        metadata: {
          orderId,
          uid: input.uid,
          planId: pricing.planId,
          billingCycle: pricing.billingCycle,
          clientName: cleanName,
          country: cleanCountry,
          preferredMethod: preferredMethod || 'all',
          recurringBilling: false,
        },
      }),
    });
    psBody = await psRes.json();
  } catch (err: any) {
    const errMsg = err?.message || 'Unable to reach Paystack initialization service.';
    await store.runTransaction(async (txCtx) => {
      await txCtx.updatePaystackTx(reference, {
        status: 'failed',
        failureReason: errMsg.slice(0, 240),
        updatedAt: new Date().toISOString(),
      });
      await txCtx.updateSubscriptionOrder(orderId, {
        paymentStatus: 'failed',
        updatedAt: new Date().toISOString(),
      });
    });
    throw new PaystackServiceError(502, 'Paystack gateway request failed. Please try again.', 'PAYSTACK_NETWORK_ERROR');
  }

  if (!psRes.ok || !psBody?.status || !psBody?.data?.authorization_url) {
    const providerMessage = String(psBody?.message || 'Paystack declined transaction initialization.').slice(0, 240);
    await store.runTransaction(async (txCtx) => {
      await txCtx.updatePaystackTx(reference, {
        status: 'failed',
        failureReason: providerMessage,
        updatedAt: new Date().toISOString(),
      });
      await txCtx.updateSubscriptionOrder(orderId, {
        paymentStatus: 'failed',
        updatedAt: new Date().toISOString(),
      });
    });
    throw new PaystackServiceError(502, providerMessage, 'PAYSTACK_INIT_FAILED');
  }

  const authorizationUrl = String(psBody.data.authorization_url);
  const accessCode = String(psBody.data.access_code || '');

  await store.runTransaction(async (txCtx) => {
    await txCtx.updatePaystackTx(reference, {
      status: 'checkout_initiated',
      accessCode,
      authorizationUrl,
      updatedAt: new Date().toISOString(),
    });
  });

  return {
    authorizationUrl,
    accessCode,
    reference,
    orderId,
    amount: pricing.amount,
    amountMinorUnits: pricing.amountMinorUnits,
    currency: 'ZAR',
    mode: config.mode,
    preferredMethod,
    channels,
    recurringBilling: false,
  };
}

export interface VerifyPaystackResult {
  verified: boolean;
  alreadyVerified: boolean;
  reference: string;
  orderId: string;
  planId: PaidPlanId;
  billingCycle: PaidBillingCycle;
  amount: number;
  currency: 'ZAR';
  status: PaystackTxStatus;
  subscriptionExpiresAt: string | null;
  failureReason: string | null;
}

export async function verifyAndSettlePaystackTransaction(params: {
  reference: string;
  config: PaystackRuntimeConfig;
  store: PaystackStore;
  fetchImpl?: FetchLike;
  requesterUid?: string;
  isAdmin?: boolean;
}): Promise<VerifyPaystackResult> {
  const { reference, config, store, fetchImpl = fetch as unknown as FetchLike, requesterUid, isAdmin } = params;

  if (!isValidReferenceFormat(reference)) {
    throw new PaystackServiceError(400, 'Invalid transaction reference.');
  }

  // First read existing transaction & verify ownership before hitting external API
  const initialTx = await store.runTransaction(async (txCtx) => {
    const existing = await txCtx.getPaystackTx(reference);
    if (!existing) {
      throw new PaystackServiceError(404, 'Paystack transaction reference not found.', 'TX_NOT_FOUND');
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
      config.configError || 'Paystack verification is unavailable while Paystack is disabled.',
      'PAYSTACK_NOT_READY'
    );
  }

  // Independently verify transaction against Paystack API
  let psRes: { ok: boolean; status: number; json: () => Promise<any> };
  let psBody: any;
  try {
    psRes = await fetchImpl(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${config.secretKey}`,
        },
      }
    );
    psBody = await psRes.json();
  } catch {
    throw new PaystackServiceError(502, 'Unable to verify payment with Paystack right now.', 'PAYSTACK_VERIFY_NETWORK');
  }

  if (!psRes.ok || !psBody?.status || !psBody?.data) {
    throw new PaystackServiceError(
      502,
      String(psBody?.message || 'Paystack verification request failed.'),
      'PAYSTACK_VERIFY_FAILED'
    );
  }

  const psData = psBody.data;
  const psStatus = String(psData.status || '').toLowerCase();
  const psCurrency = String(psData.currency || '').toUpperCase();
  const psAmount = Number(psData.amount);
  const psRef = String(psData.reference || '');
  const metaUid = psData.metadata?.uid ? String(psData.metadata.uid) : null;
  const metaOrderId = psData.metadata?.orderId ? String(psData.metadata.orderId) : null;

  return store.runTransaction(async (txCtx) => {
    const txDoc = await txCtx.getPaystackTx(reference);
    if (!txDoc) {
      throw new PaystackServiceError(404, 'Transaction record disappeared.', 'TX_NOT_FOUND');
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

    if (psStatus === 'ongoing' || psStatus === 'pending' || psStatus === 'queued') {
      await txCtx.updatePaystackTx(reference, {
        status: 'pending',
        updatedAt: nowIso,
      });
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

    if (psStatus === 'abandoned') {
      await txCtx.updatePaystackTx(reference, {
        status: 'cancelled',
        failureReason: 'Payment checkout was cancelled or abandoned before completion.',
        updatedAt: nowIso,
      });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, {
        paymentStatus: 'cancelled',
        updatedAt: nowIso,
      });
      return {
        verified: false,
        alreadyVerified: false,
        reference: txDoc.reference,
        orderId: txDoc.orderId,
        planId: txDoc.planId,
        billingCycle: txDoc.billingCycle,
        amount: txDoc.amount,
        currency: txDoc.currency,
        status: 'cancelled',
        subscriptionExpiresAt: null,
        failureReason: 'Payment checkout was cancelled or abandoned before completion.',
      };
    }

    if (psStatus !== 'success') {
      const reason = String(psData.gateway_response || `Paystack returned status: ${psStatus || 'failed'}`).slice(0, 240);
      await txCtx.updatePaystackTx(reference, {
        status: 'failed',
        failureReason: reason,
        updatedAt: nowIso,
      });
      await txCtx.updateSubscriptionOrder(txDoc.orderId, {
        paymentStatus: 'failed',
        updatedAt: nowIso,
      });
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

    // Strict independent integrity checks before activating Premium
    if (psRef !== txDoc.reference) {
      const reason = 'Transaction reference mismatch during Paystack verification.';
      await txCtx.updatePaystackTx(reference, { status: 'failed', failureReason: reason, updatedAt: nowIso });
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

    if (psCurrency !== txDoc.currency) {
      const reason = `Currency mismatch: expected ${txDoc.currency}, received ${psCurrency || 'unknown'}.`;
      await txCtx.updatePaystackTx(reference, { status: 'currency_mismatch', failureReason: reason, updatedAt: nowIso });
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

    if (!Number.isFinite(psAmount) || psAmount !== txDoc.amountMinorUnits) {
      const reason = `Amount mismatch: expected ${txDoc.amountMinorUnits} minor units, received ${psAmount}.`;
      await txCtx.updatePaystackTx(reference, { status: 'amount_mismatch', failureReason: reason, updatedAt: nowIso });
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

    if ((metaUid && metaUid !== txDoc.uid) || (metaOrderId && metaOrderId !== txDoc.orderId)) {
      const reason = 'Customer/order metadata mismatch during Paystack verification.';
      await txCtx.updatePaystackTx(reference, { status: 'failed', failureReason: reason, updatedAt: nowIso });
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

    // All verification checks succeeded -> activate subscription atomically!
    const paidAt = psData.paid_at ? String(psData.paid_at) : nowIso;
    const expiresDate = new Date(Date.now() + txDoc.durationDays * 24 * 60 * 60 * 1000);
    const subscriptionExpiresAt = expiresDate.toISOString();

    await txCtx.updatePaystackTx(reference, {
      status: 'paid',
      paystackTransactionId: psData.id ?? null,
      channel: psData.channel ? String(psData.channel) : null,
      failureReason: null,
      paidAt,
      subscriptionExpiresAt,
      updatedAt: nowIso,
    });
    await txCtx.updateSubscriptionOrder(txDoc.orderId, {
      paymentStatus: 'paid',
      gatewayProvider: 'paystack',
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

export async function getPaystackTransactionStatus(params: {
  reference: string;
  requesterUid: string;
  isAdmin: boolean;
  refreshFromProvider: boolean;
  config: PaystackRuntimeConfig;
  store: PaystackStore;
  fetchImpl?: FetchLike;
}): Promise<VerifyPaystackResult> {
  const { reference, requesterUid, isAdmin, refreshFromProvider, config, store, fetchImpl } = params;

  if (!isValidReferenceFormat(reference)) {
    throw new PaystackServiceError(400, 'Invalid transaction reference.');
  }

  const tx = await store.runTransaction(async (txCtx) => {
    const existing = await txCtx.getPaystackTx(reference);
    if (!existing) {
      throw new PaystackServiceError(404, 'Transaction reference not found.', 'TX_NOT_FOUND');
    }
    if (existing.uid !== requesterUid && !isAdmin) {
      throw new PaystackServiceError(403, 'You are not authorized to inspect this transaction.', 'FORBIDDEN_TX');
    }
    return existing;
  });

  if (
    refreshFromProvider &&
    config.ready &&
    (tx.status === 'pending' || tx.status === 'checkout_initiated')
  ) {
    return verifyAndSettlePaystackTransaction({
      reference,
      config,
      store,
      fetchImpl,
      requesterUid,
      isAdmin,
    });
  }

  return {
    verified: tx.status === 'paid',
    alreadyVerified: tx.status === 'paid',
    reference: tx.reference,
    orderId: tx.orderId,
    planId: tx.planId,
    billingCycle: tx.billingCycle,
    amount: tx.amount,
    currency: tx.currency,
    status: tx.status,
    subscriptionExpiresAt: tx.subscriptionExpiresAt || null,
    failureReason: tx.failureReason || null,
  };
}

const SUPPORTED_WEBHOOK_EVENTS = new Set([
  'charge.success',
  'charge.failed',
  'refund.processed',
]);

export interface PaystackWebhookResult {
  received: boolean;
  duplicate?: boolean;
  ignored?: boolean;
  event?: string;
  reference?: string;
  verified?: boolean;
}

export async function processPaystackWebhook(params: {
  rawBody: Buffer | string;
  signatureHeader: string | undefined;
  config: PaystackRuntimeConfig;
  store: PaystackStore;
  fetchImpl?: FetchLike;
}): Promise<PaystackWebhookResult> {
  const { rawBody, signatureHeader, config, store, fetchImpl = fetch as unknown as FetchLike } = params;

  if (!config.webhookSecret) {
    throw new PaystackServiceError(503, 'Paystack webhook secret is not configured.', 'WEBHOOK_NOT_CONFIGURED');
  }

  const validSig = verifyPaystackWebhookSignature(rawBody, signatureHeader, config.webhookSecret);
  if (!validSig) {
    throw new PaystackServiceError(401, 'Invalid Paystack webhook signature.', 'INVALID_SIGNATURE');
  }

  let payload: any;
  try {
    const rawStr = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : rawBody;
    payload = JSON.parse(rawStr);
  } catch {
    throw new PaystackServiceError(400, 'Malformed webhook JSON payload.');
  }

  const event = String(payload?.event || '');
  if (!SUPPORTED_WEBHOOK_EVENTS.has(event)) {
    return { received: true, ignored: true, event };
  }

  const reference = String(
    payload?.data?.reference || payload?.data?.transaction_reference || ''
  ).trim();
  if (!isValidReferenceFormat(reference)) {
    return { received: true, ignored: true, event };
  }

  const eventKeyRaw = `${event}_${reference}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);

  // Replay protection check
  const alreadyProcessed = await store.runTransaction(async (txCtx) => {
    return txCtx.hasWebhookEvent(eventKeyRaw);
  });
  if (alreadyProcessed) {
    return { received: true, duplicate: true, event, reference };
  }

  if (event === 'charge.success') {
    const verifyResult = await verifyAndSettlePaystackTransaction({
      reference,
      config,
      store,
      fetchImpl,
    });
    if (verifyResult.verified) {
      await store.runTransaction(async (txCtx) => {
        if (!(await txCtx.hasWebhookEvent(eventKeyRaw))) {
          await txCtx.markWebhookEvent(eventKeyRaw, {
            event,
            reference,
            processedAt: new Date().toISOString(),
          });
        }
      });
    }
    return {
      received: true,
      event,
      reference,
      verified: verifyResult.verified,
    };
  }

  if (event === 'charge.failed') {
    await store.runTransaction(async (txCtx) => {
      if (await txCtx.hasWebhookEvent(eventKeyRaw)) return;
      const txDoc = await txCtx.getPaystackTx(reference);
      if (txDoc && txDoc.status !== 'paid') {
        const nowIso = new Date().toISOString();
        const reason = String(payload?.data?.gateway_response || 'Payment failed at Paystack.').slice(0, 240);
        await txCtx.updatePaystackTx(reference, {
          status: 'failed',
          failureReason: reason,
          updatedAt: nowIso,
        });
        await txCtx.updateSubscriptionOrder(txDoc.orderId, {
          paymentStatus: 'failed',
          updatedAt: nowIso,
        });
      }
      await txCtx.markWebhookEvent(eventKeyRaw, {
        event,
        reference,
        processedAt: new Date().toISOString(),
      });
    });
    return { received: true, event, reference, verified: false };
  }

  if (event === 'refund.processed') {
    await store.runTransaction(async (txCtx) => {
      if (await txCtx.hasWebhookEvent(eventKeyRaw)) return;
      const nowIso = new Date().toISOString();
      const txDoc = await txCtx.getPaystackTx(reference);
      if (txDoc) {
        await txCtx.updatePaystackTx(reference, {
          refundStatus: 'processed',
          updatedAt: nowIso,
        });
        await txCtx.updateSubscriptionOrder(txDoc.orderId, {
          paymentStatus: 'refunded',
          subscriptionExpiresAt: null,
          updatedAt: nowIso,
        });
        const userDoc = await txCtx.getUser(txDoc.uid);
        if (userDoc && userDoc.activeOrderId === txDoc.orderId) {
          await txCtx.updateUserSubscription(txDoc.uid, {
            subscriptionTier: 'free',
            subscriptionExpiresAt: null,
            activeOrderId: null,
          });
        }
      }
      await txCtx.markWebhookEvent(eventKeyRaw, {
        event,
        reference,
        processedAt: nowIso,
      });
    });
    return { received: true, event, reference };
  }

  return { received: true, ignored: true, event };
}
