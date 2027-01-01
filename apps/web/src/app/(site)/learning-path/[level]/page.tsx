import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { World } from '@/components/worlds';
import { FinalCall, PageHead } from '@/components/site/blocks';
import { ButtonLink, Notice, Pill, Ticks } from '@/components/ui';
import { cx, tone } from '@/lib/style';
import { LEVEL_INFO } from '@/lib/content';
import { getLevels } from '@/lib/server';
type P = { params: Promise<{ level: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { level } = await params; const m = LEVEL_INFO.find((x) => x.slug === level); return m ? { title: `Level ${m.number}: ${m.title}`, description: m.body } : {}; }
export default async function Page({ params }: P) {
  await connection();
  const { level } = await params;
  const info = LEVEL_INFO.find((l) => l.slug === level);
  if (!info) notFound();
  const lessons = (await getLevels())?.find((l) => l.slug === level)?.lessons;
  const next = LEVEL_INFO[info.number];
  return <><PageHead title={info.title} art={<World level={info.number} className="aspect-[16/10] w-full rounded-[2rem] border-4 border-white/90 shadow-lift" />}><p>Level {info.number}, ages {info.ages}. {info.body}</p></PageHead>
    <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.7fr_1fr]">
      <section><h2 className="display-2">The 25 lessons</h2>{lessons ? <ol className="mt-7 space-y-3">{lessons.map((l) => <li key={l.id} className="flex gap-4 rounded-2xl border-2 border-line bg-white p-4 transition-[transform,border-color] hover:translate-x-1 hover:border-line-lip sm:p-5"><span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold tabular-nums', tone(info.colour).solid)}>{l.number}</span><div><h3 className="flex flex-wrap items-center gap-2 text-lg">{l.title}{l.isFreePreview && <Pill colour="palm">Free</Pill>}</h3><p className="text-muted">{l.description}</p></div></li>)}</ol> : <Notice tone="warn" className="mt-6">The lesson list could not be loaded. Please refresh in a moment.</Notice>}</section>
      <aside className="space-y-6 self-start rounded-[2rem] bg-page p-6 sm:p-8 lg:sticky lg:top-24"><div><h2 className="text-xl">By the end they can</h2><Ticks items={info.can} className="mt-3" /></div><div><h2 className="text-xl">Level project</h2><p className="text-muted">{info.project}</p></div><ButtonLink href="/register" className="w-full">Start free</ButtonLink>{next && <ButtonLink href={`/learning-path/${next.slug}`} look="plain">Next: {next.title}</ButtonLink>}</aside>
    </div><FinalCall /></>;
}
