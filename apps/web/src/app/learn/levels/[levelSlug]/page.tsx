'use client';
import { useParams } from 'next/navigation';
import { Check, Trophy } from 'lucide-react';
import { LessonMap } from '@/components/learn/lesson-row';
import { ButtonLink, Empty, Failed, Loading, Ring } from '@/components/ui';
import { World } from '@/components/worlds';
import { useApi } from '@/lib/api';
import { PROJECTS } from '@/lib/projects';
import { cx, tone } from '@/lib/style';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { levelSlug } = useParams<{ levelSlug: string }>(), { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  const l = s.levels.find((x) => x.slug === levelSlug);
  if (!l) return <div className="wrap py-10"><Empty title="There is no level here" action={<ButtonLink href="/learn/levels">See all levels</ButtonLink>} /></div>;
  const r = l.requirements, lessons = s.lessons.filter((x) => x.levelSlug === levelSlug), here = (lessons.find((x) => x.state === 'started') ?? lessons.find((x) => x.state === 'open'))?.id, project = PROJECTS[l.project.slug].name;
  const goals: [boolean, string][] = [[r.lessonsLeft === 0, r.lessonsLeft === 0 ? 'Every lesson is finished' : `Finish ${r.lessonsLeft} more ${r.lessonsLeft === 1 ? 'lesson' : 'lessons'}`], [r.average >= 70, r.average >= 70 ? `Your quiz average is ${r.average}%` : `Reach a quiz average of 70%${r.average ? `. Yours is ${r.average}% now` : ''}`], [r.projectComplete, r.projectComplete ? `Your ${project} project is finished` : `Finish your ${project} project`]];
  return <div className="wrap space-y-7 py-5 sm:py-8">
    <header className="card overflow-hidden"><World level={l.number} className="h-36 w-full sm:h-52" /><div className="flex items-center gap-5 p-5 sm:p-7"><div className="min-w-0 flex-1"><h1 className="display-2">Level {l.number}: {l.title}</h1><p className="mt-2 max-w-2xl text-lg text-muted">{l.description}</p></div><Ring value={l.completed} max={l.total} label="Lessons finished" colour={l.colour} className="size-20 sm:size-28"><strong className="font-display text-xl sm:text-3xl">{l.completed}</strong><span className="block text-sm text-muted">of {l.total}</span></Ring></div></header>
    <div className="grid gap-7 lg:grid-cols-[1fr_20rem]">
      <section className="card px-2 pb-2 pt-8 sm:px-6" aria-label="Lessons"><LessonMap lessons={lessons} colour={l.colour} here={here} />
        <div className={cx('mx-3 mb-4 mt-2 flex items-center gap-4 rounded-3xl p-5 sm:mx-0', r.met ? tone(l.colour).solid : 'bg-page')}><Trophy className="size-10 shrink-0" aria-hidden /><p className="font-display text-xl font-bold">{r.met ? 'You finished this level' : l.number < 4 ? 'Your certificate is at the end of this road' : 'The end of the full course is here'}</p></div></section>
      <aside className="card order-first self-start p-5 sm:p-6 lg:sticky lg:top-6 lg:order-none"><h2 className="text-xl">{l.number < 4 ? 'To earn this certificate' : 'To finish the full course'}</h2><ul className="mt-4 space-y-3">{goals.map(([ok, t]) => <li key={t} className="flex gap-3"><span className={cx('grid size-7 shrink-0 place-items-center rounded-full', ok ? 'bg-palm text-white' : 'border-2 border-line')}>{ok && <Check className="size-4" strokeWidth={4} aria-hidden />}</span><span>{ok && <span className="sr-only">Done: </span>}{t}</span></li>)}</ul></aside>
    </div></div>;
}
