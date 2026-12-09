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
  getPaystackTransactionStatus,
  initializePaystackCheckout,
  processPaystackWebhook,
  readPaystackConfig,
  resolvePaystackPlanAmount,
  verifyAndSettlePaystackTransaction,
  verifyPaystackWebhookSignature,
} from './paystack';

function createMemoryStore(seedUsers: StoredUserRecord[] = []): {
  store: PaystackStore;
  txs: Map<string, StoredPaystackTransaction>;
  orders: Map<string, StoredSubscriptionOrder>;
  users: Map<string, StoredUserRecord>;
  webhooks: Map<string, { event: string; reference: string; processedAt: string }>;
} {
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

function makeReadyTestConfig() {
  return readPaystackConfig({
    PAYSTACK_ENABLED: 'true',
    PAYSTACK_MODE: 'test',
    PAYSTACK_SECRET_KEY: 'sk_test_mock_unit_only_000000',
    PAYSTACK_WEBHOOK_SECRET: 'whsec_test_mock_unit_only_000000',
  });
}

function signPayload(rawBody: string, secret: string): string {
  return crypto.createHmac('sha512', secret).update(Buffer.from(rawBody, 'utf8')).digest('hex');
}

test('1. Successful Paystack initialization computes authoritative ZAR cents and stores pending tx', async () => {
  const { store, txs, orders } = createMemoryStore([
    { uid: 'user_1', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  let capturedBody: any = null;
  const fetchImpl: FetchLike = async (_url, init) => {
    capturedBody = JSON.parse(init?.body || '{}');
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          authorization_url: 'https://checkout.paystack.com/mock_auth_123',
          access_code: 'acc_mock_123',
          reference: capturedBody.reference,
        },
      }),
    };
  };

  const result = await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      clientName: 'Thabo Mokoena',
      country: 'South Africa',
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      callbackUrl: 'https://example.test/api/payments/paystack/callback',
    },
    config,
    store,
    fetchImpl,
  });

  assert.equal(result.authorizationUrl, 'https://checkout.paystack.com/mock_auth_123');
  assert.equal(result.currency, 'ZAR');
  assert.equal(result.amount, 89);
  assert.equal(result.amountMinorUnits, 8900);
  assert.equal(result.recurringBilling, false);
  assert.equal(capturedBody.amount, '8900');
  assert.equal(capturedBody.currency, 'ZAR');
  assert.equal(txs.get(result.reference)?.status, 'checkout_initiated');
  assert.equal(orders.get(result.orderId)?.paymentStatus, 'checkout_initiated');
});

