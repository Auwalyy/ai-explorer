import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { Coupon, EmailMessage, Entitlement, Payment, Product, User } from '../../apps/api/src/models';
import { SANDBOX_SECRET, sandboxOutcomes } from '../../apps/api/src/payments/providers';
import { reconcile, settle } from '../../apps/api/src/services/purchases';
import { seed } from '../../apps/api/src/services/seed';
import { buy, childBody, clearLimits, client, newParent, newStaff, sign, startDb, stopDb } from '../helpers/app';

beforeAll(async () => { await startDb('payments'); await seed(); });
afterAll(stopDb);
beforeEach(clearLimits);
const event = (reference: string, id = reference) => JSON.stringify({ event: 'charge.success', data: { id, reference } });
const hook = (raw: string, sig: string, provider = 'sandbox') => client().raw.post(`/api/v1/webhooks/${provider}`).set('content-type', 'application/json').set(`x-${provider}-signature`, sig).send(raw);

describe('purchase', () => {
  it('unlocks the course only after the provider confirms', async () => {
    const p = await newParent('buy@example.com');
    const child = (await p.post('/parent/children', childBody()).expect(201)).body.child;
    expect(child.hasSeat).toBe(false);
    const { body } = await p.post('/payments/checkout', { productSlug: 'individual' }).expect(201);
    expect((await p.get(`/payments/${body.reference}`)).body.payment.status).toBe('pending'); // returning early proves nothing
    expect(await Entitlement.countDocuments()).toBe(0);
    await p.post(`/dev/sandbox/${body.reference}`, { outcome: 'success' }).expect(200);
    expect((await p.get(`/payments/${body.reference}`)).body.payment).toMatchObject({ status: 'paid', amountKobo: 2_500_000 });
    expect((await p.get('/parent/children')).body.children[0].hasSeat).toBe(true);
    expect(await EmailMessage.find({ to: 'buy@example.com' }).distinct('template')).toEqual(expect.arrayContaining(['purchaseConfirmed', 'ebooks']));
    await p.post('/payments/checkout', { productSlug: 'individual' }).expect(409);
  });
  it('takes the price from the database, never from the browser', async () => {
    const p = await newParent('price@example.com');
    await Product.updateOne({ slug: 'individual' }, { priceKobo: 2_750_000 });
    const { body } = await p.post('/payments/checkout', { productSlug: 'individual', amountKobo: 1, priceKobo: 1 }).expect(201);
    expect((await Payment.findOne({ reference: body.reference }))?.amountKobo).toBe(2_750_000);
    await Product.updateOne({ slug: 'individual' }, { priceKobo: 2_500_000 });
    await p.post('/payments/checkout', { productSlug: 'school' }).expect(400);
    await p.post('/payments/checkout', { productSlug: 'nope' }).expect(404);
  });
  it('reuses an open checkout after a double tap', async () => {
    const p = await newParent('double@example.com');
    const a = await p.post('/payments/checkout', { productSlug: 'family' }), b = await p.post('/payments/checkout', { productSlug: 'family' });
    expect(b.body.reference).toBe(a.body.reference);
  });
  it('gives a family three places', async () => {
    const p = await newParent('family@example.com');
    await buy(p, 'family');
    for (const n of ['One', 'Two', 'Three']) expect((await p.post('/parent/children', childBody({ displayName: n })).expect(201)).body.child.hasSeat).toBe(true);
    await p.post('/parent/children', childBody({ displayName: 'Four' })).expect(409);
  });
  it('counts a coupon once and respects its limit', async () => {
    await Coupon.create({ code: 'LAUNCH', type: 'percent', value: 20, maxUses: 1 });
    const p = await newParent('coupon@example.com'), q = await newParent('coupon2@example.com');
    const ref = await buy(p, 'individual', { coupon: 'launch' });
    expect((await Payment.findOne({ reference: ref }))?.amountKobo).toBe(2_000_000);
    await settle(ref);
    expect((await Coupon.findOne({ code: 'LAUNCH' }))?.usedCount).toBe(1);
    await q.post('/payments/checkout', { productSlug: 'individual', coupon: 'LAUNCH' }).expect(422);
  });
});

