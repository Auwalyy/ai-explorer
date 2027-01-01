'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PythonTest } from '@aen/shared';
export interface PyError { type: string; message: string; line: number | null }
export interface RunResult { output: string; error: PyError | null; asks: string | null }
export interface TestResult { ok: boolean; error?: PyError; note?: string; output?: string; got?: string; wanted?: string }
type Job = { kind: 'run'; code: string; inputs: string[]; seed: number } | { kind: 'test'; code: string; tests: PythonTest[]; seed: number };
const LIMIT = 8000;
export class PyStopped extends Error {}

/** One worker per editor. A program that runs too long is ended by destroying the worker. */
export function usePython() {
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'broken'>('idle');
  const w = useRef<Worker | null>(null), n = useRef(0), stopper = useRef<((e: Error) => void) | null>(null);
  const kill = useCallback(() => { w.current?.terminate(); w.current = null; setState('idle'); }, []);
  useEffect(() => () => { w.current?.terminate(); w.current = null; }, []);
  const boot = useCallback(() => {
    if (w.current) return w.current;
    setState('loading');
    const k = new Worker('/workers/python.js', { type: 'module' });
    k.addEventListener('message', (e: MessageEvent<{ type: string }>) => { if (e.data.type === 'ready') setState('ready'); if (e.data.type === 'broken') { setState('broken'); w.current = null; stopper.current?.(new Error('Python could not load. Check your connection and try again.')); } });
    k.addEventListener('error', () => { setState('broken'); w.current = null; stopper.current?.(new Error('Python could not load. Check your connection and try again.')); });
    return (w.current = k);
  }, []);
  const send = useCallback(<T,>(job: Job) => new Promise<T>((res, rej) => {
    const k = boot(), id = ++n.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const end = () => { clearTimeout(timer); k.removeEventListener('message', on); stopper.current = null; };
    const on = (e: MessageEvent<{ type: string; id?: number; result?: T }>) => {
      if (e.data.id !== id) return;
      // Time counts from the start of the run, not from the download.
      if (e.data.type === 'started') timer = setTimeout(() => { end(); kill(); rej(new PyStopped(`Your program ran for ${LIMIT / 1000} seconds, so we stopped it. Look for a loop that never ends.`)); }, LIMIT);
      if (e.data.type === 'result') { end(); res(e.data.result as T); }
    };
    stopper.current = (e) => { end(); rej(e); };
    k.addEventListener('message', on);
    k.postMessage({ ...job, id });
  }), [boot, kill]);
  const stop = useCallback(() => { const s = stopper.current; kill(); s?.(new PyStopped('Stopped.')); }, [kill]);
  return { state, boot, stop, run: (code: string, inputs: string[], seed: number) => send<RunResult>({ kind: 'run', code, inputs, seed }), test: (code: string, tests: PythonTest[], seed: number) => send<{ tests: TestResult[] }>({ kind: 'test', code, tests, seed }) };
}

const HELP: Record<string, string> = {
  SyntaxError: 'Python could not read this line. Look for a missing bracket, quotation mark or colon, here or on the line above.',
  IndentationError: 'The spaces at the start of this line do not match. Lines inside an if, a loop or a function need the same number of spaces.',
  TabError: 'This line mixes tabs and spaces. Delete the gap at the start and use spaces.',
  NameError: 'Python does not know this name yet. Check the spelling and capital letters, and that you made it on an earlier line. Words need quotation marks.',
  TypeError: 'Two things here do not go together, such as adding a number to text. Use int(...) or str(...) to change one of them.',
  ValueError: 'The kind of value is right, but Python cannot use it. For example, int("ten") does not work, and int("10") does.',
  IndexError: 'The list has no item at that position. Remember that counting starts at 0.',
  KeyError: 'The dictionary has no such key. Check the spelling.',
  ZeroDivisionError: 'Something was divided by zero, and that has no answer.',
  AttributeError: 'This kind of value does not have that command. Check the word after the dot.',
  ModuleNotFoundError: 'That module is not available here. You can use modules such as random and math.',
  ImportError: 'That module is not available here. You can use modules such as random and math.',
  RecursionError: 'A function kept calling itself and never stopped.',
  UnboundLocalError: 'This function uses a name before giving it a value.',
  MemoryError: 'The program tried to use too much memory. Look for a list that keeps growing.',
  EOFError: 'The program asked for more answers than it was given.',
};
export const explain = (e: PyError) => HELP[e.type] ?? 'Read the message, then look closely at the line it names.';