test('2. Failed Paystack initialization marks transaction and order failed without activating plan', async () => {
  const { store, txs, orders, users } = createMemoryStore([
    { uid: 'user_1', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  const fetchImpl: FetchLike = async () => ({
    ok: false,
    status: 400,
    json: async () => ({ status: false, message: 'Mock Paystack decline' }),
  });

  await assert.rejects(
    () =>
      initializePaystackCheckout({
        input: {
          uid: 'user_1',
          email: 'learner@studylock.test',
          emailVerified: true,
          planId: 'ultimate',
          billingCycle: 'annual',
          currency: 'ZAR',
          requestedReference: 'SL_PS_FAIL_INIT_01',
          callbackUrl: 'https://example.test/callback',
        },
        config,
        store,
        fetchImpl,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 502
  );

  const tx = txs.get('SL_PS_FAIL_INIT_01');
  assert.equal(tx?.status, 'failed');
  assert.equal(orders.get(tx!.orderId)?.paymentStatus, 'failed');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('3. Pending Paystack transaction does not activate subscription', async () => {
  const { store, users } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_PENDING_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/pending', access_code: 'ac1' },
      }),
    }),
  });

  const verifyRes = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_PENDING_01',
    config,
    store,
    requesterUid: 'user_1',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { reference: 'SL_PS_PENDING_01', status: 'ongoing', currency: 'ZAR', amount: 8900 },
      }),
    }),
  });

  assert.equal(verifyRes.verified, false);
  assert.equal(verifyRes.status, 'pending');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('4. Failed verification keeps user on free plan and marks tx failed', async () => {
  const { store, txs, users } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_VERIFY_FAIL_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/vf', access_code: 'ac1' },
      }),
    }),
  });

  const res = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_VERIFY_FAIL_01',
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          reference: 'SL_PS_VERIFY_FAIL_01',
          status: 'failed',
          gateway_response: 'Insufficient funds',
          currency: 'ZAR',
          amount: 8900,
        },
      }),
    }),
  });

  assert.equal(res.verified, false);
  assert.equal(res.status, 'failed');
  assert.equal(txs.get('SL_PS_VERIFY_FAIL_01')?.status, 'failed');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('5. Incorrect amount returned by Paystack triggers amount_mismatch and blocks activation', async () => {
  const { store, txs, users } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_BAD_AMT_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/ba', access_code: 'ac1' },
      }),
    }),
  });

  const res = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_BAD_AMT_01',
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          reference: 'SL_PS_BAD_AMT_01',
          status: 'success',
          currency: 'ZAR',
          amount: 100, // R1 instead of R89
        },
      }),
    }),
  });

  assert.equal(res.verified, false);
  assert.equal(res.status, 'amount_mismatch');
  assert.equal(txs.get('SL_PS_BAD_AMT_01')?.status, 'amount_mismatch');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('6. Incorrect currency returned by Paystack triggers currency_mismatch and blocks activation', async () => {
  const { store, txs, users } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  // Also ensure server pricing rejects non-ZAR at initialization
  assert.throws(
    () => resolvePaystackPlanAmount('advanced', 'monthly', 'USD'),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 400
  );

  await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_BAD_CUR_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/bc', access_code: 'ac1' },
      }),
    }),
  });

  const res = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_BAD_CUR_01',
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          reference: 'SL_PS_BAD_CUR_01',
          status: 'success',
          currency: 'NGN',
          amount: 8900,
        },
      }),
    }),
  });

  assert.equal(res.verified, false);
  assert.equal(res.status, 'currency_mismatch');
  assert.equal(txs.get('SL_PS_BAD_CUR_01')?.status, 'currency_mismatch');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('7. Invalid webhook signature is rejected with HTTP 401', async () => {
  const { store } = createMemoryStore();
  const config = makeReadyTestConfig();
  const rawBody = JSON.stringify({ event: 'charge.success', data: { reference: 'SL_PS_TEST_01' } });

  assert.equal(verifyPaystackWebhookSignature(rawBody, 'invalid_hex', config.webhookSecret), false);

  await assert.rejects(
    () =>
      processPaystackWebhook({
        rawBody: Buffer.from(rawBody, 'utf8'),
        signatureHeader: '0'.repeat(128),
        config,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 401
  );
});

test('8. Duplicate webhook delivery is idempotent and does not re-verify or double-activate', async () => {
  const { store, users } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  const init = await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'ultimate',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_IDEMPOTENT_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/idem', access_code: 'ac1' },
      }),
    }),
  });

  let verifyCallCount = 0;
  const verifyFetch: FetchLike = async () => {
    verifyCallCount += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          id: 999111,
          reference: 'SL_PS_IDEMPOTENT_01',
          status: 'success',
          currency: 'ZAR',
          amount: 14900,
          channel: 'card',
          paid_at: '2026-12-09T10:00:00Z',
          metadata: { uid: 'user_1', orderId: init.orderId },
        },
      }),
    };
  };

  const payloadStr = JSON.stringify({
    event: 'charge.success',
    data: { reference: 'SL_PS_IDEMPOTENT_01' },
  });
  const sig = signPayload(payloadStr, config.webhookSecret);

  const first = await processPaystackWebhook({
    rawBody: Buffer.from(payloadStr, 'utf8'),
    signatureHeader: sig,
    config,
    store,
    fetchImpl: verifyFetch,
  });
  assert.equal(first.verified, true);
  assert.equal(first.duplicate, undefined);
  assert.equal(verifyCallCount, 1);
  assert.equal(users.get('user_1')?.subscriptionTier, 'ultimate');

  const second = await processPaystackWebhook({
    rawBody: Buffer.from(payloadStr, 'utf8'),
    signatureHeader: sig,
    config,
    store,
    fetchImpl: verifyFetch,
  });
  assert.equal(second.duplicate, true);
  assert.equal(verifyCallCount, 1);
});

