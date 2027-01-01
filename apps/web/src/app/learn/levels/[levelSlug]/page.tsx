'use client';
import { useParams } from 'next/navigation';
import { LessonItem } from '@/components/learn/lesson-row';
import { Top } from '@/components/learn/shell';
import { ButtonLink, Empty, Failed, Loading, Meter } from '@/components/ui';
import { useApi } from '@/lib/api';
import { PROJECTS } from '@/lib/projects';
import type { Summary } from '@/lib/types';
export default function Page() {
  const { levelSlug } = useParams<{ levelSlug: string }>(), { data: s, error, mutate } = useApi<Summary>('/learn/summary');
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  const l = s.levels.find((x) => x.slug === levelSlug);
  if (!l) return <div className="wrap py-10"><Empty title="There is no level here" action={<ButtonLink href="/learn/levels">See all levels</ButtonLink>} /></div>;
  const r = l.requirements;
  return <div className="wrap max-w-4xl py-7 sm:py-10"><Top title={`Level ${l.number}: ${l.title}`}>{l.description}</Top><Meter value={l.completed} max={l.total} label="Lessons finished" colour={l.colour} /><div className="mt-5 rounded-2xl bg-tint p-5"><h2 className="text-xl">{l.number < 4 ? 'To earn this certificate' : 'To finish the full course'}</h2><ul className="mt-2 space-y-1"><li>{r.lessonsLeft === 0 ? '✓ Every lesson is finished' : `Finish ${r.lessonsLeft} more ${r.lessonsLeft === 1 ? 'lesson' : 'lessons'}`}</li><li>{r.average >= 70 ? `✓ Your quiz average is ${r.average}%` : `Reach a quiz average of 70%${r.average ? `. Yours is ${r.average}% now` : ''}`}</li><li>{r.projectComplete ? `✓ Your ${PROJECTS[l.project.slug].name} project is finished` : `Finish your ${PROJECTS[l.project.slug].name} project`}</li></ul></div><ol className="mt-6">{s.lessons.filter((x) => x.levelSlug === levelSlug).map((x) => <LessonItem key={x.id} l={x} />)}</ol></div>;
}
