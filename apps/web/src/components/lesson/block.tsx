'use client';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, MessagesSquare } from 'lucide-react';
import { words, type PublicBlock, type PublicQuestion } from '@aen/engine';
import { isInteractive, type Program } from '@aen/shared';
import { api, message } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { PROJECTS } from '@/lib/projects';
import type { GradeView, ProjectRow } from '@/lib/types';
import { Art, Tila } from '../art';
import { NightVillage } from '../worlds';
import { useLearner } from '../guard';
import { BlockLab } from '../learn/block-lab';
import type { Saved } from '../learn/block-canvas';
import { PythonLab } from '../learn/python-lab';
import { Markdown } from '../markdown';
import { Burst, Button, inputClass, Notice, Tick } from '../ui';
import { cx } from '@/lib/style';
import { Choices } from './controls';
import { answered, defaultAnswer, QuestionInput } from './questions';
import { ReadAloud } from './read-aloud';
import { Simulation } from './simulations';

type Of<T extends string> = Extract<PublicBlock, { type: T }>;
type Rec = Record<string, unknown>;
const rec = (v: unknown) => (v && typeof v === 'object' ? (v as Rec) : {});

export function Picture({ src, alt, className }: { src: string; alt: string; className?: string }) {
  if (src.startsWith('art:')) return <Art name={src.slice(4)} label={alt} className={cx('w-full rounded-2xl', className)} />;
  // eslint-disable-next-line @next/next/no-img-element -- CMS uploads are served by the API with their own caching
  return <img src={src} alt={alt} loading="lazy" className={cx('w-full rounded-2xl', className)} />;
}
const MOODS = ['happy', 'think', 'wow'] as const;
function Story({ b }: { b: Of<'story'> }) {
  const [i, setI] = useState(0), p = b.panels[i]!, n = b.panels.length, calm = useLearner().preferences.readAloud;
  return <section aria-label={b.title} className="relative isolate overflow-hidden rounded-[2rem] bg-ink-deep text-white shadow-card on-dark"><NightVillage className="absolute inset-0 -z-10 h-full w-full" /><div className="p-5 sm:p-8"><h3 className="text-2xl sm:text-3xl">{b.title}</h3><div className="flex items-end gap-5 py-5"><Tila mood={MOODS[i % 3]!} className="bob hidden w-28 shrink-0 sm:block" /><div aria-live="polite" className="min-h-36 flex-1"><div key={i} className="rise relative rounded-3xl bg-white p-5 text-ink shadow-lift sm:mb-10 sm:p-6"><span aria-hidden className="absolute -left-1.5 bottom-9 hidden size-5 rotate-45 rounded-[4px] bg-white sm:block" />{p.speaker && <p className="mb-1 font-display font-bold text-zobo">{p.speaker}</p>}<Markdown text={p.text} className="relative text-lg leading-relaxed sm:text-xl" /></div></div></div><div className="flex items-center justify-between gap-3"><div className="flex gap-2"><button type="button" aria-label="Previous part" disabled={i === 0} onClick={() => setI(i - 1)} className="grid size-13 place-items-center rounded-2xl bg-white/20 hover:bg-white/30 disabled:opacity-30"><ChevronLeft /></button><button type="button" aria-label="Next part" disabled={i === n - 1} onClick={() => setI(i + 1)} className="press grid size-13 place-items-center rounded-2xl bg-lamp text-ink [--lip:var(--color-lamp-lip)] disabled:opacity-30"><ChevronRight /></button></div><span className="flex items-center gap-3"><span aria-hidden className="flex gap-1.5">{b.panels.map((_, k) => <span key={k} className={cx('h-2.5 rounded-full transition-all', k === i ? 'w-7 bg-lamp' : k < i ? 'w-2.5 bg-lamp' : 'w-2.5 bg-white/35')} />)}</span><span className="tabular-nums">{i + 1} of {n}</span></span></div>{calm && <div className="mt-4 text-ink"><ReadAloud key={i} text={p.text} /></div>}</div></section>;
}
function PromptBuilder({ b, value, set }: { b: Of<'promptBuilder'>; value: unknown; set: (v: unknown) => void }) {
  const vals = rec(rec(value).values) as Record<string, string>, [ticks, setTicks] = useState<number[]>([]);
  const put = (id: string, x: string) => set({ values: { ...vals, [id]: x } });
  const built = b.template.split(/(\{[a-z0-9-]+\})/g);
  return <div className="space-y-6"><Markdown text={b.instructions} />{b.fields.map((f) => { const own = vals[f.id] !== undefined && !f.options.includes(vals[f.id]!); return <div key={f.id} className="space-y-2">{f.options.length > 0 && <Choices inline label={f.label} options={f.options.map((o) => ({ value: o, text: o }))} value={vals[f.id]} onChange={(x) => put(f.id, x)} />}{f.allowOwn && <label className="block"><span className={f.options.length ? 'text-base text-muted' : 'font-display text-lg font-semibold'}>{f.options.length ? 'Or write your own' : f.label}</span><input className={cx(inputClass, 'mt-1')} maxLength={200} value={own ? vals[f.id] : ''} onChange={(e) => put(f.id, e.target.value)} /></label>}</div>; })}
    <div className="rounded-3xl bg-ink p-5 text-white sm:p-6"><p className="mb-1 font-display font-bold text-lamp">Your prompt</p><p className="whitespace-pre-line break-words text-lg">{built.map((s, i) => { const id = /^\{(.+)\}$/.exec(s)?.[1]; return id ? <span key={i} className={vals[id] ? 'font-semibold text-lamp' : 'text-white/60'}>{vals[id] || `(${b.fields.find((f) => f.id === id)?.label.toLowerCase() ?? id})`}</span> : s; })}</p></div>
    <fieldset><legend className="font-display font-semibold">Check your own prompt</legend>{b.checklist.map((c, i) => <Tick key={c} label={c} checked={ticks.includes(i)} onChange={() => setTicks(ticks.includes(i) ? ticks.filter((x) => x !== i) : [...ticks, i])} />)}</fieldset></div>;
}
function ProjectTask({ b, lessonId, value, set }: { b: Of<'projectTask'>; lessonId: string; value: unknown; set: (v: unknown) => void }) {
  const done = (rec(value).stepsDone as number[] | undefined) ?? [], r = useRouter(), [busy, setBusy] = useState(false), [err, setErr] = useState(''), p = PROJECTS[b.projectSlug];
  const open = async () => {
    setBusy(true); setErr('');
    try {
      const { projects } = await api<{ projects: ProjectRow[] }>('/learn/projects');
      const mine = projects.find((x) => x.slug === b.projectSlug) ?? (await api<{ project: ProjectRow }>('/learn/projects', { body: { slug: b.projectSlug, title: p.first } })).project;
      r.push(`/learn/projects/${mine._id}?lesson=${lessonId}`);
    } catch (e) { setErr(message(e)); setBusy(false); }
  };
  return <div className="space-y-4"><Markdown text={b.instructions} /><Button look="lamp" busy={busy} onClick={() => void open()}>Open my {p.noun}<ArrowRight className="size-5" aria-hidden /></Button>{err && <Notice tone="bad">{err}</Notice>}<fieldset><legend className="font-display font-semibold">Tick each step when you have done it</legend>{b.steps.map((s, i) => <Tick key={s} label={s} checked={done.includes(i)} onChange={() => set({ stepsDone: done.includes(i) ? done.filter((x) => x !== i) : [...done, i] })} />)}</fieldset></div>;
}
export function Hints({ hints }: { hints: readonly string[] }) {
  const t = useT(), [n, setN] = useState(0);
  return <div className="space-y-2">{hints.slice(0, n).map((h) => <p key={h} className="rise flex gap-2.5 rounded-2xl bg-lamp-soft px-4 py-3 text-lamp-ink"><Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden />{h}</p>)}{n < hints.length && <Button look="plain" onClick={() => setN(n + 1)}><Lightbulb className="size-5" aria-hidden />{n ? t('anotherHint') : t('hint')}</Button>}</div>;
}
export function Feedback({ r, tries }: { r: GradeView; tries: number }) {
  const all = <>{r.details && r.details.length > 0 && <ul className="mt-1 list-disc space-y-1 pl-5">{r.details.map((d) => <li key={d}>{d}</li>)}</ul>}{r.explanation && (r.correct || tries >= 3) && <Markdown text={r.explanation} className="mt-2" />}</>;
  return <div role="status" className={cx('pop relative flex items-start gap-4 rounded-3xl p-4 sm:p-5', r.correct ? 'bg-palm-soft text-[#064b34]' : 'bg-lamp-soft text-lamp-ink')}>{r.correct && <Burst className="left-12! top-12!" />}<Tila mood={r.correct ? 'wow' : 'think'} className="w-14 shrink-0 sm:w-16" /><div className="min-w-0 self-center"><p className="font-display text-xl font-bold leading-snug">{r.feedback}</p>{all}</div></div>;
}

