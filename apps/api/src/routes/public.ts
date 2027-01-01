import { createHmac } from 'node:crypto';
import express, { Router } from 'express';
import { z } from 'zod';
import { checkoutSchema, contactSchema, formatDate } from '@aen/shared';
import { env, isProd } from '../env';
import { code } from '../lib/crypto';
import { sendEmail } from '../lib/email';
import { ApiError, limit, notFound, parse } from '../lib/http';
import { requireParent, requireVerified } from '../lib/session';
import { getFile, sniff } from '../lib/storage';
import { Certificate, EmailMessage, Level, Media, Payment, Product, Ticket } from '../models';
import { providerNames, SANDBOX_SECRET, sandboxOutcomes } from '../payments/providers';
import { publishedOutline } from '../services/learning';
import { checkout, handleWebhook, quote, settle } from '../services/purchases';

export const pub = Router();
pub.get('/products', async (_req, res) => {
  res.set('cache-control', 'public, max-age=60').json({ products: await Product.find({ active: true }, { _id: 0, slug: 1, name: 1, description: 1, kind: 1, priceKobo: 1, learnerCount: 1, features: 1, highlight: 1, quoteOnly: 1 }).sort({ sort: 1 }).lean(), providers: providerNames() });
});
pub.get('/levels', async (_req, res) => {
  const [levels, lessons] = await Promise.all([Level.find({}, { _id: 0, __v: 0, editedInCms: 0, createdAt: 0, updatedAt: 0 }).sort({ number: 1 }).lean(), publishedOutline()]);
  res.set('cache-control', 'public, max-age=300').json({ levels: levels.map((l) => ({ ...l, lessons: lessons.filter((x) => x.levelSlug === l.slug).map(({ id, number, title, description, isFreePreview }) => ({ id, number, title, description, isFreePreview })) })) });
});
pub.get('/certificates/:code', limit('certificate', 60, 300), async (req, res) => {
  const c = await Certificate.findOne({ code: String(req.params.code).toUpperCase() }).lean();
  if (!c) throw notFound('A certificate with that number');
  res.json({ certificate: { code: c.code, title: c.title, name: c.displayName, issuedOn: formatDate(c.issuedAt), valid: !c.revokedAt } });
});
pub.post('/contact', limit('contact', 6, 3600), async (req, res) => {
  const d = parse(contactSchema, req.body);
  const t = await Ticket.create({ reference: `SP-${code(7)}`, parentId: req.auth && !req.auth.child ? req.auth.user._id : undefined, name: d.name, email: d.email, topic: d.topic, message: d.message, organisation: d.organisation, learners: d.learners });
  await sendEmail(d.email, 'supportReceived', { name: d.name, reference: t.reference });
  res.status(201).json({ reference: t.reference });
});
pub.get('/media/:key', async (req, res) => {
  const m = await Media.findOne({ key: `media/${String(req.params.key)}` });
  const f = m && (await getFile(m.key));
  if (!m || !f) throw notFound('That file');
  res.set({ 'content-type': sniff(f)?.type ?? 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable', 'content-security-policy': "default-src 'none'; sandbox", 'cross-origin-resource-policy': 'same-origin' }).send(f);
});

pub.post('/quote', limit('quote', 60, 300), async (req, res) => {
  const d = parse(z.object({ productSlug: z.string().max(60), coupon: z.string().trim().toUpperCase().max(40).optional() }), req.body);
  const q = await quote(d.productSlug, d.coupon || undefined);
  res.json({ product: { slug: q.product.slug, name: q.product.name, learnerCount: q.product.learnerCount, priceKobo: q.product.priceKobo }, discountKobo: q.discountKobo, amountKobo: q.amountKobo });
});
pub.post('/payments/checkout', requireParent, requireVerified, limit('checkout', 20, 900), async (req, res) => {
  const d = parse(checkoutSchema.extend({ confirmAdditional: z.boolean().optional() }), req.body);
  const p = await checkout(req.auth!.user, { ...d, coupon: d.coupon || undefined });
  res.status(201).json({ reference: p.reference, checkoutUrl: p.checkoutUrl, status: p.status });
});
/** The return page calls this. The answer comes from the provider, not from the browser. */
pub.get('/payments/:reference', requireParent, limit('payment-status', 60, 300), async (req, res) => {
  const reference = String(req.params.reference);
  if (!(await Payment.exists({ reference, parentId: req.auth!.user._id }))) throw notFound('That payment');
  const p = await settle(reference);
  res.json({ payment: { reference: p.reference, status: p.status, amountKobo: p.amountKobo, product: p.product, failureReason: p.failureReason ?? null } });
});

/** Mounted before JSON parsing and CSRF checks: signatures are computed over the raw bytes. */
export const webhooks = Router();
webhooks.post('/:provider', express.raw({ type: () => true, limit: '200kb' }), async (req, res) => {
  const h = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  res.json({ result: await handleWebhook(String(req.params.provider), Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0), h) });
});

export const dev = Router();
if (!isProd) {
  dev.post('/sandbox/:reference', requireParent, async (req, res) => {
    const reference = String(req.params.reference);
    const { outcome } = parse(z.object({ outcome: z.enum(['success', 'failed']) }), req.body);
    const o = sandboxOutcomes.get(reference);
    if (!env.PAYMENTS_SANDBOX || !o || !(await Payment.exists({ reference, parentId: req.auth!.user._id }))) throw notFound();
    sandboxOutcomes.set(reference, { ...o, status: outcome === 'success' ? 'paid' : 'failed', ...(outcome === 'failed' ? { reason: 'Declined by the test bank' } : {}) });
    const raw = Buffer.from(JSON.stringify({ event: outcome === 'success' ? 'charge.success' : 'charge.failed', data: { id: o.transactionId, reference } }));
    await handleWebhook('sandbox', raw, { 'x-sandbox-signature': createHmac('sha512', SANDBOX_SECRET).update(raw).digest('hex') });
    res.json({ ok: true });
  });
  dev.get('/outbox', async (req, res) => {
    if (env.EMAIL_PROVIDER !== 'outbox') throw new ApiError(404, 'not_found', 'Not available.');
    res.json({ messages: await EmailMessage.find(typeof req.query.to === 'string' ? { to: req.query.to.toLowerCase() } : {}).sort({ createdAt: -1 }).limit(20).lean() });
  });
}
