'use client';
import { useState } from 'react';
import { cx } from '@/lib/style';

const MANGOES = [{ c: 1.2, ripe: false }, { c: 2.4, ripe: false }, { c: 3.5, ripe: false }, { c: 4.8, ripe: true }, { c: 5.6, ripe: false }, { c: 6.7, ripe: true }, { c: 7.9, ripe: true }, { c: 9, ripe: true }];
const hue = (c: number) => `hsl(${100 - c * 8} ${55 + c * 4}% ${42 + c * 1.5}%)`;
/** A real, tiny classifier: one feature, one dividing line, and an honest score. */
export function HeroDemo() {
  const [line, setLine] = useState(2);
  const right = MANGOES.filter((m) => m.c >= line === m.ripe).length;
  const best = right === 7;
  return (
    <div className="rounded-3xl bg-white p-5 text-ink sm:p-7">
      <h2 className="text-2xl">Teach a computer to pick ripe mangoes</h2>
      <p className="mt-1 text-muted">It only sees one thing: how yellow the skin is. Move the line to where “ripe” should start.</p>
      <div className="relative mt-6 h-36 rounded-2xl bg-tint" aria-hidden>
        <div className="absolute inset-y-0 right-0 rounded-r-2xl border-l-4 border-dashed border-ink bg-lamp-soft transition-[left]" style={{ left: `${line * 10}%` }} />
        {MANGOES.map((m, i) => { const ok = m.c >= line === m.ripe; return <div key={m.c} className="absolute -translate-x-1/2 text-center" style={{ left: `${m.c * 10}%`, top: i % 2 ? 64 : 14 }}><svg viewBox="0 0 40 44" className="h-11 w-10"><path d="M20 8C34 6 38 22 32 34 26 44 10 42 6 30 2 18 10 9 20 8Z" fill={hue(m.c)} /><path d="M20 9c0-5 4-7 9-7-1 5-4 7-9 7Z" fill="#0b7a55" /></svg><span className={cx('block text-sm font-bold leading-4', ok ? 'text-palm' : 'text-zobo')}>{ok ? '✓' : '✗'}</span></div>; })}
      </div>
      <label className="mt-4 block"><span className="sr-only">Where ripe starts, from green to yellow</span><input type="range" min={0} max={10} step={0.1} value={line} onChange={(e) => setLine(Number(e.target.value))} className="h-11 w-full accent-ink" /></label>
      <div className="flex justify-between text-base text-muted"><span>Green skin</span><span>Yellow skin</span></div>
      <p aria-live="polite" className={cx('mt-3 rounded-xl px-4 py-3', best ? 'bg-palm-soft' : 'bg-tint')}><strong className="font-display text-lg">{right} of 8 right.</strong> {best ? 'That is the best this computer can do. One mango looks yellow but is not ripe, so colour alone is not enough. What else would you measure?' : right >= 6 ? 'Close. Can you get one more?' : 'Try moving the line.'}</p>
    </div>
  );
}
