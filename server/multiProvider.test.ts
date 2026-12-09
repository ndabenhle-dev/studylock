import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  FetchLike,
  PaystackServiceError,
  PaystackStore,
  PaystackTransactionContext,
  StoredPaystackTransaction,
  StoredSubscriptionOrder,
  StoredUserRecord,
  initializePaystackCheckout,
  isSubscriptionExpired,
  processPaystackWebhook,
  readPaystackConfig,
  verifyAndSettlePaystackTransaction,
} from './paystack';
import {
  MtnMomoStore,
  MtnMomoTransactionContext,
  StoredMtnMomoTransaction,
  initializeMtnMomoPayment,
  processMtnMomoWebhook,
  readMtnMomoConfig,
  verifyMtnMomoTransaction,
} from './mtnMomo';
import { getPaymentProviderRegistry } from './paymentProvider';

function createPaystackMemoryStore(seedUsers: StoredUserRecord[] = []) {
  const txs = new Map<string, StoredPaystackTransaction>();
  const orders = new Map<string, StoredSubscriptionOrder>();
  const users = new Map<string, StoredUserRecord>(seedUsers.map((u) => [u.uid, { ...u }]));
  const webhooks = new Map<string, { event: string; reference: string; processedAt: string }>();

  const store: PaystackStore = {
    async runTransaction<T>(fn: (ctx: PaystackTransactionContext) => Promise<T>): Promise<T> {
      const ctx: PaystackTransactionContext = {
        async getPaystackTx(reference) {
          const item = txs.get(reference);
          return item ? { ...item } : null;
        },
        async setPaystackTx(reference, data) {
          txs.set(reference, { ...data });
        },
        async updatePaystackTx(reference, updates) {
          const existing = txs.get(reference);
          if (!existing) throw new Error(`Missing tx ${reference}`);
          txs.set(reference, { ...existing, ...updates });
        },
        async getSubscriptionOrder(orderId) {
          const item = orders.get(orderId);
          return item ? { ...item } : null;
        },
        async setSubscriptionOrder(orderId, data) {
          orders.set(orderId, { ...data });
        },
        async updateSubscriptionOrder(orderId, updates) {
          const existing = orders.get(orderId);
          if (!existing) throw new Error(`Missing order ${orderId}`);
          orders.set(orderId, { ...existing, ...updates });
        },
        async getUser(uid) {
          const item = users.get(uid);
          return item ? { ...item } : null;
        },
        async updateUserSubscription(uid, updates) {
          const existing = users.get(uid) || { uid };
          users.set(uid, {
            ...existing,
            subscriptionTier: updates.subscriptionTier,
            subscriptionExpiresAt: updates.subscriptionExpiresAt,
            activeOrderId: updates.activeOrderId,
          });
        },
        async hasWebhookEvent(eventKey) {
          return webhooks.has(eventKey);
        },
        async markWebhookEvent(eventKey, data) {
          webhooks.set(eventKey, { ...data });
        },
      };
      return fn(ctx);
    },
    async listPaystackTransactions() {
      return Array.from(txs.values());
    },
  };

  return { store, txs, orders, users, webhooks };
}

function createMtnMemoryStore() {
  const txs = new Map<string, StoredMtnMomoTransaction>();
  const orders = new Map<string, Record<string, any>>();
  const users = new Map<string, Record<string, any>>();
  const webhooks = new Map<string, { event: string; reference: string; processedAt: string }>();

  const store: MtnMomoStore = {
    async runTransaction<T>(fn: (ctx: MtnMomoTransactionContext) => Promise<T>): Promise<T> {
      const ctx: MtnMomoTransactionContext = {
        async getMtnTx(reference) {
          const item = txs.get(reference);
          return item ? { ...item } : null;
        },
        async findMtnTxByOrderId(orderId) {
          for (const item of txs.values()) {
            if (item.orderId === orderId) return { ...item };
          }
          return null;
        },
        async setMtnTx(reference, data) {
          txs.set(reference, { ...data });
        },
        async updateMtnTx(reference, updates) {
          const existing = txs.get(reference);
          if (!existing) throw new Error(`Missing mtn tx ${reference}`);
          txs.set(reference, { ...existing, ...updates });
        },
        async setSubscriptionOrder(orderId, data) {
          orders.set(orderId, { ...data });
        },
        async updateSubscriptionOrder(orderId, updates) {
          const existing = orders.get(orderId) || {};
          orders.set(orderId, { ...existing, ...updates });
        },
        async updateUserSubscription(uid, updates) {
          users.set(uid, { uid, ...updates });
        },
        async hasWebhookEvent(eventKey) {
          return webhooks.has(eventKey);
        },
        async markWebhookEvent(eventKey, data) {
          webhooks.set(eventKey, { ...data });
        },
      };
      return fn(ctx);
    },
    async listMtnTransactions() {
      return Array.from(txs.values());
    },
  };

  return { store, txs, orders, users, webhooks };
}

