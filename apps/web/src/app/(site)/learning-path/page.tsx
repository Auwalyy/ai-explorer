import type { Metadata } from 'next';
import { LevelLamps } from '@/components/art';
import { FinalCall, PageHead } from '@/components/site/blocks';
import { ButtonLink, Ticks } from '@/components/ui';
import { cx, tone } from '@/lib/style';
import { LEVEL_INFO } from '@/lib/content';
export const metadata: Metadata = { title: 'Learning path', description: 'Four levels and 100 lessons, from noticing AI to designing it.' };
export default function Page() {
  return <><PageHead title="From “what is AI?” to “here is mine”."><p>100 lessons in four levels. Start where your child’s age and confidence fit, and change it whenever you like.</p></PageHead>
    <div className="wrap space-y-8 py-16">{LEVEL_INFO.map((l) => <section key={l.slug} className={cx('grid gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-[1fr_1.4fr]', tone(l.colour).soft)}><div><LevelLamps level={l.number} className="w-52" /><p className="mt-5">Level {l.number}, ages {l.ages}</p><h2 className="display-2">{l.title}</h2><p className="mt-1 font-display text-xl">{l.line}</p></div><div className="rounded-2xl bg-white p-6"><p className="text-lg">{l.body}</p><h3 className="mt-5 text-lg">By the end they can</h3><Ticks items={l.can} className="mt-2" /><p className="mt-5"><strong className="font-display">Level project:</strong> {l.project}</p><ButtonLink href={`/learning-path/${l.slug}`} className="mt-6" small>See the 25 lessons</ButtonLink></div></section>)}</div><FinalCall /></>;
}
