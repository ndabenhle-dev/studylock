import {
  collection,
  doc,
  setDoc,
  updateDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  isFirebaseConfigured,
  requireFirebaseServices,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import {
  BillingCycle,
  ContactInquiryRecord,
  PlanId,
  SubscriptionOrder,
} from '../types';

export interface CurrencyMeta {
  code: string;
  symbol: string;
  name: string;
  rateFromUsd: number;
}

export const GLOBAL_CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rateFromUsd: 1 },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', rateFromUsd: 18 },
  { code: 'EUR', symbol: '€', name: 'Euro', rateFromUsd: 0.92 },
  { code: 'GBP', symbol: '£', name: 'British Pound', rateFromUsd: 0.79 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rateFromUsd: 1.52 },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', rateFromUsd: 1.38 },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', rateFromUsd: 1550 },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', rateFromUsd: 130 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rateFromUsd: 84 },
];

export const WORLD_COUNTRIES: string[] = [
  'South Africa',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'Nigeria',
  'Kenya',
  'Namibia',
  'Botswana',
  'Zimbabwe',
  'Ghana',
  'India',
  'Germany',
  'France',
  'Netherlands',
  'Ireland',
  'New Zealand',
  'Singapore',
  'United Arab Emirates',
  'Brazil',
  'Japan',
  'South Korea',
  'Other / International',
];

export const PLAN_USD_CATALOG: Record<
  PlanId,
  { name: string; monthlyUsd: number; annualTotalUsd: number }
> = {
  free: { name: 'Free Starter', monthlyUsd: 0, annualTotalUsd: 0 },
  advanced: { name: 'Advanced Learner', monthlyUsd: 4.99, annualTotalUsd: 46.99 },
  ultimate: { name: 'Ultimate Distinction', monthlyUsd: 8.99, annualTotalUsd: 82.99 },
};

export function detectCurrencyForCountry(country: string): string {
  const c = country.toLowerCase();
  if (c.includes('south africa') || c.includes('namibia') || c.includes('botswana')) return 'ZAR';
  if (c.includes('united kingdom')) return 'GBP';
  if (c.includes('germany') || c.includes('france') || c.includes('netherlands') || c.includes('ireland')) return 'EUR';
  if (c.includes('australia')) return 'AUD';
  if (c.includes('canada')) return 'CAD';
  if (c.includes('nigeria')) return 'NGN';
  if (c.includes('kenya')) return 'KES';
  if (c.includes('india')) return 'INR';
  return 'USD';
}

export function computePlanPrice(
  planId: PlanId,
  billingCycle: BillingCycle,
  currencyCode: string,
  currencies: CurrencyMeta[] = GLOBAL_CURRENCIES
): { currency: string; symbol: string; amount: number; monthlyEquivalent: number } {
  const curr = currencies.find((c) => c.code === currencyCode) || GLOBAL_CURRENCIES[0];
  if (planId === 'free' || billingCycle === 'free') {
    return { currency: curr.code, symbol: curr.symbol, amount: 0, monthlyEquivalent: 0 };
  }

  if (curr.code === 'ZAR') {
    const zarTotal =
      planId === 'advanced'
        ? billingCycle === 'annual'
          ? 828
          : 89
        : billingCycle === 'annual'
        ? 1428
        : 149;
    const zarMonthly =
      billingCycle === 'annual' ? Math.round(zarTotal / 12) : zarTotal;
    return {
      currency: 'ZAR',
      symbol: 'R',
      amount: zarTotal,
      monthlyEquivalent: zarMonthly,
    };
  }

  const plan = PLAN_USD_CATALOG[planId];
  const baseUsd = billingCycle === 'annual' ? plan.annualTotalUsd : plan.monthlyUsd;
  const rawAmount = baseUsd * curr.rateFromUsd;
  const amount = curr.rateFromUsd >= 50 ? Math.round(rawAmount) : Number(rawAmount.toFixed(2));
  const rawMonthly =
    billingCycle === 'annual' ? (plan.annualTotalUsd / 12) * curr.rateFromUsd : amount;
  const monthlyEquivalent =
    curr.rateFromUsd >= 50 ? Math.round(rawMonthly) : Number(rawMonthly.toFixed(2));

  return {
    currency: curr.code,
    symbol: curr.symbol,
    amount,
    monthlyEquivalent,
  };
}

