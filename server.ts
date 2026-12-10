import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { getApps, getApp, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth, DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import {
  PAYSTACK_RECURRING_POLICY,
  PAYSTACK_SUPPORTED_CURRENCIES,
  PaystackServiceError,
  PaystackStore,
  createFirestorePaystackStore,
  getPaystackTransactionStatus,
  initializePaystackCheckout,
  isValidReferenceFormat,
  processPaystackWebhook,
  readPaystackConfig,
  verifyAndSettlePaystackTransaction,
} from './server/paystack';
import {
  MtnMomoStore,
  createFirestoreMtnMomoStore,
  initializeMtnMomoPayment,
  processMtnMomoWebhook,
  readMtnMomoConfig,
  verifyMtnMomoTransaction,
} from './server/mtnMomo';
import {
  FreeTrialStore,
  createFirestoreFreeTrialStore,
  startSevenDayFreeTrial,
} from './server/freeTrial';
import { getPaymentProviderRegistry } from './server/paymentProvider';

// Load local .env.local and .env without overriding already-set host/container env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const OWNER_ADMIN_EMAIL = 'benhlemhayise29@gmail.com';

interface AuthenticatedRequest extends Request {
  user?: DecodedIdToken;
}

const CURRENCY_CATALOG: Record<
  string,
  { symbol: string; name: string; rateFromUsd: number; zeroDecimal?: boolean }
> = {
  USD: { symbol: '$', name: 'US Dollar', rateFromUsd: 1 },
  ZAR: { symbol: 'R', name: 'South African Rand', rateFromUsd: 18 },
  EUR: { symbol: '€', name: 'Euro', rateFromUsd: 0.92 },
  GBP: { symbol: '£', name: 'British Pound', rateFromUsd: 0.79 },
  AUD: { symbol: 'A$', name: 'Australian Dollar', rateFromUsd: 1.52 },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', rateFromUsd: 1.38 },
  NGN: { symbol: '₦', name: 'Nigerian Naira', rateFromUsd: 1550 },
  KES: { symbol: 'KSh', name: 'Kenyan Shilling', rateFromUsd: 130 },
  INR: { symbol: '₹', name: 'Indian Rupee', rateFromUsd: 84 },
};

const PLAN_PRICES_USD: Record<
  'free' | 'advanced' | 'ultimate',
  { name: string; monthlyUsd: number; annualTotalUsd: number }
> = {
  free: { name: 'Free Starter', monthlyUsd: 0, annualTotalUsd: 0 },
  advanced: { name: 'Advanced Learner', monthlyUsd: 4.99, annualTotalUsd: 46.99 },
  ultimate: { name: 'Ultimate Distinction', monthlyUsd: 8.99, annualTotalUsd: 82.99 },
};

function computePlanAmount(
  planId: 'free' | 'advanced' | 'ultimate',
  billingCycle: 'monthly' | 'annual' | 'free',
  currencyCode: string
): { currency: string; amount: number; minorUnits: number } {
  const code = CURRENCY_CATALOG[currencyCode] ? currencyCode : 'USD';
  const curr = CURRENCY_CATALOG[code];
  const plan = PLAN_PRICES_USD[planId];

  if (planId === 'free' || billingCycle === 'free') {
    return { currency: code, amount: 0, minorUnits: 0 };
  }

  // Exact clean ZAR pricing parity while supporting accurate multi-currency globally
  if (code === 'ZAR') {
    const zarAmount =
      planId === 'advanced'
        ? billingCycle === 'annual'
          ? 828
          : 89
        : billingCycle === 'annual'
        ? 1428
        : 149;
    return { currency: 'ZAR', amount: zarAmount, minorUnits: Math.round(zarAmount * 100) };
  }

  const baseUsd = billingCycle === 'annual' ? plan.annualTotalUsd : plan.monthlyUsd;
  const converted = baseUsd * curr.rateFromUsd;
  const rounded = curr.rateFromUsd >= 50 ? Math.round(converted) : Number(converted.toFixed(2));
  const minorUnits = curr.zeroDecimal ? Math.round(rounded) : Math.round(rounded * 100);
  return { currency: code, amount: rounded, minorUnits };
}

function getSafeOrigin(candidate: unknown, req: Request): string {
  const fallback = `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
  if (typeof candidate !== 'string' || !candidate) return fallback;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch {
    // ignore malformed URL
  }
  return fallback;
}

const DISALLOWED_FIREBASE_PROJECT_IDS = new Set([
  'remixed-project-id',
  'chrome-theater-354813',
]);

const REQUIRED_CLIENT_FIREBASE_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

const PUBLIC_CLIENT_FIREBASE_ENV_KEYS = REQUIRED_CLIENT_FIREBASE_ENV_KEYS;

function getClientFirebaseEnvDiagnostic(): {
  presentVarNames: string[];
  missingVarNames: string[];
} {
  const presentVarNames: string[] = [];
  const missingVarNames: string[] = [];
  for (const key of REQUIRED_CLIENT_FIREBASE_ENV_KEYS) {
    if (process.env[key]?.trim()) {
      presentVarNames.push(key);
    } else {
      missingVarNames.push(key);
    }
  }
  return { presentVarNames, missingVarNames };
}

function buildRuntimeFirebaseClientConfig(): Record<string, string> {
  const cfg: Record<string, string> = {};
  for (const key of PUBLIC_CLIENT_FIREBASE_ENV_KEYS) {
    const val = process.env[key]?.trim();
    if (val) {
      cfg[key] = val;
    }
  }
  return cfg;
}

function injectRuntimeFirebaseEnvIntoHtml(html: string): string {
  const runtimeConfig = buildRuntimeFirebaseClientConfig();
  const serialized = JSON.stringify(runtimeConfig)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const bootstrapScript = `<script>window.__STUDYLOCK_FIREBASE_ENV__=${serialized};</script>`;
  if (html.includes('<head>')) {
    return html.replace('<head>', `<head>\n    ${bootstrapScript}`);
  }
  if (html.includes('</head>')) {
    return html.replace('</head>', `  ${bootstrapScript}\n  </head>`);
  }
  return `${bootstrapScript}\n${html}`;
}

function resolveServerFirebaseConfig(): { projectId: string | null; error: string | null } {
  const serverProject = process.env.FIREBASE_PROJECT_ID?.trim() || '';
  const clientProject = process.env.VITE_FIREBASE_PROJECT_ID?.trim() || '';

  if (serverProject && clientProject && serverProject !== clientProject) {
    return {
      projectId: null,
      error:
        'Firebase project mismatch: FIREBASE_PROJECT_ID does not match VITE_FIREBASE_PROJECT_ID. Both must reference the same StudyLock Firebase project.',
    };
  }

  const projectId = serverProject || clientProject;
  if (!projectId) {
    return {
      projectId: null,
      error:
        'Missing Firebase project configuration on the server. Set FIREBASE_PROJECT_ID or VITE_FIREBASE_PROJECT_ID in your environment variables.',
    };
  }

  if (DISALLOWED_FIREBASE_PROJECT_IDS.has(projectId)) {
    return {
      projectId: null,
      error:
        'Legacy or placeholder Firebase project ID is disabled. Update FIREBASE_PROJECT_ID and VITE_FIREBASE_PROJECT_ID to your active Firebase project.',
    };
  }

  return { projectId, error: null };
}

function getFirebaseAdminAuth() {
  const { projectId, error } = resolveServerFirebaseConfig();
  if (!projectId) {
    return { adminAuth: null, error };
  }
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return { adminAuth: getAdminAuth(app), error: null };
}

function getFirebaseAdminPaystackStore(): { store: PaystackStore | null; error: string | null } {
  const { projectId, error } = resolveServerFirebaseConfig();
  if (!projectId) {
    return { store: null, error: error || 'Missing Firebase project configuration.' };
  }
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const dbId = process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim();
  const db = dbId && dbId !== '(default)' ? getAdminFirestore(app, dbId) : getAdminFirestore(app);
  return { store: createFirestorePaystackStore(db), error: null };
}

function getFirebaseAdminMtnStore(): { store: MtnMomoStore | null; error: string | null } {
  const { projectId, error } = resolveServerFirebaseConfig();
  if (!projectId) {
    return { store: null, error: error || 'Missing Firebase project configuration.' };
  }
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const dbId = process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim();
  const db = dbId && dbId !== '(default)' ? getAdminFirestore(app, dbId) : getAdminFirestore(app);
  return { store: createFirestoreMtnMomoStore(db), error: null };
}

function getFirebaseAdminFreeTrialStore(): { store: FreeTrialStore | null; error: string | null } {
  const { projectId, error } = resolveServerFirebaseConfig();
  if (!projectId) {
    return { store: null, error: error || 'Missing Firebase project configuration.' };
  }
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  const dbId = process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim();
  const db = dbId && dbId !== '(default)' ? getAdminFirestore(app, dbId) : getAdminFirestore(app);
  return { store: createFirestoreFreeTrialStore(db), error: null };
}

function sendPaystackRouteError(res: Response, err: unknown, fallbackMessage: string) {
  if (err instanceof PaystackServiceError) {
    return res.status(err.statusCode).json({ error: err.message, code: err.code });
  }
  const errCode = (err as any)?.code;
  const errMsg = String((err as any)?.message || '');
  if (errCode === 7 || errMsg.includes('PERMISSION_DENIED')) {
    return res.status(503).json({
      error:
        'Server Firestore access requires IAM role roles/datastore.user on the backend service account for studylock-aad57.',
      code: 'FIRESTORE_ADMIN_PERMISSION_DENIED',
    });
  }
  console.error('[StudyLock Paystack Error]', errCode || errMsg);
  return res.status(500).json({ error: fallbackMessage });
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const { adminAuth, error } = getFirebaseAdminAuth();
  if (!adminAuth) {
    return res.status(503).json({
      error: error || 'Firebase Authentication is not configured on this server.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to use StudyLock API features.',
    });
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return res.status(401).json({
      error: 'Missing Bearer authentication token.',
    });
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (err: any) {
    console.warn('API Auth verification failed:', err?.code || err?.message);
    return res.status(401).json({
      error: 'Invalid or expired authentication token. Please sign in again.',
    });
  }
}

function isOwnerAdminToken(user?: DecodedIdToken): boolean {
  return Boolean(
    user &&
      user.email_verified === true &&
      user.email?.toLowerCase() === OWNER_ADMIN_EMAIL
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // IMPORTANT: Paystack webhook requires the raw unparsed HTTP body for HMAC-SHA512 signature verification
  app.post(
    '/api/payments/paystack/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    async (req: Request, res: Response) => {
      try {
        const paystackCfg = readPaystackConfig();
        const { store, error: storeErr } = getFirebaseAdminPaystackStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }

        const rawBody = Buffer.isBuffer(req.body)
          ? req.body
          : Buffer.from(typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}), 'utf8');
        const sigHeader = req.header('x-paystack-signature') || req.header('paystack-signature');

        const result = await processPaystackWebhook({
          rawBody,
          signatureHeader: sigHeader,
          config: paystackCfg,
          store,
        });
        return res.status(200).json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Webhook processing failed.');
      }
    }
  );

  app.use(express.json());

  const { projectId, error: firebaseConfigError } = resolveServerFirebaseConfig();
  const envDiag = getClientFirebaseEnvDiagnostic();
  const startupProviders = getPaymentProviderRegistry();
  console.info('[StudyLock Server Env Diagnostic]', {
    clientVarsPresent: envDiag.presentVarNames,
    clientVarsMissing: envDiag.missingVarNames,
    googleCloudProject: projectId,
    serverAuthProjectConfigured: Boolean(projectId),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    paystackEnabled: startupProviders.paystack.enabled,
    paystackMode: startupProviders.paystack.mode,
    mtnMomoEnabled: startupProviders.mtn_momo.enabled,
    mtnMomoMode: startupProviders.mtn_momo.mode,
  });
  if (firebaseConfigError) {
    console.error('[StudyLock Server] Firebase Configuration Error:', firebaseConfigError);
  }

  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // 1. Public Health Check
  app.get('/api/health', (_req, res) => {
    const { projectId: activeProjectId, error: activeFirebaseError } = resolveServerFirebaseConfig();
    const healthEnvDiag = getClientFirebaseEnvDiagnostic();
    const providers = getPaymentProviderRegistry();
    res.json({
      status: 'ok',
      service: 'StudyLock Server',
      timestamp: new Date().toISOString(),
      googleCloudProject: activeProjectId,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      paystackEnabled: providers.paystack.enabled,
      paystackConfigured: providers.paystack.configured,
      paystackMode: providers.paystack.mode,
      mtnMomoEnabled: providers.mtn_momo.enabled,
      mtnMomoConfigured: providers.mtn_momo.configured,
      mtnMomoMode: providers.mtn_momo.mode,
      authConfigured: Boolean(activeProjectId),
      missingClientFirebaseVars: healthEnvDiag.missingVarNames,
      ...(activeFirebaseError ? { firebaseConfigError: activeFirebaseError } : {}),
    });
  });

  // 2. Global Payments & Multi-Provider Config (Public, Zero Secrets)
  app.get('/api/payments/config', (_req, res) => {
    const psCfg = readPaystackConfig();
    const providers = getPaymentProviderRegistry();
    res.json({
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
      googleCloudProject: resolveServerFirebaseConfig().projectId,
      paystack: {
        enabled: psCfg.enabled,
        configured: psCfg.configured,
        mode: psCfg.mode,
        supportedCurrencies: [...PAYSTACK_SUPPORTED_CURRENCIES],
        recurringBillingEnabled: PAYSTACK_RECURRING_POLICY.enabled,
        recurringStatusReason: PAYSTACK_RECURRING_POLICY.reason,
        configError: psCfg.ready ? null : psCfg.configError,
      },
      providers,
      currencies: Object.entries(CURRENCY_CATALOG).map(([code, meta]) => ({
        code,
        symbol: meta.symbol,
        name: meta.name,
        rateFromUsd: meta.rateFromUsd,
      })),
    });
  });

  // 3. Create Global Checkout Session (Protected, Server-Authoritative Pricing)
  app.post(
    '/api/payments/create-checkout-session',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const {
          orderId,
          planId,
          billingCycle = 'monthly',
          currency = 'USD',
          clientName = '',
          country = 'Global',
          originUrl,
        } = req.body || {};

        if (!['advanced', 'ultimate'].includes(planId)) {
          return res.status(400).json({ error: 'Invalid paid plan selected.' });
        }
        if (!['monthly', 'annual'].includes(billingCycle)) {
          return res.status(400).json({ error: 'Invalid billing cycle.' });
        }
        if (typeof orderId !== 'string' || !/^[a-zA-Z0-9_-]{4,128}$/.test(orderId)) {
          return res.status(400).json({ error: 'Invalid order reference.' });
        }

        const cleanName = String(clientName || req.user?.name || 'Learner').trim().slice(0, 120);
        const cleanCountry = String(country || 'Global').trim().slice(0, 80);
        const { currency: resolvedCurrency, amount, minorUnits } = computePlanAmount(
          planId,
          billingCycle,
          String(currency).toUpperCase()
        );

        const stripeSecret = process.env.STRIPE_SECRET_KEY;
        if (!stripeSecret) {
          return res.json({
            stripeConfigured: false,
            orderId,
            currency: resolvedCurrency,
            amount,
            message:
              'Client registration & order saved in Google Cloud Firestore. Configure STRIPE_SECRET_KEY in environment secrets to enable instant card checkout.',
          });
        }

        const safeOrigin = getSafeOrigin(originUrl, req);
        const planMeta = PLAN_PRICES_USD[planId as 'advanced' | 'ultimate'];
        const params = new URLSearchParams();
        params.append('mode', 'payment');
        params.append(
          'success_url',
          `${safeOrigin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(orderId)}`
        );
        params.append(
          'cancel_url',
          `${safeOrigin}/?checkout=cancelled&order_id=${encodeURIComponent(orderId)}`
        );
        if (req.user?.email) {
          params.append('customer_email', req.user.email);
        }
        params.append('client_reference_id', req.user!.uid);
        params.append('metadata[uid]', req.user!.uid);
        params.append('metadata[orderId]', orderId);
        params.append('metadata[clientName]', cleanName);
        params.append('metadata[clientEmail]', req.user?.email || '');
        params.append('metadata[country]', cleanCountry);
        params.append('metadata[planId]', planId);
        params.append('metadata[billingCycle]', billingCycle);

        params.append('line_items[0][price_data][currency]', resolvedCurrency.toLowerCase());
        params.append('line_items[0][price_data][unit_amount]', String(minorUnits));
        params.append(
          'line_items[0][price_data][product_data][name]',
          `StudyLock ${planMeta.name} (${billingCycle === 'annual' ? 'Annual' : 'Monthly'})`
        );
        params.append(
          'line_items[0][price_data][product_data][description]',
          `Registered Client: ${cleanName} (${cleanCountry})`
        );
        params.append('line_items[0][quantity]', '1');

        const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeSecret}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        });

        const stripeJson: any = await stripeRes.json();
        if (!stripeRes.ok || !stripeJson?.url) {
          console.error('Stripe Checkout creation failed:', stripeJson);
          return res.status(502).json({
            error:
              stripeJson?.error?.message ||
              'Payment gateway could not create checkout session.',
          });
        }

        return res.json({
          stripeConfigured: true,
          checkoutUrl: stripeJson.url,
          sessionId: stripeJson.id,
          currency: resolvedCurrency,
          amount,
        });
      } catch (err: any) {
        console.error('Checkout session error:', err);
        return res.status(500).json({ error: 'Failed to initiate payment checkout.' });
      }
    }
  );

  // 4. Verify Stripe Checkout Session After Redirect (Protected)
  app.post(
    '/api/payments/verify-session',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sessionId = String(req.body?.sessionId || '').trim();
        if (!sessionId || !/^cs_[a-zA-Z0-9_]+$/.test(sessionId)) {
          return res.status(400).json({ error: 'Invalid checkout session ID.' });
        }

        const stripeSecret = process.env.STRIPE_SECRET_KEY;
        if (!stripeSecret) {
          return res.status(503).json({ error: 'Payment gateway is not configured.' });
        }

        const stripeRes = await fetch(
          `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
          {
            headers: {
              Authorization: `Bearer ${stripeSecret}`,
            },
          }
        );

        const session: any = await stripeRes.json();
        if (!stripeRes.ok) {
          return res.status(404).json({ error: 'Checkout session not found.' });
        }

        if (
          session.client_reference_id &&
          session.client_reference_id !== req.user!.uid &&
          !isOwnerAdminToken(req.user)
        ) {
          return res.status(403).json({ error: 'Session does not belong to current user.' });
        }

        return res.json({
          verified: session.payment_status === 'paid',
          paymentStatus: session.payment_status,
          sessionId: session.id,
          orderId: session.metadata?.orderId || null,
          planId: session.metadata?.planId || null,
          currency: session.currency ? String(session.currency).toUpperCase() : null,
          amountTotal: typeof session.amount_total === 'number' ? session.amount_total / 100 : null,
        });
      } catch (err: any) {
        console.error('Verify checkout session error:', err);
        return res.status(500).json({ error: 'Failed to verify payment session.' });
      }
    }
  );

  // 5. Owner-Only Stripe Sessions Feed (Strict Admin Check)
  app.get(
    '/api/admin/payments',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!isOwnerAdminToken(req.user)) {
        return res.status(403).json({ error: 'Administrator access required.' });
      }

      const stripeSecret = process.env.STRIPE_SECRET_KEY;
      if (!stripeSecret) {
        return res.json({ stripeConfigured: false, sessions: [] });
      }

      try {
        const stripeRes = await fetch(
          'https://api.stripe.com/v1/checkout/sessions?limit=25',
          {
            headers: {
              Authorization: `Bearer ${stripeSecret}`,
            },
          }
        );
        const data: any = await stripeRes.json();
        if (!stripeRes.ok) {
          return res.status(502).json({
            stripeConfigured: true,
            error: data?.error?.message || 'Unable to fetch Stripe sessions.',
            sessions: [],
          });
        }

        const sessions = Array.isArray(data.data)
          ? data.data.map((s: any) => ({
              id: s.id,
              clientName: s.metadata?.clientName || s.customer_details?.name || 'Client',
              clientEmail: s.customer_email || s.customer_details?.email || s.metadata?.clientEmail || '',
              country: s.metadata?.country || s.customer_details?.address?.country || 'Global',
              planId: s.metadata?.planId || 'unknown',
              billingCycle: s.metadata?.billingCycle || 'monthly',
              orderId: s.metadata?.orderId || '',
              amount: typeof s.amount_total === 'number' ? s.amount_total / 100 : 0,
              currency: s.currency ? String(s.currency).toUpperCase() : 'USD',
              paymentStatus: s.payment_status,
              created: s.created ? new Date(s.created * 1000).toISOString() : '',
            }))
          : [];

        return res.json({ stripeConfigured: true, sessions });
      } catch (err: any) {
        return res.status(500).json({ stripeConfigured: true, error: err?.message, sessions: [] });
      }
    }
  );

  // 5b. Paystack: Initialize Hosted Checkout (Protected, Server-Authoritative ZAR Pricing)
  app.post(
    '/api/payments/paystack/initialize',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const paystackCfg = readPaystackConfig();
        const { store, error: storeErr } = getFirebaseAdminPaystackStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }

        const {
          planId,
          billingCycle = 'monthly',
          currency = 'ZAR',
          clientName = '',
          country = 'South Africa',
          orderId,
          preferredMethod,
          originUrl,
        } = req.body || {};

        const safeOrigin = getSafeOrigin(originUrl, req);
        const callbackUrl = `${safeOrigin}/api/payments/paystack/callback`;

        const result = await initializePaystackCheckout({
          input: {
            uid: req.user!.uid,
            email: req.user?.email || '',
            emailVerified: Boolean(req.user?.email_verified),
            clientName: String(clientName || req.user?.name || 'Learner'),
            country: String(country || 'South Africa'),
            planId: String(planId || ''),
            billingCycle: String(billingCycle || ''),
            currency: String(currency || ''),
            existingOrderId: typeof orderId === 'string' ? orderId : undefined,
            preferredMethod: typeof preferredMethod === 'string' ? preferredMethod : undefined,
            callbackUrl,
          },
          config: paystackCfg,
          store,
        });

        return res.json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Could not initialize Paystack checkout.');
      }
    }
  );

  // 5c. Paystack: Hosted Checkout Callback (Runs independent verification before UI redirect)
  app.get('/api/payments/paystack/callback', async (req: Request, res: Response) => {
    const rawRef = String(req.query.reference || req.query.trxref || '').trim();
    const safeOrigin = getSafeOrigin(undefined, req);

    if (!isValidReferenceFormat(rawRef)) {
      return res.redirect(`${safeOrigin}/?checkout=paystack_return&state=invalid_reference`);
    }

    let state = 'pending';
    try {
      const paystackCfg = readPaystackConfig();
      const { store } = getFirebaseAdminPaystackStore();
      if (store && paystackCfg.ready) {
        const result = await verifyAndSettlePaystackTransaction({
          reference: rawRef,
          config: paystackCfg,
          store,
        });
        state = result.verified
          ? 'verified'
          : result.status === 'cancelled'
          ? 'cancelled'
          : result.status === 'pending'
          ? 'pending'
          : 'failed';
      } else {
        state = 'pending';
      }
    } catch {
      state = 'pending';
    }

    return res.redirect(
      `${safeOrigin}/?checkout=paystack_return&reference=${encodeURIComponent(rawRef)}&state=${encodeURIComponent(state)}`
    );
  });

  // 5d. Paystack: Authenticated Transaction Status & Independent Verification
  app.get(
    '/api/payments/paystack/status/:reference',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const reference = String(req.params.reference || '').trim();
        const refreshFromProvider = String(req.query.refresh || 'true').toLowerCase() !== 'false';
        const paystackCfg = readPaystackConfig();
        const { store, error: storeErr } = getFirebaseAdminPaystackStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }

        const result = await getPaystackTransactionStatus({
          reference,
          requesterUid: req.user!.uid,
          isAdmin: isOwnerAdminToken(req.user),
          refreshFromProvider,
          config: paystackCfg,
          store,
        });

        return res.json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Could not retrieve Paystack transaction status.');
      }
    }
  );

  // 5e. Paystack: Owner-Only Transactions Inspector
  app.get(
    '/api/admin/paystack/transactions',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!isOwnerAdminToken(req.user)) {
        return res.status(403).json({ error: 'Administrator access required.' });
      }
      const psCfg = readPaystackConfig();
      try {
        const { store, error: storeErr } = getFirebaseAdminPaystackStore();
        if (!store) {
          return res.status(503).json({
            error: storeErr || 'Database store unavailable.',
            transactions: [],
          });
        }
        const transactions = await store.listPaystackTransactions(150);
        return res.json({
          paystack: {
            enabled: psCfg.enabled,
            configured: psCfg.configured,
            mode: psCfg.mode,
            recurringBillingEnabled: PAYSTACK_RECURRING_POLICY.enabled,
            recurringStatusReason: PAYSTACK_RECURRING_POLICY.reason,
          },
          transactions,
        });
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Failed to load Paystack transactions.');
      }
    }
  );

  // 5f. MTN MoMo Eswatini (Prepared & Disabled Until Onboarding & Settlement Approval)
  app.post(
    '/api/payments/mtn-momo/initialize',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const mtnCfg = readMtnMomoConfig();
        const { store, error: storeErr } = getFirebaseAdminMtnStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }
        const { planId, billingCycle = 'monthly', currency, payerMsisdn, clientName } = req.body || {};
        const result = await initializeMtnMomoPayment({
          input: {
            uid: req.user!.uid,
            email: req.user?.email || '',
            emailVerified: Boolean(req.user?.email_verified),
            clientName: String(clientName || req.user?.name || 'Learner'),
            payerMsisdn: String(payerMsisdn || ''),
            planId: String(planId || ''),
            billingCycle: String(billingCycle || ''),
            currency: String(currency || mtnCfg.currency),
          },
          config: mtnCfg,
          store,
        });
        return res.status(202).json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'MTN MoMo payment initiation failed.');
      }
    }
  );

  app.get(
    '/api/payments/mtn-momo/status/:reference',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const mtnCfg = readMtnMomoConfig();
        const { store, error: storeErr } = getFirebaseAdminMtnStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }
        const result = await verifyMtnMomoTransaction({
          reference: String(req.params.reference || '').trim(),
          config: mtnCfg,
          store,
          requesterUid: req.user!.uid,
          isAdmin: isOwnerAdminToken(req.user),
        });
        return res.json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Failed to verify MTN MoMo transaction status.');
      }
    }
  );

  app.post('/api/payments/mtn-momo/webhook', async (req: Request, res: Response) => {
    try {
      const mtnCfg = readMtnMomoConfig();
      const { store, error: storeErr } = getFirebaseAdminMtnStore();
      if (!store) {
        return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
      }
      const result = await processMtnMomoWebhook({
        payload: (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>,
        config: mtnCfg,
        store,
      });
      return res.status(200).json(result);
    } catch (err) {
      return sendPaystackRouteError(res, err, 'MTN MoMo callback failed.');
    }
  });

  app.get(
    '/api/admin/mtn-momo/transactions',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      if (!isOwnerAdminToken(req.user)) {
        return res.status(403).json({ error: 'Administrator access required.' });
      }
      const mtnStatus = getPaymentProviderRegistry().mtn_momo;
      try {
        const { store, error: storeErr } = getFirebaseAdminMtnStore();
        if (!store) {
          return res.status(503).json({
            error: storeErr || 'Database store unavailable.',
            provider: mtnStatus,
            transactions: [],
          });
        }
        const transactions = await store.listMtnTransactions(100);
        return res.json({ provider: mtnStatus, transactions });
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Failed to load MTN MoMo transactions.');
      }
    }
  );

  // 5g. 7-Day Free Trial Registration (Protected, No Card Collection Required)
  app.post(
    '/api/subscriptions/start-free-trial',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { store, error: storeErr } = getFirebaseAdminFreeTrialStore();
        if (!store) {
          return res.status(503).json({ error: storeErr || 'Database store unavailable.' });
        }
        const {
          planId = 'advanced',
          billingCycle = 'monthly',
          currency = 'ZAR',
          clientName = '',
          country = 'South Africa',
          preferredMethod = 'visa',
          notes = '',
        } = req.body || {};

        const result = await startSevenDayFreeTrial({
          input: {
            uid: req.user!.uid,
            email: req.user?.email || '',
            emailVerified: Boolean(req.user?.email_verified),
            clientName: String(clientName || req.user?.name || 'StudyLock Learner'),
            country: String(country || 'South Africa'),
            planId: String(planId || 'advanced'),
            billingCycle: String(billingCycle || 'monthly'),
            currency: String(currency || 'ZAR'),
            preferredMethod: String(preferredMethod || 'visa'),
            notes: typeof notes === 'string' ? notes : '',
          },
          store,
        });
        return res.json(result);
      } catch (err) {
        return sendPaystackRouteError(res, err, 'Could not activate 7-day free trial.');
      }
    }
  );

  // 6. Contact Inquiry Fallback for Unauthenticated Visitors
  app.post('/api/contact', (req: Request, res: Response) => {
    const { name, email, country, role, message } = req.body || {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 1 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof message !== 'string' ||
      message.trim().length < 3
    ) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }
    const ticketId = `INQ-${Date.now().toString(36).toUpperCase()}`;
    console.info(
      `[ContactInquiry ${ticketId}] From: ${name.trim().slice(0, 80)} <${email.trim().slice(0, 120)}> | Country: ${String(country || 'Global').slice(0, 60)} | Role: ${String(role || 'Student').slice(0, 40)}`
    );
    return res.json({ ok: true, ticketId });
  });

  // 7. Verified Auth Identity Endpoint
  app.get('/api/auth/me', requireFirebaseAuth, (req: AuthenticatedRequest, res: Response) => {
    const u = req.user!;
    res.json({
      authenticated: true,
      uid: u.uid,
      email: u.email || null,
      emailVerified: Boolean(u.email_verified),
      name: u.name || null,
      picture: u.picture || null,
      providerId: u.firebase?.sign_in_provider || 'unknown',
      projectId,
      issuedAt: new Date(u.iat * 1000).toISOString(),
      expiresAt: new Date(u.exp * 1000).toISOString(),
    });
  });

  // 8. Protected AI Tutor Endpoint
  app.post('/api/gemini/tutor', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        message,
        grade = 10,
        subject = 'Mathematics',
        topic = 'General Curriculum',
        mode = 'explain',
      } = req.body;

      if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'A valid message is required.' });
      }

      const ai = getGeminiClient();

      if (!ai) {
        const offlineReplies: Record<string, string> = {
          explain: `**StudyLock Tutor (Offline Mode)**\n\nFor **${subject} (Grade ${grade})** on **${topic}**:\n\n• **Core Concept**: Master foundational definitions, identify governing formulas, and present every algebraic or scientific step clearly.\n• **Exam Standard**: Always state the governing formula, substitute with SI units, and show clear final answers.\n\n*Live Gemini AI responses activate once \`GEMINI_API_KEY\` is configured on the server.*`,
          simplify: `**Simplified Breakdown**:\n\nThink of ${topic} as a balanced system. Break any problem into three steps: 1) Identify what is given, 2) Match the connecting formula, 3) Isolate your target variable.`,
          hint: `**Exam Hint**:\n\nDouble-check unit conversions first, then test whether factoring or isolating the main unknown simplifies the expression in ${subject}.`,
          step_by_step: `**Step-by-Step Method**:\n\n1. List known values and SI units.\n2. State the relevant formula.\n3. Substitute values carefully.\n4. Solve for the unknown step-by-step.\n5. Include correct units and direction where required.`,
        };

        return res.json({
          reply: offlineReplies[mode] || offlineReplies.explain,
          isAiGenerated: false,
        });
      }

      const systemInstruction = `You are the StudyLock AI Study Tutor, an expert high school educator supporting Grades 10–12 learners globally and specializing in South African CAPS / NSC examinations.
The current student is in Grade ${grade}, studying ${subject} (Topic: ${topic}).
Your current tutoring mode is: "${mode}".
- "explain": Teach the concept deeply with clear definitions, examples, and analogies.
- "simplify": Explain in intuitive, simple terms without overwhelming jargon.
- "hint": Do not give away the solution; provide a Socratic clue guiding the student forward.
- "step_by_step": Provide a numbered, educational walk-through showing all mathematical/scientific steps.
- "quiz_me": Ask the student a challenging exam-style question and wait for their answer.
- "check_answer": Evaluate the student's attempt, highlighting what was correct, missing steps, and rubric tips.
- "exam_mode": Give formal exam coaching including mark allocations, common examiner traps, and time management.

Always use clear mathematical notation (e.g. x², √x, ±). Maintain a warm, encouraging academic tone.`;

      const prompt = `Student query: "${message.slice(0, 2000)}"\nMode: ${mode}\nSubject: ${subject} Grade ${grade} - Topic: ${topic}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      res.json({
        reply: response.text || 'I could not generate a response at this moment. Please try again.',
        isAiGenerated: true,
      });
    } catch (error: any) {
      console.error('Gemini Tutor Error:', error);
      res.status(500).json({
        error: 'AI Tutor service encountered an error',
        details: error.message,
      });
    }
  });

  // 9. Protected AI Question Generator Endpoint
  app.post('/api/gemini/generate-questions', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const {
        grade = 10,
        subject = 'Mathematics',
        topic = 'Algebra',
        count = 3,
        difficulty = 'Medium',
      } = req.body;

      const safeCount = Math.min(10, Math.max(1, Number(count) || 3));
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          questions: [
            {
              id: 'gen-' + Date.now(),
              subjectId: String(subject).toLowerCase().slice(0, 4),
              topicId: 'generated-topic',
              grade,
              questionType: 'multiple_choice',
              difficulty,
              marks: 3,
              questionText: `Practice Question (${subject} Grade ${grade} - ${topic}): Solve for x in the equation 2x² - 8x = 0.`,
              options: ['x = 0 or x = 4', 'x = 2 or x = -2', 'x = 4 only', 'x = -4 or x = 0'],
              correctAnswer: 0,
              explanation: 'Factor out 2x: 2x(x - 4) = 0. By the zero product property, 2x = 0 => x = 0, or x - 4 = 0 => x = 4.',
              hints: ['Extract the common factor 2x first.'],
              capsTag: `CAPS ${subject} Grade ${grade}`,
            },
          ],
          isAiGenerated: false,
        });
      }

      const prompt = `Generate ${safeCount} original high school examination questions for Grade ${grade} ${subject} on the topic "${topic}" at "${difficulty}" difficulty level.