test('Subscription expiry helper detects expired vs active timestamps accurately', () => {
  const now = Date.parse('2026-12-09T12:00:00Z');
  assert.equal(isSubscriptionExpired(null, now), false);
  assert.equal(isSubscriptionExpired('2027-01-09T12:00:00Z', now), false);
  assert.equal(isSubscriptionExpired('2026-12-09T12:00:00Z', now), true);
  assert.equal(isSubscriptionExpired('2026-11-01T00:00:00Z', now), true);
});

test('Paystack refund.processed webhook revokes active Premium subscription atomically and is idempotent', async () => {
  const { store, txs, orders, users } = createPaystackMemoryStore([
    { uid: 'user_refund_1', subscriptionTier: 'free' },
  ]);
  const config = readPaystackConfig({
    PAYSTACK_ENABLED: 'true',
    PAYSTACK_MODE: 'test',
    PAYSTACK_SECRET_KEY: 'sk_test_mock_refund_000',
    PAYSTACK_WEBHOOK_SECRET: 'whsec_test_mock_refund_000',
  });

  const init = await initializePaystackCheckout({
    input: {
      uid: 'user_refund_1',
      email: 'refund@studylock.test',
      emailVerified: true,
      planId: 'ultimate',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_REFUND_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/ref', access_code: 'ac1' },
      }),
    }),
  });

  await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_REFUND_01',
    config,
    store,
    requesterUid: 'user_refund_1',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          id: 4455,
          reference: 'SL_PS_REFUND_01',
          status: 'success',
          currency: 'ZAR',
          amount: 14900,
          metadata: { uid: 'user_refund_1', orderId: init.orderId },
        },
      }),
    }),
  });

  assert.equal(users.get('user_refund_1')?.subscriptionTier, 'ultimate');

  const refundBody = JSON.stringify({
    event: 'refund.processed',
    data: { reference: 'SL_PS_REFUND_01' },
  });
  const sig = crypto
    .createHmac('sha512', config.webhookSecret)
    .update(Buffer.from(refundBody, 'utf8'))
    .digest('hex');

  const refundRes = await processPaystackWebhook({
    rawBody: Buffer.from(refundBody, 'utf8'),
    signatureHeader: sig,
    config,
    store,
  });

  assert.equal(refundRes.received, true);
  assert.equal(txs.get('SL_PS_REFUND_01')?.refundStatus, 'processed');
  assert.equal(orders.get(init.orderId)?.paymentStatus, 'refunded');
  assert.equal(users.get('user_refund_1')?.subscriptionTier, 'free');
  assert.equal(users.get('user_refund_1')?.subscriptionExpiresAt, null);
  assert.equal(users.get('user_refund_1')?.activeOrderId, null);

  const dupRefund = await processPaystackWebhook({
    rawBody: Buffer.from(refundBody, 'utf8'),
    signatureHeader: sig,
    config,
    store,
  });
  assert.equal(dupRefund.duplicate, true);
});

test('Provider registry keeps Paystack ZA and MTN MoMo Eswatini separated and disabled by default', () => {
  const registry = getPaymentProviderRegistry({});
  assert.equal(registry.paystack.enabled, false);
  assert.equal(registry.paystack.ready, false);
  assert.deepEqual(registry.paystack.supportedCurrencies, ['ZAR']);
  assert.equal(
    registry.paystack.merchantApprovedMethods.some((m) => m.toLowerCase().includes('momo')),
    false
  );

  assert.equal(registry.mtn_momo.enabled, false);
  assert.equal(registry.mtn_momo.ready, false);
  assert.deepEqual(registry.mtn_momo.merchantApprovedMethods, []);
});

