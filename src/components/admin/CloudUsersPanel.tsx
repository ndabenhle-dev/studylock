import React, { useState, useEffect, useCallback } from 'react';
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  doc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  firebaseProjectId,
  firestoreDatabaseId,
  requireFirebaseServices,
  OperationType,
  handleFirestoreError,
} from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import {
  ContactInquiryRecord,
  PaymentsConfigResponse,
  PaystackTransactionRecord,
  PlanId,
  SubscriptionOrder,
  UserRole,
} from '../../types';
import {
  fetchAllInquiriesForAdmin,
  fetchAllSubscriptionsForAdmin,
  fetchPaystackTransactionStatus,
  fetchPaystackTransactionsForAdmin,
  fetchStripeSessionsForAdmin,
  formatMoney,
  updateInquiryStatusAsAdmin,
  updateSubscriptionAsAdmin,
} from '../../services/payments';
import {
  Users,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Cloud,
  CreditCard,
  MessageSquare,
  Globe,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';

interface RegisteredCloudUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  providerId: string;
  grade: number;
  country: string;
  subscriptionTier: PlanId;
  emailVerified: boolean;
  createdAt: string;
}

const PROVIDER_BADGE: Record<string, { label: string; style: string }> = {
  'google.com': {
    label: 'Google',
    style: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-400/30',
  },
  password: {
    label: 'Email / Password',
    style: 'bg-stone-100 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-white/15',
  },
  phone: {
    label: 'Phone',
    style: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-400/30',
  },
  'apple.com': {
    label: 'Apple',
    style: 'bg-black dark:bg-white/15 text-white border-stone-800 dark:border-white/20',
  },
};

