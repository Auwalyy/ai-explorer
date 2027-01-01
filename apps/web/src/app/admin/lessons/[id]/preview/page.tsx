'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { gradeBlock, gradeQuestion, type PublicQuestion } from '@aen/engine';
import { STAGES, type Block, type Lesson, type Quiz } from '@aen/shared';
import { Head } from '@/components/admin/shell';
import { PreviewLearner } from '@/components/guard';
import { Feedback, LessonBlock } from '@/components/lesson/block';
import { defaultAnswer, QuestionInput } from '@/components/lesson/questions';
import { Button, ButtonLink, Failed, Loading, Notice } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { GradeView, LessonView, QuizView } from '@/lib/types';
export default function Page() {
  const { id } = useParams<{ id: string }>(), a = useApi<{ lesson: LessonView; quiz: QuizView | null }>(`/admin/lessons/${id}/preview`, { dedupingInterval: 0 }), b = useApi<{ lesson: Lesson; quiz: Quiz | null }>(`/admin/lessons/${id}`, { dedupingInterval: 0 });
  const [v, setV] = useState<Record<string, unknown>>({}), [done, setDone] = useState<string[]>([]), [res, setRes] = useState<Record<string, GradeView>>({});
  if (a.error) return <Failed error={a.error} retry={() => void a.mutate()} />;
  if (!a.data || !b.data) return <Loading />;
  const { lesson, quiz } = a.data, full = b.data;
  return <PreviewLearner><Head title={lesson.title} action={<ButtonLink small look="quiet" href={`/admin/lessons/${id}`}>Back to editing</ButtonLink>}>{lesson.description}</Head><Notice className="mb-6">This is how learners see the saved copy. You can try every activity. Nothing is recorded, and project buttons work only for learners.</Notice>
    <div className="max-w-4xl space-y-10 rounded-3xl bg-white p-4 sm:p-8">{STAGES.filter((s) => lesson.blocks.some((x) => x.stage === s)).map((s) => <section key={s} className="space-y-6"><p className="border-b-4 border-lamp pb-1 font-display text-xl font-bold capitalize">{s}</p>{lesson.blocks.filter((x) => x.stage === s).map((x) => <LessonBlock key={x.id} b={x} lessonId={id} value={v[x.id]} set={(n) => setV((o) => ({ ...o, [x.id]: n }))} done={done.includes(x.id)} required={lesson.completion.requiredBlockIds.includes(x.id)} submit={async (r) => { const g = gradeBlock(full.lesson.blocks.find((k) => k.id === x.id) as Block, r); if (g.correct) setDone((d) => [...d, x.id]); return g; }} />)}</section>)}
      {quiz && full.quiz && <section className="space-y-6"><p className="border-b-4 border-lamp pb-1 font-display text-xl font-bold">Quiz, pass mark {quiz.passMark}%</p>{quiz.questions.map((q) => <div key={q.id} className="space-y-4 rounded-2xl border-2 border-line p-5"><QuestionInput q={q as PublicQuestion} value={v[`q:${q.id}`]} onChange={(n) => setV((o) => ({ ...o, [`q:${q.id}`]: n }))} /><Button small onClick={() => setRes({ ...res, [q.id]: gradeQuestion(full.quiz!.questions.find((k) => k.id === q.id)!, defaultAnswer(q as { type: string; items?: unknown }, v[`q:${q.id}`])) })}>Check</Button>{res[q.id] && <Feedback r={res[q.id]!} tries={3} />}</div>)}</section>}</div></PreviewLearner>;
}
