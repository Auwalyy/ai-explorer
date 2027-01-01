'use client';
import { formatDate } from '@aen/shared';
import type { LessonRow, Summary } from '@/lib/types';
import { Meter, Pill } from '../ui';
import { cx, tone } from '@/lib/style';
import { Panel } from './shell';
/** Answers: what has been learned, what is growing, and what comes next. */
export function LearningReport({ s, attempts }: { s: Summary; attempts: { lessonId: string; score: number; passed: boolean; createdAt: string }[] }) {
  const next = s.continueLesson ?? s.recommended, done = s.lessons.filter((l) => l.completedAt).sort((a, b) => +new Date(b.completedAt!) - +new Date(a.completedAt!));
  const title = new Map(s.lessons.map((l) => [l.id, l]));
  return <div className="grid gap-6 lg:grid-cols-2">
    <Panel title="What to do next" className="lg:col-span-2">{next ? <><p className="font-display text-xl font-bold">{next.number}. {next.title}</p><p className="text-muted">{next.description}</p></> : <p className="text-muted">{s.hasCourse ? 'Every lesson is finished. A project is a good next step.' : 'The free lessons are finished. The full course opens 97 more.'}</p>}</Panel>
    <Panel title="Skills that are growing"><ul className="space-y-4">{s.skills.map((k) => <li key={k.id}><div className="mb-1 flex justify-between gap-3"><span>{k.name}</span><span className="text-muted tabular-nums">{k.done} of {k.total} lessons</span></div><Meter value={k.done} max={k.total} label={k.name} colour="adire" slim /></li>)}</ul></Panel>
    <Panel title="Progress by level"><ul className="space-y-5">{s.levels.map((l) => <li key={l.slug}><div className="mb-1 flex justify-between"><span className="font-semibold">{l.title}</span><span className="text-muted tabular-nums">{l.completed} of {l.total}</span></div><Meter value={l.completed} max={l.total} label={l.title} colour={l.colour} /><p className="mt-1 text-base text-muted">{l.requirements.met ? 'Level complete.' : l.completed === 0 ? 'Not started.' : `For the certificate: ${[l.requirements.lessonsLeft ? `${l.requirements.lessonsLeft} more lessons` : '', l.requirements.projectComplete ? '' : 'the level project', l.requirements.average < 70 ? 'a quiz average of 70% or more' : ''].filter(Boolean).join(', ')}.`}</p></li>)}</ul></Panel>
    <Panel title="Finished lessons">{done.length ? <ul className="max-h-96 divide-y divide-line overflow-y-auto">{done.map((l: LessonRow) => <li key={l.id} className="flex items-center justify-between gap-3 py-2.5"><span><span className="tabular-nums text-muted">{l.number}.</span> {l.title}</span><span className="shrink-0 text-base text-muted">{formatDate(l.completedAt!)}</span></li>)}</ul> : <p className="text-muted">Nothing finished yet. A lesson counts when its activities are done and the quiz is passed.</p>}</Panel>
    <Panel title="Quiz results">{attempts.length ? <ul className="max-h-96 divide-y divide-line overflow-y-auto">{attempts.map((a, i) => <li key={i} className="flex items-center justify-between gap-3 py-2.5"><span>{title.get(a.lessonId)?.title ?? a.lessonId}<span className="block text-base text-muted">{formatDate(a.createdAt)}</span></span><Pill colour={a.passed ? 'palm' : 'marigold'}>{a.score}%{a.passed ? '' : ', try again'}</Pill></li>)}</ul> : <p className="text-muted">No quizzes taken yet.</p>}</Panel>
    <Panel title="Achievements" className="lg:col-span-2"><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{s.achievements.map((a) => <li key={a.id} className={cx('rounded-xl p-4', a.earnedAt ? tone('marigold').soft : 'bg-tint text-muted')}><p className="font-display font-semibold">{a.title}</p><p className="text-base">{a.earnedAt ? `Earned ${formatDate(a.earnedAt)}` : a.description}</p></li>)}</ul></Panel>
  </div>;
}
