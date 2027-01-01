'use client';
import { formatDate } from '@aen/shared';
import { LevelLamps } from '@/components/art';
import { Head } from '@/components/parent/shell';
import { ButtonLink, Empty, Failed, Loading } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { CertificateRow } from '@/lib/types';
export default function Page() {
  const { data, error, mutate } = useApi<{ certificates: CertificateRow[] }>('/parent/certificates');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <><Head title="Certificates" />{data.certificates.length ? <ul className="grid gap-4 sm:grid-cols-2">{data.certificates.map((c) => <li key={c.code} className="rounded-2xl bg-white p-6"><h2 className="text-xl">{c.title}</h2><p>{c.displayName}</p><p className="text-muted">{formatDate(c.issuedAt)}. <span className="font-mono">{c.code}</span></p><ButtonLink small className="mt-4" href={`/certificate/${c.code}`}>View and print</ButtonLink></li>)}</ul> : <Empty title="No certificates yet" art={<LevelLamps level={1} />}>A certificate is issued when a child finishes all 25 lessons in a level, averages 70% or more in the quizzes, and completes the level project.</Empty>}</>;
}
