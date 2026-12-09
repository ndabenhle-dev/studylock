import { initializeApp, getApps, getApp, FirebaseApp, FirebaseOptions } from 'firebase/app';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  OAuthProvider,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  doc,
  getDocFromServer,
} from 'firebase/firestore';

const DISALLOWED_LEGACY_PROJECT_IDS = new Set([
  'remixed-project-id',
  'chrome-theater-354813',
]);

type FirebaseEnvKey =
  | 'VITE_FIREBASE_API_KEY'
  | 'VITE_FIREBASE_AUTH_DOMAIN'
  | 'VITE_FIREBASE_PROJECT_ID'
  | 'VITE_FIREBASE_STORAGE_BUCKET'
  | 'VITE_FIREBASE_MESSAGING_SENDER_ID'
  | 'VITE_FIREBASE_APP_ID'
  | 'VITE_FIREBASE_MEASUREMENT_ID'
  | 'VITE_FIREBASE_FIRESTORE_DATABASE_ID';

function readStaticImportMetaEnv(key: FirebaseEnvKey): string | undefined {
  if (typeof import.meta === 'undefined' || !(import.meta as { env?: Record<string, unknown> }).env) {
    return undefined;
  }
  switch (key) {
    case 'VITE_FIREBASE_API_KEY':
      return import.meta.env.VITE_FIREBASE_API_KEY;
    case 'VITE_FIREBASE_AUTH_DOMAIN':
      return import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
    case 'VITE_FIREBASE_PROJECT_ID':
      return import.meta.env.VITE_FIREBASE_PROJECT_ID;
    case 'VITE_FIREBASE_STORAGE_BUCKET':
      return import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
    case 'VITE_FIREBASE_MESSAGING_SENDER_ID':
      return import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
    case 'VITE_FIREBASE_APP_ID':
      return import.meta.env.VITE_FIREBASE_APP_ID;
    case 'VITE_FIREBASE_MEASUREMENT_ID':
      return import.meta.env.VITE_FIREBASE_MEASUREMENT_ID;
    case 'VITE_FIREBASE_FIRESTORE_DATABASE_ID':
      return import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
  }
}

function readFirebaseEnv(key: FirebaseEnvKey): { value: string; source: 'build' | 'runtime' | 'missing' } {
  if (typeof window !== 'undefined') {
    const runtimeVal = window.__STUDYLOCK_FIREBASE_ENV__?.[key]?.trim();
    if (runtimeVal) {
      return { value: runtimeVal, source: 'runtime' };
    }
  }
  const buildVal = readStaticImportMetaEnv(key)?.trim();
  if (buildVal) {
    return { value: buildVal, source: 'build' };
  }
  return { value: '', source: 'missing' };
}

const apiKeyEntry = readFirebaseEnv('VITE_FIREBASE_API_KEY');
const authDomainEntry = readFirebaseEnv('VITE_FIREBASE_AUTH_DOMAIN');
const projectIdEntry = readFirebaseEnv('VITE_FIREBASE_PROJECT_ID');
const storageBucketEntry = readFirebaseEnv('VITE_FIREBASE_STORAGE_BUCKET');
const messagingSenderIdEntry = readFirebaseEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
const appIdEntry = readFirebaseEnv('VITE_FIREBASE_APP_ID');
const measurementIdEntry = readFirebaseEnv('VITE_FIREBASE_MEASUREMENT_ID');
const databaseIdEntry = readFirebaseEnv('VITE_FIREBASE_FIRESTORE_DATABASE_ID');

const envApiKey = apiKeyEntry.value;
const envAuthDomain = authDomainEntry.value;
const envProjectId = projectIdEntry.value;
const envStorageBucket = storageBucketEntry.value;
const envMessagingSenderId = messagingSenderIdEntry.value;
const envAppId = appIdEntry.value;
const envMeasurementId = measurementIdEntry.value;
const envDatabaseId = databaseIdEntry.value;

