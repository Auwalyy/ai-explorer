'use client';
import { formatDate } from '@aen/shared';
import { Top } from '@/components/learn/shell';
import { ICONS } from '@/components/learn/unlock';
import { ButtonLink, Failed, Loading } from '@/components/ui';
import { cx } from '@/lib/style';
import { useApi } from '@/lib/api';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  return <div className="wrap py-7 sm:py-10"><Top title="Achievements" action={<ButtonLink look="quiet" href="/learn/certificates">My certificates</ButtonLink>}>You earn these by making and finishing things. There is no time limit.</Top><ul className="grid gap-4 sm:grid-cols-2">{s.achievements.map((a) => { const I = ICONS[a.icon]!; return <li key={a.id} className={cx('flex items-center gap-4 rounded-2xl p-5', a.earnedAt ? 'bg-lamp-soft' : 'bg-tint')}><span className={cx('grid size-16 shrink-0 place-items-center rounded-2xl', a.earnedAt ? 'bg-lamp' : 'bg-white text-muted')}><I className="size-8" aria-hidden /></span><div><h2 className="text-xl">{a.title}</h2><p>{a.description}</p><p className="text-base text-muted">{a.earnedAt ? `Earned ${formatDate(a.earnedAt)}` : 'Not yet'}</p></div></li>; })}</ul></div>;
}
