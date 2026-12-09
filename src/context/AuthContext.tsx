import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  isFirebaseConfigured,
  firebaseConfigError,
  requireFirebaseServices,
  testConnection,
  isAuthMethodEnabled,
  AUTH_METHODS,
  AuthPlatformId,
  createAuthProvider,
  OperationType,
  handleFirestoreError,
  getGoogleAccessToken,
  setGoogleAccessToken,
  clearGoogleAccessToken,
} from '../firebase';
import { verifyApiAuthSession, ApiAuthSession } from '../services/api';
import { UserProfile, UserRole, GradeLevel } from '../types';
import { GUEST_USER_PROFILE } from '../data/demoData';

const OWNER_ADMIN_EMAIL = 'benhlemhayise29@gmail.com';

interface AuthContextType {
  currentUser: UserProfile;
  firebaseUser: User | null;
  authReady: boolean;
  currentRole: UserRole;
  isAuthenticated: boolean;
  isOwnerAdmin: boolean;
  apiSession: ApiAuthSession | null;
  googleAccessToken: string | null;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'needs_verification' | 'error';
  cloudSyncError: string | null;
  switchRole: (role: UserRole) => void;
  login: (email: string, password?: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    grade?: GradeLevel,
    password?: string,
    country?: string
  ) => Promise<{ needsVerification: boolean; user: User }>;
  signInWithPlatform: (
    platform: AuthPlatformId,
    grade?: GradeLevel,
    country?: string
  ) => Promise<User>;
  connectGmailWithGoogle: () => Promise<string | null>;
  clearGmailSession: () => void;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  refreshProfileFromCloud: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: {
    grade: GradeLevel;
    country: string;
    province: string;
    enrolledSubjectIds: string[];
    targetMarks: Record<string, number>;
  }) => Promise<void>;
  isOnboarded: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function mapFirebaseAuthError(error: any, platformName?: string): Error {
  const code = error?.code || '';
  if (code === 'auth/operation-not-allowed') {
    const label = platformName || 'This sign-in platform';
    return new Error(
      `${label} sign-in is not currently enabled. Please use another supported platform or Email/Password.`
    );
  }
  if (code === 'auth/popup-closed-by-user') {
    return new Error('Sign-in popup was closed before completing authentication.');
  }
  if (code === 'auth/popup-blocked') {
    return new Error('Popup was blocked by your browser. Please allow popups for StudyLock and try again.');
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return new Error(
      'An account already exists with this email using a different sign-in platform. Please sign in with that platform first.'
    );
  }
  if (code === 'auth/email-already-in-use') {
    return new Error('An account with this email already exists. Try signing in instead.');
  }
  if (code === 'auth/weak-password') {
    return new Error('Password must be at least 6 characters long.');
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return new Error('Invalid email or password. Please check your credentials and try again.');
  }
  if (code === 'auth/invalid-email') {
    return new Error('Please enter a valid email address.');
  }
  if (code === 'auth/unauthorized-domain') {
    return new Error(
      'This domain is not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).'
    );
  }
  return new Error(error?.message || 'Authentication failed. Please try again.');
}

