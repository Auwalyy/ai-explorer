'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { formatDate, formatDateTime } from '@aen/shared';
import { AvatarArt } from '@/components/art';
import { EditChildForm, GiveConsentAgain } from '@/components/parent/child-form';
import { Launch } from '@/components/parent/launch';
import { PasswordAction } from '@/components/parent/password-action';
import { LearningReport } from '@/components/parent/report';
import { Panel } from '@/components/parent/shell';
import { Button, Dialog, Failed, Loading, Notice } from '@/components/ui';
import { api, message, refresh, useApi } from '@/lib/api';
import type { Summary } from '@/lib/types';
interface Detail extends Summary { consents: { _id: string; version: string; signedName: string; relationship: string; grantedAt: string; withdrawnAt?: string }[]; attempts: { lessonId: string; score: number; passed: boolean; createdAt: string }[] }
export default function Page() {
  const { id } = useParams<{ id: string }>(), r = useRouter(); const { data, error, mutate } = useApi<Detail>(`/parent/children/${id}`);
  const [edit, setEdit] = useState(false), [note, setNote] = useState(''), [fail, setFail] = useState('');
  if (error && !data) return <Failed error={error} {...(error.status === 404 ? {} : { retry: () => void mutate() })} />;
  if (!data) return <Loading />;
  const c = data.child, after = (m: string) => { setNote(m); void refresh('/parent'); };
  return <div className="space-y-6"><div className="flex flex-wrap items-center gap-4"><AvatarArt name={c.avatar} className="size-20" /><div className="min-w-0 flex-1"><h1 className="display-2">{c.displayName}</h1><p className="text-muted">Ages {c.ageBand}. Explorer name: <span className="font-mono text-ink">{c.username}</span></p></div>{c.status === 'active' && <Launch id={c.id} name={c.displayName} />}<Button look="quiet" onClick={() => setEdit(true)}>Edit profile</Button></div>
    {note && <Notice tone="good">{note}</Notice>}{fail && <Notice tone="bad">{fail}</Notice>}
    {c.status === 'consent-withdrawn' && <Panel title="Permission is withdrawn"><p className="mb-5">Learning records will be deleted on {c.purgeAfter ? formatDate(c.purgeAfter) : 'the scheduled date'}. Sign below to keep them and reopen the profile.</p><GiveConsentAgain child={c} onDone={() => after('The profile is open again.')} /></Panel>}
    <LearningReport s={data} attempts={data.attempts} />
    <Panel title="Access and permission"><ul className="mb-5 space-y-1">{data.consents.map((x) => <li key={x._id}>Signed by {x.signedName} ({x.relationship === 'parent' ? 'parent' : 'legal guardian'}) on {formatDateTime(x.grantedAt)}, notice {x.version}{x.withdrawnAt ? `. Withdrawn ${formatDateTime(x.withdrawnAt)}` : ''}.</li>)}</ul>
      <div className="flex flex-wrap gap-3">{c.status !== 'consent-withdrawn' && <><Button look="quiet" small onClick={() => void api(`/parent/children/${id}/status`, { body: { status: c.status === 'active' ? 'paused' : 'active' } }).then(() => after(c.status === 'active' ? 'The profile is paused and signed out everywhere.' : 'The profile is active again.'), (e: unknown) => setFail(message(e)))}>{c.status === 'active' ? 'Pause profile' : 'Resume profile'}</Button>
        <PasswordAction label="Withdraw permission" title={`Withdraw permission for ${c.displayName}?`} path={`/parent/children/${id}/consent/withdraw`} look="danger" confirm="Withdraw permission" onDone={() => after('Permission is withdrawn.')}><p>{c.displayName} will be signed out now. Progress and projects are deleted after 30 days unless you give permission again.</p></PasswordAction></>}
        <PasswordAction label="Delete profile" title={`Delete ${c.displayName}’s profile?`} path={`/parent/children/${id}`} method="DELETE" look="danger" confirm="Delete for good" onDone={() => { void refresh('/parent'); r.push('/parent/children'); }}><p>All progress, projects and certificates are deleted now. This cannot be undone. The learner place becomes free for another child.</p></PasswordAction></div></Panel>
    <Dialog open={edit} onClose={() => setEdit(false)} title="Edit profile" wide><EditChildForm child={c} onDone={() => { setEdit(false); after('Changes saved.'); }} /></Dialog></div>;
}
