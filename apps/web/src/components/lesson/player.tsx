'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, CloudOff, FlaskConical, Hammer, MessagesSquare, Search, Target, Trophy, type LucideIcon } from 'lucide-react';
import { STAGES, type Stage } from '@aen/shared';
import { api, message, refresh, useApi } from '@/lib/api';
import { useDrafts } from '@/lib/drafts';
import { useT } from '@/lib/i18n';
import type { GradeView, LessonPayload, ProgressView, QuizView, Unlocked } from '@/lib/types';
import { Tila } from '../art';
import { World } from '../worlds';
import { useLearner } from '../guard';
import { UnlockDialog } from '../learn/unlock';
import { Burst, Button, ButtonLink, Empty, Failed, Loading, Notice, Ticks } from '../ui';
import { cx } from '@/lib/style';
import { Feedback, LessonBlock } from './block';
import { answered, defaultAnswer, QuestionInput } from './questions';

interface Outcome { score: number; passed: boolean; results: { questionId: string; result: GradeView }[] }
type After = { progress: ProgressView; unlocked: Unlocked };
type Step = Stage | 'quiz';
const STEP_ICON: Record<Step, LucideIcon> = { discover: Search, understand: BookOpen, experiment: FlaskConical, create: Hammer, reflect: MessagesSquare, quiz: Trophy };

function QuizPanel({ quiz, value, set, submit, progress }: { quiz: QuizView; value: Record<string, unknown>; set: (v: unknown) => void; submit: (v: Record<string, unknown>) => Promise<Outcome>; progress: ProgressView }) {
  const t = useT(), [out, setOut] = useState<Outcome | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), top = useRef<HTMLDivElement>(null);
  const all = Object.fromEntries(quiz.questions.map((q) => [q.id, defaultAnswer(q as { type: string; items?: unknown }, value[q.id])])), left = quiz.questions.filter((q) => !answered(q, value[q.id])).length;
  const go = async () => { setBusy(true); setErr(''); try { setOut(await submit(all)); top.current?.scrollIntoView({ block: 'start' }); } catch (e) { setErr(message(e)); } finally { setBusy(false); } };
  return (
    <div ref={top} className="scroll-mt-28 space-y-6"><div><h2 className="text-3xl">{quiz.title}</h2><p className="mt-1 text-lg text-muted">{quiz.questions.length} questions. You need {quiz.passMark}% to pass, and you can try as often as you like.{progress.quizBest !== null && ` Your best so far: ${progress.quizBest}%.`}</p></div>
      {out && <Notice tone={out.passed ? 'good' : 'warn'} title={out.passed ? `You passed with ${out.score}%` : `${out.score}% this time`}>{out.passed ? 'Well done.' : 'Read the notes under each question, change your answers and check again.'}</Notice>}
      <ol className="space-y-5">{quiz.questions.map((q, i) => { const r = out?.results.find((x) => x.questionId === q.id)?.result; return <li key={q.id} className={cx('space-y-4 rounded-[2rem] border-[3px] bg-white p-4 shadow-card sm:p-7', r ? (r.correct ? 'border-palm' : 'border-lamp') : 'border-white')}><p className="font-display font-bold text-adire">Question {i + 1} of {quiz.questions.length}</p><QuestionInput q={q} value={value[q.id]} onChange={(v) => { set({ ...value, [q.id]: v }); setOut((o) => o && { ...o, results: o.results.filter((x) => x.questionId !== q.id) }); }} />{r && <Feedback r={r} tries={r.correct ? 0 : progress.quizAttempts} />}</li>; })}</ol>
      {err && <Notice tone="bad">{err}</Notice>}
      <div className="flex flex-wrap items-center gap-4"><Button look="lamp" busy={busy} disabled={left > 0} onClick={() => void go()}>{t('finishQuiz')}</Button>{left > 0 && <p className="text-muted">{left} {left === 1 ? 'question' : 'questions'} left to answer</p>}</div></div>
  );
}

