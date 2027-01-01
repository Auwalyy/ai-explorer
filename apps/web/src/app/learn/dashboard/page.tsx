'use client';
import Link from 'next/link';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { LevelLamps, AvatarArt } from '@/components/art';
import { useLearner } from '@/components/guard';
import { ICONS } from '@/components/learn/unlock';
import { Art } from '@/components/art';
import { ButtonLink, Failed, Loading, Meter, Notice } from '@/components/ui';
import { cx } from '@/lib/style';
import { useApi } from '@/lib/api';
import { useT } from '@/lib/i18n';
import { PROJECTS } from '@/lib/projects';
import type { Summary } from '@/lib/types';
export default function Page() {
  const me = useLearner(), t = useT(), { data: s, error, mutate } = useApi<Summary>('/learn/summary', { revalidateOnMount: true });
  if (error && !s) return <Failed error={error} retry={() => void mutate()} />;
  if (!s) return <Loading />;
  const go = s.continueLesson ?? s.recommended, level = s.levels.find((l) => l.slug === (go?.levelSlug ?? me.levelSlug)) ?? s.levels[0]!, nextLevel = s.levels.find((l) => l.number === level.number + 1);
  const got = s.achievements.filter((a) => a.earnedAt), other = s.continueLesson && s.recommended && s.recommended.id !== s.continueLesson.id ? s.recommended : null;
  return (
    <div className="wrap space-y-10 py-7 sm:py-10">
      <div className="flex items-center gap-4"><AvatarArt name={me.avatar} className="size-16 sm:size-20" /><div><h1 className="display-2">{t('welcome', { name: me.displayName })}</h1><p className="text-lg text-muted">Level {level.number}: {level.title}</p></div></div>
      {go ? <section className="on-dark grid overflow-hidden rounded-3xl bg-ink text-white md:grid-cols-[1.35fr_1fr]"><div className="p-6 sm:p-9"><p className="font-display font-semibold text-lamp">{s.continueLesson ? 'Carry on where you stopped' : s.overall.completed ? 'Your next lesson' : 'Your first lesson'}</p><h2 className="mt-2 text-3xl sm:text-4xl">{go.title}</h2><p className="mt-3 max-w-xl text-lg text-white/85">{go.description}</p><ButtonLink look="lamp" className="mt-6" href={`/learn/lessons/${go.id}`}>{s.continueLesson ? t('continue') : t('start')}<ArrowRight className="size-5" aria-hidden /></ButtonLink>{other && <p className="mt-4">Or try: <Link className="font-semibold underline decoration-lamp decoration-2 underline-offset-4" href={`/learn/lessons/${other.id}`}>{other.title}</Link></p>}</div><div className="hidden items-center justify-center bg-ink-soft p-8 md:flex"><LevelLamps level={level.number} className="w-full max-w-72 rounded-xl bg-white p-4" /></div></section>
        : s.overall.completed >= s.overall.total ? <Notice tone="good" title="You have finished every lesson">Your projects and the playgrounds stay open for as long as you like.</Notice> : <Notice title="You have finished every lesson that is open to you">{s.hasCourse ? 'Look through the lesson list to see what comes next.' : 'The rest of the lessons are part of the full course. Ask your parent or guardian about them.'}</Notice>}
      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-10">
          <section><h2 className="mb-4 text-2xl">Your progress</h2><p className="mb-2 flex justify-between text-lg"><span>{level.title}</span><strong className="tabular-nums">{level.completed} of {level.total} lessons</strong></p><Meter value={level.completed} max={level.total} label={`${level.title} lessons finished`} colour={level.colour} /><p className="mt-2 text-muted">{level.requirements.met ? 'Level finished.' : `${level.total - level.completed} lessons${level.requirements.projectComplete ? '' : ` and your ${PROJECTS[level.project.slug].name} project`} until ${nextLevel ? `you finish this level. Next comes ${nextLevel.title}.` : 'you finish the whole course.'}`}</p><p className="mb-2 mt-6 flex justify-between text-lg"><span>Whole course</span><strong className="tabular-nums">{s.overall.completed} of {s.overall.total}</strong></p><Meter value={s.overall.completed} max={s.overall.total} label="All lessons finished" /></section>
          <section><div className="mb-4 flex items-baseline justify-between"><h2 className="text-2xl">Recent projects</h2><Link href="/learn/projects" className="font-semibold underline decoration-lamp decoration-2 underline-offset-4">All projects</Link></div>{s.projects?.length ? <ul className="grid gap-4 sm:grid-cols-2">{s.projects.slice(0, 4).map((p) => <li key={p._id}><Link href={`/learn/projects/${p._id}`} className="block overflow-hidden rounded-2xl border-2 border-line hover:border-ink"><Art name={PROJECTS[p.slug].art} className="h-28 w-full" /><span className="block p-4"><span className="block font-display text-lg font-semibold">{p.title}</span><span className="text-muted">{PROJECTS[p.slug].name}{p.status === 'complete' ? ', finished' : ''}</span></span></Link></li>)}</ul> : <p className="text-lg text-muted">Nothing here yet. <Link href="/learn/projects" className="font-semibold text-ink underline decoration-lamp decoration-2 underline-offset-4">Start a project</Link> and it will show up here.</p>}</section>
        </div>
        <div className="space-y-10">
          {s.discovery && <section className="rounded-2xl bg-lamp-soft p-6"><h2 className="mb-2 flex items-center gap-2 text-xl"><Lightbulb aria-hidden />Today’s discovery</h2><p className="text-lg">{s.discovery}</p></section>}
          <section><div className="mb-4 flex items-baseline justify-between"><h2 className="text-2xl">Achievements</h2><Link href="/learn/achievements" className="font-semibold underline decoration-lamp decoration-2 underline-offset-4">See all</Link></div><ul className="grid grid-cols-5 gap-3">{s.achievements.map((a) => { const I = ICONS[a.icon]!; return <li key={a.id} title={a.title} className={cx('grid aspect-square place-items-center rounded-xl', a.earnedAt ? 'bg-lamp' : 'bg-tint text-muted/60')}><I className="size-6" aria-hidden /><span className="sr-only">{a.title}: {a.earnedAt ? 'earned' : 'not yet'}</span></li>; })}</ul><p className="mt-3 text-muted">{got.length} of {s.achievements.length} earned</p></section>
          {s.certificates.length > 0 && <section><h2 className="mb-3 text-2xl">Milestones</h2><ul className="space-y-2">{s.certificates.map((c) => <li key={c.code}><Link href={`/certificate/${c.code}`} className="font-semibold underline decoration-lamp decoration-2 underline-offset-4">{c.title}</Link></li>)}</ul></section>}
        </div>
      </div>
    </div>
  );
}
