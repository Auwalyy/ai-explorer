'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Lock } from 'lucide-react';
import { formatNaira } from '@aen/shared';
import { VerifyBanner } from '@/components/parent/shell';
import { useParent } from '@/components/guard';
import { Button, Failed, Field, inputClass, Loading, Notice, Tick } from '@/components/ui';
import { api, ApiFailure, message, useApi } from '@/lib/api';
import type { ProductRow } from '@/lib/types';
interface Quote { discountKobo: number; amountKobo: number }
const NAMES: Record<string, string> = { paystack: 'Paystack', flutterwave: 'Flutterwave', sandbox: 'Test payment (development only)' };
export default function Checkout() {
  const user = useParent(), asked = useSearchParams().get('package');
  const { data, error, mutate } = useApi<{ products: ProductRow[]; providers: string[] }>('/products');
  const [pick, setPick] = useState<string | null>(null), [code, setCode] = useState(''), [quote, setQuote] = useState<(Quote & { code: string; slug: string }) | null>(null);
  const [provider, setProvider] = useState(''), [busy, setBusy] = useState(false), [fail, setFail] = useState(''), [couponFail, setCouponFail] = useState(''), [again, setAgain] = useState<boolean | null>(null);
  if (error) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  const list = data.products.filter((p) => !p.quoteOnly);
  const product = list.find((p) => p.slug === (pick ?? asked)) ?? list[0];
  if (!product) return <Notice tone="warn" title="Nothing is on sale right now">Please <Link className="underline" href="/contact">contact us</Link>.</Notice>;
  const q = quote?.slug === product.slug ? quote : null;
  const pay = async () => {
    setBusy(true); setFail('');
    try { const r = await api<{ checkoutUrl: string }>('/payments/checkout', { body: { productSlug: product.slug, coupon: q?.code, provider: provider || undefined, confirmAdditional: again ?? undefined } }); window.location.assign(r.checkoutUrl); } catch (e) { setBusy(false); if (e instanceof ApiFailure && e.code === 'already_owned') setAgain(false); setFail(message(e)); }
  };
  return <div className="space-y-6"><h1 className="display-2">Your order</h1><VerifyBanner user={user} />
    <fieldset className="grid gap-3 sm:grid-cols-2"><legend className="sr-only">Package</legend>{list.map((p) => <label key={p.slug} className={`cursor-pointer rounded-2xl border-2 bg-white p-5 ${p.slug === product.slug ? 'border-ink' : 'border-line'}`}><input type="radio" name="package" className="mr-2 size-5 accent-ink align-[-3px]" checked={p.slug === product.slug} onChange={() => { setPick(p.slug); setAgain(null); setFail(''); }} /><span className="font-display text-xl font-bold">{p.name}</span><p className="mt-1 text-muted">{p.description}</p><p className="mt-2 font-display text-2xl font-bold">{formatNaira(p.priceKobo)}</p></label>)}</fieldset>
    <div className="space-y-5 rounded-2xl bg-white p-6">
      <form className="flex items-end gap-3" onSubmit={async (e) => { e.preventDefault(); setCouponFail(''); try { setQuote({ ...(await api<Quote>('/quote', { body: { productSlug: product.slug, coupon: code } })), code, slug: product.slug }); } catch (x) { setQuote(null); setCouponFail((x as ApiFailure).fields?.coupon ?? message(x)); } }}><Field label="Discount code (optional)" error={couponFail} className="flex-1"><input className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" /></Field><Button type="submit" look="quiet" disabled={!code.trim()}>Apply</Button></form>
      <dl className="space-y-2 border-t-2 border-line pt-4">{q && q.discountKobo > 0 && <><div className="flex justify-between"><dt>{product.name}</dt><dd>{formatNaira(product.priceKobo)}</dd></div><div className="flex justify-between text-palm"><dt>Discount ({q.code.toUpperCase()})</dt><dd>−{formatNaira(q.discountKobo)}</dd></div></>}<div className="flex justify-between font-display text-2xl font-bold"><dt>Total, paid once</dt><dd>{formatNaira(q?.amountKobo ?? product.priceKobo)}</dd></div></dl>
      {data.providers.length > 1 && <Field label="Pay with"><select className={inputClass} value={provider} onChange={(e) => setProvider(e.target.value)}><option value="">Recommended</option>{data.providers.map((p) => <option key={p} value={p}>{NAMES[p] ?? p}</option>)}</select></Field>}
      {fail && <Notice tone={again === false ? 'warn' : 'bad'}>{fail}</Notice>}{again !== null && <Tick label="Yes, I want to buy another one" checked={again} onChange={(e) => setAgain(e.target.checked)} />}
      <Button className="w-full" onClick={() => void pay()} busy={busy} disabled={!user.emailVerified || again === false}><Lock className="size-5" aria-hidden />Continue to payment</Button>
      <p className="text-base text-muted">You will pay on the payment company’s secure page. We never see your card details. See the <Link className="underline" href="/refund-policy">refund policy</Link>.</p>
    </div></div>;
}
