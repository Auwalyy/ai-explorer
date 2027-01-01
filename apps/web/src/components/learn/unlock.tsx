'use client';
import { Award, Bug, Blocks, Code, Compass, Hammer, MessageSquareText, Rocket, Search, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import type { Unlocked } from '@/lib/types';
import { Burst, Button, ButtonLink, Dialog } from '../ui';
import { Badge } from './badge';
export const ICONS: Record<string, LucideIcon> = { sparkles: Sparkles, compass: Compass, search: Search, message: MessageSquareText, blocks: Blocks, code: Code, bug: Bug, hammer: Hammer, shield: ShieldCheck, rocket: Rocket };
export function UnlockDialog({ unlocked, onClose }: { unlocked: Unlocked | null; onClose: () => void }) {
  const open = !!unlocked && unlocked.achievements.length + unlocked.certificates.length > 0;
  return <Dialog open={open} onClose={onClose} title={unlocked?.certificates.length ? 'You earned a certificate!' : 'You earned an achievement!'}><div className="relative mx-auto h-2"><Burst n={30} className="top-24!" /></div><ul className="space-y-3">{unlocked?.certificates.map((c) => <li key={c.code} className="flex items-center gap-4 rounded-3xl bg-zobo-soft p-4"><Award className="size-9 shrink-0 text-zobo" aria-hidden /><div><p className="font-display text-lg font-semibold">{c.title}</p><ButtonLink look="plain" href={`/certificate/${c.code}`}>See your certificate</ButtonLink></div></li>)}{unlocked?.achievements.map((a, i) => <li key={a.id} className="flex items-center gap-4 rounded-3xl bg-lamp-soft p-4"><Badge icon={a.icon} index={i} earned className="pop size-20" /><div><p className="font-display text-lg font-semibold">{a.title}</p><p>{a.description}</p></div></li>)}</ul><Button look="lamp" className="mt-6 w-full" onClick={onClose}>Carry on</Button></Dialog>;
}
