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

const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '';
const envAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '';
const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '';
const envStorageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '';
const envMessagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '';
const envAppId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '';
const envMeasurementId = import.meta.env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || '';
const envDatabaseId = import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim() || '';

const REQUIRED_ENV_PAIRS: ReadonlyArray<[string, string]> = [
  ['VITE_FIREBASE_API_KEY', envApiKey],
  ['VITE_FIREBASE_AUTH_DOMAIN', envAuthDomain],
  ['VITE_FIREBASE_PROJECT_ID', envProjectId],
  ['VITE_FIREBASE_STORAGE_BUCKET', envStorageBucket],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', envMessagingSenderId],
  ['VITE_FIREBASE_APP_ID', envAppId],
];

export const missingFirebaseEnvVars: string[] = REQUIRED_ENV_PAIRS
  .filter(([, value]) => !value)
  .map(([key]) => key);

export const firebaseConfigError: string | null =
  missingFirebaseEnvVars.length > 0
    ? `Missing required Firebase environment variable(s): ${missingFirebaseEnvVars.join(
        ', '
      )}. Configure them for your StudyLock Firebase project (studylock-aad57).`
    : DISALLOWED_LEGACY_PROJECT_IDS.has(envProjectId)
    ? `Legacy or placeholder Firebase project ID "${envProjectId}" is disabled. Configure VITE_FIREBASE_PROJECT_ID for studylock-aad57.`
    : null;

export const isFirebaseConfigured = firebaseConfigError === null;

if (firebaseConfigError) {
  console.error('[StudyLock Firebase Configuration Error]', firebaseConfigError);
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
      projectId: firebaseProjectId,
      databaseId: firestoreDatabaseId,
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
