'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { brand } from '@aen/shared';
import { useApi } from '@/lib/api';
import type { Me } from '@/lib/types';
import { LogoMark } from '../art';
import { ButtonLink } from '../ui';
import { cx } from '@/lib/style';

const LINKS = [['/how-it-works', 'How it works'], ['/learning-path', 'Learning path'], ['/projects', 'Projects'], ['/for-parents', 'For parents'], ['/pricing', 'Pricing']] as const;
export const Logo = ({ href = '/' }: { href?: string }) => <Link href={href} className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight"><LogoMark className="size-9" />{brand.name}</Link>;
export const homeFor = (me: Me | undefined) => (me?.kind === 'learner' ? ['/learn/dashboard', 'Keep learning'] : me?.kind === 'parent' ? ['/parent/dashboard', 'My dashboard'] : me?.kind === 'staff' ? ['/admin', 'Admin'] : null) as [string, string] | null;

export function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { data: me } = useApi<Me>('/auth/me');
  const home = homeFor(me);
  const actions = home ? <ButtonLink href={home[0]} small>{home[1]}</ButtonLink> : <><ButtonLink href="/login" look="plain">Sign in</ButtonLink><ButtonLink href="/register" small>Start free</ButtonLink></>;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-lamp focus:p-3">Skip to content</a>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">{LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={path.startsWith(h) ? 'page' : undefined} className={cx('flex min-h-11 items-center rounded-lg px-3 font-display font-medium hover:bg-tint', path.startsWith(h) && 'bg-tint')}>{t}</Link>)}</nav>
        <div className="hidden items-center gap-5 lg:flex">{actions}</div>
        <button type="button" className="grid size-11 place-items-center rounded-lg hover:bg-tint lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X aria-hidden /> : <Menu aria-hidden />}</button>
      </div>
      {open && <nav id="menu" aria-label="Main" className="border-t border-line bg-white px-4 pb-6 pt-2 lg:hidden" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>{LINKS.map(([h, t]) => <Link key={h} href={h} className="flex min-h-12 items-center border-b border-line/60 font-display text-lg font-medium">{t}</Link>)}<Link href="/play" className="flex min-h-12 items-center font-display text-lg font-medium">Explorer sign-in</Link><div className="mt-4 flex items-center gap-6">{actions}</div></nav>}
    </header>
  );
}