const REQUIRED_ENV_PAIRS: ReadonlyArray<[FirebaseEnvKey, string, 'build' | 'runtime' | 'missing']> = [
  ['VITE_FIREBASE_API_KEY', envApiKey, apiKeyEntry.source],
  ['VITE_FIREBASE_AUTH_DOMAIN', envAuthDomain, authDomainEntry.source],
  ['VITE_FIREBASE_PROJECT_ID', envProjectId, projectIdEntry.source],
  ['VITE_FIREBASE_STORAGE_BUCKET', envStorageBucket, storageBucketEntry.source],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', envMessagingSenderId, messagingSenderIdEntry.source],
  ['VITE_FIREBASE_APP_ID', envAppId, appIdEntry.source],
];

export const configuredFirebaseEnvVars: string[] = REQUIRED_ENV_PAIRS
  .filter(([, value]) => Boolean(value))
  .map(([key]) => key);

export const missingFirebaseEnvVars: string[] = REQUIRED_ENV_PAIRS
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const firebaseConfigDiagnostic = {
  configured: missingFirebaseEnvVars.length === 0 && !DISALLOWED_LEGACY_PROJECT_IDS.has(envProjectId),
  configuredVarNames: configuredFirebaseEnvVars,
  missingVarNames: missingFirebaseEnvVars,
  optionalVarStatus: {
    VITE_FIREBASE_MEASUREMENT_ID: measurementIdEntry.source !== 'missing' ? 'present' : 'missing',
    VITE_FIREBASE_FIRESTORE_DATABASE_ID: databaseIdEntry.source !== 'missing' ? 'present' : 'default',
  },
  sources: Array.from(
    new Set(REQUIRED_ENV_PAIRS.map(([, , src]) => src).filter((s) => s !== 'missing'))
  ),
};

export const firebaseConfigError: string | null =
  missingFirebaseEnvVars.length > 0
    ? `Missing required Firebase environment variable(s): ${missingFirebaseEnvVars.join(
        ', '
      )}. Set these variables in your hosting environment (build env for static hosting or runtime env for Node/Cloud Run) and redeploy.`
    : DISALLOWED_LEGACY_PROJECT_IDS.has(envProjectId)
    ? 'Legacy or placeholder Firebase project ID is disabled. Set VITE_FIREBASE_PROJECT_ID to your active StudyLock Firebase project.'
    : null;

export const isFirebaseConfigured = firebaseConfigError === null;

if (firebaseConfigError) {
  console.error('[StudyLock Firebase Startup Diagnostic]', {
    status: 'unconfigured',
    missingVarNames: missingFirebaseEnvVars,
    configuredVarNames: configuredFirebaseEnvVars,
  });
} else {
  console.info('[StudyLock Firebase Startup Diagnostic]', {
    status: 'configured',
    configuredVarNames: configuredFirebaseEnvVars,
    missingVarNames: [],
    sources: firebaseConfigDiagnostic.sources,
  });
}

export const firebaseConfig: FirebaseOptions = isFirebaseConfigured
  ? {
      apiKey: envApiKey,
      authDomain: envAuthDomain,
      projectId: envProjectId,
      storageBucket: envStorageBucket,
      messagingSenderId: envMessagingSenderId,
      appId: envAppId,
      ...(envMeasurementId ? { measurementId: envMeasurementId } : {}),
    }
  : {};

export const firebaseProjectId = isFirebaseConfigured ? envProjectId : '';
export const firestoreDatabaseId = isFirebaseConfigured
  ? envDatabaseId || '(default)'
  : '';

const app: FirebaseApp | null = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth: Auth | null = app ? getAuth(app) : null;
export const db: Firestore | null = app
  ? firestoreDatabaseId && firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firestoreDatabaseId)
    : getFirestore(app)
  : null;

export { app };

export function requireFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
} {
  if (!isFirebaseConfigured || !app || !auth || !db) {
    throw new Error(
      firebaseConfigError ||
        'Firebase is not configured. Please check your VITE_FIREBASE_* environment variables.'
    );
  }
  return { app, auth, db };
}

