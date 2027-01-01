'use client';
import { useState } from 'react';
import { Download } from 'lucide-react';
import { formatNaira } from '@aen/shared';
import { useApi } from '@/lib/api';
import { PROJECTS } from '@/lib/projects';
import type { ProjectSlug } from '@aen/shared';
import { Failed, inputClass, Loading } from '../ui';
import { Bars, Columns, Stat } from './charts';
import { Head, useCan } from './shell';
interface A { days: number; totals: { parents: number; newParents: number; learners: number; activeLearners: number; payingCustomers: number; conversion: number; revenueKobo: number; revenueInRangeKobo: number }; payments: { paid: number; failed: number; pending: number; review: number; refunded: number; refundedKobo: number }; daily: { date: string; revenueKobo: number; sales: number; signups: number }[]; levels: { slug: string; title: string; number: number; learners: number; started: number; completed: number }[]; quizzes: { attempts: number; averageScore: number; passRate: number; hardest: { lessonId: string; title: string; attempts: number; average: number }[] }; projects: { slug: ProjectSlug; draft: number; complete: number }[] }
const compact = (n: number) => new Intl.NumberFormat('en-NG', { notation: n >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);
export function AnalyticsView() {
  const [days, setDays] = useState(30), can = useCan(), { data: a, error, mutate } = useApi<A>(`/admin/analytics?days=${days}`, { keepPreviousData: true });
  if (error && !a) return <Failed error={error} retry={() => void mutate()} />;
  if (!a) return <Loading />;
  const n = (x: number) => x.toLocaleString('en-NG'), t = a.totals;
  return <div><Head title="Analytics" action={can('reports:export') ? <div className="flex flex-wrap gap-2">{['payments', 'learning'].map((r) => <a key={r} href={`/api/v1/admin/reports/${r}`} download className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-line bg-white px-4 font-display font-semibold hover:border-ink"><Download className="size-4" aria-hidden />{r === 'payments' ? 'Payments' : 'Learning'} report (CSV)</a>)}</div> : undefined}>Counted from stored records. No tracking of children is used.</Head>
    <label className="mb-5 inline-flex items-center gap-3 font-display font-semibold">Period<select className={`${inputClass} w-auto`} value={days} onChange={(e) => setDays(Number(e.target.value))}>{[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}</select></label>
    <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Revenue in this period" value={formatNaira(t.revenueInRangeKobo)} note={`${formatNaira(t.revenueKobo)} since the start`} /><Stat label="Parents" value={n(t.parents)} note={`${n(t.newParents)} new in this period`} /><Stat label="Paying customers" value={n(t.payingCustomers)} note={`${t.conversion}% of parents`} /><Stat label="Active learners" value={n(t.activeLearners)} note={`of ${n(t.learners)} profiles`} /></div>
    <div className="grid gap-5 xl:grid-cols-2"><Columns title="Revenue" points={a.daily.map((d) => ({ date: d.date, value: d.revenueKobo / 100 }))} format={(x) => formatNaira(x * 100)} short={(x) => `₦${compact(x)}`} /><Columns title="New parents" points={a.daily.map((d) => ({ date: d.date, value: d.signups }))} format={n} short={compact} />
      <Bars title="Lessons finished by level" note="Since the start" rows={a.levels.map((l) => ({ label: `${l.number}. ${l.title}`, value: l.completed, detail: `${n(l.learners)} ${l.learners === 1 ? 'learner' : 'learners'}, ${n(l.started)} started` }))} /><Bars title="Projects finished" note="Since the start" rows={a.projects.map((p) => ({ label: PROJECTS[p.slug].name, value: p.complete, detail: `${n(p.draft)} in progress` }))} />
      <Bars title="Lowest quiz averages" note={`${n(a.quizzes.attempts)} attempts in all, ${a.quizzes.averageScore}% average, ${a.quizzes.passRate}% passed`} suffix="%" max={100} rows={a.quizzes.hardest.map((h) => ({ label: h.title, value: h.average, detail: `${n(h.attempts)} ${h.attempts === 1 ? 'attempt' : 'attempts'}` }))} /><Bars title="Payments by result" note={a.payments.refundedKobo ? `${formatNaira(a.payments.refundedKobo)} refunded` : 'Since the start'} rows={([['Paid', a.payments.paid], ['Waiting', a.payments.pending], ['Not completed', a.payments.failed], ['Needs checking', a.payments.review], ['Refunded', a.payments.refunded]] as const).map(([label, value]) => ({ label, value }))} /></div></div>;
}
