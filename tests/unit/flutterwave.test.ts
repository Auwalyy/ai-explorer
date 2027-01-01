import { afterEach, describe, expect, it, vi } from 'vitest';
import { flutterwave } from '../../apps/api/src/payments/providers';
const f = flutterwave('FLWSECK_TEST-unit', 'hook-hash');
const reply = (data: unknown, status = 200) => { const m = vi.fn(async (_u: string, _i?: RequestInit) => Response.json({ status: 'success', data }, { status })); vi.stubGlobal('fetch', m); return m; };
afterEach(() => vi.unstubAllGlobals());
describe('flutterwave adapter', () => {
  it('sends naira, not kobo, and keeps our reference', async () => {
    const m = reply({ link: 'https://checkout.flutterwave.com/x' });
    expect(await f.initialize({ reference: 'AEN-1', amountKobo: 2_500_000, email: 'a@example.com', name: 'A', callbackUrl: 'https://x.test/done' })).toEqual({ checkoutUrl: 'https://checkout.flutterwave.com/x' });
    expect(JSON.parse(String(m.mock.calls[0]![1]!.body))).toMatchObject({ tx_ref: 'AEN-1', amount: 25000, currency: 'NGN' });
  });
  it('converts a confirmed amount back to kobo and maps every status', async () => {
    for (const [theirs, ours] of [['successful', 'paid'], ['failed', 'failed'], ['pending', 'pending']] as const) {
      reply({ status: theirs, tx_ref: 'AEN-1', amount: 25000, currency: 'NGN', id: 7 });
      expect(await f.verify('AEN-1')).toMatchObject({ status: ours, amountKobo: 2_500_000, transactionId: '7' });
    }
  });
  it('accepts only the shared webhook hash, and reads the event', () => {
    expect(f.verifyWebhook(Buffer.from('{}'), { 'verif-hash': 'hook-hash' })).toBe(true);
    for (const h of ['wrong', undefined]) expect(f.verifyWebhook(Buffer.from('{}'), { 'verif-hash': h })).toBe(false);
    expect(f.parseWebhook({ event: 'charge.completed', data: { id: 7, tx_ref: 'AEN-1', status: 'successful' } })).toMatchObject({ kind: 'payment', reference: 'AEN-1' });
  });
  it('reports a provider fault without leaking its text', async () => {
    reply({ secret: 'detail' }, 500);
    await expect(f.verify('AEN-1')).rejects.toMatchObject({ status: 502, code: 'provider_error' });
  });
});
