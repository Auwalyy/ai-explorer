'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Play } from 'lucide-react';
import { api, message, resetCache } from '@/lib/api';
import { Button, Dialog, Notice } from '../ui';
export function Launch({ id, name, small }: { id: string; name: string; small?: boolean }) {
  const r = useRouter(); const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [fail, setFail] = useState('');
  return <><Button look="lamp" small={small ?? false} onClick={() => setOpen(true)}><Play className="size-5" aria-hidden />Start learning</Button><Dialog open={open} onClose={() => setOpen(false)} title={`Hand over to ${name}`}><p>This device will switch to {name}’s lessons and sign you out. To come back to the parent pages, you will need your password.</p>{fail && <Notice tone="bad" className="mt-4">{fail}</Notice>}<div className="mt-6 flex flex-wrap gap-3"><Button busy={busy} onClick={async () => { setBusy(true); try { await api(`/parent/children/${id}/launch`, { method: 'POST' }); await resetCache(); r.push('/learn/dashboard'); } catch (e) { setFail(message(e)); setBusy(false); } }}>Hand over</Button><Button look="quiet" onClick={() => setOpen(false)}>Not now</Button></div></Dialog></>;
}
