'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AvatarArt } from '@/components/art';
import { useParent } from '@/components/guard';
import { NewChildForm } from '@/components/parent/child-form';
import { Launch } from '@/components/parent/launch';
import { Head, Panel, VerifyBanner } from '@/components/parent/shell';
import { Button, ButtonLink, Dialog, Failed, Loading, Notice, Pill } from '@/components/ui';
import { api, message, refresh, useApi } from '@/lib/api';
import type { ChildView, SeatsView } from '@/lib/types';
export default function Page() {
  const user = useParent(); const { data, error, mutate } = useApi<{ children: ChildView[]; seats: SeatsView }>('/parent/children');
  const [open, setOpen] = useState(false), [made, setMade] = useState<ChildView | null>(null), [fail, setFail] = useState('');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  const room = data.children.length < data.seats.profileLimit;
  return <div className="space-y-6"><Head title="Children" action={room && user.emailVerified ? <Button onClick={() => setOpen(true)}><Plus className="size-5" aria-hidden />Add a child</Button> : undefined}>{data.seats.total ? `${data.seats.taken} of ${data.seats.total} learner places in use.` : 'You are on the free preview: one profile and three lessons.'}</Head><VerifyBanner user={user} />
    {made && <Notice tone="good" title={`${made.displayName}’s profile is ready`}>To sign in on another device, go to <strong>Explorer sign-in</strong> and use the name <strong className="font-mono">{made.username}</strong> with the PIN you chose.</Notice>}{fail && <Notice tone="bad">{fail}</Notice>}
    {data.children.map((c) => <Panel key={c.id}><div className="flex flex-wrap items-center gap-4"><AvatarArt name={c.avatar} className="size-16" /><div className="min-w-0 flex-1"><h2 className="flex flex-wrap items-center gap-2 text-2xl">{c.displayName}<Pill colour={c.status !== 'active' ? 'zobo' : c.hasSeat ? 'palm' : 'marigold'}>{c.status === 'paused' ? 'Paused' : c.status === 'consent-withdrawn' ? 'Permission withdrawn' : c.hasSeat ? 'Full course' : 'Free preview'}</Pill></h2><p className="text-muted">Explorer name: <span className="font-mono text-ink">{c.username}</span></p></div><div className="flex flex-wrap gap-2">{!c.hasSeat && c.status === 'active' && data.seats.free > 0 && <Button small onClick={() => void api(`/parent/children/${c.id}/activate`, { method: 'POST' }).then(() => refresh('/parent'), (e: unknown) => setFail(message(e)))}>Turn on full course</Button>}{c.status === 'active' && <Launch id={c.id} name={c.displayName} small />}<ButtonLink look="quiet" small href={`/parent/children/${c.id}`}>Manage</ButtonLink></div></div></Panel>)}
    {!data.children.length && user.emailVerified && <Panel><p>No profiles yet. Add a child to begin the free lessons.</p></Panel>}
    {!room && <Panel><p>{data.seats.total ? 'Every learner place is in use.' : 'The free preview includes one profile.'} <Link className="font-semibold underline" href="/checkout">Choose a package</Link> to add more.</p></Panel>}
    <Dialog open={open} onClose={() => setOpen(false)} title="Add a child" wide><NewChildForm onDone={(c) => { setMade(c); setOpen(false); void refresh('/parent'); }} /></Dialog></div>;
}