export function LessonBlock({ b, lessonId, value, set, submit, done, required }: { b: PublicBlock; lessonId: string; value: unknown; set: (v: unknown) => void; submit: (v: unknown) => Promise<GradeView>; done: boolean; required: boolean }) {
  const t = useT(), read = useLearner().preferences.readAloud;
  const [res, setRes] = useState<GradeView | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [tries, setTries] = useState(0);
  const check = async (v: unknown) => { setBusy(true); setErr(''); try { const r = await submit(v); setRes(r); setTries((n) => n + (r.correct ? 0 : 1)); } catch (e) { setErr(message(e)); } finally { setBusy(false); } };
  const edit = (v: unknown) => { setRes(null); set(v); };

  if (!isInteractive(b.type)) switch (b.type) {
    case 'heading': return <h2 className="pt-3 text-2xl sm:text-3xl">{b.text}</h2>;
    case 'richText': return <div className="card p-5 sm:p-8"><Markdown text={b.body} className="max-w-[44rem] text-lg" />{read && <div className="mt-3"><ReadAloud text={b.body} /></div>}</div>;
    case 'image': return <figure><Picture src={b.src} alt={b.alt} className="max-h-96 object-cover" />{b.caption && <figcaption className="mt-2 text-muted">{b.caption}</figcaption>}</figure>;
    case 'video': case 'audio': return <figure className="space-y-2"><p className="font-display text-lg font-semibold">{b.title}</p>{b.type === 'video' ? <video controls preload="none" src={b.src} className="w-full rounded-2xl bg-ink" /> : <audio controls preload="none" src={b.src} className="w-full" />}<details className="rounded-xl bg-tint px-4 py-3"><summary className="font-semibold">Read the words instead</summary><Markdown text={b.transcript} className="mt-3" /></details></figure>;
    case 'story': return <Story b={b} />;
    case 'glossary': return <dl className="grid gap-4 sm:grid-cols-2">{b.terms.map((x, i) => <div key={x.term} className={cx('rounded-3xl p-5', ['bg-adire-soft', 'bg-zobo-soft', 'bg-palm-soft', 'bg-lamp-soft'][i % 4])}><dt className="font-display text-xl font-bold">{x.term}</dt><dd>{x.meaning}</dd></div>)}</dl>;
    case 'parentDiscussion': return <aside className="flex gap-4 rounded-3xl bg-palm-soft p-5 sm:p-6"><span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-palm text-white"><MessagesSquare className="size-7" aria-hidden /></span><div><p className="font-display font-semibold">Talk about it at home</p><p className="text-lg">{b.question}</p>{b.tip && <p className="mt-2 text-base">For the grown-up: {b.tip}</p>}</div></aside>;
    default: return null;
  }
  const checkBtn = (v: unknown, can = true) => <Button look={done && !res ? 'quiet' : 'lamp'} busy={busy} disabled={!can} onClick={() => void check(v)}>{done && !res ? t('tryAgain') : t('check')}</Button>;
  let body: ReactNode, title: string | null = null, hints: readonly string[] | null = null;
  switch (b.type) {
    case 'multipleChoice': case 'trueFalse': case 'matching': case 'ordering': case 'dragDrop': { const q = b as PublicQuestion; hints = b.hints; body = <><QuestionInput q={q} value={value} onChange={edit} />{checkBtn(defaultAnswer(b, value), answered(q, value))}</>; break; }
    case 'simulation': title = b.title; hints = b.hints; body = <><Markdown text={b.instructions} /><Simulation setup={b.setup} value={value} onChange={edit} />{checkBtn(value)}</>; break;
    case 'promptBuilder': body = <><PromptBuilder b={b} value={value} set={edit} />{checkBtn(value)}</>; break;
    case 'blockly': { title = b.title; hints = b.hints; const v = rec(value); body = <><Markdown text={b.instructions} /><BlockLab stage={b.stageConfig} groups={b.toolbox} saved={(v.workspace as Saved | undefined) ?? null} maxBlocks={b.maxBlocks} onChange={(workspace, program) => edit({ workspace, program })} onFinish={(r, program: Program) => { if (r.success) void check({ workspace: rec(value).workspace, program }); }} /></>; break; }
    case 'python': { title = b.title; hints = b.hints; const code = (rec(value).code as string | undefined) ?? b.starterCode; body = <><Markdown text={b.instructions} /><PythonLab code={code} starter={b.starterCode} tests={b.tests} samples={b.sampleInputs} onChange={(c) => edit({ code: c, passed: [] })} onTested={(passed) => void check({ code, passed })} /></>; break; }
    case 'reflection': { const s = (rec(value).text as string | undefined) ?? '', n = words(s); body = <><label className="block"><span className="font-display text-lg font-semibold">{b.question}</span>{b.starters.length > 0 && <span className="mt-2 flex flex-wrap gap-2">{b.starters.map((x) => <button key={x} type="button" className="min-h-11 rounded-lg bg-adire-soft px-3 text-left" onClick={() => edit({ text: s ? `${s} ${x} ` : `${x} ` })}>{x}</button>)}</span>}<textarea className={cx(inputClass, 'mt-3 min-h-36')} maxLength={3000} value={s} onChange={(e) => edit({ text: e.target.value })} /></label><p className="text-base text-muted">{n} {n === 1 ? 'word' : 'words'}. Write at least {b.minWords}. Your parent or guardian may read this, so leave out private details such as your address.</p>{checkBtn({ text: s }, n > 0)}</>; break; }
    case 'projectTask': title = 'Your project'; body = <><ProjectTask b={b} lessonId={lessonId} value={value} set={edit} />{checkBtn(value)}</>; break;
    default: return null;
  }
  return (
    <section id={b.id} className={cx('scroll-mt-28 space-y-5 rounded-[2rem] border-[3px] bg-white p-4 shadow-card transition-colors sm:p-8', done ? 'border-palm' : 'border-white')}>
      {(title || done || !required) && <div className="flex flex-wrap items-center justify-between gap-2">{title ? <h3 className="text-2xl">{title}</h3> : <span />}{done ? <span className="pop inline-flex items-center gap-1.5 rounded-full bg-palm px-3.5 py-1 font-display font-bold text-white"><CheckCircle2 className="size-5" aria-hidden />{t('done')}</span> : !required && <span className="text-base text-muted">Extra, if you like</span>}</div>}
      {body}
      <div aria-live="polite">{err && <Notice tone="bad">{err}</Notice>}{res && <Feedback r={res} tries={tries} />}</div>
      {hints && !res?.correct && <Hints hints={hints} />}
    </section>
  );
}
