'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, BookOpen, CircleHelp, Code2, FolderOpen, Home, LogOut, User } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { api, enter, message } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { AvatarArt } from '../art';
import { useLearner } from '../guard';
import { Logo } from '../site/nav';
import { Notice } from '../ui';
import { cx } from '@/lib/style';
const NAV = [['/learn/dashboard', 'home', Home, []], ['/learn/levels', 'lessons', BookOpen, ['/learn/lessons']], ['/learn/projects', 'projects', FolderOpen, []], ['/learn/playground/blocks', 'playground', Code2, ['/learn/playground']], ['/learn/achievements', 'awards', Award, ['/learn/certificates']]] as const;
const HUES = [['bg-lamp', 'bg-lamp-soft text-lamp-ink'], ['bg-zobo text-white', 'bg-zobo-soft text-zobo'], ['bg-palm text-white', 'bg-palm-soft text-palm'], ['bg-adire text-white', 'bg-adire-soft text-adire'], ['bg-lamp', 'bg-lamp-soft text-lamp-ink']] as const;
export const DRAFTS = 'aen-drafts:';
export function useLearnerSignOut() {
  return async () => {
    await api('/auth/logout', { method: 'POST' });
    // Unsent work must not stay on a shared device after someone signs out.
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(DRAFTS)) sessionStorage.removeItem(k);
    window.speechSynthesis?.cancel();
    enter('/play');
  };
}
function Offline() {
  const [off, set] = useState(false);
  useEffect(() => { const f = () => set(!navigator.onLine); f(); addEventListener('online', f); addEventListener('offline', f); return () => { removeEventListener('online', f); removeEventListener('offline', f); }; }, []);
  return off ? <div className="bg-lamp-soft py-2 text-center font-semibold text-lamp-ink" role="status">You are offline. Keep this page open and your work will be sent when the connection returns.</div> : null;
}
export function LearnerShell({ children }: { children: ReactNode }) {
  const child = useLearner(), t = useT(), path = usePathname(), out = useLearnerSignOut(), [err, setErr] = useState('');
  const links = (bar: boolean) => NAV.map(([h, k, I, also], n) => { const on = path.startsWith(h) || also.some((a) => path.startsWith(a)); return <Link key={h} href={h} aria-current={on ? 'page' : undefined} className={bar ? cx('flex min-h-17 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-semibold', on ? 'text-ink' : 'text-muted') : cx('group flex min-h-14 items-center gap-3 rounded-2xl px-3 font-display text-lg font-bold transition-colors', on ? 'bg-lamp-soft' : 'hover:bg-page')}><span className={cx('grid place-items-center transition-transform', bar ? 'h-8 w-14 rounded-full' : 'size-10 rounded-xl group-hover:-rotate-6 group-hover:scale-110', on ? HUES[n]![0] : bar ? '' : HUES[n]![1])}><I className="size-5.5" aria-hidden /></span>{t(k)}</Link>; });
  const signOut = () => void out().catch((e: unknown) => setErr(message(e)));
  return (
    <div className={cx('min-h-dvh bg-page pb-22 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:pb-0', child.preferences.reduceMotion && 'calm')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-lamp focus:p-3">Skip to the lesson</a>
      <header className="no-print bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r-2 lg:border-line/70 lg:p-4"><div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:mb-4 lg:px-2"><Logo compact href="/learn/dashboard" /><div className="flex items-center gap-1 lg:hidden"><Link href="/learn/how-to-play" aria-label="How to play" title="How to play" className="grid size-11 place-items-center rounded-full hover:bg-tint"><CircleHelp className="size-6" aria-hidden /></Link><Link href="/learn/profile" className="flex min-h-11 items-center gap-2 rounded-full px-1.5 font-semibold hover:bg-tint" aria-label={`${child.displayName}: ${t('profile')}`}>{child.avatar ? <AvatarArt name={child.avatar} className="size-10" /> : <User />}</Link><button type="button" aria-label={t('signOut')} title={t('signOut')} className="grid size-11 place-items-center rounded-full hover:bg-tint" onClick={signOut}><LogOut className="size-5" aria-hidden /></button></div></div>
        <nav aria-label="Explorer" className="hidden flex-1 flex-col gap-1.5 lg:flex">{links(false)}</nav>
        <Link href="/learn/how-to-play" aria-current={path === '/learn/how-to-play' ? 'page' : undefined} className="mb-2 hidden min-h-12 items-center gap-3 rounded-2xl px-5 font-display font-bold hover:bg-page lg:flex"><CircleHelp className="size-6" aria-hidden />How to play</Link>
        <div className="hidden items-center gap-1 rounded-2xl bg-page p-2 lg:flex"><Link href="/learn/profile" className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 font-display font-bold hover:bg-white" aria-label={`${child.displayName}: ${t('profile')}`}>{child.avatar ? <AvatarArt name={child.avatar} className="size-10 shrink-0" /> : <User />}<span className="truncate">{child.displayName}</span></Link><button type="button" aria-label={t('signOut')} title={t('signOut')} className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-white hover:text-ink" onClick={signOut}><LogOut className="size-5" aria-hidden /></button></div></header>
      <div className="min-w-0"><Offline />{err && <div className="wrap pt-4"><Notice tone="bad">{err}</Notice></div>}
        <main id="main">{children}</main></div>
      <nav aria-label="Explorer" className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-line/70 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">{links(true)}</nav>
    </div>
  );
}
export const Top = ({ title, children, action }: { title: ReactNode; children?: ReactNode; action?: ReactNode }) => <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h1 className="display-2">{title}</h1>{children && <div className="mt-2 max-w-2xl text-lg text-muted">{children}</div>}</div>{action}</div>;