Return strictly valid JSON in an array format matching this JSON structure:
[
  {
    "questionText": "Question description...",
    "questionType": "multiple_choice",
    "difficulty": "${difficulty}",
    "marks": 3,
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Detailed explanation showing step-by-step marking rubric...",
    "hints": ["Helpful hint 1"],
    "capsTag": "${subject} Gr ${grade} - ${topic}"
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      let parsed = [];
      try {
        parsed = JSON.parse(response.text || '[]');
      } catch {
        parsed = [];
      }

      res.json({
        questions: parsed,
        isAiGenerated: true,
      });
    } catch (error: any) {
      console.error('Question Generation Error:', error);
      res.status(500).json({ error: 'Failed to generate questions', details: error.message });
    }
  });

  // 10. Protected AI Marking & Feedback Endpoint
  app.post('/api/gemini/mark-answer', requireFirebaseAuth, async (req: AuthenticatedRequest, res: Response) => {
    const {
      questionText,
      studentAnswer,
      modelAnswer,
      totalMarks = 5,
      subject = 'Mathematics',
      grade = 10,
    } = req.body;

    try {
      const ai = getGeminiClient();

      if (!ai) {
        return res.json({
          awardedMarks: Math.min(totalMarks, Math.max(1, Math.round(totalMarks * 0.75))),
          totalMarks,
          feedback: 'Good attempt. You demonstrated understanding of the core concept. Ensure you show all intermediate working steps and write down exact units in final answers.',
          strengths: ['Addressed the main question requirements', 'Correct general approach'],
          improvements: ['Include full mathematical reasoning or scientific units'],
          isAiGenerated: false,
        });
      }

      const prompt = `You are a Grade ${grade} ${subject} examiner.
Evaluate the student's answer against the question and model answer.

Question:
"${String(questionText || '').slice(0, 2000)}"

Model Solution / Marking Guidelines:
"${String(modelAnswer || '').slice(0, 2000)}"

Student's Submitted Answer:
"${String(studentAnswer || '').slice(0, 4000)}"

Total Available Marks: ${totalMarks}

Provide an educational marking assessment in strictly valid JSON:
{
  "awardedMarks": number (between 0 and ${totalMarks}),
  "totalMarks": ${totalMarks},
  "feedback": "Overall constructive feedback explaining the mark...",
  "strengths": ["Point 1", "Point 2"],
  "improvements": ["Point 1", "Point 2"],
  "modelComparison": "Brief explanation of how the student answer compares to the ideal memo solution"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      let evaluation = null;
      try {
        evaluation = JSON.parse(response.text || '{}');
      } catch {
        evaluation = {
          awardedMarks: Math.round(totalMarks / 2),
          totalMarks,
          feedback: response.text,
          strengths: [],
          improvements: [],
        };
      }

      res.json({ ...evaluation, isAiGenerated: true });
    } catch (error: any) {
      console.error('Marking Error, using fallback:', error);
      res.json({
        awardedMarks: Math.min(totalMarks, Math.max(1, Math.round(totalMarks * 0.7))),
        totalMarks,
        feedback: 'Your answer demonstrates understanding of the subject matter. Clearly state each algebraic or scientific step and verify units.',
        strengths: ['Addressed the question prompt', 'Logical progression shown'],
        improvements: ['Elaborate on intermediate reasoning steps and final conclusions'],
        isAiGenerated: false,
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      plugins: [
        {
          name: 'studylock-runtime-firebase-env',
          transformIndexHtml: {
            order: 'pre',
            handler(html: string) {
              return injectRuntimeFirebaseEnvIntoHtml(html);
            },
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    app.use(express.static(distPath, { index: false }));
    app.get('*all', (_req, res) => {
      if (!fs.existsSync(indexHtmlPath)) {
        return res.status(500).send('Production build not found.');
      }
      const html = fs.readFileSync(indexHtmlPath, 'utf-8');
      const injectedHtml = injectRuntimeFirebaseEnvIntoHtml(html);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(injectedHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyLock Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
});
