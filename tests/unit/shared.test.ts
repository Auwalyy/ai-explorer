import { describe, expect, it } from 'vitest';
import { can, createChildSchema, CONSENT_SCOPES, CONSENT_VERSION, formatDate, formatNaira, normaliseNigerianPhone, passwordSchema, PERMISSIONS, registerSchema } from '@aen/shared';
import { parseEnv } from '../../apps/api/src/env';
import { sniff } from '../../apps/api/src/lib/storage';
import { render, templates } from '../../apps/api/src/lib/email';
import { paystack } from '../../apps/api/src/payments/providers';
import { discountFor } from '../../apps/api/src/services/purchases';
import { createHmac } from 'node:crypto';

describe('localisation', () => {
  it('formats naira and Lagos dates', () => {
    expect(formatNaira(2_500_000)).toBe('₦25,000');
    expect(formatNaira(150)).toBe('₦1.50');
    expect(formatDate('2026-12-31T23:30:00Z')).toBe('01/01/2027');
  });
  it('accepts Nigerian mobile numbers in common forms', () => {
    for (const v of ['08031234567', '+234 803 123 4567', '2348031234567', '0803-123-4567']) expect(normaliseNigerianPhone(v)).toBe('+2348031234567');
    for (const v of ['0803123456', '+447911123456', '06031234567', 'abc']) expect(normaliseNigerianPhone(v)).toBeNull();
  });
});
describe('pricing', () => {
  it('applies coupons without going below zero', () => {
    expect(discountFor(2_500_000, { type: 'percent', value: 10 })).toBe(250_000);
    expect(discountFor(1000, { type: 'fixed', value: 5000 })).toBe(1000);
    expect(discountFor(999, { type: 'percent', value: 33 })).toBe(329);
  });
});
describe('permissions', () => {
  it('separates staff duties', () => {
    expect(can('finance_admin', 'payments:refund')).toBe(true);
    for (const r of ['curriculum_admin', 'support_admin', 'parent', undefined, 'toString']) expect(can(r, 'payments:refund')).toBe(false);
    expect(can('finance_admin', 'content:write')).toBe(false);
    expect(can('support_admin', 'products:write')).toBe(false);
    expect(PERMISSIONS.every((p) => can('super_admin', p))).toBe(true);
  });
});
describe('consent and accounts', () => {
  const child = { displayName: 'Zee', ageBand: '9–10', avatar: 'lamp', levelSlug: 'ai-explorers', pin: '482913' };
  const consent = { version: CONSENT_VERSION, signedName: 'Amina Bello', relationship: 'parent', scopes: [...CONSENT_SCOPES], password: 'x' };
  it('refuses a child without full, signed consent', () => {
    expect(createChildSchema.safeParse({ ...child, consent }).success).toBe(true);
    for (const c of [undefined, { ...consent, scopes: [] }, { ...consent, signedName: '' }, { ...consent, password: '' }, { ...consent, version: 'old' }]) expect(createChildSchema.safeParse({ ...child, consent: c }).success).toBe(false);
  });
  it('refuses guessable PINs and passwords', () => {
    for (const pin of ['111111', '123456', '12345', 'abcdef']) expect(createChildSchema.safeParse({ ...child, pin, consent }).success).toBe(false);
    expect(passwordSchema.safeParse('password123').success).toBe(false);
    expect(passwordSchema.safeParse('short').success).toBe(false);
  });
  it('requires an adult and accepted terms', () => expect(registerSchema.safeParse({ name: 'A B', email: 'a@b.ng', password: 'harmattan-lamp-77', isAdult: false, acceptTerms: true }).success).toBe(false));
});
describe('production environment', () => {
  const ok = { NODE_ENV: 'production' as const, SESSION_SECRET: 'x'.repeat(40), WEB_ORIGIN: 'https://example.com', EMAIL_PROVIDER: 'resend', RESEND_API_KEY: 'k', STORAGE_PROVIDER: 's3', S3_ENDPOINT: 'https://s', S3_BUCKET: 'b', S3_ACCESS_KEY_ID: 'i', S3_SECRET_ACCESS_KEY: 's', MONGODB_URI: 'mongodb://h/d' };
  it('starts only with safe settings', () => {
    expect(() => parseEnv(ok)).not.toThrow();
    for (const bad of [{ PAYMENTS_SANDBOX: 'true' }, { PAYMENTS_PRIMARY: 'sandbox' }, { SESSION_SECRET: 'short' }, { WEB_ORIGIN: 'http://example.com' }, { EMAIL_PROVIDER: 'outbox' }, { STORAGE_PROVIDER: 'local' }, { MONGODB_URI: undefined }]) expect(() => parseEnv({ ...ok, ...bad })).toThrow();
  });
});
describe('files, email and signatures', () => {
  it('identifies uploads by content', () => {
    expect(sniff(Buffer.from('%PDF-1.7 aaaaaaaaaaaa'))?.type).toBe('application/pdf');
    expect(sniff(Buffer.from('<svg onload=alert(1)></svg>'))).toBeNull();
    expect(sniff(Buffer.from('<!doctype html><script>'))).toBeNull();
  });
  it('escapes names in email', () => expect(render(templates.welcome({ name: '<img src=x>' })).html).not.toContain('<img'));
  it('checks Paystack signatures over exact bytes', () => {
    const p = paystack('sk'), raw = Buffer.from('{"event":"charge.success"}');
    const sig = createHmac('sha512', 'sk').update(raw).digest('hex');
    expect(p.verifyWebhook(raw, { 'x-paystack-signature': sig })).toBe(true);
    expect(p.verifyWebhook(Buffer.from('{"event":"charge.success" }'), { 'x-paystack-signature': sig })).toBe(false);
    expect(p.verifyWebhook(raw, {})).toBe(false);
  });
});
describe('.env.example', () => {
  it('is complete enough to start the API', async () => {
    const { parseEnv: read } = await import('node:util'), { readFileSync } = await import('node:fs');
    const e = parseEnv(read(readFileSync('.env.example', 'utf8')) as never);
    expect(e).toMatchObject({ PAYMENTS_SANDBOX: true, EMAIL_PROVIDER: 'outbox', STORAGE_PROVIDER: 'local', TRUST_PROXY: 1, WEB_ORIGIN: 'http://localhost:3000' });
  });
});
