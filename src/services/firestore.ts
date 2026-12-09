import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { handleFirestoreError, OperationType, requireFirebaseServices } from '../firebase';
import { BillingCycle, GradeLevel, PlanId, SubscriptionOrder, UserProfile, UserRole } from '../types';
import { GUEST_USER_PROFILE } from '../data/demoData';

export interface UserProfileRecordInput {
  uid: string;
  name: string;
  email: string;
  role?: UserRole;
  providerId?: string;
  grade?: GradeLevel;
  country?: string;
  province?: string;
  subscriptionTier?: PlanId;
  enrolledSubjectIds?: string[];
  avatar?: string;
  emailVerified: boolean;
}

export async function getUserProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  if (!uid) return null;
  const { db } = requireFirebaseServices();
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    const createdAtStr =
      data.createdAt instanceof Timestamp
        ? data.createdAt.toDate().toISOString()
        : typeof data.createdAt === 'string'
        ? data.createdAt
        : new Date().toISOString();

    return {
      ...GUEST_USER_PROFILE,
      id: uid,
      name: data.name || 'StudyLock Learner',
      email: data.email || '',
      role: (data.role as UserRole) || 'student',
      avatar: data.avatar || undefined,
      grade: ([10, 11, 12].includes(data.grade) ? data.grade : 10) as GradeLevel,
      country: data.country || 'Global',
      province: data.province || '',
      subscriptionTier:
        data.subscriptionTier === 'ultimate' || data.subscriptionTier === 'advanced'
          ? data.subscriptionTier
          : 'free',
      enrolledSubjectIds: Array.isArray(data.enrolledSubjectIds)
        ? data.enrolledSubjectIds
        : GUEST_USER_PROFILE.enrolledSubjectIds,
      streakDays: typeof data.streakDays === 'number' ? data.streakDays : 1,
      totalStudyMinutes: typeof data.totalStudyMinutes === 'number' ? data.totalStudyMinutes : 0,
      points: typeof data.points === 'number' ? data.points : 100,
      providerId: data.providerId || 'password',
      emailVerified: Boolean(data.emailVerified),
      createdAt: createdAtStr,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}

export async function saveUserProfileToFirestore(input: UserProfileRecordInput): Promise<void> {
  const { db } = requireFirebaseServices();
  const userPath = `users/${input.uid}`;
  const payload: Record<string, unknown> = {
    uid: input.uid,
    name: input.name.trim().slice(0, 120) || 'StudyLock Learner',
    email: input.email.trim().slice(0, 200),
    role: input.role || 'student',
    providerId: (input.providerId || 'password').trim().slice(0, 64),
    grade: [10, 11, 12].includes(Number(input.grade)) ? Number(input.grade) : 10,
    country: (input.country || 'Global').trim().slice(0, 80) || 'Global',
    province: (input.province || '').trim().slice(0, 80),
    subscriptionTier: input.subscriptionTier || 'free',
    enrolledSubjectIds: (input.enrolledSubjectIds || ['math', 'lfsc', 'phsc', 'eng', 'lo', 'cat']).slice(0, 15),
    streakDays: 1,
    totalStudyMinutes: 0,
    points: 100,
    emailVerified: input.emailVerified,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.avatar && input.avatar.length <= 500) {
    payload.avatar = input.avatar;
  }

  try {
    await setDoc(doc(db, 'users', input.uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }
}

export async function updateUserProfileFields(
  uid: string,
  updates: Record<string, unknown>
): Promise<void> {
  const { db } = requireFirebaseServices();
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function getUserSubscriptionsFromFirestore(uid: string): Promise<SubscriptionOrder[]> {
  if (!uid) return [];
  const { db } = requireFirebaseServices();
  const path = 'subscriptions';
  try {
    const q = query(
      collection(db, path),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const formatTs = (v: unknown) =>
        v instanceof Timestamp ? v.toDate().toISOString() : typeof v === 'string' ? v : new Date().toISOString();
      return {
        orderId: data.orderId || d.id,
        uid: data.uid || uid,
        clientName: data.clientName || 'Client',
        clientEmail: data.clientEmail || '',
        country: data.country || 'Global',
        planId: (data.planId as PlanId) || 'free',
        planName: data.planName || 'Free Starter',
        billingCycle: (data.billingCycle as BillingCycle) || 'free',
        currency: data.currency || 'USD',
        amount: Number(data.amount) || 0,
        paymentStatus: data.paymentStatus || 'awaiting_payment',
        paymentReference: data.paymentReference || '',
        notes: data.notes,
        createdAt: formatTs(data.createdAt),
        updatedAt: formatTs(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
