'use client';
import Link from 'next/link';
import { formatDate } from '@aen/shared';
import { AvatarArt, Tila } from '@/components/art';
import { useParent } from '@/components/guard';
import { Launch } from '@/components/parent/launch';
import { Head, Panel, VerifyBanner } from '@/components/parent/shell';
import { ButtonLink, Empty, Failed, Loading, Meter, Notice, Ring } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { ChildView, LessonRow, SeatsView } from '@/lib/types';
interface Overview { announcement: string | null; seats: SeatsView; children: (ChildView & { hasCourse: boolean; overall: { completed: number; total: number }; levels: { slug: string; title: string; number: number; colour: string; completed: number; total: number }[]; next: LessonRow | null; recent: LessonRow[] })[] }
export default function Page() {
  const user = useParent();
  const { data, error, mutate } = useApi<Overview>('/parent/overview');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <div className="space-y-6"><Head title={`Hello, ${user.name.split(' ')[0]}`} /><VerifyBanner user={user} />{data.announcement && <Notice>{data.announcement}</Notice>}
    {!data.children.length && <Empty art={<Tila />} title="Add your first learner" action={<ButtonLink href="/parent/children">Create a profile</ButtonLink>}>It takes about two minutes. The first three lessons are free.</Empty>}
    {data.seats.free > 0 && data.children.length > 0 && <Notice title={`${data.seats.free} learner ${data.seats.free === 1 ? 'place is' : 'places are'} unused`}><Link className="underline" href="/parent/children">Add another child</Link></Notice>}
    {data.children.map((c) => <Panel key={c.id}><div className="flex flex-wrap items-center gap-4"><AvatarArt name={c.avatar} className="size-16" /><div className="min-w-0 flex-1"><h2 className="text-2xl"><Link href={`/parent/children/${c.id}`} className="hover:underline">{c.displayName}</Link></h2><p className="text-muted">{c.status === 'paused' ? 'Paused' : c.status === 'consent-withdrawn' ? 'Permission withdrawn' : c.lastActiveAt ? `Last here on ${formatDate(c.lastActiveAt)}` : 'Has not started yet'}</p></div>{c.status === 'active' && <Launch id={c.id} name={c.displayName} small />}</div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.3fr_1fr]"><div><div className="flex items-center gap-4"><Ring value={c.overall.completed} max={c.overall.total} label={`Lessons ${c.displayName} has finished`} className="size-20"><strong className="font-display text-xl">{c.overall.completed}</strong></Ring><h3 className="text-xl">{c.overall.completed} of {c.overall.total} lessons finished</h3></div><div className="mt-5 space-y-3">{c.levels.map((l) => <div key={l.slug}><div className="mb-1 flex justify-between"><span>{l.title}</span><span className="text-muted tabular-nums">{l.completed}/{l.total}</span></div><Meter value={l.completed} max={l.total} label={`${l.title} lessons`} colour={l.colour} slim /></div>)}</div></div>
        <div className="space-y-5 rounded-3xl bg-page p-5"><div><h3 className="text-lg">Next lesson</h3>{c.next ? <p>{c.next.number}. {c.next.title}</p> : <p className="text-muted">{c.hasCourse ? 'Every lesson is finished.' : 'The free lessons are finished.'}</p>}</div><div><h3 className="text-lg">Recently learned</h3>{c.recent.length ? <ul>{c.recent.map((l) => <li key={l.id}>{l.title}</li>)}</ul> : <p className="text-muted">Finished lessons will show here.</p>}</div>{!c.hasCourse && c.status === 'active' && <ButtonLink href={data.seats.free ? '/parent/children' : '/checkout'} small>{data.seats.free ? 'Turn on the full course' : 'Get the full course'}</ButtonLink>}</div></div></Panel>)}</div>;
}
