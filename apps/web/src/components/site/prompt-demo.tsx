'use client';
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '../ui';
import { cx } from '@/lib/style';

const PARTS = {
  character: ['a shy robot', 'a talking tortoise', 'a girl who repairs radios', 'a weaver bird'],
  setting: ['a night market in Ibadan', 'a library under the sea', 'a hilltop village in Plateau', 'a space station'],
  goal: ['find a lost drum', 'bring back the rain', 'win a kite race fairly', 'solve a secret code'],
  style: ['funny', 'mysterious', 'gentle', 'fast-moving'],
} as const;
type Key = keyof typeof PARTS;
const LABEL: Record<Key, string> = { character: 'Who is it about?', setting: 'Where are they?', goal: 'What do they want?', style: 'How should it feel?' };
const TONE: Record<Key, string> = { character: 'bg-lamp text-ink', setting: 'bg-palm text-white', goal: 'bg-zobo text-white', style: 'bg-adire text-white' };
export function PromptDemo() {
  const [v, setV] = useState<Partial<Record<Key, string>>>({});
  const n = Object.keys(v).length;
  const word = (k: Key, gap: string) => <span className={cx('rounded-md px-1.5 py-0.5 font-semibold box-decoration-clone', v[k] ? TONE[k] : 'bg-line text-muted')}>{v[k] ?? gap}</span>;
  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-5">{(Object.keys(PARTS) as Key[]).map((k) => <fieldset key={k}><legend className="mb-2 font-display text-lg font-semibold">{LABEL[k]}</legend><div className="flex flex-wrap gap-2">{PARTS[k].map((o) => <button key={o} type="button" aria-pressed={v[k] === o} onClick={() => setV({ ...v, [k]: o })} className={cx('min-h-11 rounded-full border-2 px-4 transition-colors', v[k] === o ? `${TONE[k]} border-transparent` : 'border-line bg-white hover:border-ink')}>{o}</button>)}</div></fieldset>)}</div>
      <div className="flex flex-col rounded-2xl border-2 border-ink bg-white p-6">
        <h3 className="text-xl">Your prompt</h3>
        <p className="mt-3 text-xl leading-[1.75]" aria-live="polite">Write a {word("style", "what kind of")} story for children about {word("character", "who")} in {word("setting", "where")}. The goal is to {word("goal", "do what")}. Give it a beginning, a middle and an ending, and one surprise.</p>
        <p className="mt-5 text-muted">{n === 0 ? 'A vague prompt gets a vague answer. Choose the details.' : n < 4 ? `${4 - n} more to choose. Notice how each one removes a guess.` : 'Every detail came from you. That is what makes the story yours.'}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5"><p className="text-base text-muted">This builds text on your screen. No AI is being used.</p><Button look="quiet" small onClick={() => setV({})} disabled={!n}><RotateCcw className="size-4" aria-hidden />Clear</Button></div>
      </div>
    </div>
  );
}
