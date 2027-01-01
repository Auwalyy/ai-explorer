import Link from 'next/link';
import { brand } from '@aen/shared';
import { Adire, LogoMark } from '../art';
const COLS = [
  ['Learn', [['/how-it-works', 'How it works'], ['/learning-path', 'Learning path'], ['/projects', 'Projects'], ['/play', 'Explorer sign-in']]],
  ['Parents', [['/for-parents', 'For parents'], ['/pricing', 'Pricing'], ['/faq', 'Questions'], ['/login', 'Parent sign-in']]],
  ['Company', [['/about', 'About'], ['/contact', 'Contact'], ['/contact?topic=school', 'Schools'], ['/certificate', 'Check a certificate']]],
  ['Legal', [['/privacy', 'Privacy'], ['/parent-notice', 'Notice to parents'], ['/terms', 'Terms'], ['/refund-policy', 'Refunds']]],
] as const;
export const SiteFooter = () => (
  <footer className="on-dark relative overflow-hidden bg-ink text-white">
    <div className="absolute inset-0 opacity-50"><Adire id="adire-footer" ink="#26326f" /></div>
    <div className="wrap relative grid gap-10 py-14 md:grid-cols-[1.4fr_3fr]">
      <div><p className="flex items-center gap-2.5 font-display text-2xl font-extrabold"><LogoMark className="size-9 rounded-[10px] ring-2 ring-white/25" />{brand.name}</p><p className="mt-3 max-w-xs text-[#c9d2f3]">{brand.name} means “lamp” in Hausa and in Yoruba. Made for children in Nigeria.</p></div>
      <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">{COLS.map(([t, links]) => <nav key={t} aria-label={t}><h2 className="text-lg">{t}</h2><ul className="mt-2">{links.map(([h, l]) => <li key={h}><Link href={h} className="inline-flex min-h-10 items-center text-[#c9d2f3] underline-offset-4 hover:text-white hover:underline">{l}</Link></li>)}</ul></nav>)}</div>
    </div>
    <p className="wrap relative border-t border-white/15 py-5 text-[#c9d2f3]">© {new Date().getFullYear()} {brand.name}. An independent Nigerian product.</p>
  </footer>
);
