/**
 * StudyLock Firestore Security Rules Test Suite (Dirty Dozen Adversarial Payloads)
 * Verifies that all 12 adversarial payloads targeting Identity, Integrity, and State
 * fail with PERMISSION_DENIED under firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: {
    uid: string;
    email: string;
    email_verified: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Another User Path',
    operation: 'create',
    path: '/users/victim_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { uid: 'victim_uid', name: 'Spoof', email: 'attacker@school.co.za', role: 'student' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'UID Mismatch in Payload Body',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { uid: 'other_uid', name: 'Attacker', email: 'attacker@school.co.za', role: 'student' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Self-Assigned Admin Role on Create',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { uid: 'attacker_uid', name: 'Attacker', email: 'attacker@school.co.za', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Role Escalation on Profile Update',
    operation: 'update',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow / Ghost Field Injection',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { uid: 'attacker_uid', name: 'Attacker', email: 'attacker@school.co.za', role: 'student', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Admin Email Spoofing without email_verified',
    operation: 'list',
    path: '/users',
    auth: { uid: 'spoof_uid', email: 'benhlemhayise29@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'PII Blanket Collection Scraping by Non-Admin',
    operation: 'list',
    path: '/users',
    auth: { uid: 'student_uid', email: 'student@school.co.za', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Cross-User PII Get by Non-Admin',
    operation: 'get',
    path: '/users/victim_uid',
    auth: { uid: 'student_uid', email: 'student@school.co.za', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Resource Exhaustion via Oversized Name String',
    operation: 'update',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { name: 'x'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unbounded Array Attack in enrolledSubjectIds',
    operation: 'update',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { enrolledSubjectIds: Array.from({ length: 30 }, (_, i) => `sub_${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated Client Timestamp Forgery',
    operation: 'create',
    path: '/users/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Path Poisoning / Orphaned Activity Record',
    operation: 'create',
    path: '/users/attacker_uid/activity/invalid.id$here',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { uid: 'attacker_uid', activityType: 'quiz', subjectId: 'math' },
    expected: 'PERMISSION_DENIED',
  },
];

export const PAYSTACK_SECURITY_TESTS: DirtyDozenCase[] = [
  {
    id: 101,
    name: 'Client Self-Marking Paystack Order as Paid',
    operation: 'update',
    path: '/subscriptions/ord_paystack_1',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { paymentStatus: 'paid', gatewayProvider: 'paystack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 102,
    name: 'Client Creating Forged gateway_verified Subscription Order',
    operation: 'create',
    path: '/subscriptions/ord_forged_1',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: {
      orderId: 'ord_forged_1',
      uid: 'attacker_uid',
      planId: 'ultimate',
      paymentStatus: 'gateway_verified',
      gatewayProvider: 'paystack',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 103,
    name: 'Client Direct Write to /paystack_transactions',
    operation: 'create',
    path: '/paystack_transactions/SL_PS_FORGED_001',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { reference: 'SL_PS_FORGED_001', uid: 'attacker_uid', status: 'paid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 104,
    name: 'Cross-User Read of /paystack_transactions',
    operation: 'get',
    path: '/paystack_transactions/SL_PS_VICTIM_001',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 105,
    name: 'Client Access to Server-Only /paystack_webhook_events Ledger',
    operation: 'get',
    path: '/paystack_webhook_events/charge_success_SL_PS_1',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 106,
    name: 'Client Direct Write to /mtn_momo_transactions',
    operation: 'create',
    path: '/mtn_momo_transactions/forged-uuid-001',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    payload: { reference: 'forged-uuid-001', uid: 'attacker_uid', status: 'paid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 107,
    name: 'Client Access to Server-Only /mtn_momo_webhook_events Ledger',
    operation: 'get',
    path: '/mtn_momo_webhook_events/mtn_SUCCESSFUL_001',
    auth: { uid: 'attacker_uid', email: 'attacker@school.co.za', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];

