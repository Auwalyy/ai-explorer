import type { Types } from 'mongoose';
import { sendEmail } from '../lib/email';
import { code as randomCode } from '../lib/crypto';
import { ApiError, notFound } from '../lib/http';
import { log } from '../lib/log';
import { Child, Coupon, Ebook, Entitlement, Payment, Product, Refund, Session, User, WebhookEvent, type ChildDoc, type PaymentDoc, type UserDoc } from '../models';
import { provider, type Verified } from '../payments/providers';
import { env } from '../env';

export function discountFor(price: number, c: { type: string; value: number }) {
  return Math.min(price, c.type === 'percent' ? Math.floor((price * Math.min(c.value, 100)) / 100) : c.value);
}
export async function quote(productSlug: string, couponCode?: string) {
  const product = await Product.findOne({ slug: productSlug, active: true });
  if (!product) throw notFound('That package');
  if (product.quoteOnly) throw new ApiError(400, 'quote_only', 'School packages are priced individually. Please contact us for a quotation.');
  let discountKobo = 0;
  if (couponCode) {
    const c = await Coupon.findOne({ code: couponCode, active: true });
    const usable = c && (!c.expiresAt || c.expiresAt > new Date()) && (c.maxUses == null || c.usedCount < c.maxUses) && (!c.productSlugs.length || c.productSlugs.includes(productSlug));
    if (!usable) throw new ApiError(422, 'invalid', 'That code cannot be used.', { coupon: 'This code is not valid for this package' });
    discountKobo = discountFor(product.priceKobo, c);
  }
  return { product, discountKobo, amountKobo: product.priceKobo - discountKobo };
}

export async function checkout(user: UserDoc, input: { productSlug: string; coupon?: string | undefined; provider?: string | undefined; confirmAdditional?: boolean | undefined }) {
  const q = await quote(input.productSlug, input.coupon);
  if (!input.confirmAdditional && (await Entitlement.exists({ parentId: user._id, productSlug: q.product.slug, status: 'active' }))) throw new ApiError(409, 'already_owned', 'You already own this package. Buy it again only if you need places for more children.');
  const free = q.amountKobo === 0;
  const p = free ? null : provider(input.provider);
  // A double tap on "Pay" returns the checkout already open instead of starting a second charge.
  const recent = await Payment.findOne({ parentId: user._id, status: 'pending', 'product.slug': q.product.slug, amountKobo: q.amountKobo, provider: p?.name ?? 'none', couponCode: input.coupon ?? null, checkoutUrl: { $ne: null }, createdAt: { $gt: new Date(Date.now() - 20 * 60_000) } });
  if (recent) return recent;
  const payment = await Payment.create({
    reference: `AEN-${Date.now().toString(36).toUpperCase()}-${randomCode(8)}`, parentId: user._id, provider: p?.name ?? 'none', amountKobo: q.amountKobo, discountKobo: q.discountKobo, currency: 'NGN', couponCode: input.coupon,
    product: { slug: q.product.slug, name: q.product.name, learnerCount: q.product.learnerCount, listPriceKobo: q.product.priceKobo },
  });
  if (!p) { payment.set({ status: 'paid', paidAt: new Date(), checkoutUrl: `${env.WEB_ORIGIN}/checkout/complete?reference=${payment.reference}` }); await payment.save(); await fulfil(payment); return payment; }
  try {
    const { checkoutUrl } = await p.initialize({ reference: payment.reference, amountKobo: payment.amountKobo, email: user.email, name: user.name, callbackUrl: `${env.WEB_ORIGIN}/checkout/complete?reference=${payment.reference}` });
    payment.checkoutUrl = checkoutUrl;
    await payment.save();
  } catch (e) { payment.set({ status: 'failed', failureReason: 'Checkout could not be started' }); await payment.save(); throw e; }
  return payment;
}

/** Asks the provider for the truth and applies it. Safe to call any number of times, from any path. */
export async function settle(reference: string): Promise<PaymentDoc> {
  const payment = await Payment.findOne({ reference });
  if (!payment) throw notFound('That payment');
  if (payment.status === 'paid') { if (!payment.fulfilledAt) await fulfil(payment); return payment; }
  if (['refunding', 'refunded', 'review'].includes(payment.status) || payment.provider === 'none') return payment;
  return apply(payment, await provider(payment.provider).verify(reference));
}

