import { createHmac } from 'node:crypto';
import { env, isProd } from '../env';
import { safeEqual } from '../lib/crypto';
import { ApiError } from '../lib/http';

export type ProviderName = 'paystack' | 'flutterwave' | 'sandbox';
export interface Verified { status: 'paid' | 'failed' | 'pending'; reference: string; amountKobo: number; currency: string; transactionId: string; reason?: string }
export interface WebhookInfo { eventKey: string; type: string; reference: string | null; kind: 'payment' | 'refund' | 'other'; refundStatus?: 'processed' | 'failed' }
export interface PaymentProvider {
  name: ProviderName;
  initialize(p: { reference: string; amountKobo: number; email: string; name: string; callbackUrl: string }): Promise<{ checkoutUrl: string }>;
  verify(reference: string): Promise<Verified>;
  /** Checks authenticity against the exact bytes received. */
  verifyWebhook(raw: Buffer, headers: Record<string, string | undefined>): boolean;
  parseWebhook(body: unknown): WebhookInfo;
  refund(p: { transactionId: string; reference: string; amountKobo: number }): Promise<{ refundId: string; done: boolean }>;
}

async function call<T>(url: string, secret: string, init: RequestInit = {}): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { ...init, headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' }, signal: AbortSignal.timeout(15_000) }); } catch {
    throw new ApiError(502, 'provider_unreachable', 'We could not reach the payment company. You have not been charged. Please try again.');
  }
  const body = (await r.json().catch(() => null)) as T | null;
  if (!r.ok || !body) throw new ApiError(502, 'provider_error', 'The payment company could not process that request. Please try again.');
  return body;
}
const str = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');

export function paystack(secret: string): PaymentProvider {
  const api = 'https://api.paystack.co';
  return {
    name: 'paystack',
    async initialize(p) {
      const r = await call<{ status: boolean; data: { authorization_url: string } }>(`${api}/transaction/initialize`, secret, { method: 'POST', body: JSON.stringify({ email: p.email, amount: p.amountKobo, currency: 'NGN', reference: p.reference, callback_url: p.callbackUrl }) });
      return { checkoutUrl: r.data.authorization_url };
    },
    async verify(reference) {
      const { data: d } = await call<{ data: { status: string; reference: string; amount: number; currency: string; id: number; gateway_response?: string } }>(`${api}/transaction/verify/${encodeURIComponent(reference)}`, secret);
      const status = d.status === 'success' ? 'paid' : ['failed', 'reversed', 'abandoned'].includes(d.status) ? 'failed' : 'pending';
      return { status, reference: d.reference, amountKobo: d.amount, currency: d.currency, transactionId: String(d.id), ...(d.gateway_response ? { reason: d.gateway_response } : {}) };
    },
    verifyWebhook: (raw, h) => safeEqual(createHmac('sha512', secret).update(raw).digest('hex'), h['x-paystack-signature'] ?? ''),
    parseWebhook(b) {
      const { event = '', data = {} } = b as { event?: string; data?: Record<string, unknown> };
      const tx = data.transaction as Record<string, unknown> | undefined;
      const reference = str(data.reference) || str(data.transaction_reference) || str(tx?.reference) || null;
      const refund = event.startsWith('refund.');
      return { eventKey: `${event}:${str(data.id) || reference}`, type: event, reference: refund ? str(data.transaction_reference) || str(tx?.reference) || null : reference, kind: refund ? 'refund' : event.startsWith('charge.') ? 'payment' : 'other', ...(event === 'refund.processed' ? { refundStatus: 'processed' as const } : event === 'refund.failed' ? { refundStatus: 'failed' as const } : {}) };
    },
    async refund(p) {
      const r = await call<{ data: { id: number; status: string } }>(`${api}/refund`, secret, { method: 'POST', body: JSON.stringify({ transaction: p.reference, amount: p.amountKobo }) });
      return { refundId: String(r.data.id), done: r.data.status === 'processed' };
    },
  };
}