// Google Workspace Gmail OAuth Scopes (synced with set_up_oauth configuration)
export const SCOPES = [
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.addons.current.action.compose',
  'https://www.googleapis.com/auth/gmail.addons.current.message.action',
  'https://www.googleapis.com/auth/gmail.addons.current.message.metadata',
  'https://www.googleapis.com/auth/gmail.addons.current.message.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.insert',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.metadata',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.settings.basic',
  'https://www.googleapis.com/auth/gmail.settings.sharing',
] as const;

// Strictly in-memory OAuth access token cache (never written to localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export function getGoogleAccessToken(): string | null {
  return cachedAccessToken;
}

export function setGoogleAccessToken(token: string | null): void {
  cachedAccessToken = token;
}

export function clearGoogleAccessToken(): void {
  cachedAccessToken = null;
}

export interface ConnectionCheckResult {
  ok: boolean;
  reason?: string;
  error?: string;
}

/**
 * Authenticated Firestore connectivity check.
 * Never performs unauthenticated Firestore queries and never hides permission or config errors.
 */
export async function testConnection(): Promise<ConnectionCheckResult> {
  if (!isFirebaseConfigured || !db || !auth) {
    const errMsg = firebaseConfigError || 'Firebase is not configured.';
    console.error('[StudyLock Firestore] Connection check skipped:', errMsg);
    return { ok: false, reason: 'unconfigured', error: errMsg };
  }

  if (!auth.currentUser) {
    return { ok: false, reason: 'unauthenticated' };
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const errCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || 'unknown')
        : 'unknown';
    const errMessage = error instanceof Error ? error.message : String(error);

    console.error('[StudyLock Firestore] Connection check failed:', {
      code: errCode,
      message: errMessage,
      path: 'test/connection',
      uid: auth.currentUser?.uid || null,
    });

    return { ok: false, reason: errCode, error: errMessage };
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type AuthMethodId = 'password' | 'phone' | 'google.com' | 'apple.com';
export type AuthPlatformId = 'google.com' | 'apple.com';

export interface AuthMethodSpec {
  id: AuthMethodId;
  label: string;
  enabled: boolean;
  reason?: string;
}

/**
 * Modular registry for the 4 intended StudyLock authentication providers.
 * Only providers configured on Firebase project `studylock-aad57`, implemented
 * in the client UI, and verified to work are marked `enabled: true`.
 */
export const AUTH_METHODS: Record<AuthMethodId, AuthMethodSpec> = {
  password: {
    id: 'password',
    label: 'Email & Password',
    enabled: true,
  },
  'google.com': {
    id: 'google.com',
    label: 'Google',
    enabled: true,
  },
  phone: {
    id: 'phone',
    label: 'Phone',
    enabled: false,
    reason: 'Phone SMS sign-in is not yet enabled or implemented for studylock-aad57.',
  },
  'apple.com': {
    id: 'apple.com',
    label: 'Apple',
    enabled: false,
    reason: 'Apple OAuth web code flow is not yet configured in Firebase Console for studylock-aad57.',
  },
};

export function isAuthMethodEnabled(methodId: AuthMethodId): boolean {
  return Boolean(AUTH_METHODS[methodId]?.enabled);
}

export function createAuthProvider(
  platform: AuthPlatformId,
  options?: { includeGmailScopes?: boolean }
) {
  if (!isAuthMethodEnabled(platform)) {
    throw new Error(
      AUTH_METHODS[platform]?.reason ||
        `${platform} sign-in is not currently configured for StudyLock.`
    );
  }

  switch (platform) {
    case 'google.com': {
      const provider = new GoogleAuthProvider();
      if (options?.includeGmailScopes) {
        SCOPES.forEach((scope) => provider.addScope(scope));
      }
      provider.setCustomParameters({ prompt: 'select_account' });
      return provider;
    }
    case 'apple.com': {
      const provider = new OAuthProvider('apple.com');
      provider.addScope('email');
      provider.addScope('name');
      return provider;
    }
  }
}
