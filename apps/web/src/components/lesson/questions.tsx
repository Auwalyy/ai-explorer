'use client';
import { useState } from 'react';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import type { PublicQuestion } from '@aen/engine';
import { inputClass } from '../ui';
import { cx } from '@/lib/style';
import { Choices } from './controls';
type V = Record<string, unknown>;
type Q<T extends string> = Extract<PublicQuestion, { type: T }>;
const obj = (v: unknown) => (v && typeof v === 'object' ? (v as V) : {});

function Order({ q, v, set }: { q: Q<'ordering'>; v: V; set: (v: V) => void }) {
  const order = (v.order as string[] | undefined) ?? q.items;
  const move = (i: number, d: number) => { const o = [...order]; [o[i], o[i + d]] = [o[i + d]!, o[i]!]; set({ order: o }); };
  const b = 'grid size-12 shrink-0 place-items-center rounded-lg hover:bg-tint disabled:opacity-30';
  return <div><p className="mb-3 font-display text-lg font-semibold">{q.prompt}</p><ol className="space-y-2.5">{order.map((x, i) => <li key={x} className="flex items-center gap-2 rise rounded-2xl border-2 border-b-4 border-line bg-white py-1 pl-2.5 pr-1"><strong className="grid size-9 shrink-0 place-items-center rounded-xl bg-adire-soft text-adire">{i + 1}</strong><span className="min-w-0 flex-1 py-1">{x}</span><button type="button" className={b} aria-label={`Move “${x}” up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-5" /></button><button type="button" className={b} aria-label={`Move “${x}” down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-5" /></button></li>)}</ol></div>;
}
function Match({ q, v, set }: { q: Q<'matching'>; v: V; set: (v: V) => void }) {
  const m = (v.matches as string[] | undefined) ?? [];
  return <div><p className="mb-3 font-display text-lg font-semibold">{q.prompt}</p><ul className="space-y-3">{q.lefts.map((l, i) => <li key={l}><label className="grid items-center gap-2 rounded-2xl bg-page p-3 sm:grid-cols-2"><span className="font-semibold">{l}</span><select className={cx(inputClass, 'truncate')} value={m[i] ?? ''} onChange={(e) => set({ matches: q.lefts.map((_, k) => (k === i ? e.target.value : m[k] === e.target.value ? '' : (m[k] ?? ''))) })}><option value="">Choose a match</option>{q.rights.map((r) => <option key={r} value={r}>{r}{m.includes(r) && m[i] !== r ? ' (used)' : ''}</option>)}</select></label></li>)}</ul></div>;
}
/** Works by dragging, by tapping a card then a group, and from the keyboard. */
function Sort({ q, v, set }: { q: Q<'dragDrop'>; v: V; set: (v: V) => void }) {
  const p = (v.placements as Record<string, string> | undefined) ?? {}, [held, hold] = useState<string | null>(null);
  const put = (id: string, c: string | null) => { const n = { ...p }; if (c) n[id] = c; else delete n[id]; set({ placements: n }); hold(null); };
  const card = (i: { id: string; text: string }, placed: boolean) => <li key={i.id} className="flex"><button type="button" draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', i.id); hold(i.id); }} onDragEnd={() => hold(null)} aria-pressed={held === i.id} onClick={(e) => { e.stopPropagation(); hold(held === i.id ? null : i.id); }} className={cx('press min-h-12 cursor-grab rounded-2xl border-2 px-4 py-2 text-left font-semibold', held === i.id ? '-rotate-2 border-lamp-lip bg-lamp [--lip:var(--color-lamp-lip)]' : 'border-line bg-white')}>{i.text}</button>{placed && <button type="button" aria-label={`Take “${i.text}” back out`} className="grid size-12 shrink-0 place-items-center" onClick={(e) => { e.stopPropagation(); put(i.id, null); }}><X className="size-5" /></button>}</li>;
  const loose = q.items.filter((i) => !p[i.id]);
  return <div><p className="font-display text-lg font-semibold">{q.prompt}</p><p className="mb-3 text-base text-muted">{held ? 'Now choose a group for it.' : 'Drag each card, or tap a card and then tap its group.'}</p>{loose.length > 0 && <ul className="mb-5 flex flex-wrap gap-x-2.5 gap-y-3.5">{loose.map((i) => card(i, false))}</ul>}
    <div className={cx('grid gap-3', q.categories.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2')}>{q.categories.map((c) => <div key={c.id} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (q.items.some((i) => i.id === id)) put(id, c.id); }} onClick={() => { if (held) put(held, c.id); }} className={cx('min-h-36 rounded-3xl border-[3px] border-dashed p-3.5 transition-colors', held ? 'cursor-pointer border-lamp-lip bg-lamp-soft' : 'border-line bg-page')}><button type="button" disabled={!held} className="mb-2 min-h-11 w-full text-left font-display text-lg font-bold disabled:cursor-default" aria-label={held ? `Put it in “${c.label}”` : c.label} onClick={(e) => { e.stopPropagation(); if (held) put(held, c.id); }}>{c.label}</button><ul className="space-y-3">{q.items.filter((i) => p[i.id] === c.id).map((i) => card(i, true))}</ul></div>)}</div></div>;
}
export function QuestionInput({ q, value, onChange }: { q: PublicQuestion; value: unknown; onChange: (v: unknown) => void }) {
  const v = obj(value);
  switch (q.type) {
    case 'multipleChoice': return <Choices label={q.question} options={q.options.map((o) => ({ value: o.id, text: o.text }))} value={v.option as string | undefined} onChange={(option) => onChange({ option })} />;
    case 'trueFalse': return <Choices inline label={q.statement} options={[{ value: 'true', text: 'True' }, { value: 'false', text: 'False' }]} value={v.value === undefined ? undefined : String(v.value)} onChange={(x) => onChange({ value: x === 'true' })} />;
    case 'matching': return <Match q={q} v={v} set={onChange} />;
    case 'ordering': return <Order q={q} v={v} set={onChange} />;
    case 'dragDrop': return <Sort q={q} v={v} set={onChange} />;
  }
}
/** What to send when the learner leaves an ordering question exactly as shown. */
export const defaultAnswer = (q: { type: string; items?: unknown }, v: unknown) => (q.type === 'ordering' && v === undefined ? { order: q.items } : v);
export const answered = (q: PublicQuestion, v: unknown) => { const o = obj(v); return q.type === 'ordering' || (q.type === 'matching' ? ((o.matches as string[] | undefined)?.filter(Boolean).length ?? 0) === q.lefts.length : q.type === 'dragDrop' ? Object.keys((o.placements as object | undefined) ?? {}).length === q.items.length : Object.keys(o).length > 0); };
