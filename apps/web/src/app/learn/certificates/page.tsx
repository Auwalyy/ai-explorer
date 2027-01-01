'use client';
import { formatDate } from '@aen/shared';
import { Top } from '@/components/learn/shell';
import { Tila } from '@/components/art';
import { ButtonLink, Empty, Failed, Loading } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { CertificateRow } from '@/lib/types';
export default function Page() {
  const { data, error, mutate } = useApi<{ certificates: CertificateRow[] }>('/learn/certificates');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <div className="wrap max-w-4xl py-7 sm:py-10"><Top title="Certificates">Finish every lesson, quiz and project in a level to earn one.</Top>{data.certificates.length ? <ul className="space-y-4">{data.certificates.map((c) => <li key={c.code} className="flex flex-wrap items-center justify-between gap-4 card border-l-[10px] border-zobo p-6 sm:p-8"><div><h2 className="text-2xl">{c.title}</h2><p>Issued {formatDate(c.issuedAt)}</p><p className="font-mono text-base">{c.code}</p></div><ButtonLink look="lamp" href={`/certificate/${c.code}`}>Open certificate</ButtonLink></li>)}</ul> : <Empty art={<Tila className="mx-auto w-24" />} title="Your first certificate is waiting" action={<ButtonLink href="/learn/levels">See what is left</ButtonLink>}>Keep going, one lesson at a time.</Empty>}</div>;
}