const PLATFORM_LABELS: Record<AuthPlatformId, string> = {
  'google.com': 'Google',
  'apple.com': 'Apple',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [apiSession, setApiSession] = useState<ApiAuthSession | null>(null);
  const [googleAccessToken, setGoogleAccessTokenState] = useState<string | null>(() => getGoogleAccessToken());
  const [cloudSyncStatus, setCloudSyncStatus] = useState<
    'idle' | 'syncing' | 'synced' | 'needs_verification' | 'error'
  >('idle');
  const [cloudSyncError, setCloudSyncError] = useState<string | null>(null);
  const [pendingGrade, setPendingGrade] = useState<GradeLevel>(10);
  const [pendingCountry, setPendingCountry] = useState<string>('Global');

  const [currentUser, setCurrentUser] = useState<UserProfile>(GUEST_USER_PROFILE);
  const [previewRole, setPreviewRole] = useState<UserRole | null>(null);

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    const saved = localStorage.getItem('studylock_onboarded');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('studylock_onboarded', JSON.stringify(isOnboarded));
  }, [isOnboarded]);

  const isOwnerAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === OWNER_ADMIN_EMAIL
  );

  const syncUserToFirestore = useCallback(
    async (fbUser: User, overrideGrade?: GradeLevel, overrideCountry?: string) => {
      const uid = fbUser.uid;
      const email = clampString(fbUser.email || '', 200);
      const providerId = clampString(fbUser.providerData?.[0]?.providerId || 'password', 64);
      const displayName = clampString(
        fbUser.displayName || (email ? email.split('@')[0] : 'StudyLock Learner'),
        120
      );
      const isBootstrapAdmin = email.toLowerCase() === OWNER_ADMIN_EMAIL && fbUser.emailVerified;
      const chosenCountry = clampString(overrideCountry || pendingCountry || 'Global', 80) || 'Global';
      const resolvedGrade: GradeLevel = [10, 11, 12].includes(Number(overrideGrade || pendingGrade))
        ? ((overrideGrade || pendingGrade) as GradeLevel)
        : 10;

      const baseProfile: UserProfile = {
        ...GUEST_USER_PROFILE,
        id: uid,
        name: displayName || 'StudyLock Learner',
        email,
        role: isBootstrapAdmin ? 'admin' : 'student',
        avatar: fbUser.photoURL || undefined,
        grade: resolvedGrade,
        country: chosenCountry,
        subscriptionTier: isBootstrapAdmin ? 'ultimate' : 'free',
        providerId,
        emailVerified: fbUser.emailVerified,
        createdAt: new Date().toISOString(),
      };

      if (!fbUser.emailVerified) {
        setCurrentUser(baseProfile);
        setCloudSyncStatus('needs_verification');
        setCloudSyncError('Verify your email address to sync your registration to Google Cloud.');
        return;
      }

      setCloudSyncStatus('syncing');
      setCloudSyncError(null);

      const { db: firestoreDb } = requireFirebaseServices();
      const userPath = `users/${uid}`;
      const userRef = doc(firestoreDb, 'users', uid);

      try {
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          const newDoc: Record<string, any> = {
            uid,
            name: displayName || 'StudyLock Learner',
            email,
            role: isBootstrapAdmin ? 'admin' : 'student',
            providerId,
            grade: resolvedGrade,
            country: chosenCountry.length >= 2 ? chosenCountry : 'Global',
            province: chosenCountry === 'South Africa' ? 'Gauteng' : '',
            subscriptionTier: isBootstrapAdmin ? 'ultimate' : 'free',
            enrolledSubjectIds: ['math', 'lfsc', 'phsc', 'eng', 'lo', 'cat'],
            streakDays: 1,
            totalStudyMinutes: 0,
            points: 100,
            emailVerified: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          if (fbUser.photoURL && fbUser.photoURL.length <= 500) {
            newDoc.avatar = fbUser.photoURL;
          }

          try {
            await setDoc(userRef, newDoc);
          } catch (writeErr) {
            handleFirestoreError(writeErr, OperationType.CREATE, userPath);
          }

          setCurrentUser({
            ...baseProfile,
            grade: resolvedGrade,
            country: newDoc.country,
            province: newDoc.province,
            subscriptionTier: newDoc.subscriptionTier,
            enrolledSubjectIds: newDoc.enrolledSubjectIds,
            streakDays: 1,
            totalStudyMinutes: 0,
            points: 100,
            emailVerified: true,
          });
          setCloudSyncStatus('synced');
        } else {
          const data = snap.data();
          const updateFields: Record<string, any> = {
            emailVerified: true,
            providerId,
            updatedAt: serverTimestamp(),
          };
          if (fbUser.photoURL && fbUser.photoURL.length <= 500 && fbUser.photoURL !== data.avatar) {
            updateFields.avatar = fbUser.photoURL;
          }
          if (overrideCountry && overrideCountry.trim().length >= 2 && overrideCountry !== data.country) {
            updateFields.country = clampString(overrideCountry, 80);
          }

          try {
            await updateDoc(userRef, updateFields);
          } catch (updateErr) {
            handleFirestoreError(updateErr, OperationType.UPDATE, userPath);
          }

          const createdAtStr =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toDate().toISOString()
              : typeof data.createdAt === 'string'
              ? data.createdAt
              : new Date().toISOString();

          const rawExpiresAt =
            typeof data.subscriptionExpiresAt === 'string' && data.subscriptionExpiresAt
              ? data.subscriptionExpiresAt
              : null;
          const expiresMs = rawExpiresAt ? Date.parse(rawExpiresAt) : NaN;
          const isExpired = Number.isFinite(expiresMs) && expiresMs <= Date.now();

          const tier = isBootstrapAdmin
            ? 'ultimate'
            : !isExpired && (data.subscriptionTier === 'ultimate' || data.subscriptionTier === 'advanced')
            ? data.subscriptionTier
            : 'free';

          setCurrentUser({
            ...GUEST_USER_PROFILE,
            id: uid,
            name: data.name || displayName,
            email: data.email || email,
            role: isBootstrapAdmin ? 'admin' : (data.role as UserRole) || 'student',
            avatar: data.avatar || fbUser.photoURL || undefined,
            grade: ([10, 11, 12].includes(data.grade) ? data.grade : 10) as GradeLevel,
            country: updateFields.country || data.country || 'Global',
            province: data.province || '',
            subscriptionTier: tier,
            subscriptionExpiresAt: rawExpiresAt,
            activeOrderId: typeof data.activeOrderId === 'string' ? data.activeOrderId : null,
            enrolledSubjectIds: Array.isArray(data.enrolledSubjectIds)
              ? data.enrolledSubjectIds
              : GUEST_USER_PROFILE.enrolledSubjectIds,
            streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
            totalStudyMinutes: typeof data.totalStudyMinutes === 'number' ? data.totalStudyMinutes : 0,
            points: typeof data.points === 'number' ? data.points : 100,
            providerId: data.providerId || providerId,
            emailVerified: true,
            createdAt: createdAtStr,
          });
          setCloudSyncStatus('synced');
        }
      } catch (err: any) {
        setCloudSyncStatus('error');
        setCloudSyncError(err?.message || 'Failed to sync user to Google Cloud Firestore.');
        console.error('User Firestore sync error:', err);
      }
    },
    [pendingCountry, pendingGrade]
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setFirebaseUser(null);
      setApiSession(null);
      setCurrentUser(GUEST_USER_PROFILE);
      setCloudSyncStatus('error');
      setCloudSyncError(
        firebaseConfigError ||
          'Firebase is not configured. Please set your VITE_FIREBASE_* environment variables.'
      );
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setPreviewRole(null);

      if (fbUser) {
        const conn = await testConnection();
        if (!conn.ok && conn.reason && conn.reason !== 'permission-denied' && conn.reason !== 'unauthenticated') {
          setCloudSyncError(conn.error || 'Unable to verify Firestore connection.');
        }
        await syncUserToFirestore(fbUser);
        const session = await verifyApiAuthSession();
        setApiSession(session);
      } else {
        clearGoogleAccessToken();
        setGoogleAccessTokenState(null);
        setApiSession(null);
        setCurrentUser(GUEST_USER_PROFILE);
        setCloudSyncStatus('idle');
        setCloudSyncError(null);
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [syncUserToFirestore]);

  const switchRole = (role: UserRole) => {
    if (!isOwnerAdmin) return;
    setPreviewRole(role);
  };

  const login = async (email: string, password?: string) => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    if (!password) {
      throw new Error('Password is required to sign in.');
    }
    try {
      await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
    } catch (err) {
      throw mapFirebaseAuthError(err, 'Email/Password');
    }
  };

  const register = async (
    name: string,
    email: string,
    grade: GradeLevel = 10,
    password?: string,
    country: string = 'Global'
  ): Promise<{ needsVerification: boolean; user: User }> => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    if (!password || password.length < 6) {
      throw new Error('Please choose a password with at least 6 characters.');
    }
    setPendingGrade(grade);
    setPendingCountry(country || 'Global');
    try {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
      const cleanName = clampString(name || 'StudyLock Learner', 120);
      await updateFirebaseProfile(cred.user, { displayName: cleanName });
      await sendEmailVerification(cred.user);
      setIsOnboarded(false);
      return { needsVerification: !cred.user.emailVerified, user: cred.user };
    } catch (err) {
      throw mapFirebaseAuthError(err, 'Email/Password');
    }
  };

  const signInWithPlatform = async (
    platform: AuthPlatformId,
    grade: GradeLevel = 10,
    country?: string
  ): Promise<User> => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    if (!isAuthMethodEnabled(platform)) {
      throw new Error(
        AUTH_METHODS[platform]?.reason ||
          `${PLATFORM_LABELS[platform]} sign-in is not currently configured.`
      );
    }
    setPendingGrade(grade);
    if (country) setPendingCountry(country);
    try {
      const provider = createAuthProvider(platform);
      const result = await signInWithPopup(firebaseAuth, provider);
      await syncUserToFirestore(result.user, grade, country);
      const session = await verifyApiAuthSession();
      setApiSession(session);
      return result.user;
    } catch (err) {
      throw mapFirebaseAuthError(err, PLATFORM_LABELS[platform]);
    }
  };

  const connectGmailWithGoogle = async (): Promise<string | null> => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    try {
      const provider = createAuthProvider('google.com', { includeGmailScopes: true });
      const result = await signInWithPopup(firebaseAuth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || null;
      setGoogleAccessToken(token);
      setGoogleAccessTokenState(token);
      await syncUserToFirestore(result.user);
      const session = await verifyApiAuthSession();
      setApiSession(session);
      return token;
    } catch (err) {
      throw mapFirebaseAuthError(err, 'Google');
    }
  };

  const clearGmailSession = () => {
    clearGoogleAccessToken();
    setGoogleAccessTokenState(null);
  };

  const sendPasswordReset = async (email: string) => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  };

  const resendVerificationEmail = async () => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    if (!firebaseAuth.currentUser) throw new Error('No signed-in user found.');
    await sendEmailVerification(firebaseAuth.currentUser);
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    const { auth: firebaseAuth } = requireFirebaseServices();
    if (!firebaseAuth.currentUser) return false;
    await firebaseAuth.currentUser.reload();
    const refreshed = firebaseAuth.currentUser;
    setFirebaseUser(refreshed);
    if (refreshed.emailVerified) {
      await syncUserToFirestore(refreshed);
      const session = await verifyApiAuthSession();
      setApiSession(session);
      return true;
    }
    return false;
  };

  const refreshProfileFromCloud = useCallback(async () => {
    if (auth?.currentUser) {
      await syncUserToFirestore(auth.currentUser);
    }
  }, [syncUserToFirestore]);

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
    clearGoogleAccessToken();
    setGoogleAccessTokenState(null);
    setPreviewRole(null);
    setApiSession(null);
    setCurrentUser(GUEST_USER_PROFILE);
    localStorage.removeItem('studylock_user');
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!firebaseUser) return;
    setCurrentUser((prev) => ({ ...prev, ...updates }));

    if (firebaseUser.emailVerified) {
      const { db: firestoreDb } = requireFirebaseServices();
      const userPath = `users/${firebaseUser.uid}`;
      const userRef = doc(firestoreDb, 'users', firebaseUser.uid);
      const allowedUpdates: Record<string, any> = {
        updatedAt: serverTimestamp(),
      };

      if (typeof updates.name === 'string' && updates.name.trim()) {
        allowedUpdates.name = clampString(updates.name, 120);
      }
      if (typeof updates.avatar === 'string' && updates.avatar.length <= 500) {
        allowedUpdates.avatar = updates.avatar;
      }
      if (updates.grade && [10, 11, 12].includes(updates.grade)) {
        allowedUpdates.grade = updates.grade;
      }
      if (typeof updates.country === 'string' && updates.country.trim().length >= 2) {
        allowedUpdates.country = clampString(updates.country, 80);
      }
      if (typeof updates.province === 'string') {
        allowedUpdates.province = clampString(updates.province, 80);
      }
      if (Array.isArray(updates.enrolledSubjectIds)) {
        allowedUpdates.enrolledSubjectIds = updates.enrolledSubjectIds
          .filter((id) => typeof id === 'string')
          .slice(0, 15);
      }
      if (typeof updates.streakDays === 'number' && updates.streakDays >= 0) {
        allowedUpdates.streakDays = Math.min(3650, Math.round(updates.streakDays));
      }
      if (typeof updates.totalStudyMinutes === 'number' && updates.totalStudyMinutes >= 0) {
        allowedUpdates.totalStudyMinutes = Math.min(1000000, Math.round(updates.totalStudyMinutes));
      }
      if (typeof updates.points === 'number' && updates.points >= 0) {
        allowedUpdates.points = Math.min(10000000, Math.round(updates.points));
      }

      try {
        await updateDoc(userRef, allowedUpdates);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    }
  };

  const completeOnboarding = async (data: {
    grade: GradeLevel;
    country: string;
    province: string;
    enrolledSubjectIds: string[];
    targetMarks: Record<string, number>;
  }) => {
    await updateProfile({
      grade: data.grade,
      country: data.country,
      province: data.province,
      enrolledSubjectIds: data.enrolledSubjectIds,
      targetMarks: data.targetMarks,
    });
    setIsOnboarded(true);
  };

  const effectiveRole: UserRole =
    isOwnerAdmin && previewRole ? previewRole : isOwnerAdmin ? 'admin' : currentUser.role;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        firebaseUser,
        authReady,
        currentRole: effectiveRole,
        isAuthenticated: Boolean(firebaseUser),
        isOwnerAdmin,
        apiSession,
        googleAccessToken,
        cloudSyncStatus,
        cloudSyncError,
        switchRole,
        login,
        register,
        signInWithPlatform,
        connectGmailWithGoogle,
        clearGmailSession,
        sendPasswordReset,
        resendVerificationEmail,
        refreshVerificationStatus,
        refreshProfileFromCloud,
        logout,
        updateProfile,
        completeOnboarding,
        isOnboarded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
