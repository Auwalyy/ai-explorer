'use client';
import { formatDate } from '@aen/shared';
import { Badge } from '@/components/learn/badge';
import { Top } from '@/components/learn/shell';
import { ButtonLink, Failed, Loading } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  return <div className="wrap py-7 sm:py-10"><Top title="Achievements" action={<ButtonLink look="quiet" href="/learn/certificates">My certificates</ButtonLink>}>You earn these by making and finishing things. There is no time limit.</Top><ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">{s.achievements.map((a, i) => <li key={a.id} className="card flex items-center gap-4 p-5 sm:flex-col sm:p-7 sm:text-center"><Badge icon={a.icon} index={i} earned={!!a.earnedAt} className="size-24 sm:size-32" /><div><h2 className="text-xl">{a.title}</h2><p className="mt-1">{a.description}</p><p className="mt-2 text-base text-muted">{a.earnedAt ? `Earned ${formatDate(a.earnedAt)}` : 'Not yet'}</p></div></li>)}</ul></div>;
}