export function flutterwave(secret: string, webhookHash: string): PaymentProvider {
  const api = 'https://api.flutterwave.com/v3';
  return {
    name: 'flutterwave',
    async initialize(p) {
      const r = await call<{ data: { link: string } }>(`${api}/payments`, secret, { method: 'POST', body: JSON.stringify({ tx_ref: p.reference, amount: p.amountKobo / 100, currency: 'NGN', redirect_url: p.callbackUrl, customer: { email: p.email, name: p.name } }) });
      return { checkoutUrl: r.data.link };
    },
    async verify(reference) {
      const { data: d } = await call<{ data: { status: string; tx_ref: string; amount: number; currency: string; id: number; processor_response?: string } }>(`${api}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`, secret);
      return { status: d.status === 'successful' ? 'paid' : d.status === 'failed' ? 'failed' : 'pending', reference: d.tx_ref, amountKobo: Math.round(d.amount * 100), currency: d.currency, transactionId: String(d.id), ...(d.processor_response ? { reason: d.processor_response } : {}) };
    },
    verifyWebhook: (_raw, h) => safeEqual(webhookHash, h['verif-hash'] ?? ''),
    parseWebhook(b) {
      const { event = '', data = {} } = b as { event?: string; data?: Record<string, unknown> };
      return { eventKey: `${event}:${str(data.id)}:${str(data.status)}`, type: event, reference: str(data.tx_ref) || null, kind: event.startsWith('charge.') ? 'payment' : 'other' };
    },
    async refund(p) {
      const r = await call<{ data: { id: number; status: string } }>(`${api}/transactions/${encodeURIComponent(p.transactionId)}/refund`, secret, { method: 'POST', body: JSON.stringify({ amount: p.amountKobo / 100 }) });
      return { refundId: String(r.data.id), done: r.data.status.startsWith('completed') };
    },
  };
}

/** Development only. Uses the same signed-webhook path as real providers, with outcomes chosen on a test page. */
export const sandboxOutcomes = new Map<string, Verified>();
export const SANDBOX_SECRET = 'sandbox-webhook-secret';
export const sandbox: PaymentProvider = {
  name: 'sandbox',
  initialize: async (p) => { sandboxOutcomes.set(p.reference, { status: 'pending', reference: p.reference, amountKobo: p.amountKobo, currency: 'NGN', transactionId: `sbx-${p.reference}` }); return { checkoutUrl: `${env.WEB_ORIGIN}/checkout/sandbox?reference=${p.reference}` }; },
  verify: async (reference) => sandboxOutcomes.get(reference) ?? { status: 'pending', reference, amountKobo: 0, currency: 'NGN', transactionId: '' },
  verifyWebhook: (raw, h) => safeEqual(createHmac('sha512', SANDBOX_SECRET).update(raw).digest('hex'), h['x-sandbox-signature'] ?? ''),
  parseWebhook: (b) => paystack('').parseWebhook(b),
  refund: async (p) => ({ refundId: `sbxr-${p.reference}`, done: true }),
};

const available = (): Partial<Record<ProviderName, PaymentProvider>> => ({
  ...(env.PAYSTACK_SECRET_KEY ? { paystack: paystack(env.PAYSTACK_SECRET_KEY) } : {}),
  ...(env.FLUTTERWAVE_SECRET_KEY && env.FLUTTERWAVE_WEBHOOK_HASH ? { flutterwave: flutterwave(env.FLUTTERWAVE_SECRET_KEY, env.FLUTTERWAVE_WEBHOOK_HASH) } : {}),
  ...(env.PAYMENTS_SANDBOX && !isProd ? { sandbox } : {}),
});
export const providerNames = () => Object.keys(available()) as ProviderName[];
export function provider(name?: string): PaymentProvider {
  const all = available();
  const p = name ? all[name as ProviderName] : (all[env.PAYMENTS_PRIMARY] ?? Object.values(all)[0]);
  if (!p) throw new ApiError(503, 'payments_unavailable', 'Online payment is not available right now. Please contact us and we will help.');
  return p;
}
