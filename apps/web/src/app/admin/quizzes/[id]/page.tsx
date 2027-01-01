'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { blank, BlockForm, Moves, QUESTION, say, sum, swapped, variants } from '@/components/admin/schema-form';
import { Head, Panel, useCan } from '@/components/admin/shell';
import { Button, ButtonLink, Failed, Field, inputClass, Loading, Notice } from '@/components/ui';
import { api, message, useApi } from '@/lib/api';
type Q = Record<string, unknown> & { id: string; type: string };
interface Quiz { id: string; lessonId: string; title: string; passMark: number; questions: Q[] }
const KINDS = variants(QUESTION, QUESTION, 'type');
function Editor({ first }: { first: Quiz }) {
  const [q, setQ] = useState(first), [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ bad: boolean; text: string } | null>(null), [add, setAdd] = useState('multipleChoice'), can = useCan()('content:write');
  const set = (p: Partial<Quiz>) => { setQ({ ...q, ...p }); setDirty(true); setMsg(null); };
  const save = async () => { setBusy(true); try { const r = await api<{ issues: string[] }>(`/admin/quizzes/${q.id}`, { method: 'PUT', body: { title: q.title, passMark: q.passMark, questions: q.questions } }); setDirty(false); setMsg({ bad: false, text: r.issues.length ? `Saved as a draft. Still to fix: ${r.issues.slice(0, 6).join('. ')}` : 'Saved.' }); } catch (e) { setMsg({ bad: true, text: message(e) }); } finally { setBusy(false); } };
  return <><Head title={q.title} action={<ButtonLink small look="quiet" href={`/admin/lessons/${q.lessonId}`}>Open the lesson</ButtonLink>} /><fieldset disabled={!can} className="min-w-0 space-y-5"><Panel><div className="grid gap-5 sm:grid-cols-[1fr_10rem]"><Field label="Title"><input className={inputClass} value={q.title} onChange={(e) => set({ title: e.target.value })} /></Field><Field label="Pass mark (%)"><input type="number" min={0} max={100} className={inputClass} value={q.passMark} onChange={(e) => set({ passMark: Number(e.target.value) })} /></Field></div></Panel>
    <ol className="space-y-4">{q.questions.map((x, i) => <li key={x.id}><Panel><details><summary className="flex flex-wrap items-center justify-between gap-2"><span className="min-w-0 flex-1"><strong>{i + 1}. {say(x.type)}</strong> <span className="text-muted">{sum(x) || String(x.statement ?? x.prompt ?? '')}</span></span><span onClick={(e) => e.preventDefault()}><Moves i={i} n={q.questions.length} what={`question ${i + 1}`} move={(d) => set({ questions: swapped(q.questions, i, d) })} drop={() => { if (window.confirm('Delete this question?')) set({ questions: q.questions.filter((_, k) => k !== i) }); }} /></span></summary><div className="space-y-4 pt-4"><BlockForm s={KINDS.find((k) => k.name === x.type)!.schema} root={QUESTION} value={x} onChange={(v) => set({ questions: q.questions.map((o, k) => (k === i ? (v as Q) : o)) })} /></div></details></Panel></li>)}</ol>
    <div className="flex flex-wrap items-end gap-3"><Field label="Add a question"><select className={inputClass} value={add} onChange={(e) => setAdd(e.target.value)}>{KINDS.map((k) => <option key={k.name} value={k.name}>{say(k.name)}</option>)}</select></Field><Button look="quiet" onClick={() => set({ questions: [...q.questions, blank(KINDS.find((k) => k.name === add)!.schema, QUESTION) as Q] })}><Plus className="size-5" aria-hidden />Add</Button></div></fieldset>
    {can && <div className="sticky bottom-0 mt-5 flex flex-wrap items-center gap-4 border-t-2 border-line bg-tint py-4"><Button disabled={!dirty} busy={busy} onClick={() => void save()}>Save changes</Button>{dirty && <p role="status">You have changes that are not saved.</p>}{msg && <Notice tone={msg.bad ? 'bad' : 'good'} className="basis-full">{msg.text}</Notice>}</div>}</>;
}
export default function Page() { const { id } = useParams<{ id: string }>(), { data, error, mutate } = useApi<{ quiz: Quiz }>(`/admin/quizzes/${id}`, { dedupingInterval: 0 }); if (error && !data) return <Failed error={error} retry={() => void mutate()} />; return data ? <Editor key={id} first={data.quiz} /> : <Loading />; }
