'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Pencil, Printer, Trash2 } from 'lucide-react';
import { projectData } from '@aen/engine';
import type { ProjectSlug } from '@aen/shared';
import { api, ApiFailure, apiRetry, message, refresh, useApi } from '@/lib/api';
import { PROJECTS } from '@/lib/projects';
import { STAGE_PRESETS } from '@/lib/stages';
import { TEMPLATES } from '@/lib/python-starters';
import type { ProjectRow, Unlocked } from '@/lib/types';
import { useLearner } from '../guard';
import { UnlockDialog } from '../learn/unlock';
import { Button, Dialog, Failed, Field, inputClass, Loading, Notice } from '../ui';
import { cx } from '@/lib/style';
import { AgentEditor, LogicEditor, PythonEditor, StoryEditor } from './editors';
import { ProjectReader } from './reader';
type Full = ProjectRow & { data: unknown; revision: number };
type Data = Record<string, unknown>;
/** Fresh projects need a working first page. */
const seed = (slug: ProjectSlug, d: Data): Data => slug === 'logic-game' && !d.stage ? { ...d, stage: STAGE_PRESETS[0]!.stage } : slug === 'python-app' && !d.code ? { ...d, code: TEMPLATES[0]!.code } : slug === 'ai-storybook' && !(d.chapters as unknown[]).length ? { ...d, chapters: [{ title: '', text: '', scene: 'market' }] } : d;