function Player({ data }: { data: LessonPayload }) {
  const { lesson, quiz, next, previous } = data, child = useLearner(), t = useT();
  const [progress, setProgress] = useState(data.progress), [unlocked, setUnlocked] = useState<Unlocked | null>(null);
  const d = useDrafts(child.id, lesson.id, data.progress.drafts ?? {});
  const steps = useMemo<Step[]>(() => [...STAGES.filter((s) => lesson.blocks.some((b) => b.stage === s)), ...(quiz ? ['quiz' as const] : [])], [lesson, quiz]);
  const [step, setStep] = useState<Step>(() => { const last = lesson.blocks.find((b) => b.id === data.progress.lastBlockId); return (data.progress.status === 'started' && last?.stage) || steps[0]!; });
  const done = new Set(progress.completedBlockIds), required = new Set(lesson.completion.requiredBlockIds), i = steps.indexOf(step), blocks = lesson.blocks.filter((b) => b.stage === step), head = useRef<HTMLDivElement>(null);
  const needs = (s: Step) => (s === 'quiz' ? (progress.quizMissing ? 1 : 0) : lesson.blocks.filter((b) => b.stage === s && progress.missing.includes(b.id)).length);
  const go = (s: Step) => { setStep(s); window.speechSynthesis?.cancel(); const first = lesson.blocks.find((b) => b.stage === s); if (first) d.visit(first.id); head.current?.scrollIntoView({ block: 'start' }); head.current?.focus({ preventScroll: true }); };
  const after = (r: After) => { const finished = r.progress.complete && !progress.complete; setProgress(r.progress); if (r.unlocked.achievements.length + r.unlocked.certificates.length) setUnlocked(r.unlocked); void refresh('/learn/summary'); if (finished) void refresh('/learn/certificates'); };
  return (
    <div className="wrap max-w-4xl py-6 sm:py-9">
      <Link href={`/learn/levels/${lesson.levelSlug}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-muted hover:text-ink"><ArrowLeft className="size-5" aria-hidden />All lessons in this level</Link>
      <h1 className="display-1 mt-1 text-[clamp(2rem,5vw,3.25rem)]">{lesson.title}</h1><p className="mt-2 text-lg text-muted">{lesson.description}</p>
      <div ref={head} tabIndex={-1} className="sticky top-0 z-20 -mx-4 mt-5 scroll-mt-0 border-b-2 border-line/70 bg-white px-4 pb-2.5 pt-3 outline-none sm:top-3 sm:mx-0 sm:rounded-3xl sm:border-0 sm:px-5 sm:shadow-card">
        <nav aria-label="Parts of this lesson" className="flex items-start gap-1.5 sm:gap-2">{steps.map((s, k) => { const left = needs(s), I = STEP_ICON[s], ok = left === 0 && (k < i || progress.complete || done.size > 0); return <button key={s} type="button" aria-current={s === step ? 'step' : undefined} onClick={() => go(s)} className="group flex min-h-11 min-w-0 flex-1 flex-col items-center"><span className={cx('grid h-11 w-full place-items-center rounded-2xl transition-colors', s === step ? 'bg-lamp text-ink' : ok ? 'bg-palm text-white' : 'bg-tint text-muted group-hover:bg-line')}>{ok && s !== step ? <Check className="size-5.5" strokeWidth={3.5} aria-hidden /> : <I className="size-5.5" aria-hidden />}</span><span className={cx('mt-1 flex items-center gap-1 truncate text-sm font-semibold', 'max-sm:sr-only', s === step ? 'text-ink' : 'text-muted')}>{t(s)}{left > 0 && <span className="sr-only">, {left} still to do</span>}</span></button>; })}</nav><p aria-hidden className="mt-1 font-display text-lg font-bold sm:hidden">{t(step)}</p>
        <div className="flex items-center justify-between text-base text-muted"><span>{progress.complete ? <span className="inline-flex items-center gap-1 font-semibold text-palm"><Check className="size-4" aria-hidden />Lesson finished</span> : `${progress.percent}% of this lesson finished`}</span><span role="status" className="inline-flex items-center gap-1.5">{d.state === 'unsaved' && <CloudOff className="size-4" aria-hidden />}{t(d.state)}</span></div>
      </div>
      <div className="mt-6 space-y-7">
        {i === 0 && <div className="card p-5 sm:p-7"><p className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-display text-lg font-semibold"><span className="flex items-center gap-2"><Target className="size-5" aria-hidden />By the end you will be able to</span><span className="flex items-center gap-2 text-base text-muted"><Clock className="size-4" aria-hidden />About {lesson.durationMinutes} minutes</span></p><Ticks items={lesson.objectives} /></div>}
        {step === 'quiz' && quiz ? <QuizPanel quiz={quiz} progress={progress} value={(d.values.quiz as Record<string, unknown> | undefined) ?? {}} set={(v) => d.set('quiz', v)} submit={async (answers) => { const r = await api<{ outcome: Outcome } & After>(`/learn/lessons/${lesson.id}/quiz`, { body: { answers } }); d.sent('quiz'); after(r); return r.outcome; }} />
          : blocks.map((b) => <LessonBlock key={b.id} b={b} lessonId={lesson.id} value={d.values[b.id]} set={(v) => d.set(b.id, v)} done={done.has(b.id)} required={required.has(b.id)} submit={async (response) => { const r = await api<{ result: GradeView } & After>(`/learn/lessons/${lesson.id}/blocks/${b.id}`, { body: { response } }); d.sent(b.id); after(r); return r.result; }} />)}
      </div>
      {progress.complete && i === steps.length - 1 && <section className="relative isolate mt-10 overflow-hidden rounded-[2rem] shadow-card"><World level={{ 'ai-explorers': 1, 'prompt-creators': 2, 'ai-builders': 3, 'future-creators': 4 }[lesson.levelSlug]} className="h-44 w-full sm:h-56" /><div className="relative flex justify-center"><Burst n={34} /><Tila mood="wow" className="pop -mt-32 w-28 sm:-mt-36 sm:w-32" /></div><div className="bg-white p-6 text-center sm:p-9"><h2 className="display-2">You finished this lesson</h2><p className="mt-2 text-lg">Ask someone at home: {lesson.parentQuestion}</p><div className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-4">{next ? <ButtonLink look="lamp" href={`/learn/lessons/${next.id}`}>{next.title}<ArrowRight className="size-5" aria-hidden /></ButtonLink> : <ButtonLink href="/learn/certificates">See my certificates</ButtonLink>}<ButtonLink look="quiet" href="/learn/dashboard">Home</ButtonLink></div></div></section>}
      {!progress.complete && i === steps.length - 1 && progress.missing.length + (progress.quizMissing ? 1 : 0) > 0 && <div className="mt-9"><Notice tone="info" title="Still to do before this lesson is finished"><ul className="mt-1 space-y-1">{steps.filter((s) => needs(s) > 0).map((s) => <li key={s}><button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => go(s)}>{t(s)}: {s === 'quiz' ? 'pass the quiz' : `${needs(s)} ${needs(s) === 1 ? 'activity' : 'activities'}`}</button></li>)}</ul></Notice></div>}
      <div className="mt-9 flex flex-wrap justify-between gap-3">{i > 0 ? <Button look="quiet" onClick={() => go(steps[i - 1]!)}><ArrowLeft className="size-5" aria-hidden />{t('back')}</Button> : previous ? <ButtonLink look="quiet" href={`/learn/lessons/${previous.id}`}><ArrowLeft className="size-5" aria-hidden />Lesson before</ButtonLink> : <span />}{i < steps.length - 1 && <Button onClick={() => go(steps[i + 1]!)}>{t('next')}: {t(steps[i + 1]!)}<ArrowRight className="size-5" aria-hidden /></Button>}</div>
      <UnlockDialog unlocked={unlocked} onClose={() => setUnlocked(null)} />
    </div>
  );
}
export function LessonPlayer({ id }: { id: string }) {
  // Always starts from the server's copy, so progress made on another device is never overwritten by an old cached page.
  const { data, error, mutate } = useApi<LessonPayload>(`/learn/lessons/${id}`, { revalidateOnReconnect: false, revalidateIfStale: false, dedupingInterval: 0 });
  const [fresh, setFresh] = useState(false);
  useEffect(() => { let live = true; void mutate().catch(() => undefined).finally(() => { if (live) setFresh(true); }); return () => { live = false; }; }, [mutate]);
  if (error?.status === 403) return <div className="wrap max-w-3xl py-12"><Empty art={<Tila mood="think" className="mx-auto w-28" />} title={error.code === 'locked' ? 'Not open yet' : 'Part of the full course'} action={<ButtonLink href="/learn/levels">See my lessons</ButtonLink>}>{error.message}</Empty></div>;
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data || !fresh) return <Loading label="Opening your lesson" />;
  return <Player key={id} data={data} />;
}
