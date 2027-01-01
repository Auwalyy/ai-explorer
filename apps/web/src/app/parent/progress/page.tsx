'use client';
import { useState } from 'react';
import { LearningReport } from '@/components/parent/report';
import { Head } from '@/components/parent/shell';
import { ButtonLink, Empty, Failed, Loading } from '@/components/ui';
import { cx } from '@/lib/style';
import { useApi } from '@/lib/api';
import type { ChildView, Summary } from '@/lib/types';
export default function Page() {
  const { data: k, error } = useApi<{ children: ChildView[] }>('/parent/children'); const [pick, setPick] = useState('');
  const id = pick || k?.children[0]?.id;
  const { data, error: e2, mutate } = useApi<Summary & { attempts: [] }>(id ? `/parent/children/${id}` : null);
  if (error && !k) return <Failed error={error} />;
  if (!k) return <Loading />;
  if (!k.children.length) return <Empty title="No learners yet" action={<ButtonLink href="/parent/children">Add a child</ButtonLink>}>Progress shows here once a child starts a lesson.</Empty>;
  return <><Head title="Progress" />{k.children.length > 1 && <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Choose a child">{k.children.map((c) => <button key={c.id} type="button" aria-pressed={c.id === id} onClick={() => setPick(c.id)} className={cx('min-h-11 rounded-full px-5 font-display font-semibold', c.id === id ? 'bg-ink text-white' : 'bg-white hover:bg-line')}>{c.displayName}</button>)}</div>}{e2 && !data ? <Failed error={e2} retry={() => void mutate()} /> : data ? <LearningReport s={data} attempts={data.attempts} /> : <Loading />}</>;
}
