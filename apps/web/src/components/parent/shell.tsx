'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Award, FolderOpen, LayoutDashboard, LineChart, LogOut, Receipt, Settings, Users } from 'lucide-react';
import { api, message, resetCache } from '@/lib/api';
import type { UserView } from '@/lib/types';
import { Logo } from '../site/nav';
import { Button, Notice } from '../ui';
import { cx } from '@/lib/style';
const NAV = [['/parent/dashboard', 'Overview', LayoutDashboard], ['/parent/children', 'Children', Users], ['/parent/progress', 'Progress', LineChart], ['/parent/projects', 'Projects', FolderOpen], ['/parent/certificates', 'Certificates', Award], ['/parent/purchases', 'Purchases', Receipt], ['/parent/settings', 'Settings', Settings]] as const;
export function useSignOut(to = '/') { const r = useRouter(); return async () => { await api('/auth/logout', { method: 'POST' }); await resetCache(); r.push(to); }; }
export function ParentShell({ children }: { children: ReactNode }) {
  const path = usePathname(), out = useSignOut();
  return <div className="min-h-dvh bg-tint"><header className="no-print bg-white"><div className="wrap flex h-16 items-center justify-between"><Logo href="/parent/dashboard" /><button type="button" onClick={() => void out()} className="flex min-h-11 items-center gap-2 rounded-lg px-3 font-display font-medium hover:bg-tint"><LogOut className="size-5" aria-hidden />Sign out</button></div><nav aria-label="Parent area" className="wrap flex gap-1 overflow-x-auto border-t border-line [scrollbar-width:none]">{NAV.map(([h, t, I]) => { const on = path.startsWith(h); return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={cx('flex min-h-13 shrink-0 items-center gap-2 border-b-4 px-3 font-display font-medium', on ? 'border-lamp' : 'border-transparent text-muted hover:text-ink')}><I className="size-5" aria-hidden />{t}</Link>; })}</nav></header><main id="main" className="wrap py-8 sm:py-10">{children}</main></div>;
}
export function VerifyBanner({ user }: { user: UserView }) {
  const [m, setM] = useState('');
  if (user.emailVerified) return null;
  return <Notice tone="warn" title="Please confirm your email address"><p>You need to do this before adding a child or buying. We sent a link to {user.email}.</p>{m ? <p className="mt-2 font-semibold">{m}</p> : <Button small look="quiet" className="mt-3" onClick={() => void api('/auth/resend-verification', { method: 'POST' }).then(() => setM('Sent. Please check your inbox and spam folder.'), (e: unknown) => setM(message(e)))}>Send it again</Button>}</Notice>;
}
export const Head = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="display-2">{title}</h1>{children && <div className="mt-1.5 max-w-2xl text-muted">{children}</div>}</div>{action}</div>;
export const Panel = ({ title, children, className }: { title?: string; children: ReactNode; className?: string }) => <section className={cx('rounded-2xl bg-white p-5 sm:p-6', className)}>{title && <h2 className="mb-4 text-xl">{title}</h2>}{children}</section>;
