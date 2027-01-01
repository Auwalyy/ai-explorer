'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatNaira } from '@aen/shared';
import { Tila } from '@/components/art';
import { ButtonLink, Failed, Loading } from '@/components/ui';
import { refresh, useApi } from '@/lib/api';
interface P { payment: { reference: string; status: string; amountKobo: number; product: { name: string }; failureReason: string | null } }
export default function Complete() {
  const sp = useSearchParams(), ref = sp.get('reference') ?? sp.get('tx_ref');
  const [slow, setSlow] = useState(false);
  const { data, error, mutate } = useApi<P>(ref ? `/payments/${encodeURIComponent(ref)}` : null, { refreshInterval: (d) => (d?.payment.status === 'pending' ? 4000 : 0) });
  const s = data?.payment.status;
  useEffect(() => { const t = setTimeout(() => setSlow(true), 20_000); return () => clearTimeout(t); }, []);
  useEffect(() => { if (s === 'paid') void refresh('/parent'); }, [s]);
  if (!ref) return <Failed error={new Error('There is no payment reference in this link. Open Purchases in your dashboard to check.')} />;
  if (error) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading label="Checking with the payment company" />;
  const p = data.payment;
  const box = (mood: 'happy' | 'think' | 'wow', t: string, body: React.ReactNode) => <div className="rounded-3xl bg-white p-8 text-center"><Tila className="mx-auto w-28" mood={mood} /><h1 className="display-2 mt-5">{t}</h1><div className="mt-3 space-y-5 text-lg">{body}</div><p className="mt-6 text-base text-muted">Reference: <span className="font-mono">{p.reference}</span></p></div>;
  if (s === 'paid') return box('wow', 'The full course is open', <><p>We received {formatNaira(p.amountKobo)} for {p.product.name}. Your receipt and ebooks are on their way by email.</p><ButtonLink href="/parent/children">Set up learners</ButtonLink></>);
  if (s === 'pending') return box('think', 'Waiting for confirmation', <><p>The payment company has not confirmed this yet. This page checks by itself.</p>{slow && <p className="text-muted">This can take longer with bank transfer or USSD. You can close this page. We will email you when it is confirmed.</p>}<ButtonLink href="/parent/purchases" look="quiet">See my purchases</ButtonLink></>);
  if (s === 'review') return box('think', 'We need to check this payment', <><p>The details we received do not match the order, so we have paused it. Nothing is lost. Send us the reference below.</p><ButtonLink href="/contact?topic=payment">Contact us</ButtonLink></>);
  if (s === 'refunded' || s === 'refunding') return box('think', 'This payment was refunded', <ButtonLink href="/parent/purchases" look="quiet">See my purchases</ButtonLink>);
  return box('think', 'The payment did not go through', <><p>{p.failureReason ?? 'The bank did not complete it.'} You have not been given access, and you can try again.</p><ButtonLink href="/checkout">Try again</ButtonLink></>);
}