const PAYMENT_STATUS_STYLE: Record<string, string> = {
  paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  trial_active: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  gateway_verified: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
  checkout_initiated: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  awaiting_payment: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  free_active: 'bg-stone-200/70 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300 border-stone-300 dark:border-white/15',
  failed: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  refunded: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
  amount_mismatch: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  currency_mismatch: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  cancelled: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

export const CloudUsersPanel: React.FC = () => {
  const { authReady, isOwnerAdmin, apiSession, signInWithPlatform } = useAuth();
  const [subTab, setSubTab] = useState<'users' | 'payments' | 'inquiries'>('users');

  const [users, setUsers] = useState<RegisteredCloudUser[]>([]);
  const [orders, setOrders] = useState<SubscriptionOrder[]>([]);
  const [stripeData, setStripeData] = useState<{ stripeConfigured: boolean; sessions: any[] }>({
    stripeConfigured: false,
    sessions: [],
  });
  const [paystackAdminData, setPaystackAdminData] = useState<{
    paystack: PaymentsConfigResponse['paystack'] | null;
    transactions: PaystackTransactionRecord[];
    error?: string;
  }>({
    paystack: null,
    transactions: [],
  });
  const [inquiries, setInquiries] = useState<ContactInquiryRecord[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isVerifiedAdmin = Boolean(authReady && isOwnerAdmin);

  const fetchAllCloudData = useCallback(async () => {
    if (!isVerifiedAdmin) return;
    setLoading(true);
    setError(null);
    const path = 'users';
    try {
      const { db } = requireFirebaseServices();
      const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
      const [snapshot, loadedOrders, loadedStripe, loadedPaystack, loadedInquiries] = await Promise.all([
        getDocs(q),
        fetchAllSubscriptionsForAdmin().catch(() => []),
        fetchStripeSessionsForAdmin().catch(() => ({ stripeConfigured: false, sessions: [] })),
        fetchPaystackTransactionsForAdmin(),
        fetchAllInquiriesForAdmin().catch(() => []),
      ]);

      const loadedUsers: RegisteredCloudUser[] = snapshot.docs.map((d) => {
        const data = d.data();
        const created =
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toLocaleString()
            : typeof data.createdAt === 'string'
            ? data.createdAt
            : 'Just now';
        return {
          uid: data.uid || d.id,
          name: data.name || 'Unnamed User',
          email: data.email || '',
          role: (data.role as UserRole) || 'student',
          providerId: data.providerId || 'password',
          grade: Number(data.grade) || 10,
          country: data.country || 'Global',
          subscriptionTier: (data.subscriptionTier as PlanId) || 'free',
          emailVerified: Boolean(data.emailVerified),
          createdAt: created,
        };
      });

      setUsers(loadedUsers);
      setOrders(loadedOrders);
      setStripeData(loadedStripe);
      setPaystackAdminData(loadedPaystack);
      setInquiries(loadedInquiries);
    } catch (err: any) {
      setError(err?.message || 'Unable to load records from Google Cloud Firestore.');
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setLoading(false);
    }
  }, [isVerifiedAdmin]);

  useEffect(() => {
    if (isVerifiedAdmin) {
      fetchAllCloudData();
    }
  }, [isVerifiedAdmin, fetchAllCloudData]);

  const handleRoleChange = async (targetUid: string, newRole: UserRole) => {
    if (!isVerifiedAdmin) return;
    setUpdatingId(targetUid);
    const docPath = `users/${targetUid}`;
    try {
      const { db } = requireFirebaseServices();
      await updateDoc(doc(db, 'users', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u)));
    } catch (err: any) {
      setError(err?.message || 'Failed to update user role.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      } catch {
        // Logged
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOrderAction = async (
    order: SubscriptionOrder,
    newStatus: 'paid' | 'cancelled'
  ) => {
    if (!isVerifiedAdmin) return;
    setUpdatingId(order.orderId);
    setError(null);
    try {
      await updateSubscriptionAsAdmin(
        order.orderId,
        order.uid,
        order.planId,
        newStatus,
        order.gatewayProvider
      );
      setOrders((prev) =>
        prev.map((o) => (o.orderId === order.orderId ? { ...o, paymentStatus: newStatus } : o))
      );
      if (newStatus === 'paid') {
        setUsers((prev) =>
          prev.map((u) => (u.uid === order.uid ? { ...u, subscriptionTier: order.planId } : u))
        );
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update subscription status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVerifyPaystackTx = async (reference: string) => {
    if (!isVerifiedAdmin) return;
    setUpdatingId(reference);
    setError(null);
    try {
      await fetchPaystackTransactionStatus(reference, true);
      await fetchAllCloudData();
    } catch (err: any) {
      setError(err?.message || 'Failed to verify transaction with Paystack.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInquiryStatusChange = async (
    inquiryId: string,
    status: 'new' | 'reviewed' | 'resolved'
  ) => {
    if (!isVerifiedAdmin) return;
    setUpdatingId(inquiryId);
    try {
      await updateInquiryStatusAsAdmin(inquiryId, status);
      setInquiries((prev) =>
        prev.map((inq) => (inq.inquiryId === inquiryId ? { ...inq, status } : inq))
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to update inquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const gcpUsersUrl = `https://console.cloud.google.com/firestore/databases/${firestoreDatabaseId}/data/panel/users?project=${firebaseProjectId}`;
  const gcpOrdersUrl = `https://console.cloud.google.com/firestore/databases/${firestoreDatabaseId}/data/panel/subscriptions?project=${firebaseProjectId}`;
  const gcpInquiriesUrl = `https://console.cloud.google.com/firestore/databases/${firestoreDatabaseId}/data/panel/inquiries?project=${firebaseProjectId}`;
  const gcpBillingUrl = `https://console.cloud.google.com/billing/linkedaccount?project=${firebaseProjectId}`;
  const gcpCloudRunUrl = `https://console.cloud.google.com/run?project=${firebaseProjectId}`;
  const firebaseAuthUsersUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/users`;

  const paidOrdersCount = orders.filter(
    (o) => o.paymentStatus === 'paid' || o.paymentStatus === 'gateway_verified'
  ).length;
  const pendingOrdersCount = orders.filter(
    (o) => o.paymentStatus === 'awaiting_payment' || o.paymentStatus === 'checkout_initiated'
  ).length;

  return (
    <div className="space-y-6">
      {/* Owner-Only Google Cloud Links & API Auth Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="ios-glass p-6 rounded-3xl space-y-3">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={Cloud} tone="indigo" size="sm" />
            <h3 className="font-display font-extrabold text-sm text-stone-900 dark:text-white">
              Google Cloud Project & Console Links
            </h3>
          </div>
          <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
            Client registrations, payments, and inquiries sync directly to Google Cloud Project{' '}
            <code className="px-1.5 py-0.5 bg-stone-100 dark:bg-white/[0.08] rounded font-mono text-stone-800 dark:text-cyan-300">
              {firebaseProjectId}
            </code>
            .
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={gcpUsersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition-all"
            >
              <span>Firestore Users</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={gcpOrdersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] text-stone-800 dark:text-zinc-200 text-xs font-bold"
            >
              <span>Subscriptions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={gcpInquiriesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] text-stone-800 dark:text-zinc-200 text-xs font-bold"
            >
              <span>Inquiries</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={firebaseAuthUsersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-stone-700 dark:text-zinc-200 text-xs font-bold"
            >
              <span>Auth Users</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={gcpBillingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-stone-700 dark:text-zinc-200 text-xs font-bold"
            >
              <span>GCP Billing</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={gcpCloudRunUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-white/[0.05] text-stone-700 dark:text-zinc-200 text-xs font-bold"
            >
              <span>Cloud Run</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="ios-glass p-6 rounded-3xl space-y-3">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={KeyRound} tone="emerald" size="sm" />
            <h3 className="font-display font-extrabold text-sm text-stone-900 dark:text-white">
              Owner API & Payment Gateway Status
            </h3>
          </div>
          {apiSession?.authenticated ? (
            <div className="space-y-1.5 text-xs text-stone-600 dark:text-zinc-300">
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Owner Bearer Token Verified (GCP Project: {firebaseProjectId})</span>
              </div>
              <p>
                <strong>Admin Email:</strong> {apiSession.email}
              </p>
              <p>
                <strong>Paystack South Africa (ZAR):</strong>{' '}
                {paystackAdminData.paystack?.enabled ? (
                  <span className="text-emerald-600 dark:text-emerald-300 font-bold">
                    Enabled ({paystackAdminData.paystack.mode} mode · Recurring Disabled)
                  </span>
                ) : (
                  <span className="text-amber-600 dark:text-amber-300 font-bold">
                    Disabled in Development ({paystackAdminData.paystack?.mode || 'test'} mode · Recurring Disabled)
                  </span>
                )}
              </p>
              <p>
                <strong>MTN MoMo Eswatini:</strong>{' '}
                <span className="text-stone-500 dark:text-zinc-400 font-bold">
                  Disabled (Pending onboarding, approval &amp; SA settlement check)
                </span>
              </p>
              <p>
                <strong>Manual & Stripe Intake:</strong>{' '}
                {stripeData.stripeConfigured ? (
                  <span className="text-emerald-600 dark:text-emerald-300 font-bold">Cloud Firestore + Stripe Active</span>
                ) : (
                  <span className="text-cyan-600 dark:text-cyan-300 font-bold">
                    Cloud Firestore Intake Active
                  </span>
                )}
              </p>
            </div>
          ) : (
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Sign in with your verified owner Google account to inspect API session status.
            </p>
          )}
        </div>
      </div>

      {/* Directory & Payments Container */}
      <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSubTab('users')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                subTab === 'users'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                  : 'bg-stone-100 dark:bg-white/[0.05] text-stone-700 dark:text-zinc-300'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Clients & Users ({users.length})</span>
            </button>

            <button
              onClick={() => setSubTab('payments')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                subTab === 'payments'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                  : 'bg-stone-100 dark:bg-white/[0.05] text-stone-700 dark:text-zinc-300'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Payments & Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setSubTab('inquiries')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
                subTab === 'inquiries'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                  : 'bg-stone-100 dark:bg-white/[0.05] text-stone-700 dark:text-zinc-300'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Support Inquiries ({inquiries.length})</span>
            </button>
          </div>

          {isVerifiedAdmin && (
            <button
              onClick={fetchAllCloudData}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-xs font-bold text-stone-700 dark:text-zinc-200 flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Cloud</span>
            </button>
          )}
        </div>

        {!isVerifiedAdmin ? (
          <div className="p-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-extrabold text-xs">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                <span>Owner Authentication Required</span>
              </div>
              <p className="text-xs text-indigo-800/80 dark:text-zinc-300">
                Sign in with <strong>benhlemhayise29@gmail.com</strong> to view registered clients, payments, and inquiries.
              </p>
            </div>
            <button
              onClick={() => signInWithPlatform('google.com')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shrink-0"
            >
              Sign In as Owner with Google
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* SUB-TAB 1: CLIENTS & USERS */}
            {subTab === 'users' && (
              <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                    <tr>
                      <th className="p-3">Client / User</th>
                      <th className="p-3">Country</th>
                      <th className="p-3">Plan Tier</th>
                      <th className="p-3">Platform</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Verified</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Registered</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-6 text-center text-stone-500 dark:text-zinc-400">
                          {loading ? 'Loading registered users from Google Cloud Firestore...' : 'No registered users found yet.'}
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => {
                        const badge = PROVIDER_BADGE[u.providerId] || {
                          label: u.providerId,
                          style: 'bg-stone-100 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-white/15',
                        };
                        return (
                          <tr key={u.uid} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04] transition-colors">
                            <td className="p-3">
                              <div className="font-bold text-stone-900 dark:text-white">{u.name}</div>
                              <div className="text-[11px] text-stone-500 dark:text-zinc-400">{u.email}</div>
                              <div className="text-[10px] font-mono text-stone-400 dark:text-zinc-500">{u.uid}</div>
                            </td>
                            <td className="p-3">
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <Globe className="w-3 h-3 text-cyan-500" />
                                {u.country}
                              </span>
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                  u.subscriptionTier === 'ultimate'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                    : u.subscriptionTier === 'advanced'
                                    ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                    : 'bg-stone-200/70 dark:bg-white/[0.08] text-stone-700 dark:text-zinc-300'
                                }`}
                              >
                                {u.subscriptionTier}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.style}`}>
                                {badge.label}
                              </span>
                            </td>
                            <td className="p-3 font-bold tabular-nums">Gr {u.grade}</td>
                            <td className="p-3">
                              {u.emailVerified ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-200/70 dark:border-emerald-400/30">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Verified</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 rounded-lg border border-amber-200/70 dark:border-amber-400/30">
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="p-3">
                              <select
                                value={u.role}
                                disabled={updatingId === u.uid}
                                onChange={(e) => handleRoleChange(u.uid, e.target.value as UserRole)}
                                className="text-xs font-bold px-2.5 py-1 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                              >
                                <option value="student">student</option>
                                <option value="teacher">teacher</option>
                                <option value="parent">parent</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                            <td className="p-3 text-[11px] text-stone-500 dark:text-zinc-400">{u.createdAt}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* SUB-TAB 2: PAYMENTS & SUBSCRIPTION ORDERS */}
            {subTab === 'payments' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10">
                    <p className="text-[10px] font-bold uppercase text-stone-500 dark:text-zinc-400">
                      Total Client Registrations
                    </p>
                    <p className="font-mono text-xl font-black text-stone-900 dark:text-white mt-0.5">
                      {orders.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                    <p className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                      Confirmed / Paid Orders
                    </p>
                    <p className="font-mono text-xl font-black text-emerald-700 dark:text-emerald-300 mt-0.5">
                      {paidOrdersCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25">
                    <p className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                      Pending Activation
                    </p>
                    <p className="font-mono text-xl font-black text-amber-700 dark:text-amber-300 mt-0.5">
                      {pendingOrdersCount}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                      <tr>
                        <th className="p-3">Client Name & Email</th>
                        <th className="p-3">Country</th>
                        <th className="p-3">Plan & Cycle</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Reference</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Owner Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-6 text-center text-stone-500 dark:text-zinc-400">
                            {loading ? 'Loading client orders...' : 'No subscription orders submitted yet.'}
                          </td>
                        </tr>
                      ) : (
                        orders.map((o) => (
                          <tr key={o.orderId} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                            <td className="p-3">
                              <div className="font-bold text-stone-900 dark:text-white">{o.clientName}</div>
                              <div className="text-[11px] text-stone-500 dark:text-zinc-400">{o.clientEmail}</div>
                              {o.notes && (
                                <div className="text-[10px] text-indigo-600 dark:text-cyan-300 mt-0.5">
                                  Note: {o.notes}
                                </div>
                              )}
                            </td>
                            <td className="p-3 font-semibold">{o.country}</td>
                            <td className="p-3">
                              <div className="font-bold">{o.planName}</div>
                              <div className="text-[10px] text-stone-500 dark:text-zinc-400 capitalize">
                                {o.billingCycle}
                              </div>
                            </td>
                            <td className="p-3 font-mono font-black text-stone-900 dark:text-white">
                              {formatMoney(o.amount, o.currency)}{' '}
                              <span className="text-[10px] font-normal text-stone-500">{o.currency}</span>
                            </td>
                            <td className="p-3 font-mono text-[11px]">{o.paymentReference}</td>
                            <td className="p-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                                  PAYMENT_STATUS_STYLE[o.paymentStatus] || PAYMENT_STATUS_STYLE.awaiting_payment
                                }`}
                              >
                                {o.paymentStatus}
                              </span>
                            </td>
                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {o.gatewayProvider === 'paystack' || o.gatewayProvider === 'mtn_momo' ? (
                                    <span className="px-2 py-1 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-cyan-300 text-[10px] font-bold">
                                      Server-Verified ({o.gatewayProvider})
                                    </span>
                                  ) : o.gatewayProvider === 'free_trial' ? (
                                    <span className="px-2 py-1 rounded-lg bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">
                                      7-Day Trial ({o.gatewaySessionId || 'card'})
                                    </span>
                                  ) : (
                                    o.paymentStatus !== 'paid' &&
                                    o.paymentStatus !== 'free_active' &&
                                    o.paymentStatus !== 'trial_active' &&
                                    o.paymentStatus !== 'cancelled' && (
                                      <button
                                        disabled={updatingId === o.orderId}
                                        onClick={() => handleOrderAction(o, 'paid')}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold disabled:opacity-50"
                                      >
                                        Mark Paid & Activate
                                      </button>
                                    )
                                  )}
                                  {o.paymentStatus !== 'cancelled' && o.paymentStatus !== 'paid' && (
                                    <button
                                      disabled={updatingId === o.orderId}
                                      onClick={() => handleOrderAction(o, 'cancelled')}
                                      className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-white/15 text-stone-600 dark:text-zinc-300 hover:text-rose-500 text-[11px] font-bold disabled:opacity-50"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Paystack Transactions Ledger */}
                  <div className="pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display font-bold text-xs text-stone-900 dark:text-white">
                          Paystack Transactions Ledger ({paystackAdminData.transactions.length})
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                          South Africa · ZAR One-Time Checkout · Mode:{' '}
                          <strong className="uppercase">{paystackAdminData.paystack?.mode || 'test'}</strong> ·{' '}
                          {paystackAdminData.paystack?.enabled ? 'Enabled' : 'Disabled (Development)'}
                        </p>
                      </div>
                    </div>

                    {paystackAdminData.error && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-200 text-xs">
                        {paystackAdminData.error}
                      </div>
                    )}

                    <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                          <tr>
                            <th className="p-3">Reference</th>
                            <th className="p-3">Customer Account</th>
                            <th className="p-3">Plan</th>
                            <th className="p-3">Amount</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Gateway</th>
                            <th className="p-3">Refund</th>
                            <th className="p-3">Date</th>
                            <th className="p-3 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200">
                          {paystackAdminData.transactions.length === 0 ? (
                            <tr>
                              <td colSpan={9} className="p-6 text-center text-stone-500 dark:text-zinc-400">
                                No Paystack checkout transactions recorded yet.
                              </td>
                            </tr>
                          ) : (
                            paystackAdminData.transactions.map((tx) => (
                              <tr key={tx.reference} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                                <td className="p-3 font-mono text-[11px]">{tx.reference}</td>
                                <td className="p-3">
                                  <div className="font-bold text-stone-900 dark:text-white">{tx.clientName}</div>
                                  <div className="text-[11px] text-stone-500 dark:text-zinc-400">{tx.customerEmail}</div>
                                </td>
                                <td className="p-3">
                                  <div className="font-bold">{tx.planName}</div>
                                  <div className="text-[10px] text-stone-500 dark:text-zinc-400 capitalize">
                                    {tx.billingCycle}
                                  </div>
                                </td>
                                <td className="p-3 font-mono font-black">
                                  {formatMoney(tx.amount, tx.currency)}{' '}
                                  <span className="text-[10px] font-normal text-stone-500">{tx.currency}</span>
                                </td>
                                <td className="p-3">
                                  <span
                                    className={`inline-flex px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                                      PAYMENT_STATUS_STYLE[tx.status] || PAYMENT_STATUS_STYLE.pending
                                    }`}
                                  >
                                    {tx.status}
                                  </span>
                                </td>
                                <td className="p-3 text-[11px] uppercase font-mono">
                                  {tx.gateway} ({tx.mode})
                                </td>
                                <td className="p-3 text-[11px] capitalize">{tx.refundStatus}</td>
                                <td className="p-3 text-[11px] text-stone-500 dark:text-zinc-400">
                                  {new Date(tx.paidAt || tx.createdAt).toLocaleString()}
                                </td>
                                <td className="p-3 text-right">
                                  {(tx.status === 'pending' || tx.status === 'checkout_initiated') && (
                                    <button
                                      type="button"
                                      disabled={updatingId === tx.reference}
                                      onClick={() => handleVerifyPaystackTx(tx.reference)}
                                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold disabled:opacity-50"
                                    >
                                      Verify Status
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {stripeData.stripeConfigured && stripeData.sessions.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <h4 className="font-display font-bold text-xs text-stone-900 dark:text-white">
                        Live Stripe Checkout Sessions ({stripeData.sessions.length})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {stripeData.sessions.slice(0, 6).map((s: any) => (
                          <div
                            key={s.id}
                            className="p-3 rounded-xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/10 flex items-center justify-between"
                          >
                            <div>
                              <p className="font-bold text-stone-900 dark:text-white">
                                {s.customerEmail || 'Stripe Client'}
                              </p>
                              <p className="text-[10px] font-mono text-stone-500">{s.id}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-mono font-bold">
                                {formatMoney((s.amountTotal || 0) / 100, s.currency || 'USD')}
                              </p>
                              <span className="text-[10px] uppercase font-bold text-emerald-500">
                                {s.paymentStatus}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* SUB-TAB 3: SUPPORT INQUIRIES */}
            {subTab === 'inquiries' && (
              <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                    <tr>
                      <th className="p-3">Client</th>
                      <th className="p-3">Country & Role</th>
                      <th className="p-3">Message</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 dark:divide-white/[0.07] text-stone-800 dark:text-zinc-200">
                    {inquiries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-stone-500 dark:text-zinc-400">
                          {loading ? 'Loading inquiries...' : 'No contact inquiries recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      inquiries.map((inq) => (
                        <tr key={inq.inquiryId} className="hover:bg-stone-50/80 dark:hover:bg-white/[0.04]">
                          <td className="p-3">
                            <div className="font-bold text-stone-900 dark:text-white">{inq.name}</div>
                            <div className="text-[11px] text-stone-500 dark:text-zinc-400">{inq.email}</div>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold">{inq.country}</div>
                            <div className="text-[10px] text-stone-500 dark:text-zinc-400">{inq.role}</div>
                          </td>
                          <td className="p-3 max-w-md whitespace-pre-wrap text-stone-700 dark:text-zinc-300">
                            {inq.message}
                          </td>
                          <td className="p-3">
                            <select
                              value={inq.status}
                              disabled={updatingId === inq.inquiryId}
                              onChange={(e) =>
                                handleInquiryStatusChange(
                                  inq.inquiryId,
                                  e.target.value as 'new' | 'reviewed' | 'resolved'
                                )
                              }
                              className="text-xs font-bold px-2.5 py-1 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-[#0F121D] text-stone-900 dark:text-white"
                            >
                              <option value="new">new</option>
                              <option value="reviewed">reviewed</option>
                              <option value="resolved">resolved</option>
                            </select>
                          </td>
                          <td className="p-3 text-[11px] text-stone-500 dark:text-zinc-400">
                            {new Date(inq.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
