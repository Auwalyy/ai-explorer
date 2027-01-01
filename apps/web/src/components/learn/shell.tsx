'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Award, BookOpen, Code2, FolderOpen, Home, LogOut, User } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { api, message, resetCache } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { AvatarArt } from '../art';
import { useLearner } from '../guard';
import { Logo } from '../site/nav';
import { Notice } from '../ui';
import { cx } from '@/lib/style';
const NAV = [['/learn/dashboard', 'home', Home, []], ['/learn/levels', 'lessons', BookOpen, ['/learn/lessons']], ['/learn/projects', 'projects', FolderOpen, []], ['/learn/playground/blocks', 'playground', Code2, ['/learn/playground']], ['/learn/achievements', 'awards', Award, ['/learn/certificates']]] as const;
export const DRAFTS = 'aen-drafts:';
export function useLearnerSignOut() {
  const r = useRouter();
  return async () => {
    await api('/auth/logout', { method: 'POST' });
    // Unsent work must not stay on a shared device after someone signs out.
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(DRAFTS)) sessionStorage.removeItem(k);
    window.speechSynthesis?.cancel();
    await resetCache(); r.push('/play');
  };
}
function Offline() {
  const [off, set] = useState(false);
  useEffect(() => { const f = () => set(!navigator.onLine); f(); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; }, []);
  return off ? <div className="bg-lamp-soft py-2 text-center font-semibold text-lamp-ink" role="status">You are offline. Keep this page open and your work will be sent when the connection returns.</div> : null;
}
export function LearnerShell({ children }: { children: ReactNode }) {
  const child = useLearner(), t = useT(), path = usePathname(), out = useLearnerSignOut(), [err, setErr] = useState('');
  const links = (bar: boolean) => NAV.map(([h, k, I, also]) => { const on = path.startsWith(h) || also.some((a) => path.startsWith(a)); return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={bar ? cx('flex min-h-15 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold', on ? 'text-ink' : 'text-muted') : cx('flex min-h-11 items-center gap-2 rounded-lg px-3 font-display font-medium', on ? 'bg-lamp' : 'hover:bg-tint')}><span className={cx(bar && 'rounded-full px-4 py-0.5', bar && on && 'bg-lamp')}><I className="size-5" aria-hidden /></span>{t(k)}</Link>; });
  return (
    <div className={cx('min-h-dvh bg-white pb-20 md:pb-0', child.preferences.reduceMotion && 'calm')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-lamp focus:p-3">Skip to the lesson</a>
      <header className="no-print border-b border-line bg-white"><div className="wrap flex h-16 items-center justify-between gap-3"><Logo href="/learn/dashboard" /><nav aria-label="Explorer" className="hidden gap-1 md:flex">{links(false)}</nav>
        <div className="flex items-center gap-1"><Link href="/learn/profile" className="flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-tint" aria-label={t('profile')}>{child.avatar ? <AvatarArt name={child.avatar} className="size-9" /> : <User />}<span className="hidden max-w-32 truncate lg:block">{child.displayName}</span></Link><button type="button" aria-label={t('signOut')} title={t('signOut')} className="grid size-11 place-items-center rounded-lg hover:bg-tint" onClick={() => void out().catch((e: unknown) => setErr(message(e)))}><LogOut className="size-5" aria-hidden /></button></div></div></header>
      <Offline />{err && <div className="wrap pt-4"><Notice tone="bad">{err}</Notice></div>}
      <main id="main">{children}</main>
      <nav aria-label="Explorer" className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">{links(true)}</nav>
    </div>
  );
}
export const Top = ({ title, children, action }: { title: ReactNode; children?: ReactNode; action?: ReactNode }) => <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="display-2">{title}</h1>{children && <div className="mt-2 max-w-2xl text-lg text-muted">{children}</div>}</div>{action}</div>;
