'use client';
import Link from 'next/link';
import { ArrowRight, Award, Check, Lightbulb, Lock, Play } from 'lucide-react';
import { Art, AvatarArt, Tila } from '@/components/art';
import { useLearner } from '@/components/guard';
import { Badge } from '@/components/learn/badge';
import { World } from '@/components/worlds';
import { ButtonLink, Failed, Loading, Meter, Notice, Ring } from '@/components/ui';
import { cx, tone } from '@/lib/style';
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
  const path = s.lessons.filter((l) => l.levelSlug === level.slug), from = Math.max(0, path.findIndex((l) => l.id === go?.id) - 1), near = path.slice(Math.min(from, Math.max(0, path.length - 5)), Math.min(from, Math.max(0, path.length - 5)) + 5);
  const h = 'text-2xl sm:text-[1.7rem]', more = 'font-display font-bold text-adire underline-offset-4 hover:underline';
  return (
    <div className="wrap space-y-7 py-5 sm:space-y-8 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] shadow-card"><World level={level.number} className="absolute inset-0 -z-10 h-full w-full" />
        <div className="flex items-center gap-4 px-5 pt-5 sm:px-8 sm:pt-7"><AvatarArt name={me.avatar} className="size-16 rounded-full border-4 border-white shadow-card sm:size-20" /><div className="rounded-3xl bg-white px-5 py-2.5 shadow-card"><h1 className="text-2xl sm:text-4xl">{t('welcome', { name: me.displayName })}</h1><p className="text-muted">Level {level.number}: {level.title}</p></div></div>
        <div className="grid items-end gap-4 p-4 pt-10 sm:p-8 sm:pt-14 md:grid-cols-[1fr_11rem]">{go ? <div className="rounded-3xl bg-white p-5 shadow-lift sm:p-7"><p className="font-display font-bold text-zobo">{s.continueLesson ? 'Carry on where you stopped' : s.overall.completed ? 'Your next lesson' : 'Your first lesson'}</p><h2 className="mt-1 text-2xl sm:text-4xl">{go.title}</h2><p className="mt-2 max-w-xl text-lg text-muted">{go.description}</p><div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4"><ButtonLink look="lamp" href={`/learn/lessons/${go.id}`}>{s.continueLesson ? t('continue') : t('start')}<ArrowRight className="size-5" aria-hidden /></ButtonLink>{other && <p>Or try: <Link className={more} href={`/learn/lessons/${other.id}`}>{other.title}</Link></p>}</div></div>
          : s.overall.completed >= s.overall.total ? <Notice tone="good" title="You have finished every lesson">Your projects and the playgrounds stay open for as long as you like.</Notice> : <Notice title="You have finished every lesson that is open to you">{s.hasCourse ? 'Look through the lesson list to see what comes next.' : 'The rest of the lessons are part of the full course. Ask your parent or guardian about them.'}</Notice>}
          <Tila mood={go ? 'happy' : 'wow'} className="bob mx-auto hidden w-40 md:block" /></div></section>

      {s.overall.completed === 0 && <section className="flex flex-wrap items-center gap-4 rounded-3xl bg-adire-soft p-5 sm:px-7"><Tila className="w-14" /><div className="min-w-48 flex-1"><h2 className="text-2xl">New here?</h2><p className="text-lg">I can show you how to play.</p></div><ButtonLink small href="/learn/how-to-play">Show me</ButtonLink></section>}

      {go && <section className="card p-5 sm:p-7"><div className="mb-5 flex items-baseline justify-between gap-4"><h2 className={h}>Your road</h2><Link href={`/learn/levels/${level.slug}`} className={more}>See the whole map</Link></div><ol className="relative flex justify-between gap-1"><span aria-hidden className="absolute inset-x-8 top-7 border-t-[6px] border-dotted border-line sm:top-8" />{near.map((l) => { const on = l.id === go.id, done = l.state === 'complete', stop = <><span className={cx('relative isolate mx-auto grid size-14 place-items-center rounded-full border-4 border-white font-display text-xl font-extrabold sm:size-16', done ? cx('press', tone(level.colour).solid, tone(level.colour).lip) : on ? 'press halo bg-lamp text-lamp [--lip:var(--color-lamp-lip)]' : 'bg-line text-muted')}>{done ? <Check strokeWidth={3.5} aria-hidden /> : on ? <Play className="fill-ink text-ink" aria-hidden /> : l.state === 'locked' ? <Lock className="size-5" aria-hidden /> : l.number}</span><span className={cx('mt-3 block text-sm font-semibold leading-tight max-sm:sr-only sm:text-base', on ? 'text-ink' : 'text-muted')}>{l.title}</span></>; return <li key={l.id} className="min-w-0 flex-1 text-center">{l.state === 'locked' ? stop : <Link className="block rounded-2xl" href={`/learn/lessons/${l.id}`}>{stop}</Link>}</li>; })}</ol></section>}

      <div className="grid gap-7 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-7">
          <section className="card flex flex-wrap items-center gap-6 p-5 sm:p-7"><Ring value={level.completed} max={level.total} label={`${level.title} lessons finished`} colour={level.colour} className="size-32"><strong className="font-display text-4xl">{level.completed}</strong><span className="block text-base text-muted">of {level.total}</span></Ring><div className="min-w-52 flex-1"><h2 className={h}>Your progress</h2><p className="mt-1 text-muted">{level.requirements.met ? 'Level finished.' : `${level.total - level.completed} lessons${level.requirements.projectComplete ? '' : ` and your ${PROJECTS[level.project.slug].name} project`} until ${nextLevel ? `you finish this level. Next comes ${nextLevel.title}.` : 'you finish the whole course.'}`}</p><p className="mb-2 mt-4 flex justify-between font-display font-bold"><span>Whole course</span><span className="tabular-nums">{s.overall.completed} of {s.overall.total}</span></p><Meter value={s.overall.completed} max={s.overall.total} label="All lessons finished" /></div></section>
          <section className="card p-5 sm:p-7"><div className="mb-4 flex items-baseline justify-between"><h2 className={h}>Recent projects</h2><Link href="/learn/projects" className={more}>All projects</Link></div>{s.projects?.length ? <ul className="grid gap-4 sm:grid-cols-2">{s.projects.slice(0, 4).map((p) => <li key={p._id}><Link href={`/learn/projects/${p._id}`} className="press block overflow-hidden rounded-3xl border-2 border-line bg-white"><Art name={PROJECTS[p.slug].art} className="h-28 w-full" /><span className="block p-4"><span className="block font-display text-lg font-bold leading-tight">{p.title}</span><span className="text-muted">{PROJECTS[p.slug].name}{p.status === 'complete' ? ', finished' : ''}</span></span></Link></li>)}</ul> : <p className="text-lg text-muted">Nothing here yet. <Link href="/learn/projects" className={more}>Start a project</Link> and it will show up here.</p>}</section>
        </div>
        <div className="space-y-7">
          {s.discovery && <section className="rounded-3xl bg-lamp p-5 shadow-card sm:p-7"><h2 className="mb-2 flex items-center gap-2 text-2xl"><Lightbulb className="size-7" aria-hidden />Today’s discovery</h2><p className="text-lg">{s.discovery}</p></section>}
          <section className="card p-5 sm:p-7"><div className="mb-4 flex items-baseline justify-between"><h2 className={h}>Achievements</h2><Link href="/learn/achievements" className={more}>See all</Link></div><ul className="grid grid-cols-5 gap-2">{s.achievements.map((a, i) => <li key={a.id} title={a.title}><Badge icon={a.icon} index={i} earned={!!a.earnedAt} className="aspect-square w-full" /><span className="sr-only">{a.title}: {a.earnedAt ? 'earned' : 'not yet'}</span></li>)}</ul><p className="mt-3 text-muted">{got.length} of {s.achievements.length} earned</p></section>
          {s.certificates.length > 0 && <section className="card p-5 sm:p-7"><h2 className={cx(h, 'mb-3')}>Milestones</h2><ul className="space-y-2">{s.certificates.map((c) => <li key={c.code}><Link href={`/certificate/${c.code}`} className="flex min-h-12 items-center gap-3 rounded-2xl bg-zobo-soft px-4 font-display font-bold hover:bg-lamp-soft"><Award className="size-6 shrink-0 text-zobo" aria-hidden />{c.title}</Link></li>)}</ul></section>}
        </div>
      </div>
    </div>
  );
}
