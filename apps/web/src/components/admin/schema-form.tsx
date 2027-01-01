'use client';
import { createContext, useContext, useId } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { blockSchema, questionSchema } from '@aen/shared';
import { cx } from '@/lib/style';
import { Button, inputClass } from '../ui';

/** The editor is drawn from the schemas that validate lessons, so a new activity type needs no new form. */
export interface S { type?: string; const?: unknown; enum?: string[]; properties?: Record<string, S>; required?: string[]; items?: S; prefixItems?: S[]; anyOf?: S[]; oneOf?: S[]; $ref?: string; $defs?: Record<string, S>; maxLength?: number; minItems?: number; maxItems?: number; minimum?: number; maximum?: number; default?: unknown; additionalProperties?: S | boolean; pattern?: string }
const options = { io: 'output', unrepresentable: 'any' } as const;
export const BLOCK = z.toJSONSchema(blockSchema, options) as S;
export const QUESTION = z.toJSONSchema(questionSchema, options) as S;
type Obj = Record<string, unknown>;
const follow = (s: S, root: S): S => (s.$ref ? follow(s.$ref === '#' ? root : root.$defs![s.$ref.split('/').pop()!]!, root) : s);
const kinds = (s: S) => s.oneOf ?? s.anyOf;
const tagOf = (s: S, root: S) => ['type', 'simulation', 'op', 'kind'].find((k) => kinds(s)?.every((v) => follow(v, root).properties?.[k]?.const !== undefined));
export const variants = (s: S, root: S, tag: string) => (kinds(s) ?? []).map((v) => { const f = follow(v, root); return { name: String(f.properties![tag]!.const), schema: f }; });
const newId = () => `b-${Math.random().toString(36).slice(2, 8)}`;
export function blank(s0: S, root: S, name = ''): unknown {
  const s = follow(s0, root);
  if (s.const !== undefined) return s.const;
  if (s.default !== undefined) return structuredClone(s.default);
  if (kinds(s)) return blank(kinds(s)![0]!, root, name);
  if (s.enum) return s.enum[0];
  if (s.prefixItems) return s.prefixItems.map((x) => blank(x, root));
  switch (s.type) {
    case 'object': return Object.fromEntries((s.required ?? []).map((k) => [k, blank(s.properties?.[k] ?? {}, root, k)]));
    case 'array': return Array.from({ length: s.minItems ?? 0 }, () => blank(s.items!, root));
    case 'number': case 'integer': return Math.max(0, s.minimum ?? 0);
    case 'boolean': return false;
    default: return name === 'id' ? newId() : name === 'grid' ? 'S..G' : '';
  }
}
const say = (k: string) => { const t = k.replace(/([A-Z])/g, ' $1').replace(/[-_]/g, ' ').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
const sum = (v: unknown): string => { if (v === null || typeof v !== 'object') return String(v ?? ''); const o = v as Obj; for (const k of ['text', 'name', 'left', 'label', 'term', 'word', 'title', 'question', 'op']) if (typeof o[k] === 'string' && o[k]) return o[k]; return ''; };
const HIDE = new Set(['type', 'stage', 'id']);
/** The whole block being edited, so an answer or group can be picked by its words instead of its id. */
const Whole = createContext<Obj>({});
export const BlockForm = ({ s, root, value, onChange }: { s: S; root: S; value: Obj; onChange: (v: unknown) => void }) => <Whole.Provider value={value}><ObjectFields s={s} root={root} value={value} onChange={onChange} path={String(value.id)} /></Whole.Provider>;

export function SchemaField({ name, s: s0, root, value, onChange, path }: { name: string; s: S; root: S; value: unknown; onChange: (v: unknown) => void; path: string }) {
  const s = follow(s0, root), id = useId(), label = say(name), whole = useContext(Whole);
  const pick = (name === 'answer' ? whole.options : name === 'category' ? whole.categories : undefined) as { id: string; text?: string; label?: string }[] | undefined;
  if (Array.isArray(pick) && s.type === 'string') return <label className="block"><span className="font-display font-semibold">{name === 'answer' ? 'Right answer' : 'Belongs in'}</span><select className={inputClass} value={pick.some((o) => o.id === value) ? String(value) : ''} onChange={(e) => onChange(e.target.value)}><option value="" disabled>Choose one</option>{pick.map((o) => <option key={o.id} value={o.id}>{o.text ?? o.label}</option>)}</select></label>;
  if (s.const !== undefined) return null;
  const tag = tagOf(s, root);
  if (tag) {
    const vs = variants(s, root, tag), now = vs.find((v) => v.name === (value as Obj | undefined)?.[tag]) ?? vs[0]!;
    return <div className="space-y-3"><label className="block"><span className="font-display font-semibold">{tag === 'simulation' ? 'Simulation' : label}</span><select className={inputClass} value={now.name} onChange={(e) => onChange(blank(vs.find((v) => v.name === e.target.value)!.schema, root))}>{vs.map((v) => <option key={v.name} value={v.name}>{say(v.name)}</option>)}</select></label><ObjectFields s={now.schema} root={root} value={value as Obj} onChange={onChange} path={path} skip={tag} /></div>;
  }
  if (kinds(s)) {
    // A plain choice of shapes, such as "a number, or the name of a variable".
    const list = kinds(s)!.map((k) => follow(k, root));
    if (list.every((k) => k.const !== undefined)) return <label className="block"><span className="font-display font-semibold">{label}</span><select className={inputClass} value={String(value)} onChange={(e) => onChange(list.find((k) => String(k.const) === e.target.value)!.const)}>{list.map((k) => <option key={String(k.const)}>{String(k.const)}</option>)}</select></label>;
    const i = Math.max(0, list.findIndex((k) => (k.type === 'object') === (typeof value === 'object')));
    return <div className="space-y-2"><SchemaField name={name} s={list[i]!} root={root} value={value} onChange={onChange} path={path} /><button type="button" className="min-h-11 text-base underline" onClick={() => onChange(blank(list[(i + 1) % list.length]!, root))}>Use {list[(i + 1) % list.length]!.type === 'object' ? 'a variable' : 'a fixed number'} instead</button></div>;
  }
  if (s.enum) return <label className="block"><span className="font-display font-semibold">{label}</span><select className={inputClass} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>{s.enum.map((o) => <option key={o} value={o}>{say(o)}</option>)}</select></label>;
  if (s.type === 'boolean') return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-ink" checked={value === true} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
  if (s.type === 'number' || s.type === 'integer') return <label className="block"><span className="font-display font-semibold">{label}</span><input type="number" step={s.type === 'integer' ? 1 : 'any'} min={s.minimum} max={s.maximum && s.maximum < 1e9 ? s.maximum : undefined} className={inputClass} value={Number.isFinite(value) ? (value as number) : ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} /></label>;
  if (s.prefixItems) return <Group label={label}>{s.prefixItems.map((x, i) => <SchemaField key={i} name={`${name} ${i + 1}`} s={x} root={root} path={`${path}.${i}`} value={(value as unknown[] | undefined)?.[i]} onChange={(v) => onChange(s.prefixItems!.map((_, k) => (k === i ? v : (value as unknown[])[k])))} />)}</Group>;
  if (s.type === 'array') return <ListField label={label} s={s} root={root} value={(value as unknown[] | undefined) ?? []} onChange={onChange} path={path} />;
  if (s.type === 'object' && s.properties) return <Group label={label}><ObjectFields s={s} root={root} value={(value ?? {}) as Obj} onChange={onChange} path={path} /></Group>;
  if (s.type === 'object' && typeof s.additionalProperties === 'object') {
    const o = (value ?? {}) as Obj, inner = s.additionalProperties;
    return <Group label={label}>{Object.entries(o).map(([k, v]) => <div key={k} className="space-y-2"><SchemaField name={k} s={inner} root={root} value={v} onChange={(x) => onChange({ ...o, [k]: x })} path={`${path}.${k}`} /><button type="button" className="min-h-11 text-base underline" onClick={() => onChange(Object.fromEntries(Object.entries(o).filter(([x]) => x !== k)))}>Remove {k}</button></div>)}<Button small look="quiet" onClick={() => { const k = window.prompt('Name'); if (k?.trim() && !Object.hasOwn(o, k.trim())) onChange({ ...o, [k.trim()]: blank(inner, root) }); }}><Plus className="size-4" aria-hidden />Add</Button></Group>;
  }
  const code = /code|solution|pattern|expression|equals|grid/i.test(name), long = (s.maxLength ?? 0) > 1000 || /explanation|instructions|takeaway/i.test(name);
  return <div><label htmlFor={id} className="font-display font-semibold">{label}</label>{long ? <textarea id={id} className={cx(inputClass, 'min-h-32', code && 'font-mono text-base')} spellCheck={!code} maxLength={s.maxLength} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} /> : <input id={id} className={cx(inputClass, code && 'font-mono')} maxLength={s.maxLength} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />}</div>;
}
const Group = ({ label, children }: { label: string; children: React.ReactNode }) => <fieldset className="space-y-4 rounded-xl border-2 border-line p-4"><legend className="px-1 font-display font-semibold">{label}</legend>{children}</fieldset>;
export function ObjectFields({ s, root, value, onChange, path, skip }: { s: S; root: S; value: Obj; onChange: (v: unknown) => void; path: string; skip?: string }) {
  const need = new Set(s.required ?? []);
  return <>{Object.entries(s.properties ?? {}).filter(([k]) => k !== skip && !HIDE.has(k)).map(([k, f]) => {
    if (!need.has(k) && value?.[k] === undefined) return <Button key={k} small look="quiet" onClick={() => onChange({ ...value, [k]: blank(f, root, k) })}><Plus className="size-4" aria-hidden />{say(k)} (optional)</Button>;
    return <div key={k}><SchemaField name={k} s={f} root={root} value={value?.[k]} onChange={(v) => onChange({ ...value, [k]: v })} path={`${path}.${k}`} />{!need.has(k) && <button type="button" className="min-h-11 text-base underline" onClick={() => { const { [k]: _, ...rest } = value; onChange(rest); }}>Remove {say(k).toLowerCase()}</button>}</div>;
  })}</>;
}
export const Moves = ({ i, n, what, move, drop }: { i: number; n: number; what: string; move: (d: number) => void; drop: () => void }) => { const c = 'grid size-11 place-items-center rounded-lg hover:bg-line disabled:opacity-30'; return <span className="flex shrink-0"><button type="button" className={c} disabled={i === 0} aria-label={`Move ${what} up`} onClick={() => move(-1)}><ArrowUp className="size-4" /></button><button type="button" className={c} disabled={i === n - 1} aria-label={`Move ${what} down`} onClick={() => move(1)}><ArrowDown className="size-4" /></button><button type="button" className={c} aria-label={`Delete ${what}`} onClick={drop}><Trash2 className="size-4" /></button></span>; };
export const swapped = <T,>(l: T[], i: number, d: number) => { const o = [...l]; [o[i], o[i + d]] = [o[i + d]!, o[i]!]; return o; };
function ListField({ label, s, root, value, onChange, path }: { label: string; s: S; root: S; value: unknown[]; onChange: (v: unknown) => void; path: string }) {
  const item = follow(s.items!, root), simple = item.type === 'string' || item.type === 'number' || item.type === 'integer';
  const one = label.toLowerCase().replace(/ies$/, 'y').replace(/s$/, '');
  return <Group label={`${label} (${value.length})`}>{value.map((v, i) => { const ctl = <Moves i={i} n={value.length} what={`${one} ${i + 1}`} move={(d) => onChange(swapped(value, i, d))} drop={() => onChange(value.filter((_, k) => k !== i))} />, f = <SchemaField name={`${one} ${i + 1}`} s={item} root={root} value={v} path={`${path}.${i}`} onChange={(x) => onChange(value.map((o, k) => (k === i ? x : o)))} />; return simple ? <div key={i} className="flex items-end gap-2"><div className="min-w-0 flex-1">{f}</div>{ctl}</div> : <details key={i} className="rounded-xl bg-tint p-2"><summary className="flex items-center justify-between gap-3 pl-2"><span className="min-w-0 truncate"><strong>{i + 1}.</strong> {sum(v) || one}</span><span onClick={(e) => e.preventDefault()}>{ctl}</span></summary><div className="space-y-4 p-2 pt-4">{f}</div></details>; })}{(s.maxItems === undefined || value.length < s.maxItems) && <Button small look="quiet" onClick={() => onChange([...value, blank(item, root)])}><Plus className="size-4" aria-hidden />Add {one}</Button>}</Group>;
}
export { say, sum };
