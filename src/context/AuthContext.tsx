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
  db,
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
import { DEMO_STUDENT, DEMO_TEACHER, DEMO_PARENT, DEMO_ADMIN } from '../data/demoData';

const ADMIN_EMAIL = 'benhlemhayise29@gmail.com';

interface AuthContextType {
  currentUser: UserProfile;
  firebaseUser: User | null;
  authReady: boolean;
  currentRole: UserRole;
  isAuthenticated: boolean;
  apiSession: ApiAuthSession | null;
  googleAccessToken: string | null;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'needs_verification' | 'error';
  cloudSyncError: string | null;
  switchRole: (role: UserRole) => void;
  login: (email: string, password?: string) => Promise<void>;
  register: (name: string, email: string, grade?: GradeLevel, password?: string) => Promise<{ needsVerification: boolean }>;
  signInWithPlatform: (platform: AuthPlatformId, grade?: GradeLevel) => Promise<void>;
  connectGmailWithGoogle: () => Promise<string | null>;
  clearGmailSession: () => void;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: {
    grade: GradeLevel;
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
      `${label} sign-in is not enabled yet in Firebase Console. Open Firebase Console -> Authentication -> Sign-in method to enable ${label}.`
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
  return new Error(error?.message || 'Authentication failed. Please try again.');
}

const PLATFORM_LABELS: Record<AuthPlatformId, string> = {
  'google.com': 'Google',
  'github.com': 'GitHub',
  'microsoft.com': 'Microsoft',
  'apple.com': 'Apple',
  'facebook.com': 'Facebook',
  'twitter.com': 'X (Twitter)',
  'yahoo.com': 'Yahoo',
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

  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('studylock_user');
    return saved ? JSON.parse(saved) : DEMO_STUDENT;
  });

  const [previewRole, setPreviewRole] = useState<UserRole | null>(null);

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    const saved = localStorage.getItem('studylock_onboarded');
    return saved ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('studylock_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('studylock_onboarded', JSON.stringify(isOnboarded));
  }, [isOnboarded]);

  const syncUserToFirestore = useCallback(
    async (fbUser: User, overrideGrade?: GradeLevel) => {
      const uid = fbUser.uid;
      const email = clampString(fbUser.email || '', 200);
      const providerId = clampString(fbUser.providerData?.[0]?.providerId || 'password', 64);
      const displayName = clampString(
        fbUser.displayName || (email ? email.split('@')[0] : 'StudyLock Learner'),
        120
      );
      const isBootstrapAdmin = email.toLowerCase() === ADMIN_EMAIL && fbUser.emailVerified;

      // Always reflect authenticated Firebase identity in client state immediately
      const baseProfile: UserProfile = {
        ...DEMO_STUDENT,
        id: uid,
        name: displayName || 'StudyLock Learner',
        email,
        role: isBootstrapAdmin ? 'admin' : 'student',
        avatar: fbUser.photoURL || undefined,
        grade: overrideGrade || currentUser.grade || 10,
        providerId,
        emailVerified: fbUser.emailVerified,
        createdAt: new Date().toISOString(),
      };

      if (!fbUser.emailVerified) {
        setCurrentUser(baseProfile);
        setCloudSyncStatus('needs_verification');
        setCloudSyncError('Verify your email address to sync your profile to Google Cloud Firestore.');
        return;
      }

      setCloudSyncStatus('syncing');
      setCloudSyncError(null);

      const userPath = `users/${uid}`;
      const userRef = doc(db, 'users', uid);

      try {
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          const validGrade: GradeLevel = [10, 11, 12].includes(Number(overrideGrade || pendingGrade))
            ? ((overrideGrade || pendingGrade) as GradeLevel)
            : 10;

          const newDoc: Record<string, any> = {
            uid,
            name: displayName || 'StudyLock Learner',
            email,
            role: isBootstrapAdmin ? 'admin' : 'student',
            providerId,
            grade: validGrade,
            province: 'Gauteng',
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
            grade: validGrade,
            province: 'Gauteng',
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

          setCurrentUser({
            ...DEMO_STUDENT,
            id: uid,
            name: data.name || displayName,
            email: data.email || email,
            role: isBootstrapAdmin ? 'admin' : (data.role as UserRole) || 'student',
            avatar: data.avatar || fbUser.photoURL || undefined,
            grade: ([10, 11, 12].includes(data.grade) ? data.grade : 10) as GradeLevel,
            province: data.province || 'Gauteng',
            enrolledSubjectIds: Array.isArray(data.enrolledSubjectIds)
              ? data.enrolledSubjectIds
              : DEMO_STUDENT.enrolledSubjectIds,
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
    [currentUser.grade, pendingGrade]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setPreviewRole(null);

      if (fbUser) {
        await syncUserToFirestore(fbUser);
        const session = await verifyApiAuthSession();
        setApiSession(session);
      } else {
        clearGoogleAccessToken();
        setGoogleAccessTokenState(null);
        setApiSession(null);
        setCloudSyncStatus('idle');
        setCloudSyncError(null);
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [syncUserToFirestore]);

  const switchRole = (role: UserRole) => {
    if (firebaseUser) {
      setPreviewRole(role);
      return;
    }
    if (role === 'student') setCurrentUser(DEMO_STUDENT);
    else if (role === 'teacher') setCurrentUser(DEMO_TEACHER);
    else if (role === 'parent') setCurrentUser(DEMO_PARENT);
    else if (role === 'admin') setCurrentUser(DEMO_ADMIN);
  };

  const login = async (email: string, password?: string) => {
    if (!password) {
      throw new Error('Password is required to sign in.');
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      throw mapFirebaseAuthError(err, 'Email/Password');
    }
  };

  const register = async (
    name: string,
    email: string,
    grade: GradeLevel = 10,
    password?: string
  ): Promise<{ needsVerification: boolean }> => {
    if (!password || password.length < 6) {
      throw new Error('Please choose a password with at least 6 characters.');
    }
    setPendingGrade(grade);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const cleanName = clampString(name || 'StudyLock Learner', 120);
      await updateFirebaseProfile(cred.user, { displayName: cleanName });
      await sendEmailVerification(cred.user);
      setIsOnboarded(false);
      return { needsVerification: !cred.user.emailVerified };
    } catch (err) {
      throw mapFirebaseAuthError(err, 'Email/Password');
    }
  };

  const signInWithPlatform = async (platform: AuthPlatformId, grade: GradeLevel = 10) => {
    setPendingGrade(grade);
    try {
      const provider = createAuthProvider(platform);
      const result = await signInWithPopup(auth, provider);
      if (platform === 'google.com') {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken || null;
        setGoogleAccessToken(token);
        setGoogleAccessTokenState(token);
      }
      await syncUserToFirestore(result.user, grade);
      const session = await verifyApiAuthSession();
      setApiSession(session);
    } catch (err) {
      throw mapFirebaseAuthError(err, PLATFORM_LABELS[platform]);
    }
  };

  const connectGmailWithGoogle = async (): Promise<string | null> => {
    try {
      const provider = createAuthProvider('google.com');
      const result = await signInWithPopup(auth, provider);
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
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      throw mapFirebaseAuthError(err);
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('No signed-in user found.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setFirebaseUser(refreshed);
    if (refreshed.emailVerified) {
      await syncUserToFirestore(refreshed);
      const session = await verifyApiAuthSession();
      setApiSession(session);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
    clearGoogleAccessToken();
    setGoogleAccessTokenState(null);
    setPreviewRole(null);
    setApiSession(null);
    setCurrentUser(DEMO_STUDENT);
    localStorage.removeItem('studylock_user');
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    setCurrentUser((prev) => ({ ...prev, ...updates }));

    if (firebaseUser && firebaseUser.emailVerified) {
      const userPath = `users/${firebaseUser.uid}`;
      const userRef = doc(db, 'users', firebaseUser.uid);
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
      if (typeof updates.province === 'string' && updates.province.trim()) {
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
    province: string;
    enrolledSubjectIds: string[];
    targetMarks: Record<string, number>;
  }) => {
    await updateProfile({
      grade: data.grade,
      province: data.province,
      enrolledSubjectIds: data.enrolledSubjectIds,
      targetMarks: data.targetMarks,
    });
    setIsOnboarded(true);
  };

  const effectiveRole: UserRole = previewRole || currentUser.role;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        firebaseUser,
        authReady,
        currentRole: effectiveRole,
        isAuthenticated: Boolean(firebaseUser),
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
