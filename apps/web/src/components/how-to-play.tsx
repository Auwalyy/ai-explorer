'use client';
import { useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Check, FlaskConical, Hammer, Lightbulb, MessagesSquare, Play, Printer, Search, ShieldCheck, Trophy } from 'lucide-react';
import { cx, tone } from '@/lib/style';
import { Tila } from './art';
import { Badge } from './learn/badge';
import { Speak } from './lesson/read-aloud';
import { answered, QuestionInput } from './lesson/questions';
import { Burst, Button, ButtonLink, Notice } from './ui';

/** The same signs children see along the top of a lesson. */
const STOPS = [[Search, 'Discover', 'Meet a puzzle'], [BookOpen, 'Understand', 'See how it works'], [FlaskConical, 'Experiment', 'Try things out'], [Hammer, 'Create', 'Make something'], [MessagesSquare, 'Reflect', 'Think about it'], [Trophy, 'Quiz', 'Show what you know']] as const;
const TAP = { type: 'multipleChoice', question: 'Which one is a fruit?', options: [{ id: 'mango', text: 'Mango' }, { id: 'drum', text: 'Drum' }, { id: 'shoe', text: 'Shoe' }] };
const SORT = { type: 'dragDrop', prompt: 'Put each card in its group.', items: [{ id: 'goat', text: 'Goat' }, { id: 'bus', text: 'Bus' }, { id: 'hen', text: 'Hen' }], categories: [{ id: 'animal', label: 'Animals' }, { id: 'thing', label: 'Things people make' }] };
const SORTED: Record<string, string> = { goat: 'animal', bus: 'thing', hen: 'animal' };

/** Practice with the real lesson controls. Nothing is sent or saved. */
function Practice({ q, right, hint }: { q: typeof TAP | typeof SORT; right: (v: Record<string, unknown>) => boolean; hint: string }) {
  const [v, setV] = useState<Record<string, unknown>>({}), [res, setRes] = useState<boolean | null>(null), x = q as Parameters<typeof QuestionInput>[0]['q'];
  return <div className="no-print relative mt-5 space-y-5 rounded-3xl border-[3px] border-dashed border-line bg-page p-4 sm:p-6"><p className="font-display font-bold text-adire">Practise here</p>
    <QuestionInput q={x} value={v} onChange={(n) => { setV(n as Record<string, unknown>); setRes(null); }} />
    <Button look="lamp" disabled={!answered(x, v)} onClick={() => setRes(right(v))}>Check my answer</Button>
    {res === true && <><Burst /><Notice tone="good" title="You did it!">That is how you answer in a lesson.</Notice></>}{res === false && <Notice tone="warn" title="Not yet">{hint} Change your answer and check again.</Notice>}</div>;
}
function Step({ n, title, say, colour, children }: { n: number; title: string; say: string; colour: string; children?: ReactNode }) {
  return <li className="card break-inside-avoid p-5 sm:p-8"><div className="flex items-start gap-4 sm:gap-6"><span aria-hidden className={cx('grid size-14 shrink-0 place-items-center rounded-full font-display text-3xl font-extrabold sm:size-16', tone(colour).solid)}>{n}</span><div className="min-w-0 flex-1"><h2 className="text-2xl sm:text-3xl">{title}</h2><p className="mt-2 text-xl">{say}</p></div></div><div className="sm:pl-22">{children}<div className="no-print mt-4"><Speak text={`${title}. ${say}`} listen="Listen" stop="Stop" /></div></div></li>;
}

