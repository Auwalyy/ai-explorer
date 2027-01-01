'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BadgeCheck, Printer } from 'lucide-react';
import { brand } from '@aen/shared';
import { useApi } from '@/lib/api';
import { Adire, LogoMark, Tila } from '../art';
import { Button, Failed, Field, inputClass, Loading, Notice } from '../ui';

export function CertificateLookup() {
  const r = useRouter(); const [v, setV] = useState('');
  return <form className="flex max-w-lg flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (v.trim()) r.push(`/certificate/${encodeURIComponent(v.trim().toUpperCase())}`); }}><Field label="Certificate number" hint="It looks like AEN-XXXX-XXXX-XXXX."><input className={inputClass} value={v} onChange={(e) => setV(e.target.value)} autoCapitalize="characters" autoComplete="off" /></Field><Button type="submit" className="self-start">Check</Button></form>;
}
export function CertificateView({ code }: { code: string }) {
  const { data, error, isLoading, mutate } = useApi<{ certificate: { code: string; title: string; name: string; issuedOn: string; valid: boolean } }>(`/certificates/${encodeURIComponent(code)}`);
  if (isLoading) return <Loading />;
  if (error?.status === 404) return <Notice tone="bad" title="No certificate has that number">Check each letter and number. We never use the letters I, L or O, or the numbers 0 and 1.</Notice>;
  if (error || !data) return <Failed error={error ?? new Error('Not available')} retry={() => void mutate()} />;
  const c = data.certificate;
  if (!c.valid) return <Notice tone="bad" title="This certificate is no longer valid">It was withdrawn after it was issued.</Notice>;
  return <div className="space-y-6"><p className="no-print flex items-center gap-2 font-semibold text-palm"><BadgeCheck aria-hidden />This is a genuine {brand.name} certificate.</p>
    <article className="relative overflow-hidden rounded-xl bg-ink p-3 text-center sm:p-5 [print-color-adjust:exact]"><div className="absolute inset-0 opacity-70"><Adire id="adire-cert" ink="#3a489a" /></div><div className="relative rounded-lg bg-white px-5 py-10 sm:px-12 sm:py-14"><div className="flex items-center justify-center gap-2 font-display text-2xl font-extrabold"><LogoMark className="size-9" />{brand.name}</div><p className="mt-8 text-lg text-muted">This certificate is awarded to</p><h1 className="display-1 mt-2 break-words">{c.name}</h1><p className="mt-4 text-lg text-muted">for completing every lesson, quiz and project in</p><p className="mt-1 font-display text-2xl font-bold text-zobo sm:text-3xl">{c.title}</p><Tila className="mx-auto mt-6 w-24" /><div className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-2"><p>Issued {c.issuedOn}</p><p className="font-mono">{c.code}</p></div></div></article>
    <Button look="quiet" className="no-print" onClick={() => window.print()}><Printer className="size-5" aria-hidden />Print or save as PDF</Button></div>;
}