test('9. Duplicate Paystack transaction reference is rejected with HTTP 409', async () => {
  const { store } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);
  const config = makeReadyTestConfig();

  const okFetch: FetchLike = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      status: true,
      data: { authorization_url: 'https://checkout.paystack.com/dup', access_code: 'ac1' },
    }),
  });

  await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_DUP_REF_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: okFetch,
  });

  await assert.rejects(
    () =>
      initializePaystackCheckout({
        input: {
          uid: 'user_1',
          email: 'learner@studylock.test',
          emailVerified: true,
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'ZAR',
          requestedReference: 'SL_PS_DUP_REF_01',
          callbackUrl: 'https://example.test/callback',
        },
        config,
        store,
        fetchImpl: okFetch,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 409
  );
});

test('10. Unauthenticated checkout initialization and unverified email are rejected', async () => {
  const { store } = createMemoryStore();
  const config = makeReadyTestConfig();

  await assert.rejects(
    () =>
      initializePaystackCheckout({
        input: {
          uid: '',
          email: '',
          emailVerified: false,
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'ZAR',
          callbackUrl: 'https://example.test/callback',
        },
        config,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 401
  );

  await assert.rejects(
    () =>
      initializePaystackCheckout({
        input: {
          uid: 'user_unverified',
          email: 'u@studylock.test',
          emailVerified: false,
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'ZAR',
          callbackUrl: 'https://example.test/callback',
        },
        config,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 403
  );
});

test('11. Cross-user access to another user order or transaction reference returns 403', async () => {
  const { store, orders } = createMemoryStore([
    { uid: 'owner_uid', subscriptionTier: 'free' },
    { uid: 'attacker_uid', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  orders.set('ord_victim_1', {
    orderId: 'ord_victim_1',
    uid: 'owner_uid',
    clientName: 'Victim User',
    clientEmail: 'victim@studylock.test',
    country: 'South Africa',
    planId: 'advanced',
    planName: 'Advanced Learner',
    billingCycle: 'monthly',
    currency: 'ZAR',
    amount: 89,
    paymentStatus: 'awaiting_payment',
    paymentReference: 'SL_OLD_1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await assert.rejects(
    () =>
      initializePaystackCheckout({
        input: {
          uid: 'attacker_uid',
          email: 'attacker@studylock.test',
          emailVerified: true,
          planId: 'advanced',
          billingCycle: 'monthly',
          currency: 'ZAR',
          existingOrderId: 'ord_victim_1',
          callbackUrl: 'https://example.test/callback',
        },
        config,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 403
  );

  await initializePaystackCheckout({
    input: {
      uid: 'owner_uid',
      email: 'victim@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_VICTIM_TX_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/vic', access_code: 'ac1' },
      }),
    }),
  });

  await assert.rejects(
    () =>
      getPaystackTransactionStatus({
        reference: 'SL_PS_VICTIM_TX_01',
        requesterUid: 'attacker_uid',
        isAdmin: false,
        refreshFromProvider: false,
        config,
        store,
      }),
    (err: any) => err instanceof PaystackServiceError && err.statusCode === 403
  );
});

test('12. Successful Paystack verification activates user subscriptionTier, expiration, and paid order atomically', async () => {
  const { store, txs, orders, users } = createMemoryStore([
    { uid: 'user_1', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  const init = await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'annual',
      currency: 'ZAR',
      requestedReference: 'SL_PS_ACTIVATE_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/act', access_code: 'ac1' },
      }),
    }),
  });

  const settled = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_ACTIVATE_01',
    config,
    store,
    requesterUid: 'user_1',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          id: 554433,
          reference: 'SL_PS_ACTIVATE_01',
          status: 'success',
          currency: 'ZAR',
          amount: 82800,
          channel: 'eft',
          paid_at: '2026-12-09T11:00:00Z',
          metadata: { uid: 'user_1', orderId: init.orderId },
        },
      }),
    }),
  });

  assert.equal(settled.verified, true);
  assert.equal(settled.status, 'paid');
  assert.ok(settled.subscriptionExpiresAt);
  assert.equal(txs.get('SL_PS_ACTIVATE_01')?.status, 'paid');
  assert.equal(orders.get(init.orderId)?.paymentStatus, 'paid');
  assert.equal(users.get('user_1')?.subscriptionTier, 'advanced');
  assert.equal(users.get('user_1')?.activeOrderId, init.orderId);
  assert.ok(users.get('user_1')?.subscriptionExpiresAt);
});