function Workspace({ first, gaps0 }: { first: Full; gaps0: string[] }) {
  const me = useLearner(), r = useRouter(), lesson = useSearchParams().get('lesson'), info = PROJECTS[first.slug];
  const [title, setTitle] = useState(first.title), [data, setData] = useState<Data>(() => seed(first.slug, projectData[first.slug].parse(first.data ?? {}) as Data)), [gaps, setGaps] = useState(gaps0), [status, setStatus] = useState(first.status);
  const [save, setSave] = useState<'saved' | 'saving' | 'error' | 'stale'>('saved'), [err, setErr] = useState(''), [view, setView] = useState(false), [del, setDel] = useState(false), [busy, setBusy] = useState(false), [unlocked, setUnlocked] = useState<Unlocked | null>(null);
  const now = useRef({ title, data }), rev = useRef(first.revision), dirty = useRef(false), running = useRef<Promise<boolean> | null>(null), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), stale = useRef(false), flushRef = useRef<() => Promise<boolean>>(async () => true);
  const flush = useCallback(async (): Promise<boolean> => {
    clearTimeout(timer.current);
    if (running.current) await running.current;
    if (!dirty.current) return true;
    if (stale.current || !now.current.title.trim()) return false;
    const job = (async () => {
      dirty.current = false; setSave('saving');
      try { const x = await apiRetry<{ project: { revision: number }; gaps: string[] }>(`/learn/projects/${first._id}`, { method: 'PUT', body: { ...now.current, revision: rev.current } }, 3); rev.current = x.project.revision; setGaps(x.gaps); setErr(''); setSave(dirty.current ? 'saving' : 'saved'); return true; } catch (e) {
        dirty.current = true;
        if (e instanceof ApiFailure && e.code === 'stale') { stale.current = true; setSave('stale'); } else { setSave('error'); setErr(message(e)); timer.current = setTimeout(() => void flushRef.current(), 15_000); }
        return false;
      }
    })();
    running.current = job; const ok = await job; running.current = null;
    return ok;
  }, [first._id]);
  useEffect(() => { flushRef.current = flush; }, [flush]);
  const touch = () => { dirty.current = true; if (!stale.current) setSave('saving'); clearTimeout(timer.current); timer.current = setTimeout(() => void flushRef.current(), 1400); };
  const set = (p: Data) => { now.current = { ...now.current, data: { ...now.current.data, ...p } }; setData(now.current.data); touch(); };
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) { void flushRef.current(); e.preventDefault(); } };
    addEventListener('beforeunload', warn);
    return () => { removeEventListener('beforeunload', warn); clearTimeout(timer.current); void flushRef.current().then(() => { void refresh('/learn/projects'); void refresh('/learn/summary'); }); };
  }, []);
  const finish = async () => { setBusy(true); setErr(''); try { if (await flush()) { const x = await api<{ unlocked: Unlocked }>(`/learn/projects/${first._id}/complete`, { method: 'POST' }); setStatus('complete'); setUnlocked(x.unlocked); } } catch (e) { setErr(message(e)); } finally { setBusy(false); } };
  const remove = async () => { setBusy(true); try { await api(`/learn/projects/${first._id}`, { method: 'DELETE' }); dirty.current = false; r.push('/learn/projects'); } catch (e) { setErr(message(e)); setDel(false); setBusy(false); } };
  const d = data as never, props = { d, set: set as never };
  return (
    <div className="wrap max-w-5xl py-6 sm:py-9">
      <Link href={lesson ? `/learn/lessons/${lesson}` : '/learn/projects'} className="no-print inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-ink"><ArrowLeft className="size-5" aria-hidden />{lesson ? 'Back to my lesson' : 'All projects'}</Link>
      <div className="no-print mb-7 mt-2 flex flex-wrap items-end justify-between gap-4"><Field label={`${info.name} title`} className="min-w-0 flex-1 basis-72" error={title.trim() ? undefined : 'Give your project a name'}><input className={cx(inputClass, 'font-display text-2xl font-bold')} maxLength={80} value={title} onChange={(e) => { setTitle(e.target.value); now.current = { ...now.current, title: e.target.value }; touch(); }} /></Field>
        <div className="flex items-center gap-2"><Button look="quiet" onClick={() => setView(!view)}>{view ? <Pencil className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}{view ? 'Edit' : first.slug === 'ai-storybook' ? 'Read my book' : 'See it finished'}</Button>{view && first.slug === 'ai-storybook' && <Button onClick={() => window.print()}><Printer className="size-5" aria-hidden />Save as PDF</Button>}</div>
        <p role="status" className="basis-full text-base text-muted">{save === 'saved' ? 'Saved' : save === 'saving' ? 'Saving…' : 'Not saved yet'}{status === 'complete' && ', project finished'}</p></div>
      {save === 'stale' && <Notice tone="warn" className="mb-6" title="This project was changed somewhere else"><p>To avoid losing that work, we stopped saving here. Copy anything new you need, then load the latest copy.</p><Button small className="mt-3" onClick={() => { dirty.current = false; location.reload(); }}>Load the latest copy</Button></Notice>}
      {view ? <ProjectReader slug={first.slug} title={title} data={data} author={me.displayName} /> : first.slug === 'ai-storybook' ? <StoryEditor {...props} /> : first.slug === 'logic-game' ? <LogicEditor {...props} /> : first.slug === 'python-app' ? <PythonEditor {...props} /> : <AgentEditor {...props} />}
      <section className="no-print mt-10 rounded-2xl bg-lamp-soft p-5 sm:p-7"><h2 className="text-2xl">{status === 'complete' ? 'Project finished' : gaps.length ? 'Before you finish' : 'Ready to finish'}</h2>{status === 'complete' ? <p className="mt-2 flex items-center gap-2 text-lg"><CheckCircle2 className="shrink-0 text-palm" aria-hidden />It counts towards your certificate. You can keep improving it.</p> : <>{gaps.length > 0 ? <ul className="mt-2 list-disc space-y-1 pl-5 text-lg">{gaps.map((g) => <li key={g}>{g}</li>)}</ul> : <p className="mt-2 text-lg">Everything is there. Have one last look, then finish.</p>}<Button className="mt-4" busy={busy} disabled={gaps.length > 0 || save === 'stale'} onClick={() => void finish()}>Finish my project</Button></>}{err && <Notice tone="bad" className="mt-4">{err}</Notice>}</section>
      <Button look="plain" className="no-print mt-6" onClick={() => setDel(true)}><Trash2 className="size-5" aria-hidden />Delete this project</Button>
      <Dialog open={del} onClose={() => setDel(false)} title="Delete this project?"><p>“{title}” will be gone for good.</p><div className="mt-5 flex gap-3"><Button look="danger" busy={busy} onClick={() => void remove()}>Delete it</Button><Button look="quiet" onClick={() => setDel(false)}>Keep it</Button></div></Dialog>
      <UnlockDialog unlocked={unlocked} onClose={() => setUnlocked(null)} />
    </div>
  );
}
export function ProjectPage({ id }: { id: string }) {
  const [got, setGot] = useState<{ project: Full; gaps: string[] } | null>(null), { error, mutate } = useApi<{ project: Full; gaps: string[] }>(`/learn/projects/${id}`, { revalidateIfStale: true, dedupingInterval: 0, revalidateOnReconnect: false, onSuccess: (d) => setGot((o) => o ?? d) });
  if (error && !got) return <Failed error={error} retry={() => void mutate()} />;
  return got ? <Workspace first={got.project} gaps0={got.gaps} /> : <Loading />;
}