export function formatMoney(amount: number, currencyCode: string): string {
  const curr = GLOBAL_CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = curr?.symbol || `${currencyCode} `;
  if (amount === 0) return `${symbol}0`;
  if (Number.isInteger(amount)) return `${symbol}${amount.toLocaleString()}`;
  return `${symbol}${amount.toFixed(2)}`;
}

async function getBearerHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchPaymentsConfig(): Promise<{
  stripeConfigured: boolean;
  currencies: CurrencyMeta[];
}> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) throw new Error('Config unavailable');
    return await res.json();
  } catch {
    return { stripeConfigured: false, currencies: GLOBAL_CURRENCIES };
  }
}

export async function createSubscriptionOrderInCloud(params: {
  uid: string;
  clientName: string;
  clientEmail: string;
  country: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  currency: string;
  amount: number;
  notes?: string;
}): Promise<SubscriptionOrder> {
  const orderId = `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const paymentReference = `SL-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const planName = PLAN_USD_CATALOG[params.planId].name;
  const paymentStatus = params.planId === 'free' ? 'free_active' : 'awaiting_payment';
  const docPath = `subscriptions/${orderId}`;

  const payload: Record<string, any> = {
    orderId,
    uid: params.uid,
    clientName: params.clientName.trim().slice(0, 120),
    clientEmail: params.clientEmail.trim().slice(0, 200),
    country: params.country.trim().slice(0, 80) || 'Global',
    planId: params.planId,
    planName,
    billingCycle: params.planId === 'free' ? 'free' : params.billingCycle,
    currency: params.currency.toUpperCase().slice(0, 8),
    amount: Math.max(0, Number(params.amount) || 0),
    paymentStatus,
    paymentReference,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.notes && params.notes.trim()) {
    payload.notes = params.notes.trim().slice(0, 500);
  }

  const { db } = requireFirebaseServices();
  try {
    await setDoc(doc(db, 'subscriptions', orderId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }

  return {
    orderId,
    uid: payload.uid,
    clientName: payload.clientName,
    clientEmail: payload.clientEmail,
    country: payload.country,
    planId: params.planId,
    planName,
    billingCycle: payload.billingCycle,
    currency: payload.currency,
    amount: payload.amount,
    paymentStatus,
    paymentReference,
    notes: payload.notes,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function createServerCheckoutSession(params: {
  orderId: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  currency: string;
  clientName: string;
  country: string;
}): Promise<{
  stripeConfigured: boolean;
  checkoutUrl?: string;
  sessionId?: string;
  currency?: string;
  amount?: number;
  message?: string;
}> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/payments/create-checkout-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      ...params,
      originUrl: window.location.origin,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not initialize payment session.');
  }

  if (data.stripeConfigured && data.sessionId) {
    const { db } = requireFirebaseServices();
    try {
      await updateDoc(doc(db, 'subscriptions', params.orderId), {
        paymentStatus: 'checkout_initiated',
        gatewayProvider: 'stripe',
        gatewaySessionId: String(data.sessionId).slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `subscriptions/${params.orderId}`);
    }
  }

  return data;
}

export async function verifyCheckoutReturn(
  sessionId: string,
  orderId?: string | null
): Promise<{ verified: boolean; paymentStatus: string; orderId?: string | null }> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/payments/verify-session', {
    method: 'POST',
    headers,
    body: JSON.stringify({ sessionId }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Unable to verify checkout session.');
  }

  const resolvedOrderId = orderId || data.orderId;
  if (data.verified && resolvedOrderId && auth?.currentUser?.emailVerified) {
    const { db } = requireFirebaseServices();
    try {
      await updateDoc(doc(db, 'subscriptions', resolvedOrderId), {
        paymentStatus: 'gateway_verified',
        gatewayProvider: 'stripe',
        gatewaySessionId: sessionId.slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `subscriptions/${resolvedOrderId}`);
    }
  }

  return data;
}

export async function fetchAllSubscriptionsForAdmin(): Promise<SubscriptionOrder[]> {
  const { db } = requireFirebaseServices();
  const path = 'subscriptions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const formatTs = (v: any) =>
        v instanceof Timestamp ? v.toDate().toISOString() : typeof v === 'string' ? v : new Date().toISOString();
      return {
        orderId: data.orderId || d.id,
        uid: data.uid || '',
        clientName: data.clientName || 'Client',
        clientEmail: data.clientEmail || '',
        country: data.country || 'Global',
        planId: data.planId || 'free',
        planName: data.planName || 'Free Starter',
        billingCycle: data.billingCycle || 'monthly',
        currency: data.currency || 'USD',
        amount: Number(data.amount) || 0,
        paymentStatus: data.paymentStatus || 'awaiting_payment',
        paymentReference: data.paymentReference || '',
        gatewayProvider: data.gatewayProvider,
        gatewaySessionId: data.gatewaySessionId,
        notes: data.notes,
        createdAt: formatTs(data.createdAt),
        updatedAt: formatTs(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateSubscriptionAsAdmin(
  orderId: string,
  targetUid: string,
  planId: PlanId,
  newStatus: 'paid' | 'cancelled'
): Promise<void> {
  const { db } = requireFirebaseServices();
  const orderPath = `subscriptions/${orderId}`;
  try {
    await updateDoc(doc(db, 'subscriptions', orderId), {
      paymentStatus: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, orderPath);
  }

  if (newStatus === 'paid' && targetUid) {
    const userPath = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        subscriptionTier: planId,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }
}

export async function fetchStripeSessionsForAdmin(): Promise<{
  stripeConfigured: boolean;
  sessions: any[];
}> {
  const headers = await getBearerHeaders();
  const res = await fetch('/api/admin/payments', { headers });
  if (!res.ok) {
    return { stripeConfigured: false, sessions: [] };
  }
  return await res.json();
}

export async function submitContactInquiry(params: {
  name: string;
  email: string;
  country: string;
  role: string;
  message: string;
}): Promise<{ ticketId: string; syncedToCloud: boolean }> {
  const user = auth?.currentUser;
  const cleanName = params.name.trim().slice(0, 120);
  const cleanEmail = params.email.trim().slice(0, 200);
  const cleanCountry = params.country.trim().slice(0, 80) || 'Global';
  const cleanRole = params.role.trim().slice(0, 64) || 'Student';
  const cleanMessage = params.message.trim().slice(0, 2000);

  if (isFirebaseConfigured && user && user.emailVerified) {
    const { db } = requireFirebaseServices();
    const inquiryId = `inq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        inquiryId,
        uid: user.uid,
        name: cleanName,
        email: cleanEmail,
        country: cleanCountry,
        role: cleanRole,
        message: cleanMessage,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      return { ticketId: inquiryId, syncedToCloud: true };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
    }
  }

  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: cleanName,
      email: cleanEmail,
      country: cleanCountry,
      role: cleanRole,
      message: cleanMessage,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not submit inquiry.');
  }
  return { ticketId: data.ticketId, syncedToCloud: false };
}

export async function fetchAllInquiriesForAdmin(): Promise<ContactInquiryRecord[]> {
  const { db } = requireFirebaseServices();
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const created =
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : typeof data.createdAt === 'string'
          ? data.createdAt
          : new Date().toISOString();
      return {
        inquiryId: data.inquiryId || d.id,
        uid: data.uid || '',
        name: data.name || '',
        email: data.email || '',
        country: data.country || 'Global',
        role: data.role || 'Student',
        message: data.message || '',
        status: data.status || 'new',
        createdAt: created,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateInquiryStatusAsAdmin(
  inquiryId: string,
  status: 'new' | 'reviewed' | 'resolved'
): Promise<void> {
  const { db } = requireFirebaseServices();
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
