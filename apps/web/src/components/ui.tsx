'use client';
import Link from 'next/link';
import { AlertTriangle, Check, CircleCheck, Info, LoaderCircle, X } from 'lucide-react';
import { cloneElement, useEffect, useId, useRef, type ButtonHTMLAttributes, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import type { ApiFailure } from '@/lib/api';
import { cx, tone } from '@/lib/style';


const look = {
  primary: 'bg-ink text-white hover:bg-ink-soft',
  lamp: 'bg-lamp text-ink hover:bg-[#ffc24a]',
  quiet: 'border-2 border-line bg-white text-ink hover:border-ink',
  plain: 'text-ink underline decoration-2 underline-offset-4 decoration-lamp hover:decoration-ink',
  danger: 'bg-zobo text-white hover:bg-[#a01c4b]',
} as const;
type Look = keyof typeof look;
const shape = (l: Look, small?: boolean) => cx('inline-flex items-center justify-center gap-2 rounded-xl font-display font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55', l === 'plain' ? 'min-h-11 px-1' : small ? 'min-h-11 px-4 text-base' : 'min-h-12 px-6 text-lg', look[l]);

export function Button({ look: l = 'primary', small, busy, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look; small?: boolean; busy?: boolean }) {
  return <button type="button" {...p} disabled={p.disabled || busy} aria-busy={busy || undefined} className={cx(shape(l, small), className)}>{busy && <LoaderCircle className="size-5 animate-spin" aria-hidden />}{children}</button>;
}
export function ButtonLink({ look: l = 'primary', small, className, ...p }: ComponentProps<typeof Link> & { look?: Look; small?: boolean }) {
  return <Link {...p} className={cx(shape(l, small), className)} />;
}

export const inputClass = 'block w-full min-h-12 rounded-xl border-2 border-line bg-white px-4 py-2.5 text-ink placeholder:text-muted/70 focus:border-adire focus:outline-none aria-invalid:border-zobo';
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
  return <div role={tone === 'bad' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-xl px-4 py-3', c, className)}><Icon className="mt-0.5 size-5 shrink-0" aria-hidden /><div className="min-w-0">{title && <p className="font-display font-semibold">{title}</p>}{children}</div></div>;
}
export const Loading = ({ label = 'Loading' }: { label?: string }) => <div role="status" className="flex min-h-48 items-center justify-center gap-3 text-muted"><LoaderCircle className="size-6 animate-spin" aria-hidden />{label}…</div>;
export function Failed({ error, retry }: { error: ApiFailure | Error; retry?: () => void }) {
  return <div className="mx-auto max-w-md space-y-4 py-16 text-center"><h2 className="text-2xl">{'offline' in error && error.offline ? 'No connection' : 'That did not load'}</h2><p className="text-muted">{error.message}</p>{retry && <Button look="quiet" onClick={retry}>Try again</Button>}</div>;
}
export const Empty = ({ title, children, action, art }: { title: string; children?: ReactNode; action?: ReactNode; art?: ReactNode }) => <div className="rounded-2xl bg-tint px-6 py-10 text-center">{art && <div className="mx-auto mb-4 w-40">{art}</div>}<h3 className="text-xl">{title}</h3>{children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}{action && <div className="mt-5">{action}</div>}</div>;


export function Meter({ value, max, label, colour = 'palm', slim }: { value: number; max: number; label: string; colour?: string; slim?: boolean }) {
  const p = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cx('w-full overflow-hidden rounded-full bg-line/70', slim ? 'h-2' : 'h-3')}><div className={cx('h-full rounded-full transition-[width] duration-700', tone(colour).bar)} style={{ width: `${p}%` }} /></div>;
}
export const Pill = ({ children, colour = 'adire' }: { children: ReactNode; colour?: string }) => <span className={cx('inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap', tone(colour).soft, colour === 'marigold' ? 'text-lamp-ink' : tone(colour).text)}>{children}</span>;
export const Ticks = ({ items, className }: { items: string[]; className?: string }) => <ul className={cx('space-y-2', className)}>{items.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-1 size-5 shrink-0 text-palm" aria-hidden /><span>{f}</span></li>)}</ul>;

export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} className={cx('m-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-ink backdrop:bg-ink-deep/60', wide ? 'max-w-3xl' : 'max-w-lg')}>
      {open && <div className="p-6"><div className="mb-4 flex items-start justify-between gap-4"><h2 id={id} className="text-2xl">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-lg hover:bg-tint"><X className="size-5" aria-hidden /></button></div>{children}</div>}
    </dialog>
  );
}
