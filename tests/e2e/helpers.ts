import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { MongoClient } from 'mongodb';
import { CONSENT_SCOPES, CONSENT_VERSION } from '@aen/shared';
const headers = { 'x-aen-client': 'web', origin: 'http://localhost:3210' };
export const PASSWORD = 'orange drum river';
export const PIN = '482913';
export const unique = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e5)}@example.com`;
export async function call<T = Record<string, unknown>>(r: APIRequestContext, method: string, path: string, data?: unknown): Promise<T> {
  const res = await r.fetch(`/api/v1${path}`, { method, headers, ...(data === undefined ? {} : { data }) });
  const body = await res.json() as T;
  expect(res.ok(), `${method} ${path}: ${JSON.stringify(body)}`).toBe(true);
  return body;
}
export async function emailLink(r: APIRequestContext, to: string, match: RegExp): Promise<string> {
  let link = '';
  await expect.poll(async () => { const { messages } = await call<{ messages: unknown[] }>(r, 'GET', `/dev/outbox?to=${encodeURIComponent(to)}`); link = match.exec(JSON.stringify(messages))?.[0] ?? ''; return link; }).not.toBe('');
  return link;
}
/** All tests share one address, so its sign-up limit is cleared. The limits themselves have integration tests. */
export async function clearLimits() {
  const db = new MongoClient(readFileSync('.data/e2e-db', 'utf8'));
  try { await db.db().collection('ratelimits').deleteMany({}); } finally { await db.close(); }
}
/** A verified parent, signed in to this browser. */
export async function makeParent(page: Page, email = unique('parent')) {
  const r = page.request;
  await clearLimits();
  await call(r, 'POST', '/auth/register', { name: 'Ngozi Test', email, phone: '', password: PASSWORD, isAdult: true, acceptTerms: true, marketingOptIn: false });
  const link = await emailLink(r, email, /verify-email\?token=[\w-]+/);
  await call(r, 'POST', '/auth/verify-email', { token: link.split('token=')[1] });
  await call(r, 'POST', '/auth/login', { email, password: PASSWORD });
  return email;
}
export async function makeChild(page: Page, name = 'Zuri', more: object = {}) {
  const { child } = await call<{ child: { id: string; username: string } }>(page.request, 'POST', '/parent/children', { displayName: name, ageBand: '9–10', avatar: 'kite', levelSlug: 'ai-explorers', pin: PIN, preferences: { openNavigation: true, readAloud: false, reduceMotion: true, language: 'en' }, consent: { version: CONSENT_VERSION, signedName: 'Ngozi Test', relationship: 'parent', scopes: [...CONSENT_SCOPES], password: PASSWORD }, ...more });
  return child;
}
export async function buy(page: Page, productSlug = 'individual') {
  const { checkoutUrl } = await call<{ checkoutUrl: string }>(page.request, 'POST', '/payments/checkout', { productSlug });
  const ref = new URL(checkoutUrl, 'http://localhost:3210').searchParams.get('reference')!;
  await call(page.request, 'POST', `/dev/sandbox/${ref}`, { outcome: 'success' });
  return ref;
}
export const launch = (page: Page, id: string) => call(page.request, 'POST', `/parent/children/${id}/launch`);
