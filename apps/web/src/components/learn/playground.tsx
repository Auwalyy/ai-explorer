'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Save } from 'lucide-react';
import type { Program } from '@aen/shared';
import { api, message, refresh } from '@/lib/api';
import { EXERCISES, TEMPLATES } from '@/lib/python-starters';
import { ALL_GROUPS, STAGE_PRESETS } from '@/lib/stages';
import type { ProjectRow } from '@/lib/types';
import { useLearner } from '../guard';
import { Choices } from '../lesson/controls';
import { Hints } from '../lesson/block';
import { Button, Notice } from '../ui';
import { cx } from '@/lib/style';
import type { Saved } from './block-canvas';
import { BlockLab } from './block-lab';
import { PythonLab } from './python-lab';
import { Top } from './shell';
export const Tabs = ({ on }: { on: 'blocks' | 'python' }) => <div className="mb-7 flex gap-3" role="navigation" aria-label="Playgrounds">{(['blocks', 'python'] as const).map((k) => <Link key={k} href={`/learn/playground/${k}`} aria-current={on === k ? 'page' : undefined} className={cx('press flex min-h-13 items-center rounded-2xl border-2 px-6 font-display text-lg font-bold', on === k ? 'border-adire bg-adire text-white [--lip:var(--color-adire-lip)]' : 'border-line bg-white')}>{k === 'blocks' ? 'Blocks' : 'Python'}</Link>)}</div>;
function SaveAs({ make }: { make: () => { slug: string; title: string; data: unknown } }) {
  const r = useRouter(), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return <div className="space-y-3"><Button look="quiet" busy={busy} onClick={() => { setBusy(true); setErr(''); void api<{ project: ProjectRow }>('/learn/projects', { body: make() }).then(({ project }) => { void refresh('/learn/projects'); r.push(`/learn/projects/${project._id}`); }, (e: unknown) => { setErr(message(e)); setBusy(false); }); }}><Save className="size-5" aria-hidden />Save as a project</Button>{err && <Notice tone="bad">{err}</Notice>}</div>;
}
export function PythonPlayground() {
  const [id, setId] = useState('t:blank'), item = id.startsWith('t:') ? TEMPLATES.find((t) => t.id === id.slice(2))! : EXERCISES.find((t) => t.id === id.slice(2))!, ex = 'tests' in item ? item : null;
  const [codes, setCodes] = useState<Record<string, string>>({}), code = codes[id] ?? item.code, [won, setWon] = useState<string[]>([]);
  return <div className="wrap max-w-5xl space-y-7 py-7 sm:py-10"><Tabs on="python" /><Top title="Python playground">Your code runs on this device, in a sealed box with no internet.</Top>
    <Choices inline label="Try something" options={TEMPLATES.map((t) => ({ value: `t:${t.id}`, text: t.name }))} value={id} onChange={setId} /><Choices inline label="Practise" options={EXERCISES.map((t) => ({ value: `e:${t.id}`, text: `${won.includes(t.id) ? '✓ ' : ''}${t.name}` }))} value={id} onChange={setId} />
    {ex ? <p className="rounded-xl bg-lamp-soft px-4 py-3 text-lg"><strong>Your task:</strong> {ex.task}</p> : <p className="text-lg">{(item as (typeof TEMPLATES)[number]).about}</p>}
    <PythonLab key={id} code={code} starter={item.code} samples={item.samples ?? []} {...(ex ? { tests: ex.tests, onTested: (p: boolean[]) => { if (p.every(Boolean)) setWon((w) => [...new Set([...w, ex.id])]); } } : {})} onChange={(c) => setCodes({ ...codes, [id]: c })} />{ex && <Hints key={`h${id}`} hints={[ex.hint]} />}{ex && won.includes(ex.id) && <Notice tone="good">That works. Try the next one.</Notice>}
    <SaveAs make={() => ({ slug: 'python-app', title: item.name, data: { template: ex ? 'blank' : item.id, code } })} /></div>;
}
export function BlocksPlayground() {
  const me = useLearner(), [id, setId] = useState(STAGE_PRESETS[0]!.id), s = STAGE_PRESETS.find((x) => x.id === id)!, work = useRef<Record<string, { workspace: Saved; program: Program }>>({}), [won, setWon] = useState<string[]>([]), [shown, setShown] = useState<Saved | null>(null);
  return <div className="wrap max-w-6xl space-y-7 py-7 sm:py-10"><Tabs on="blocks" /><Top title="Blocks playground">Join blocks under “when run starts”, then press Run.</Top>
    <Choices inline label="Choose a map" options={STAGE_PRESETS.map((x, i) => ({ value: x.id, text: `${won.includes(x.id) ? '✓ ' : `${i + 1}. `}${x.name}` }))} value={id} onChange={(n) => { setShown(work.current[n]?.workspace ?? null); setId(n); }} /><p className="text-lg">{s.tip}</p>
    <BlockLab key={id} stage={s.stage} groups={ALL_GROUPS} character={me.avatar} saved={shown} onChange={(workspace, program) => { work.current[id] = { workspace, program }; }} onFinish={(r) => { if (r.success) setWon((w) => [...new Set([...w, id])]); }} />
    <SaveAs make={() => ({ slug: 'logic-game', title: s.name, data: { character: me.avatar, stageId: id, stage: s.stage, ...work.current[id] } })} /></div>;
}
