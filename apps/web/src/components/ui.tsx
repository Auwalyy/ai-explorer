'use client';
import Link from 'next/link';
import { AlertTriangle, Check, CircleCheck, Info, LoaderCircle, X } from 'lucide-react';
import { cloneElement, useEffect, useId, useRef, type ButtonHTMLAttributes, type ComponentProps, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import type { ApiFailure } from '@/lib/api';
import { cx, tone } from '@/lib/style';


const look = {
  primary: 'press bg-ink text-white hover:bg-ink-soft [--lip:var(--color-ink-lip)]',
  lamp: 'press bg-lamp text-ink hover:bg-[#ffc24a] [--lip:var(--color-lamp-lip)]',
  quiet: 'press border-2 border-line bg-white text-ink hover:border-line-lip',
  plain: 'text-ink underline decoration-2 underline-offset-4 decoration-lamp hover:decoration-ink',
  danger: 'press bg-zobo text-white hover:bg-[#a01c4b] [--lip:var(--color-zobo-lip)]',
} as const;
type Look = keyof typeof look;
const shape = (l: Look, small?: boolean) => cx('inline-flex items-center justify-center gap-2 rounded-2xl font-display font-bold disabled:cursor-not-allowed disabled:opacity-55', l === 'plain' ? 'min-h-11 px-1' : small ? 'min-h-11 px-4 text-base' : 'min-h-13 px-7 text-lg', look[l]);

export function Button({ look: l = 'primary', small, busy, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look; small?: boolean; busy?: boolean }) {
  return <button type="button" {...p} disabled={p.disabled || busy} aria-busy={busy || undefined} className={cx(shape(l, small), className)}>{busy && <LoaderCircle className="size-5 animate-spin" aria-hidden />}{children}</button>;
}
export function ButtonLink({ look: l = 'primary', small, className, ...p }: ComponentProps<typeof Link> & { look?: Look; small?: boolean }) {
  return <Link {...p} className={cx(shape(l, small), className)} />;
}

export const inputClass = 'block w-full min-h-13 rounded-2xl border-2 border-line bg-white px-4 py-2.5 text-ink transition-[border-color,box-shadow] placeholder:text-muted/70 hover:border-line-lip focus:border-adire focus:shadow-[0_0_0_4px_var(--color-adire-soft)] focus:outline-none aria-invalid:border-zobo';
/** Connects label, hint and error to one input. */
export function Field({ label, hint, error, children, className }: { label: string; hint?: ReactNode; error?: string | undefined; children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>; className?: string }) {
  const id = useId();
  return (
    <div className={cx('space-y-1.5', className)}>
      <label htmlFor={id} className="block font-display font-semibold">{label}</label>
      {hint && <p id={`${id}-h`} className="text-base text-muted">{hint}</p>}
      {cloneElement(children, { id, 'aria-describedby': cx(hint ? `${id}-h` : '', error ? `${id}-e` : '') || undefined, 'aria-invalid': !!error } as never)}
      {error && <p id={`${id}-e`} className="flex items-center gap-1.5 text-base font-semibold text-zobo"><AlertTriangle className="size-4 shrink-0" aria-hidden />{error}</p>}
    </div>
  );
}
export function Tick({ label, error, ...p }: { label: ReactNode; error?: string | undefined } & ComponentProps<'input'>) {
  const id = useId();
  return <div><label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5"><input type="checkbox" {...p} aria-invalid={!!error} aria-describedby={error ? id : undefined} className="mt-0.5 size-6 shrink-0 accent-ink" /><span>{label}</span></label>{error && <p id={id} className="font-semibold text-zobo">{error}</p>}</div>;
}

export function Notice({ tone = 'info', title, children, className }: { tone?: 'info' | 'good' | 'bad' | 'warn'; title?: string; children?: ReactNode; className?: string }) {
  const t = { info: ['bg-adire-soft text-ink', Info], good: ['bg-palm-soft text-[#064b34]', CircleCheck], bad: ['bg-zobo-soft text-[#7c1238]', AlertTriangle], warn: ['bg-lamp-soft text-lamp-ink', AlertTriangle] } as const;
  const [c, Icon] = t[tone];
  return <div role={tone === 'bad' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-2xl px-4 py-3.5', c, className)}><Icon className="mt-0.5 size-5 shrink-0" aria-hidden /><div className="min-w-0">{title && <p className="font-display font-semibold">{title}</p>}{children}</div></div>;
}
export const Loading = ({ label = 'Loading' }: { label?: string }) => <div role="status" className="flex min-h-48 items-center justify-center gap-3 text-muted"><LoaderCircle className="size-6 animate-spin" aria-hidden />{label}…</div>;
export function Failed({ error, retry }: { error: ApiFailure | Error; retry?: () => void }) {
  return <div className="mx-auto max-w-md space-y-4 py-16 text-center"><h2 className="text-2xl">{'offline' in error && error.offline ? 'No connection' : 'That did not load'}</h2><p className="text-muted">{error.message}</p>{retry && <Button look="quiet" onClick={retry}>Try again</Button>}</div>;
}
export const Empty = ({ title, children, action, art }: { title: string; children?: ReactNode; action?: ReactNode; art?: ReactNode }) => <div className="card px-6 py-10 text-center">{art && <div className="mx-auto mb-4 w-40">{art}</div>}<h3 className="text-xl">{title}</h3>{children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}{action && <div className="mt-5">{action}</div>}</div>;


export function Meter({ value, max, label, colour = 'palm', slim }: { value: number; max: number; label: string; colour?: string; slim?: boolean }) {
  const p = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cx('w-full overflow-hidden rounded-full bg-line/70', slim ? 'h-2.5' : 'h-4')}><div className={cx('relative h-full rounded-full after:absolute after:inset-x-1.5 after:top-[22%] after:h-[22%] after:rounded-full after:bg-white/35 transition-[width] duration-700', tone(colour).bar)} style={{ width: `${p}%` }} /></div>;
}
export const Pill = ({ children, colour = 'adire' }: { children: ReactNode; colour?: string }) => <span className={cx('inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap', tone(colour).soft, colour === 'marigold' ? 'text-lamp-ink' : tone(colour).text)}>{children}</span>;
export const Ticks = ({ items, className }: { items: string[]; className?: string }) => <ul className={cx('space-y-2', className)}>{items.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-1 size-5 shrink-0 text-palm" aria-hidden /><span>{f}</span></li>)}</ul>;

export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={cx('m-auto w-[calc(100%-2rem)] rounded-3xl bg-white shadow-lift open:animate-[pop_0.3s_both] p-0 text-ink backdrop:bg-ink-deep/60', wide ? 'max-w-3xl' : 'max-w-lg')}>
      {open && <div className="p-6 sm:p-7"><div className="mb-4 flex items-start justify-between gap-4"><h2 id={id} className="text-2xl">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-tint"><X className="size-5" aria-hidden /></button></div>{children}</div>}
    </dialog>
  );
}

/** A round progress picture with the number in the middle. */
export function Ring({ value, max, label, colour = 'palm', className, children }: { value: number; max: number; label: string; colour?: string; className?: string; children?: ReactNode }) {
  const p = max ? Math.min(1, value / max) : 0, c = 2 * Math.PI * 42;
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cx('relative grid shrink-0 place-items-center', className)}><svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden><circle cx="50" cy="50" r="42" fill="none" strokeWidth="12" className="stroke-line/70" /><circle cx="50" cy="50" r="42" fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${p * c} ${c}`} className={cx('transition-[stroke-dasharray] duration-1000', p === 0 && 'opacity-0', tone(colour).stroke)} /></svg><div className="relative text-center leading-none">{children}</div></div>;
}
/** Speech from Tila. The tail points to the side where Tila stands. */
export const Bubble = ({ children, side = 'left', className }: { children: ReactNode; side?: 'left' | 'bottom' | 'right'; className?: string }) => <div className={cx('relative rounded-3xl bg-white px-5 py-3.5 font-display text-lg font-semibold text-ink shadow-card', className)}><span aria-hidden className={cx('absolute size-5 rotate-45 rounded-[4px] bg-white', side === 'left' ? '-left-1.5 top-1/2 -mt-2.5' : side === 'right' ? '-right-1.5 top-1/2 -mt-2.5' : '-bottom-1.5 left-1/2 -ml-2.5')} /><div className="relative">{children}</div></div>;
const BITS = ['bg-lamp', 'bg-zobo', 'bg-palm', 'bg-adire', 'bg-sky'];
/** A short burst of paper for something finished. Decoration only, and still for anyone who prefers less motion. */
export const Burst = ({ n = 22, className }: { n?: number; className?: string }) => <span aria-hidden className={cx('pointer-events-none absolute left-1/2 top-1/2 z-20 motion-reduce:hidden', className)}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (i % 3) * 0.2, d = 90 + ((i * 37) % 90); return <span key={i} className={cx('spark absolute block', i % 2 ? 'h-3 w-2 rounded-sm' : 'size-2.5 rounded-full', BITS[i % 5])} style={{ '--x': `${Math.cos(a) * d * 1.5}px`, '--y': `${Math.sin(a) * d}px`, '--r': `${(i * 77) % 360}deg`, animationDelay: `${(i % 4) * 30}ms` } as CSSProperties} />; })}</span>;
