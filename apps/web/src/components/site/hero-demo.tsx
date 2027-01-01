'use client';
import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { cx } from '@/lib/style';
import { Burst } from '../ui';

const MANGOES = [{ c: 1.2, ripe: false }, { c: 2.4, ripe: false }, { c: 3.5, ripe: false }, { c: 4.8, ripe: true }, { c: 5.6, ripe: false }, { c: 6.7, ripe: true }, { c: 7.9, ripe: true }, { c: 9, ripe: true }];
const hue = (c: number) => `hsl(${100 - c * 8} ${55 + c * 4}% ${42 + c * 1.5}%)`;
/** A real, tiny classifier: one feature, one dividing line, and an honest score. */
export function HeroDemo() {
  const [line, setLine] = useState(2);
  const right = MANGOES.filter((m) => m.c >= line === m.ripe).length;
  const best = right === 7;
  return (
    <div className="grid gap-6 rounded-[2rem] bg-white p-5 text-ink shadow-lift sm:p-8 lg:grid-cols-[1fr_1.35fr] lg:gap-10">
      <div className="flex flex-col"><h2 className="text-3xl sm:text-4xl">Teach a computer to pick ripe mangoes</h2>
        <p className="mt-3 text-lg text-muted">It only sees one thing: how yellow the skin is. Move the line to where “ripe” should start.</p>
        <div aria-live="polite" className={cx('relative mt-5 rounded-2xl px-5 py-4 transition-colors lg:mt-auto', best ? 'bg-palm-soft' : 'bg-page')}>{best && <Burst />}<p className="font-display text-2xl font-bold tabular-nums">{right} of 8 right</p><p className="mt-1">{best ? 'That is the best this computer can do. One mango looks yellow but is not ripe, so colour alone is not enough. What else would you measure?' : right >= 6 ? 'Close. Can you get one more?' : 'Try moving the line.'}</p></div></div>
      <div><div className="relative h-52 overflow-hidden rounded-3xl bg-[#dff3e6] sm:h-60" aria-hidden>
        <svg viewBox="0 0 600 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-8 w-full"><path d="M0 0h600v16C480 40 420 6 300 22S90 44 0 20Z" fill="#0b7a55" /></svg>
        <div className="absolute inset-y-0 right-0 border-l-4 border-dashed border-ink bg-lamp/45" style={{ left: `${line * 10}%` }} /><span className="absolute bottom-3 -translate-x-1/2 rounded-full bg-ink px-3 py-0.5 font-display text-sm font-bold text-white" style={{ left: `clamp(3.5rem, ${line * 10}%, calc(100% - 3.5rem))` }}>ripe starts here</span>
        {MANGOES.map((m, i) => { const ok = m.c >= line === m.ripe; return <div key={m.c} className="absolute w-10 -translate-x-1/2 sm:w-13" style={{ left: `${m.c * 10}%`, top: i % 2 ? '46%' : '14%' }}><svg viewBox="0 0 40 44" className="w-full drop-shadow-sm"><path d="M20 0v9" stroke="#0b7a55" strokeWidth="2" /><path d="M20 8C34 6 38 22 32 34 26 44 10 42 6 30 2 18 10 9 20 8Z" fill={hue(m.c)} /><path d="M12 16c-3 4-3 9-2 13" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" fill="none" opacity=".55" /><path d="M20 9c0-5 4-7 9-7-1 5-4 7-9 7Z" fill="#0b7a55" /></svg><span key={String(ok)} className={cx('pop absolute -right-1.5 -top-1 grid size-5 place-items-center rounded-full text-white ring-2 ring-white', ok ? 'bg-palm' : 'bg-zobo')}>{ok ? <Check className="size-3.5" strokeWidth={4} /> : <X className="size-3.5" strokeWidth={4} />}</span></div>; })}
      </div>
      <label className="mt-4 block"><span className="sr-only">Where ripe starts, from green to yellow</span><input type="range" min={0} max={10} step={0.1} value={line} onChange={(e) => setLine(Number(e.target.value))} className="slider h-11 w-full" /></label>
      <div className="flex justify-between text-base text-muted"><span>Green skin</span><span>Yellow skin</span></div></div>
    </div>
  );
}
