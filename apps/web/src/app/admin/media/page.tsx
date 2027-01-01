'use client';
import { useRef, useState } from 'react';
import { Copy, Upload } from 'lucide-react';
import { ART_KEYS } from '@aen/shared';
import { Head, Panel, useCan } from '@/components/admin/shell';
import { Art } from '@/components/art';
import { Button, Failed, Field, inputClass, Loading, Notice } from '@/components/ui';
import { api, message, useApi } from '@/lib/api';
interface M { _id: string; key: string; name: string; alt: string; contentType: string; size: number; url: string }
export default function Page() {
  const { data, error, mutate } = useApi<{ items: M[] }>('/admin/media'), can = useCan(), file = useRef<HTMLInputElement>(null), [alt, setAlt] = useState(''), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [copied, setCopied] = useState('');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  const copy = (t: string) => void navigator.clipboard.writeText(t).then(() => setCopied(t), () => setErr('Your browser blocked copying. Select the address and copy it by hand.'));
  return <><Head title="Media">Pictures, sounds and videos for lessons. Anyone with the address can open these files.</Head>
    {can('media:write') && <Panel title="Upload"><form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); const f = file.current?.files?.[0]; if (!f) { setErr('Choose a file first.'); return; } setBusy(true); setErr(''); try { const d = new FormData(); d.append('file', f); d.append('alt', alt); await api('/admin/media', { form: d }); setAlt(''); file.current!.value = ''; await mutate(); } catch (x) { setErr(message(x)); } finally { setBusy(false); } }}><div className="grid gap-4 lg:grid-cols-2"><Field label="File" hint="PNG, JPEG, WebP, MP3 or MP4, up to 20 MB. Smaller loads faster."><input ref={file} type="file" accept="image/png,image/jpeg,image/webp,audio/mpeg,video/mp4" className={inputClass} /></Field><Field label="Description" hint="Say what it shows, for children who cannot see or hear it."><input className={inputClass} maxLength={300} value={alt} onChange={(e) => setAlt(e.target.value)} /></Field></div>{err && <Notice tone="bad">{err}</Notice>}<Button type="submit" busy={busy}><Upload className="size-5" aria-hidden />Upload</Button></form></Panel>}
    <h2 className="mb-4 mt-8 text-2xl">Uploaded files</h2>{data.items.length ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{data.items.map((m) => <li key={m._id} className="overflow-hidden rounded-2xl bg-white">{m.contentType.startsWith('image/') ? /* eslint-disable-next-line @next/next/no-img-element -- served by the API */ <img src={m.url} alt={m.alt} loading="lazy" className="h-40 w-full object-contain bg-tint" /> : m.contentType.startsWith('audio/') ? <audio controls preload="none" src={m.url} className="w-full p-4" /> : <video controls preload="none" src={m.url} className="h-40 w-full bg-ink" />}<div className="space-y-2 p-4"><p className="font-semibold">{m.alt}</p><p className="text-base text-muted">{m.name}, {Math.ceil(m.size / 1024)} KB</p><p className="truncate font-mono text-base">{m.url}</p><Button small look="quiet" onClick={() => copy(m.url)}><Copy className="size-4" aria-hidden />{copied === m.url ? 'Copied' : 'Copy address'}</Button></div></li>)}</ul> : <p className="rounded-2xl bg-white p-6 text-muted">Nothing uploaded yet.</p>}
    <h2 className="mb-4 mt-8 text-2xl">Built-in pictures</h2><ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">{ART_KEYS.map((a) => <li key={a}><Art name={a} className="w-full rounded-xl" /><button type="button" className="min-h-11 font-mono text-base underline" onClick={() => copy(`art:${a}`)}>{copied === `art:${a}` ? 'Copied' : `art:${a}`}</button></li>)}</ul></>;
}