export async function apply(payment: PaymentDoc, v: Verified): Promise<PaymentDoc> {
  const open = { _id: payment._id, status: { $in: ['pending' as const, 'failed' as const] } };
  const now = new Date();
  if (v.status === 'pending') { payment.lastCheckedAt = now; await payment.save(); return payment; }
  if (v.status === 'failed') {
    const r = await Payment.findOneAndUpdate({ _id: payment._id, status: 'pending' }, { status: 'failed', failureReason: v.reason ?? 'Payment was not completed', lastCheckedAt: now }, { returnDocument: 'after' });
    const user = r && (await User.findById(r.parentId));
    if (r && user) await sendEmail(user.email, 'paymentFailed', { name: user.name, product: r.product!.name, reference: r.reference }, { userId: user._id, dedupeKey: `failed:${r.reference}` });
    return r ?? (await Payment.findById(payment._id))!;
  }
  const matches = v.reference === payment.reference && v.amountKobo === payment.amountKobo && v.currency === payment.currency;
  if (!matches) {
    log.error({ reference: payment.reference }, 'payment details do not match the order; held for review');
    return (await Payment.findOneAndUpdate(open, { status: 'review', failureReason: 'Amount, currency or reference did not match the order', providerTransactionId: v.transactionId, lastCheckedAt: now }, { returnDocument: 'after' })) ?? payment;
  }
  await Payment.updateOne(open, { status: 'paid', paidAt: now, providerTransactionId: v.transactionId, lastCheckedAt: now, $unset: { failureReason: 1 } });
  const paid = (await Payment.findById(payment._id))!;
  if (paid.status === 'paid') await fulfil(paid);
  return paid;
}

/** Every step is idempotent, so a crash halfway is repaired by running it again. */
export async function fulfil(payment: PaymentDoc) {
  const product = payment.product!;
  await Entitlement.updateOne({ paymentId: payment._id }, { $setOnInsert: { parentId: payment.parentId, productSlug: product.slug, productName: product.name, learnerCount: product.learnerCount, status: 'active', source: 'purchase', expiresAt: null, scope: 'full-course' } }, { upsert: true })
    .catch((e: { code?: number }) => { if (e.code !== 11000) throw e; });
  await assignSeats(payment.parentId);
  if (payment.couponCode && (await Payment.updateOne({ _id: payment._id, couponCounted: false }, { couponCounted: true })).modifiedCount) await Coupon.updateOne({ code: payment.couponCode }, { $inc: { usedCount: 1 } });
  const user = await User.findById(payment.parentId);
  if (user) {
    await sendEmail(user.email, 'purchaseConfirmed', { name: user.name, product: product.name, amountKobo: payment.amountKobo, reference: payment.reference, paidAt: payment.paidAt ?? new Date(), learners: product.learnerCount }, { userId: user._id, dedupeKey: `receipt:${payment.reference}` });
    const books = await Ebook.find({ active: true }).sort({ sort: 1 });
    if (books.length) await sendEmail(user.email, 'ebooks', { name: user.name, titles: books.map((b) => b.title) }, { userId: user._id, dedupeKey: `ebooks:${payment.reference}` });
  }
  await Payment.updateOne({ _id: payment._id }, { fulfilledAt: new Date() });
}

const live = () => ({ status: 'active' as const, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] });
export async function seats(parentId: Types.ObjectId) {
  const list = await Entitlement.find({ parentId, ...live() }).sort({ createdAt: 1 });
  const used = await Child.aggregate<{ _id: Types.ObjectId; n: number }>([{ $match: { parentId, entitlementId: { $in: list.map((e) => e._id) } } }, { $group: { _id: '$entitlementId', n: { $sum: 1 } } }]);
  const usage = new Map(used.map((u) => [String(u._id), u.n]));
  const total = list.reduce((n, e) => n + e.learnerCount, 0);
  const taken = used.reduce((n, u) => n + u.n, 0);
  return { total, taken, free: Math.max(0, total - taken), open: list.find((e) => (usage.get(String(e._id)) ?? 0) < e.learnerCount) ?? null, /** One free-preview profile is always allowed. */ profileLimit: Math.max(1, total) };
}
/** Gives course places to profiles still on the free preview, oldest first. */
export async function assignSeats(parentId: Types.ObjectId) {
  const waiting = await Child.find({ parentId, entitlementId: null, status: { $ne: 'consent-withdrawn' } }).sort({ createdAt: 1 });
  for (const c of waiting) {
    const { open } = await seats(parentId);
    if (!open) return;
    await Child.updateOne({ _id: c._id, entitlementId: null }, { entitlementId: open._id });
  }
}
export async function hasCourse(child: Pick<ChildDoc, 'entitlementId' | 'parentId'>) {
  return !!child.entitlementId && !!(await Entitlement.exists({ _id: child.entitlementId, parentId: child.parentId, ...live() }));
}

