'use client';
import { useState } from 'react';
import { Act, Head, Panel } from '@/components/admin/shell';
import { Failed, Field, inputClass, Loading, Notice } from '@/components/ui';
import { api, useApi } from '@/lib/api';
interface D { settings: { dailyDiscoveries?: string[]; announcement?: string }; consentVersion: string }
function Form({ d }: { d: D }) {
  const [facts, setFacts] = useState((d.settings.dailyDiscoveries ?? []).join('\n')), [note, setNote] = useState(d.settings.announcement ?? ''), [ok, setOk] = useState('');
  const put = async (k: string, value: unknown) => { setOk(''); await api(`/admin/settings/${k}`, { method: 'PUT', body: { value } }); setOk('Saved.'); };
  return <div className="space-y-5"><Head title="Settings" />{ok && <Notice tone="good">{ok}</Notice>}<Panel title="Announcement"><Field label="Message shown at the top of the parent area" hint="Leave empty to show nothing."><input className={inputClass} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} /></Field><div className="mt-4"><Act look="primary" run={() => put('announcement', note.trim())}>Save</Act></div></Panel><Panel title="Daily discoveries"><Field label="One fact on each line" hint="Learners see one each day, in order. Up to 60."><textarea className={`${inputClass} min-h-72`} value={facts} onChange={(e) => setFacts(e.target.value)} /></Field><div className="mt-4"><Act look="primary" run={() => put('dailyDiscoveries', facts.split('\n').map((x) => x.trim()).filter(Boolean))}>Save</Act></div></Panel><Panel title="Parent permission notice"><p>Current version: <strong>{d.consentVersion}</strong>. The version changes in the code together with the notice text, so each signature always matches the words that were shown.</p></Panel></div>;
}
export default function Page() { const { data, error, mutate } = useApi<D>('/admin/settings'); if (error && !data) return <Failed error={error} retry={() => void mutate()} />; return data ? <Form d={data} /> : <Loading />; }
