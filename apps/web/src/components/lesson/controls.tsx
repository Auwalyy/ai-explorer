'use client';
import { useId, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cx } from '@/lib/style';

/** One-of-many choice built on real radio buttons, so arrow keys and screen readers work. */
export function Choices<T extends string>({ label, hideLabel, options, value, onChange, inline, disabled }: { label: ReactNode; hideLabel?: boolean; options: readonly { value: T; text: ReactNode }[]; value: T | undefined; onChange: (v: T) => void; inline?: boolean; disabled?: boolean }) {
  const name = useId();
  return (
    <fieldset disabled={disabled} className="min-w-0"><legend className={hideLabel ? 'sr-only' : 'mb-3 font-display text-lg font-semibold'}>{label}</legend>
      <div className={inline ? 'flex flex-wrap gap-x-2.5 gap-y-3.5' : 'grid gap-3.5'}>{options.map((o) => <label key={o.value} className={cx('press flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-adire', inline ? 'px-3.5 py-1.5' : 'px-4 py-3', value === o.value ? 'border-lamp-lip bg-lamp-soft [--lip:var(--color-lamp-lip)]' : 'border-line bg-white')}>
        <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
        <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full border-2', value === o.value ? 'pop border-ink bg-ink' : 'border-muted')}>{value === o.value && <span className="size-2.5 rounded-full bg-lamp" />}</span><span className="min-w-0 break-words">{o.text}</span></label>)}</div>
    </fieldset>
  );
}
export function Checks({ label, options, value, onChange }: { label: ReactNode; options: readonly string[]; value: readonly number[]; onChange: (v: number[]) => void }) {
  return (
    <fieldset className="min-w-0"><legend className="mb-3 font-display text-lg font-semibold">{label}</legend><div className="grid gap-3.5">{options.map((o, i) => { const on = value.includes(i); return <label key={i} className={cx('press flex min-h-13 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-adire', on ? 'border-lamp-lip bg-lamp-soft [--lip:var(--color-lamp-lip)]' : 'border-line bg-white')}><input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? value.filter((x) => x !== i) : [...value, i].sort((a, b) => a - b))} /><span aria-hidden className={cx('grid size-5 shrink-0 place-items-center rounded border-2', on ? 'border-ink bg-ink text-lamp' : 'border-muted')}>{on && <Check className="size-4" strokeWidth={3} />}</span><span className="min-w-0 break-words">{o}</span></label>; })}</div></fieldset>
  );
}
export function Slide({ label, value, min, max, step = 1, onChange, show }: { label: ReactNode; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  const id = useId();
  return <div><div className="flex items-baseline justify-between gap-3"><label htmlFor={id} className="font-display font-semibold">{label}</label><output htmlFor={id} className="font-display text-xl font-bold tabular-nums">{show ?? value}</output></div><input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} className="slider h-11 w-full" /></div>;
}
