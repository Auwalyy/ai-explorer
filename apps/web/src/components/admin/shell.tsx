'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, LogOut, Search } from 'lucide-react';
import type { Permission } from '@aen/shared';
import { message, useApi } from '@/lib/api';
import { cx } from '@/lib/style';
import { useStaff } from '../guard';
import { useSignOut } from '../parent/shell';
import { Logo } from '../site/nav';
import { Button, Dialog, Failed, inputClass, Loading, Notice } from '../ui';
export { Head, Panel } from '../parent/shell';

export const ADMIN_NAV: [string, string, Permission][] = [['/admin/analytics', 'Analytics', 'analytics:read'], ['/admin/levels', 'Levels', 'content:read'], ['/admin/lessons', 'Lessons', 'content:read'], ['/admin/quizzes', 'Quizzes', 'content:read'], ['/admin/media', 'Media', 'content:read'], ['/admin/ebooks', 'Ebooks', 'ebooks:write'], ['/admin/parents', 'Parents', 'parents:read'], ['/admin/students', 'Students', 'students:read'], ['/admin/projects', 'Projects', 'students:read'], ['/admin/certificates', 'Certificates', 'certificates:read'], ['/admin/payments', 'Payments', 'payments:read'], ['/admin/products', 'Products', 'products:write'], ['/admin/coupons', 'Coupons', 'coupons:write'], ['/admin/support', 'Support', 'support:read'], ['/admin/settings', 'Settings', 'settings:write'], ['/admin/staff', 'Staff', 'staff:write'], ['/admin/audit-logs', 'Audit log', 'audit:read']];
export const useCan = () => { const u = useStaff(); return (p: Permission) => u.permissions.includes(p); };
export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname(), can = useCan(), out = useSignOut('/login'), u = useStaff(), r = useRouter(), nav = ADMIN_NAV.filter((n) => can(n[2])), here = ADMIN_NAV.find(([h]) => path.startsWith(h));
  return <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[15rem_1fr]"><aside className="no-print bg-ink text-white on-dark lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto"><div className="flex items-center justify-between px-4 py-2 lg:block lg:py-4"><Logo href="/admin" /><select aria-label="Section" className="min-h-11 rounded-lg bg-ink-soft px-3 lg:hidden" value={here?.[0] ?? '/admin'} onChange={(e) => r.push(e.target.value)}><option value="/admin">Overview</option>{nav.map(([h, t]) => <option key={h} value={h}>{t}</option>)}</select></div>
    <nav aria-label="Admin" className="hidden px-2 lg:block">{[['/admin', 'Overview'] as const, ...nav].map(([h, t]) => { const on = h === '/admin' ? path === h : path.startsWith(h); return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('flex min-h-10 items-center rounded-xl px-3 font-display font-medium', on ? 'bg-lamp text-ink' : 'text-white/85 hover:bg-ink-soft')}>{t}</Link>; })}</nav>
    <div className="flex items-center justify-between gap-2 border-t border-white/15 px-4 py-2 text-base lg:mt-4 lg:block lg:py-4"><p className="truncate"><span className="font-semibold">{u.name}</span> <span className="text-white/70">{u.role.replace('_', ' ')}</span></p><button type="button" onClick={() => void out()} className="flex min-h-11 shrink-0 items-center gap-2"><LogOut className="size-4" aria-hidden />Sign out</button></div></aside>
    <main id="main" className="min-w-0 px-4 py-7 sm:px-8">{here && !can(here[2]) ? <Notice tone="warn" title="Your role does not include this section">Ask a super admin if you need it.</Notice> : children}</main></div>;
}
export interface Column<T> { head: string; cell: (r: T) => ReactNode; right?: boolean }
export function Table<T>({ rows, cols, id, caption, empty = 'Nothing here yet.' }: { rows: T[]; cols: Column<T>[]; id: (r: T) => string; caption: string; empty?: string }) {
  if (!rows.length) return <p className="card p-6 text-muted">{empty}</p>;
  return <div className="card overflow-x-auto"><table className="w-full text-left"><caption className="sr-only">{caption}</caption><thead><tr className="border-b border-line bg-page">{cols.map((c) => <th key={c.head} scope="col" className={cx('whitespace-nowrap px-4 py-3 font-display font-semibold', c.right && 'text-right')}>{c.head}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={id(r)} className="border-b border-line transition-colors last:border-0 hover:bg-page">{cols.map((c) => <td key={c.head} className={cx('px-4 py-2.5 align-middle', c.right && 'text-right tabular-nums')}>{c.cell(r)}</td>)}</tr>)}</tbody></table></div>;
}
interface Paged<T> { items: T[]; total: number; page: number; limit: number }
/** Searchable, paged list backed by one API address. */
export function List<T, X = object>({ path, cols, id, caption, search, filters, extra }: { path: string; cols: (reload: () => void) => Column<T>[]; id: (r: T) => string; caption: string; search?: string; filters?: { name: string; options: [string, string][] }; extra?: (d: Paged<T> & X, reload: () => void) => ReactNode }) {
  const [page, setPage] = useState(1), [text, setText] = useState(''), [q, setQ] = useState(''), [f, setF] = useState('');
  const { data, error, mutate } = useApi<Paged<T> & X>(`${path}?page=${page}&search=${encodeURIComponent(q)}${f && filters ? `&${filters.name}=${f}` : ''}`, { keepPreviousData: true });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;
  return <div className="space-y-4"><div className="flex flex-wrap gap-3">{search && <form role="search" className="flex min-w-0 flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(text.trim()); }}><input type="search" className={cx(inputClass, 'max-w-md')} aria-label={search} placeholder={search} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" look="quiet" aria-label="Search"><Search className="size-5" aria-hidden /></Button></form>}{filters && <select aria-label="Filter" className={cx(inputClass, 'w-auto')} value={f} onChange={(e) => { setF(e.target.value); setPage(1); }}><option value="">All</option>{filters.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>}</div>
    {error && !data ? <Failed error={error} retry={() => void mutate()} /> : !data ? <Loading /> : <>{extra?.(data, () => void mutate())}<Table rows={data.items} cols={cols(() => void mutate())} id={id} caption={caption} empty={q || f ? 'Nothing matches.' : 'Nothing here yet.'} />{data.total > 0 && <div className="flex items-center justify-between"><p className="text-muted">{data.total} in total</p>{pages > 1 && <div className="flex items-center gap-3"><Button small look="quiet" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}><ArrowLeft className="size-4" /></Button><span>Page {page} of {pages}</span><Button small look="quiet" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)}><ArrowRight className="size-4" /></Button></div>}</div>}</>}</div>;
}
/** A button that runs one request and reports a failure beside itself. */
export function Act({ run, children, confirm, look = 'quiet' }: { run: () => Promise<unknown>; children: ReactNode; confirm?: string; look?: 'quiet' | 'primary' | 'danger' | 'lamp' }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return <span className="inline-block"><Button small look={look} busy={busy} onClick={async () => { if (confirm && !window.confirm(confirm)) return; setBusy(true); setErr(''); try { await run(); } catch (e) { setErr(message(e)); } finally { setBusy(false); } }}>{children}</Button>{err && <span role="alert" className="mt-1 block max-w-sm text-base font-semibold text-zobo">{err}</span>}</span>;
}
/** Dialog with a form; closes after a successful save. */
export function FormDialog({ open, title, onClose, submit, save, children, wide }: { open: boolean; title: string; onClose: () => void; submit: string; save: () => Promise<unknown>; children: ReactNode; wide?: boolean }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const close = () => { setErr(''); onClose(); };
  return <Dialog open={open} onClose={close} title={title} wide={wide ?? false}><form noValidate className="space-y-5" onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { await save(); close(); } catch (x) { const f = Object.values((x as { fields?: Record<string, string> }).fields ?? {}); setErr([message(x), ...f].join(' ')); } finally { setBusy(false); } }}>{children}{err && <Notice tone="bad">{err}</Notice>}<div className="flex gap-3"><Button type="submit" busy={busy}>{submit}</Button><Button look="quiet" onClick={close}>Cancel</Button></div></form></Dialog>;
}