test('13. charge.failed webhook marks transaction and order failed and leaves Premium inactive', async () => {
  const { store, txs, orders, users } = createMemoryStore([
    { uid: 'user_1', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  const init = await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'ultimate',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_WH_FAIL_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/whf', access_code: 'ac1' },
      }),
    }),
  });

  const payloadStr = JSON.stringify({
    event: 'charge.failed',
    data: { reference: 'SL_PS_WH_FAIL_01', gateway_response: 'Card declined' },
  });
  const sig = signPayload(payloadStr, config.webhookSecret);

  const res = await processPaystackWebhook({
    rawBody: Buffer.from(payloadStr, 'utf8'),
    signatureHeader: sig,
    config,
    store,
  });

  assert.equal(res.verified, false);
  assert.equal(txs.get('SL_PS_WH_FAIL_01')?.status, 'failed');
  assert.equal(orders.get(init.orderId)?.paymentStatus, 'failed');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('14. Abandoned checkout marks transaction and order cancelled without activating Premium', async () => {
  const { store, txs, orders, users } = createMemoryStore([
    { uid: 'user_1', subscriptionTier: 'free' },
  ]);
  const config = makeReadyTestConfig();

  const init = await initializePaystackCheckout({
    input: {
      uid: 'user_1',
      email: 'learner@studylock.test',
      emailVerified: true,
      planId: 'advanced',
      billingCycle: 'monthly',
      currency: 'ZAR',
      requestedReference: 'SL_PS_CANCEL_01',
      callbackUrl: 'https://example.test/callback',
    },
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/can', access_code: 'ac1' },
      }),
    }),
  });

  const res = await verifyAndSettlePaystackTransaction({
    reference: 'SL_PS_CANCEL_01',
    config,
    store,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        status: true,
        data: {
          reference: 'SL_PS_CANCEL_01',
          status: 'abandoned',
          currency: 'ZAR',
          amount: 8900,
        },
      }),
    }),
  });

  assert.equal(res.verified, false);
  assert.equal(res.status, 'cancelled');
  assert.equal(txs.get('SL_PS_CANCEL_01')?.status, 'cancelled');
  assert.equal(orders.get(init.orderId)?.paymentStatus, 'cancelled');
  assert.equal(users.get('user_1')?.subscriptionTier, 'free');
});

test('15. Missing, disabled, or mode-mismatched Paystack credentials fail safely with 503', async () => {
  const { store } = createMemoryStore([{ uid: 'user_1', subscriptionTier: 'free' }]);

  const disabledCfg = readPaystackConfig({
    PAYSTACK_ENABLED: 'false',
    PAYSTACK_MODE: 'test',
    PAYSTACK_SECRET_KEY: 'sk_test_mock_000',
  });
  assert.equal(disabledCfg.ready, false);

  const missingKeyCfg = readPaystackConfig({
    PAYSTACK_ENABLED: 'true',
    PAYSTACK_MODE: 'test',
    PAYSTACK_SECRET_KEY: '',
  });
  assert.equal(missingKeyCfg.ready, false);

  const liveKeyInTestCfg = readPaystackConfig({
    PAYSTACK_ENABLED: 'true',
    PAYSTACK_MODE: 'test',
    PAYSTACK_SECRET_KEY: 'sk_live_not_allowed_in_test',
  });
  assert.equal(liveKeyInTestCfg.ready, false);
  assert.match(liveKeyInTestCfg.configError || '', /PAYSTACK_MODE=test/);

  for (const badCfg of [disabledCfg, missingKeyCfg, liveKeyInTestCfg]) {
    await assert.rejects(
      () =>
        initializePaystackCheckout({
          input: {
            uid: 'user_1',
            email: 'learner@studylock.test',
            emailVerified: true,
            planId: 'advanced',
            billingCycle: 'monthly',
            currency: 'ZAR',
            callbackUrl: 'https://example.test/callback',
          },
          config: badCfg,
          store,
        }),
      (err: any) => err instanceof PaystackServiceError && err.statusCode === 503
    );
  }
});