export function HowToPlay({ signedIn }: { signedIn?: boolean }) {
  const steps: { title: string; say: string; colour: string; extra?: ReactNode }[] = [
    ...(signedIn ? [] : [{ title: 'Go in', colour: 'marigold', say: 'Type your explorer name and your secret PIN. Your grown-up has them. Then press Start learning.', extra: <div aria-hidden className="mt-5 grid max-w-md gap-3 rounded-3xl bg-page p-4"><span className="rounded-2xl border-2 border-line bg-white px-4 py-3 font-mono">bright-kite-4821</span><span className="rounded-2xl border-2 border-line bg-white px-4 py-3 font-mono text-2xl tracking-[0.4em]">••••••</span></div> }]),
    { title: 'Press the yellow button', colour: 'zobo', say: 'Your next lesson is waiting on the Home page. Press Start to begin it. Press Continue to go on from where you stopped.', extra: <div aria-hidden className="mt-5 flex flex-wrap items-center gap-4"><span className="inline-flex min-h-13 items-center gap-2 rounded-2xl bg-lamp px-7 font-display text-lg font-bold">Start<ArrowRight className="size-5" /></span><span className="grid size-16 place-items-center rounded-full border-4 border-white bg-lamp shadow-card"><Play className="fill-ink" /></span></div> },
    { title: 'Follow the six stops', colour: 'adire', say: 'Every lesson has stops along the top. Do one stop, then press Next. A stop turns green when it is done.', extra: <ol className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{STOPS.map(([I, name, what], i) => <li key={name} className="rounded-2xl bg-page p-3"><span aria-hidden className={cx('mb-2 grid h-12 place-items-center rounded-2xl', i === 0 ? 'bg-palm text-white' : i === 1 ? 'bg-lamp' : 'bg-white text-muted')}>{i === 0 ? <Check strokeWidth={3.5} /> : <I />}</span><strong className="font-display">{name}</strong><span className="block text-base text-muted">{what}</span></li>)}</ol> },
    { title: 'Tap your answer, then check it', colour: 'palm', say: 'Tap the answer you like. Then press Check my answer. If it is not right, that is fine. Change it and try again.', extra: <Practice q={TAP} right={(v) => v.option === 'mango'} hint="Which one can you eat?" /> },
    { title: 'Move the cards', colour: 'marigold', say: 'Sometimes you sort cards. Tap a card, then tap the group it belongs to. You can also drag it.', extra: <Practice q={SORT} right={(v) => Object.entries(SORTED).every(([k, c]) => (v.placements as Record<string, string> | undefined)?.[k] === c)} hint="Which ones are alive?" /> },
    { title: 'Stuck? Ask for a hint', colour: 'zobo', say: 'Press Show a hint. You can also read that stop again, or ask someone at home to look at it with you.', extra: <p aria-hidden className="mt-5 inline-flex items-center gap-2 font-display text-lg font-bold underline decoration-lamp decoration-2 underline-offset-4"><Lightbulb className="size-5" />Show a hint</p> },
    { title: 'Pass the quiz and open the next lesson', colour: 'adire', say: 'The last stop is a small quiz. Take it as many times as you like. When the whole lesson is done, the next one opens. You collect badges on the way.', extra: <div aria-hidden className="mt-5 flex gap-3">{['sparkles', 'compass', 'search'].map((icon, i) => <Badge key={icon} icon={icon} index={i} earned className="size-18" />)}</div> },
  ];
  return <div className="space-y-6">
    <ol className="space-y-6">{steps.map((s, i) => <Step key={s.title} n={i + 1} title={s.title} say={s.say} colour={s.colour}>{s.extra}</Step>)}</ol>
    <section className="break-inside-avoid rounded-3xl bg-palm-soft p-5 sm:p-8"><h2 className="flex items-center gap-3 text-2xl"><ShieldCheck className="size-8 shrink-0 text-palm" aria-hidden />Stay safe</h2><ul className="mt-3 list-disc space-y-1 pl-6 text-lg"><li>Keep your PIN secret. Only you and your grown-up should know it.</li><li>Do not type your full name, address, school or phone number in a lesson.</li><li>If something worries you, stop and tell a grown-up you trust.</li></ul></section>
    <section className="card break-inside-avoid p-5 sm:p-8"><h2 className="text-2xl">More to play with</h2><ul className="mt-3 space-y-2 text-lg"><li><strong>Playground:</strong> join blocks to move a character, or write Python code.</li><li><strong>Projects:</strong> make your own storybook, game, app and helper.</li><li><strong>Awards:</strong> see the badges you have earned.</li></ul><p className="mt-3 text-muted">Your work saves by itself. You can stop any time and come back.</p></section>
    {!signedIn && <section className="break-inside-avoid rounded-3xl bg-lamp-soft p-5 sm:p-8"><h2 className="text-2xl">For the grown-up</h2><ul className="mt-3 list-disc space-y-1 pl-6 text-lg"><li>In your parent account, open Children and add your child. You choose the PIN, and we show you the explorer name.</li><li>Sit together for the first lesson. One lesson takes about 20 minutes.</li><li>For a child who is still learning to read, turn on reading aloud in the child’s profile.</li><li>After 5 wrong PINs, sign-in pauses for 15 minutes. You can set a new PIN from your account.</li></ul></section>}
    <div className="no-print flex flex-wrap items-center gap-4"><Tila mood="wow" className="w-20" /><ButtonLink look="lamp" href={signedIn ? '/learn/dashboard' : '/play'}>{signedIn ? 'Let’s play' : 'Go to explorer sign-in'}<ArrowRight className="size-5" aria-hidden /></ButtonLink><Button look="quiet" onClick={() => window.print()}><Printer className="size-5" aria-hidden />Print this guide</Button></div>
  </div>;
}
