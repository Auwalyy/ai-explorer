import { Sparkles } from 'lucide-react';
import { cx } from '@/lib/style';
import { ICONS } from './unlock';
const COLOURS = ['#c2255c', '#3d4fb8', '#0b7a55', '#a8512f', '#1b2559'];
/** A medal. Unearned ones keep their picture, in quiet colours, so there is something to look forward to. */
export function Badge({ icon, index, earned, className }: { icon: string; index: number; earned: boolean; className?: string }) {
  const I = ICONS[icon] ?? Sparkles, c = COLOURS[index % COLOURS.length]!;
  return <span className={cx('relative grid shrink-0 place-items-center', className)}><svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>{earned && <path d="M30 62 20 98l16-7 10 9 6-30ZM70 62l10 36-16-7-10 9-6-30Z" fill={c} opacity=".75" />}<path d="M50 2 61 9l13-1 5 12 11 7-3 13 6 12-10 8-3 13-13 1-9 9-12-5-12 2-7-11-12-5 1-13-8-10 7-11 0-13 13-4 8-10Z" fill={earned ? '#ffb31a' : '#d3dbf1'} transform="translate(2 -2)" /><circle cx="50" cy="42" r="28" fill={earned ? c : '#eef2fc'} /><path d="M28 32c6-12 18-17 30-14" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity={earned ? 0.5 : 0} /></svg><I className={cx('relative mb-[16%] size-[32%]', earned ? 'text-white' : 'text-muted')} aria-hidden /></span>;
}
