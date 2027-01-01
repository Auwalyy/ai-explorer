import type { Metadata } from 'next';
import { World } from '@/components/worlds';
import { LevelLamps } from '@/components/art';
import { FinalCall, PageHead } from '@/components/site/blocks';
import { ButtonLink, Ticks } from '@/components/ui';
import { cx, tone } from '@/lib/style';
import { LEVEL_INFO } from '@/lib/content';
export const metadata: Metadata = { title: 'Learning path', description: 'Four levels and 100 lessons, from noticing AI to designing it.' };
export default function Page() {
  return <><PageHead title="From “what is AI?” to “here is mine”."><p>100 lessons in four levels. Start where your child’s age and confidence fit, and change it whenever you like.</p></PageHead>
    <div className="wrap space-y-8 py-16">{LEVEL_INFO.map((l) => <section key={l.slug} className={cx('grid overflow-hidden rounded-[2rem] lg:grid-cols-[1fr_1.4fr]', tone(l.colour).soft)}><div><World level={l.number} className="h-52 w-full sm:h-64" /><div className="p-6 pb-0 sm:p-9 lg:pb-9"><LevelLamps level={l.number} className="w-44" /><p className="mt-5">Level {l.number}, ages {l.ages}</p><h2 className="display-2">{l.title}</h2><p className="mt-1 font-display text-xl">{l.line}</p></div></div><div className="card m-4 self-center p-6 sm:m-8 sm:p-8"><p className="text-lg">{l.body}</p><h3 className="mt-5 text-lg">By the end they can</h3><Ticks items={l.can} className="mt-2" /><p className="mt-5"><strong className="font-display">Level project:</strong> {l.project}</p><ButtonLink href={`/learning-path/${l.slug}`} className="mt-6" small>See the 25 lessons</ButtonLink></div></section>)}</div><FinalCall /></>;
}
