'use client';
import { agentData, AGENT_TOOLS, logicGameData, pythonAppData, runAgent, runProgram, storybookData, type AgentLogEntry, type ProjectData } from '@aen/engine';
import type { ProjectSlug } from '@aen/shared';
import { Art } from '../art';
import { Stage } from '../learn/block-lab';
import { Notice } from '../ui';
import { cx } from '@/lib/style';

/** A finished-looking book. Prints one chapter per page. */
export function Book({ title, d, author }: { title: string; d: ProjectData<'ai-storybook'>; author?: string }) {
  return <article className="mx-auto max-w-2xl space-y-6 print:max-w-none print:space-y-0 [print-color-adjust:exact]">
    <section className="overflow-hidden rounded-2xl bg-ink text-center text-white print:flex print:h-[250mm] print:flex-col print:break-after-page"><Art name={d.chapters[0]?.scene ?? 'storybook'} className="h-64 w-full print:h-[130mm]" /><div className="px-6 py-10 print:my-auto"><h2 className="display-2 break-words">{title}</h2>{author && <p className="mt-3 text-xl text-lamp">by {author}</p>}{d.hero && <p className="mt-5 text-lg">The story of {d.hero}{d.heroTrait && `, who is ${d.heroTrait}`}</p>}</div></section>
    {d.chapters.map((c, i) => <section key={i} className="overflow-hidden rounded-2xl border-2 border-line bg-white print:break-after-page print:border-0"><Art name={c.scene} className="h-52 w-full print:h-[95mm]" /><div className="p-6 sm:p-9"><p className="font-display font-semibold text-zobo">Chapter {i + 1}</p><h3 className="text-3xl break-words">{c.title || 'No title yet'}</h3><p className="mt-4 whitespace-pre-line break-words text-xl leading-relaxed">{c.text || 'This page is still empty.'}</p></div></section>)}
    {d.moral && <section className="rounded-2xl bg-lamp p-8 text-center"><p className="font-display font-semibold">What this story teaches</p><p className="mt-1 text-2xl break-words">{d.moral}</p></section>}
  </article>;
}
const STATUS = { done: ['✓ Done', 'bg-palm-soft'], waiting: ['Waiting for a person', 'bg-lamp-soft'], blocked: ['Not allowed', 'bg-zobo-soft'], stopped: ['Stopped', 'bg-tint'] } as const;
export const AgentLog = ({ log }: { log: AgentLogEntry[] }) => <ol className="space-y-2">{log.map((l) => <li key={l.step} className={cx('rounded-xl px-4 py-3', STATUS[l.status][1])}><p className="flex flex-wrap justify-between gap-x-4 font-semibold"><span>{l.step}. {l.text || 'Empty step'}</span><span>{STATUS[l.status][0]}</span></p><p className="text-base">{l.note}</p></li>)}</ol>;
const Part = ({ t, x }: { t: string; x: string }) => <div><h3 className="text-xl">{t}</h3><p className="mt-1 whitespace-pre-line break-words">{x || 'Nothing written yet.'}</p></div>;

export function ProjectReader({ slug, title, data, author }: { slug: ProjectSlug; title: string; data: unknown; author?: string }) {
  const broken = <Notice tone="bad">This project could not be shown.</Notice>;
  switch (slug) {
    case 'ai-storybook': { const d = storybookData.safeParse(data); return d.success ? <Book title={title} d={d.data} {...(author ? { author } : {})} /> : broken; }
    case 'python-app': { const d = pythonAppData.safeParse(data); return d.success ? <div className="space-y-6 rounded-2xl bg-white p-6"><Part t="What it does" x={d.data.explanation} /><div><h3 className="mb-2 text-xl">The code</h3><pre className="overflow-x-auto rounded-xl bg-ink-deep p-4 font-mono text-[0.95rem] text-white">{d.data.code}</pre></div></div> : broken; }
    case 'logic-game': { const d = logicGameData.safeParse(data); if (!d.success) return broken; const r = d.data.stage && runProgram(d.data.stage, d.data.program); return <div className="grid gap-6 rounded-2xl bg-white p-6 md:grid-cols-2">{d.data.stage && r && <div><Stage stage={d.data.stage} character={d.data.character} frame={r.frames.at(-1) ?? null} taken={new Set(r.frames.filter((f) => f.event === 'collect').map((f) => `${f.x},${f.y}`))} /><p className="mt-2 font-semibold">{r.message}</p></div>}<Part t="How the logic works" x={d.data.notes} /></div>; }
    case 'mini-ai-agent': { const p = agentData.safeParse(data); if (!p.success) return broken; const d = p.data; return <div className="space-y-6 rounded-2xl bg-white p-6"><Part t="Problem" x={d.problem} /><Part t="Goal" x={d.goal} /><Part t="Tools it may use" x={d.tools.map((t) => AGENT_TOOLS.find((a) => a.id === t)!.name).join(', ')} /><Part t="Safety rules" x={d.rules.filter(Boolean).map((r) => `• ${r}`).join('\n')} /><div><h3 className="mb-2 text-xl">Practice run, with every approval given</h3><AgentLog log={runAgent(d, Object.fromEntries(d.steps.map((_, i) => [i, true])))} /></div><Part t="Review" x={d.review} /></div>; }
  }
}
