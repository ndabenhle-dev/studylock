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
  db,
  firebaseProjectId,
  firestoreDatabaseId,
  OperationType,
  handleFirestoreError,
} from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import {
  Users,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Cloud,
} from 'lucide-react';
import { GlassyIcon } from '../common/GlassyIcon';

interface RegisteredCloudUser {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  providerId: string;
  grade: number;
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
  'github.com': {
    label: 'GitHub',
    style: 'bg-stone-900 dark:bg-white/15 text-white border-stone-800 dark:border-white/20',
  },
  'microsoft.com': {
    label: 'Microsoft',
    style: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-400/30',
  },
  'apple.com': {
    label: 'Apple',
    style: 'bg-black dark:bg-white/15 text-white border-stone-800 dark:border-white/20',
  },
  'facebook.com': {
    label: 'Facebook',
    style: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-400/30',
  },
  'twitter.com': {
    label: 'X (Twitter)',
    style: 'bg-stone-800 dark:bg-white/15 text-white border-stone-700 dark:border-white/20',
  },
  'yahoo.com': {
    label: 'Yahoo',
    style: 'bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-400/30',
  },
};

export const CloudUsersPanel: React.FC = () => {
  const { firebaseUser, authReady, apiSession, signInWithPlatform } = useAuth();
  const [users, setUsers] = useState<RegisteredCloudUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const isVerifiedAdmin = Boolean(
    authReady &&
      firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email?.toLowerCase() === 'benhlemhayise29@gmail.com'
  );

  const fetchUsers = useCallback(async () => {
    if (!isVerifiedAdmin) return;
    setLoading(true);
    setError(null);
    const path = 'users';
    try {
      const q = query(
        collection(db, path),
        orderBy('createdAt', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(q);
      const loaded: RegisteredCloudUser[] = snapshot.docs.map((d) => {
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
          emailVerified: Boolean(data.emailVerified),
          createdAt: created,
        };
      });
      setUsers(loaded);
    } catch (err: any) {
      setError(err?.message || 'Unable to load users from Google Cloud Firestore.');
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
      fetchUsers();
    }
  }, [isVerifiedAdmin, fetchUsers]);

  const handleRoleChange = async (targetUid: string, newRole: UserRole) => {
    if (!isVerifiedAdmin) return;
    setUpdatingUid(targetUid);
    const docPath = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === targetUid ? { ...u, role: newRole } : u))
      );
    } catch (err: any) {
      setError(err?.message || 'Failed to update user role.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, docPath);
      } catch {
        // Logged
      }
    } finally {
      setUpdatingUid(null);
    }
  };

  const gcpFirestoreUrl = `https://console.cloud.google.com/firestore/databases/${firestoreDatabaseId}/data/panel/users?project=${firebaseProjectId}`;
  const firebaseAuthUsersUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/users`;
  const firebaseProvidersUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/providers`;

  return (
    <div className="space-y-6">
      {/* Google Cloud Links & API Auth Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="ios-glass p-6 rounded-3xl space-y-3">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={Cloud} tone="indigo" size="sm" />
            <h3 className="font-display font-extrabold text-sm text-stone-900 dark:text-white">
              Google Cloud Project & Console Links
            </h3>
          </div>
          <p className="text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
            Every registered user is recorded in Google Cloud Project{' '}
            <code className="px-1.5 py-0.5 bg-stone-100 dark:bg-white/[0.08] rounded font-mono text-stone-800 dark:text-cyan-300">
              {firebaseProjectId}
            </code>{' '}
            across both Authentication and Cloud Firestore.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={gcpFirestoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition-all"
            >
              <span>View Users in Google Cloud Firestore</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={firebaseAuthUsersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-stone-800 dark:text-zinc-200 text-xs font-bold transition-colors"
            >
              <span>View Auth Users</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={firebaseProvidersUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-white dark:bg-white/[0.05] hover:bg-stone-50 dark:hover:bg-white/[0.1] text-stone-700 dark:text-zinc-200 text-xs font-bold transition-colors"
            >
              <span>Enable OAuth Platforms</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="ios-glass p-6 rounded-3xl space-y-3">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={KeyRound} tone="emerald" size="sm" />
            <h3 className="font-display font-extrabold text-sm text-stone-900 dark:text-white">
              Backend API Authentication Status
            </h3>
          </div>
          {apiSession?.authenticated ? (
            <div className="space-y-1.5 text-xs text-stone-600 dark:text-zinc-300">
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Bearer ID Token Verified by Express Server</span>
              </div>
              <p>
                <strong>UID:</strong>{' '}
                <code className="font-mono text-[11px] bg-stone-100 dark:bg-white/[0.08] px-1.5 py-0.5 rounded text-cyan-700 dark:text-cyan-300">
                  {apiSession.uid}
                </code>
              </p>
              <p>
                <strong>Platform:</strong> {apiSession.providerId} • <strong>Email:</strong>{' '}
                {apiSession.email}
              </p>
            </div>
          ) : (
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Sign in with Google or another configured platform to verify your live API Bearer token against{' '}
              <code className="font-mono text-indigo-600 dark:text-cyan-300">/api/auth/me</code>.
            </p>
          )}
        </div>
      </div>

      {/* Live Registered Users Directory */}
      <div className="ios-glass p-6 sm:p-8 rounded-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <GlassyIcon icon={Users} tone="cyan" size="sm" />
            <div>
              <h3 className="font-display font-extrabold text-stone-900 dark:text-white text-sm">
                Registered Users in Google Cloud ({users.length})
              </h3>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Live accounts synced from multi-platform registrations.
              </p>
            </div>
          </div>
          {isVerifiedAdmin && (
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-white/[0.05] hover:bg-stone-100 dark:hover:bg-white/[0.1] text-xs font-bold text-stone-700 dark:text-zinc-200 flex items-center gap-1.5 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh List</span>
            </button>
          )}
        </div>

        {!isVerifiedAdmin ? (
          <div className="p-6 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 font-extrabold text-xs">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                <span>Admin Authentication Required</span>
              </div>
              <p className="text-xs text-indigo-800/80 dark:text-zinc-300">
                Sign in with your verified Google Cloud admin account (
                <strong>benhlemhayise29@gmail.com</strong>) to inspect and manage all registered users.
              </p>
            </div>
            <button
              onClick={() => signInWithPlatform('google.com')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shrink-0 transition-all"
            >
              Sign In as Admin with Google
            </button>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-white/10">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-white/[0.04] text-stone-700 dark:text-zinc-300 font-bold border-b border-stone-200 dark:border-white/10">
                <tr>
                  <th className="p-3">User</th>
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
                    <td colSpan={6} className="p-6 text-center text-stone-500 dark:text-zinc-400">
                      {loading
                        ? 'Loading registered users from Google Cloud Firestore...'
                        : 'No registered users found yet.'}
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
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="p-3 font-bold tabular-nums">Grade {u.grade}</td>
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
                            disabled={updatingUid === u.uid}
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
      </div>
    </div>
  );
};
