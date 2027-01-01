'use client';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import type { PythonTest } from '@aen/shared';
import { explain, PyStopped, usePython, type PyError, type TestResult } from '@/lib/python';
import { message } from '@/lib/api';
import { Button, inputClass, Notice } from '../ui';
import { cx } from '@/lib/style';
const CodeEditor = dynamic(() => import('./code-editor'), { ssr: false, loading: () => <div className="h-48 rounded-xl border-2 border-line bg-white p-4 text-muted">Opening the editor…</div> });
const KEYS = ['    ', ':', '(', ')', '"', '=', '[', ']', '_', '#'];

export const ErrorHelp = ({ e }: { e: PyError }) => <div className="rounded-xl bg-zobo-soft p-4 text-[#7c1238]"><p className="font-display font-semibold">{e.line ? `Line ${e.line}: ` : ''}<span className="font-mono text-base">{e.type}</span></p><p>{explain(e)}</p><p className="mt-1 break-words font-mono text-base">Python says: {e.message}</p></div>;

/** Editor, console and checks. `onRun` reports whether the last run finished without an error. */
export function PythonLab({ code, onChange, starter, tests, samples = [], onTested, onRun }: { code: string; onChange: (c: string) => void; starter: string; tests?: PythonTest[]; samples?: string[]; onTested?: (passed: boolean[]) => void; onRun?: (ok: boolean) => void }) {
  const py = usePython();
  const [busy, setBusy] = useState(false), [out, setOut] = useState<{ output: string; error: PyError | null; asks: string | null } | null>(null), [fail, setFail] = useState('');
  const [answers, setAnswers] = useState<string[]>([]), [typed, setTyped] = useState(''), [seed, setSeed] = useState(7), [results, setResults] = useState<TestResult[] | null>(null);
  const go = async (given: string[], s: number) => {
    setBusy(true); setFail(''); setResults(null);
    try { const r = await py.run(code, given, s); setOut(r); setAnswers(given); if (r.asks === null) onRun?.(!r.error); } catch (e) { setOut(null); setFail(message(e)); if (e instanceof PyStopped) onRun?.(false); } finally { setBusy(false); }
  };
  const start = () => { const s = Math.floor(Math.random() * 1e6); setSeed(s); setTyped(''); void go([], s); };
  const check = async () => {
    setBusy(true); setFail(''); setOut(null);
    try { const r = await py.test(code, tests!, 7); setResults(r.tests); onTested?.(r.tests.map((t) => t.ok)); } catch (e) { setFail(message(e)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3">
      <CodeEditor value={code} onChange={onChange} label="Python code" />
      <div className="flex gap-1.5 overflow-x-auto pb-1 sm:hidden" role="group" aria-label="Symbols">{KEYS.map((k) => <button key={k} type="button" className="min-h-11 min-w-11 shrink-0 rounded-lg bg-tint px-2 font-mono" onPointerDown={(e) => { e.preventDefault(); document.execCommand('insertText', false, k); }}>{k.trim() || 'space'}</button>)}</div>
      <div className="flex flex-wrap gap-2">
        {busy && py.state === 'ready' ? <Button look="danger" small onClick={py.stop}><Square className="size-4" aria-hidden />Stop</Button> : <Button small look="lamp" onClick={start} busy={busy}><Play className="size-4" aria-hidden />Run</Button>}
        {tests && <Button small onClick={() => void check()} disabled={busy}>Check my code</Button>}
        <Button small look="quiet" onClick={() => { if (code === starter || window.confirm('Go back to the starting code? Your changes will be lost.')) { onChange(starter); setOut(null); setResults(null); setFail(''); } }} disabled={busy}><RotateCcw className="size-4" aria-hidden />Reset</Button>
      </div>
      <div aria-live="polite" className="space-y-3">
        {busy && py.state === 'loading' && <p className="text-muted">Getting Python ready. The first time takes longer, about 13 MB.</p>}
        {fail && <Notice tone="bad">{fail}</Notice>}
        {out && <div className="overflow-hidden rounded-xl bg-ink-deep text-white"><p className="bg-ink px-4 py-1.5 font-display text-base font-semibold">Output</p><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[0.95rem]">{out.output || (out.error || out.asks !== null ? '' : 'The program finished without printing anything.')}</pre>
          {out.asks !== null && <form className="flex gap-2 border-t border-white/20 p-3" onSubmit={(e) => { e.preventDefault(); const next = [...answers, typed]; setTyped(''); void go(next, seed); }}><input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} aria-label={out.asks || 'Your answer to the program'} placeholder={samples[answers.length] ? `For example: ${samples[answers.length]}` : 'Type an answer'} autoComplete="off" className={cx(inputClass, 'min-h-11')} /><Button type="submit" small look="lamp" busy={busy}>Enter</Button></form>}</div>}
        {out?.error && <ErrorHelp e={out.error} />}
        {results && tests && <ul className="space-y-2">{tests.map((t, i) => { const r = results[i]; return <li key={i} className={cx('rounded-xl px-4 py-3', r?.ok ? 'bg-palm-soft' : 'bg-zobo-soft')}><p className="font-semibold">{r?.ok ? '✓' : '✗'} {t.label}</p>{r && !r.ok && <div className="mt-1 text-base">{r.error ? <ErrorHelp e={r.error} /> : r.note ?? (r.wanted ? <>Your code gave <code className="font-mono">{r.got}</code>, and this check wants <code className="font-mono">{r.wanted}</code>.</> : r.output !== undefined ? <>It printed: <code className="whitespace-pre-wrap font-mono">{r.output.trim() || 'nothing'}</code></> : 'This technique is not in your code yet.')}</div>}</li>; })}</ul>}
      </div>
    </div>
  );
}