test('MTN MoMo Eswatini fails closed when disabled or missing SA cross-border settlement approval', async () => {
  const { store } = createMtnMemoryStore();

  const defaultCfg = readMtnMomoConfig({});
  assert.equal(defaultCfg.enabled, false);
  assert.equal(defaultCfg.ready, false);

  const liveNoSettlement = readMtnMomoConfig({
    MTN_MOMO_ENABLED: 'true',
    MTN_MOMO_MODE: 'live',
    MTN_MOMO_SUBSCRIPTION_KEY: 'sub_key',
    MTN_MOMO_API_USER: 'api_user',
    MTN_MOMO_API_KEY: 'api_key',
    MTN_MOMO_SA_SETTLEMENT_CONFIRMED: 'false',
  });
  assert.equal(liveNoSettlement.ready, false);
  assert.match(liveNoSettlement.configError || '', /South African merchant payout account/);

  await assert.rejects(
    () =>
      initializeMtnMomoPayment({
        input: {
          uid: 'u1',
          email: 'u1@test.com',
          emailVerified: true,
          payerMsisdn: '26876123456',
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'SZL',
        },
        config: liveNoSettlement,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 503
  );
});

test('MTN MoMo Eswatini sandbox initialization, pending, callback verification, and ownership enforcement', async () => {
  const { store, txs, users } = createMtnMemoryStore();
  const sandboxCfg = readMtnMomoConfig({
    MTN_MOMO_ENABLED: 'true',
    MTN_MOMO_MODE: 'test',
    MTN_MOMO_SUBSCRIPTION_KEY: 'mock_sub_key',
    MTN_MOMO_API_USER: 'mock_api_user',
    MTN_MOMO_API_KEY: 'mock_api_key',
  });

  // Invalid MSISDN rejected
  await assert.rejects(
    () =>
      initializeMtnMomoPayment({
        input: {
          uid: 'u_mtn',
          email: 'mtn@studylock.test',
          emailVerified: true,
          payerMsisdn: '0821234567',
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'EUR',
        },
        config: sandboxCfg,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 400
  );

  let mtnStatus = 'PENDING';
  const fetchImpl: FetchLike = async (url, init) => {
    if (url.endsWith('/collection/token/')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ access_token: 'mock_mtn_bearer' }),
      };
    }
    if (url.endsWith('/collection/v1_0/requesttopay') && init?.method === 'POST') {
      return {
        ok: true,
        status: 202,
        json: async () => ({}),
      };
    }
    if (url.includes('/collection/v1_0/requesttopay/')) {
      const ref = url.split('/').pop()!;
      const stored = txs.get(ref);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          status: mtnStatus,
          amount: stored?.amountFormatted,
          currency: 'EUR',
          externalId: stored?.orderId,
          financialTransactionId: 'FIN_TX_999',
        }),
      };
    }
    throw new Error(`Unexpected URL ${url}`);
  };

  const init = await initializeMtnMomoPayment({
    input: {
      uid: 'u_mtn',
      email: 'mtn@studylock.test',
      emailVerified: true,
      payerMsisdn: '26876123456',
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'EUR',
      requestedReference: '11111111-1111-4111-8111-111111111111',
    },
    config: sandboxCfg,
    store,
    fetchImpl,
  });

  assert.equal(init.status, 'pending');

  // Wrong customer access blocked
  await assert.rejects(
    () =>
      verifyMtnMomoTransaction({
        reference: init.reference,
        config: sandboxCfg,
        store,
        fetchImpl,
        requesterUid: 'other_user',
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 403
  );

  // Even if callback lies and claims SUCCESSFUL, backend still queries MTN GET and sees PENDING
  const spoofedCallback = await processMtnMomoWebhook({
    payload: { referenceId: init.reference, externalId: init.orderId, status: 'SUCCESSFUL' },
    config: sandboxCfg,
    store,
    fetchImpl,
  });
  assert.equal(spoofedCallback.verified, false);
  assert.equal(users.get('u_mtn')?.subscriptionTier, undefined);

  // Once MTN status actually returns SUCCESSFUL, callback settles atomically and activates subscription
  mtnStatus = 'SUCCESSFUL';
  const confirmed = await processMtnMomoWebhook({
    payload: { referenceId: init.reference, externalId: init.orderId, status: 'SUCCESSFUL' },
    config: sandboxCfg,
    store,
    fetchImpl,
  });
  assert.equal(confirmed.verified, true);
  assert.equal(users.get('u_mtn')?.subscriptionTier, 'advanced');

  // Replay callback returns duplicate: true
  const replay = await processMtnMomoWebhook({
    payload: { referenceId: init.reference, externalId: init.orderId, status: 'SUCCESSFUL' },
    config: sandboxCfg,
    store,
    fetchImpl,
  });
  assert.equal(replay.duplicate, true);
});