export async function handleWebhook(name: string, raw: Buffer, headers: Record<string, string | undefined>): Promise<'ok' | 'duplicate' | 'ignored'> {
  const p = provider(name);
  if (!p.verifyWebhook(raw, headers)) throw new ApiError(401, 'bad_signature', 'Invalid signature.');
  let body: unknown;
  try { body = JSON.parse(raw.toString('utf8')); } catch { throw new ApiError(400, 'bad_request', 'Invalid body.'); }
  const info = p.parseWebhook(body);
  const done = await WebhookEvent.findOne({ provider: name, eventKey: info.eventKey });
  if (done?.processedAt) return 'duplicate';
  if (!done) await WebhookEvent.create({ provider: name, eventKey: info.eventKey, type: info.type, reference: info.reference }).catch((e: { code?: number }) => { if (e.code !== 11000) throw e; });
  let outcome: 'ok' | 'ignored' = 'ignored';
  const payment = info.reference ? await Payment.findOne({ reference: info.reference, provider: name }) : null;
  if (payment && info.kind === 'payment') { await settle(payment.reference); outcome = 'ok'; }
  if (payment && info.kind === 'refund' && info.refundStatus) { await finishRefund(payment._id, info.refundStatus); outcome = 'ok'; }
  // Marked done only after the work succeeded; otherwise the provider's retry runs it again.
  await WebhookEvent.updateOne({ provider: name, eventKey: info.eventKey }, { processedAt: new Date(), outcome });
  return outcome;
}

export async function startRefund(payment: PaymentDoc, admin: UserDoc, reason: string) {
  const claimed = await Payment.findOneAndUpdate({ _id: payment._id, status: { $in: ['paid', 'review'] } }, { status: 'refunding' });
  if (!claimed) throw new ApiError(409, 'not_refundable', 'Only a completed payment can be refunded.');
  const refund = await Refund.findOneAndUpdate({ paymentId: payment._id }, { amountKobo: payment.amountKobo, reason, status: 'processing', requestedBy: admin._id, $unset: { error: 1 } }, { upsert: true, returnDocument: 'after' });
  try {
    const r = payment.provider === 'none' ? { refundId: 'none', done: true } : await provider(payment.provider).refund({ transactionId: payment.providerTransactionId ?? '', reference: payment.reference, amountKobo: payment.amountKobo });
    await Refund.updateOne({ _id: refund._id }, { providerRefundId: r.refundId });
    await Entitlement.updateOne({ paymentId: payment._id }, { status: 'refunded' });
    await releaseSeats(payment.parentId);
    if (r.done) await finishRefund(payment._id, 'processed');
  } catch (e) {
    await Refund.updateOne({ _id: refund._id }, { status: 'failed', error: (e as Error).message });
    await Payment.updateOne({ _id: payment._id }, { status: claimed.status });
    throw e;
  }
  return Refund.findById(refund._id);
}
async function finishRefund(paymentId: Types.ObjectId, status: 'processed' | 'failed') {
  const refund = await Refund.findOneAndUpdate({ paymentId, status: 'processing' }, { status }, { returnDocument: 'after' });
  if (!refund) return;
  if (status === 'failed') {
    // The money was not returned, so access is given back.
    await Payment.updateOne({ _id: paymentId }, { status: 'paid' });
    const e = await Entitlement.findOneAndUpdate({ paymentId, status: 'refunded' }, { status: 'active' });
    if (e) await assignSeats(e.parentId);
    return;
  }
  const payment = await Payment.findByIdAndUpdate(paymentId, { status: 'refunded' }, { returnDocument: 'after' });
  const user = payment && (await User.findById(payment.parentId));
  if (payment && user) await sendEmail(user.email, 'refundProcessed', { name: user.name, product: payment.product!.name, amountKobo: refund.amountKobo, reference: payment.reference }, { userId: user._id, dedupeKey: `refund:${payment.reference}` });
}
/** Detaches profiles from ended entitlements, then reuses any other free places. */
export async function releaseSeats(parentId: Types.ObjectId) {
  const active = await Entitlement.find({ parentId, ...live() }).distinct('_id');
  await Child.updateMany({ parentId, entitlementId: { $nin: [null, ...active] } }, { entitlementId: null });
  await assignSeats(parentId);
}

/** Catches payments whose webhook never arrived. Run on a schedule. */
export async function reconcile() {
  const now = Date.now();
  const list = await Payment.find({ $or: [{ status: 'pending', createdAt: { $lt: new Date(now - 5 * 60_000), $gt: new Date(now - 7 * 86_400_000) } }, { status: 'paid', fulfilledAt: null }] }).limit(100);
  const out = { checked: list.length, paid: 0, failed: 0, errors: 0 };
  for (const p of list) try { const r = await settle(p.reference); if (r.status === 'paid') out.paid++; else if (r.status === 'failed') out.failed++; } catch (err) { out.errors++; log.warn({ err, reference: p.reference }, 'reconcile failed'); }
  // Never completed after a week: treat as abandoned.
  await Payment.updateMany({ status: 'pending', createdAt: { $lt: new Date(now - 7 * 86_400_000) } }, { status: 'failed', failureReason: 'Checkout was not completed' });
  return out;
}
export const endLearnerSessions = (childId: Types.ObjectId) => Session.deleteMany({ childId });