describe('webhooks', () => {
  const open = async (email: string) => { const p = await newParent(email); return (await p.post('/payments/checkout', { productSlug: 'individual' }).expect(201)).body.reference as string; };
  it('rejects bad signatures', async () => {
    const ref = await open('sig@example.com');
    await hook(event(ref), 'bad').expect(401);
    await hook(event(ref), sign(event(ref), 'other-secret')).expect(401);
    await hook(event(ref), sign(event(ref), SANDBOX_SECRET), 'nope').expect(503);
    expect((await Payment.findOne({ reference: ref }))?.status).toBe('pending');
  });
  it('does not trust a signed event when the provider says otherwise', async () => {
    const ref = await open('liar@example.com');
    await hook(event(ref), sign(event(ref), SANDBOX_SECRET)).expect(200);
    expect((await Payment.findOne({ reference: ref }))?.status).toBe('pending');
  });
  it('processes duplicates and simultaneous deliveries once', async () => {
    const ref = await open('twice@example.com');
    sandboxOutcomes.set(ref, { ...sandboxOutcomes.get(ref)!, status: 'paid' });
    await Promise.all([1, 2, 3, 4, 5].map((n) => hook(event(ref, `t${n}`), sign(event(ref, `t${n}`), SANDBOX_SECRET)).expect(200)));
    expect((await hook(event(ref, 't1'), sign(event(ref, 't1'), SANDBOX_SECRET)).expect(200)).body.result).toBe('duplicate');
    const pay = await Payment.findOne({ reference: ref });
    expect(await Entitlement.countDocuments({ paymentId: pay!._id })).toBe(1);
    expect(await EmailMessage.countDocuments({ to: 'twice@example.com', template: 'purchaseConfirmed' })).toBe(1);
  });
  it.each([['amountKobo', 100], ['currency', 'USD'], ['reference', 'AEN-OTHER']])('holds a payment for review when %s is wrong', async (k, v) => {
    const ref = await open(`wrong-${k.toLowerCase()}@example.com`);
    sandboxOutcomes.set(ref, { ...sandboxOutcomes.get(ref)!, status: 'paid', [k]: v });
    await settle(ref);
    const pay = await Payment.findOne({ reference: ref });
    expect(pay?.status).toBe('review');
    expect(await Entitlement.countDocuments({ paymentId: pay!._id })).toBe(0);
  });
  it('recovers a payment whose webhook never arrived', async () => {
    const ref = await open('lost@example.com');
    sandboxOutcomes.set(ref, { ...sandboxOutcomes.get(ref)!, status: 'paid' });
    await Payment.collection.updateOne({ reference: ref }, { $set: { createdAt: new Date(Date.now() - 3_600_000) } });
    expect((await reconcile()).paid).toBeGreaterThan(0);
    expect((await Payment.findOne({ reference: ref }))?.status).toBe('paid');
  });
  it('handles failure, then a later success on the same reference', async () => {
    const ref = await open('later@example.com');
    sandboxOutcomes.set(ref, { ...sandboxOutcomes.get(ref)!, status: 'failed', reason: 'Declined' });
    expect((await settle(ref)).status).toBe('failed');
    expect(await EmailMessage.countDocuments({ to: 'later@example.com', template: 'paymentFailed' })).toBe(1);
    sandboxOutcomes.set(ref, { ...sandboxOutcomes.get(ref)!, status: 'paid' });
    expect((await settle(ref)).status).toBe('paid');
  });
});

describe('refunds and ebooks', () => {
  it('lets finance refund, ends access and blocks ebooks', async () => {
    const p = await newParent('refund@example.com');
    const ref = await buy(p);
    const child = (await p.post('/parent/children', childBody()).expect(201)).body.child;
    expect(child.hasSeat).toBe(true);
    const curriculum = await newStaff('curriculum_admin'), finance = await newStaff('finance_admin');
    await curriculum.post(`/admin/payments/${ref}/refund`, { reason: 'Parent asked', confirmReference: ref }).expect(403);
    await finance.post(`/admin/payments/${ref}/refund`, { reason: 'Parent asked', confirmReference: 'x' }).expect(422);
    await finance.post(`/admin/payments/${ref}/refund`, { reason: 'Parent asked', confirmReference: ref }).expect(200);
    await finance.post(`/admin/payments/${ref}/refund`, { reason: 'Parent asked', confirmReference: ref }).expect(409);
    expect((await p.get('/parent/children')).body.children[0].hasSeat).toBe(false);
    await p.get('/parent/ebooks/code-without-fear/download').expect(403);
    expect((await settle(ref)).status).toBe('refunded'); // a late webhook does not reopen it
  });
});

describe('Paystack adapter', () => {
  it('speaks the documented API and unlocks through its webhook', async () => {
    const calls: { url: string; body: Record<string, unknown> | null; auth: string | null }[] = [];
    let reference = '';
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input), body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
      calls.push({ url, body, auth: new Headers(init?.headers).get('authorization') });
      if (url.endsWith('/transaction/initialize')) { reference = String(body!.reference); return Response.json({ status: true, data: { authorization_url: 'https://checkout.paystack.com/abc' } }); }
      return Response.json({ status: true, data: { status: 'success', reference, amount: 2_500_000, currency: 'NGN', id: 42 } });
    });
    const p = await newParent('paystack@example.com');
    const r = await p.post('/payments/checkout', { productSlug: 'individual', provider: 'paystack' }).expect(201);
    expect(r.body.checkoutUrl).toBe('https://checkout.paystack.com/abc');
    expect(calls[0]).toMatchObject({ auth: 'Bearer sk_test_unit', body: { amount: 2_500_000, currency: 'NGN' } });
    await hook(event(reference, '42'), sign(event(reference, '42'), 'sk_test_unit'), 'paystack').expect(200);
    spy.mockRestore();
    const u = await User.findOne({ email: 'paystack@example.com' });
    expect(await Payment.findOne({ parentId: u!._id })).toMatchObject({ status: 'paid', providerTransactionId: '42' });
  });
});
