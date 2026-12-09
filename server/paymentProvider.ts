import {
  PAYSTACK_RECURRING_POLICY,
  PAYSTACK_SUPPORTED_CURRENCIES,
  readPaystackConfig,
} from './paystack';
import { MTN_MOMO_RECURRING_POLICY, readMtnMomoConfig } from './mtnMomo';

export type PaymentProviderId = 'paystack' | 'mtn_momo';

export interface PaymentProviderPublicStatus {
  id: PaymentProviderId;
  displayName: string;
  market: string;
  enabled: boolean;
  configured: boolean;
  verified: boolean;
  ready: boolean;
  mode: 'test' | 'live';
  supportedCurrencies: string[];
  checkoutType: 'hosted_redirect' | 'mobile_wallet_push';
  recurringBillingEnabled: boolean;
  recurringStatusReason: string;
  settlementPolicy: string;
  hostedMethodsNotice: string;
  merchantApprovedMethods: string[];
  configError: string | null;
}

export interface PaymentProviderAdapter {
  readonly id: PaymentProviderId;
  getPublicStatus(): PaymentProviderPublicStatus;
}

export function createPaystackProviderAdapter(
  env: Record<string, string | undefined> = process.env
): PaymentProviderAdapter {
  const cfg = readPaystackConfig(env);
  return {
    id: 'paystack',
    getPublicStatus(): PaymentProviderPublicStatus {
      return {
        id: 'paystack',
        displayName: 'Paystack South Africa',
        market: 'South Africa',
        enabled: cfg.enabled,
        configured: cfg.configured,
        verified: cfg.ready,
        ready: cfg.ready,
        mode: cfg.mode,
        supportedCurrencies: [...PAYSTACK_SUPPORTED_CURRENCIES],
        checkoutType: 'hosted_redirect',
        recurringBillingEnabled: PAYSTACK_RECURRING_POLICY.enabled,
        recurringStatusReason: PAYSTACK_RECURRING_POLICY.reason,
        settlementPolicy:
          'Funds settle directly to the adult merchant owner’s approved South African payout bank account configured in Paystack.',
        hostedMethodsNotice:
          'Available checkout methods (Visa, Mastercard, American Express, International Cards, Instant EFT via Ozow, Capitec Pay, Apple Pay, Google Pay, QR payments) are controlled by merchant approval on Paystack Hosted Checkout.',
        merchantApprovedMethods: [
          'Visa',
          'Mastercard',
          'American Express',
          'International Cards',
          'Instant EFT (Ozow)',
          'Capitec Pay',
          'Apple Pay',
          'Google Pay',
          'QR Payments',
        ],
        configError: cfg.ready ? null : cfg.configError,
      };
    },
  };
}

export function createMtnMomoProviderAdapter(
  env: Record<string, string | undefined> = process.env
): PaymentProviderAdapter {
  const cfg = readMtnMomoConfig(env);
  return {
    id: 'mtn_momo',
    getPublicStatus(): PaymentProviderPublicStatus {
      return {
        id: 'mtn_momo',
        displayName: 'MTN MoMo Eswatini',
        market: 'Eswatini',
        enabled: cfg.enabled,
        configured: cfg.configured,
        verified: cfg.ready,
        ready: cfg.ready,
        mode: cfg.mode,
        supportedCurrencies: [cfg.currency],
        checkoutType: 'mobile_wallet_push',
        recurringBillingEnabled: MTN_MOMO_RECURRING_POLICY.enabled,
        recurringStatusReason: MTN_MOMO_RECURRING_POLICY.reason,
        settlementPolicy:
          'Requires MTN Eswatini business onboarding and explicit confirmation of South African cross-border settlement eligibility before activation.',
        hostedMethodsNotice:
          'MTN MoMo Eswatini mobile wallet payments are prepared separately from Paystack and remain disabled until merchant onboarding and settlement approval complete.',
        merchantApprovedMethods: cfg.ready ? ['MTN MoMo Mobile Wallet (Eswatini)'] : [],
        configError: cfg.ready ? null : cfg.configError,
      };
    },
  };
}

export function getPaymentProviderRegistry(
  env: Record<string, string | undefined> = process.env
): Record<PaymentProviderId, PaymentProviderPublicStatus> {
  return {
    paystack: createPaystackProviderAdapter(env).getPublicStatus(),
    mtn_momo: createMtnMomoProviderAdapter(env).getPublicStatus(),
  };
}
