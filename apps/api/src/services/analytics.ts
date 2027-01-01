import { Child, Level, Lesson, Payment, Progress, Project, QuizAttempt, Refund, User } from '../models';

/** Counts come straight from stored records. No tracking of children's behaviour is involved. */
export async function analytics(days: number) {
  const since = new Date(Date.now() - days * 86_400_000);
  const [parents, newParents, learners, activeLearners, paying, pay, refunds, daily, levels, started, complete, quiz, projects, hard, signups] = await Promise.all([
    User.countDocuments({ role: 'parent', status: { $ne: 'deleted' } }), User.countDocuments({ role: 'parent', createdAt: { $gte: since } }), Child.countDocuments(), Child.countDocuments({ lastActiveAt: { $gte: since } }),
    Payment.distinct('parentId', { status: 'paid' }),
    Payment.aggregate<{ _id: string; n: number; kobo: number; inRange: number; koboInRange: number }>([{ $group: { _id: '$status', n: { $sum: 1 }, kobo: { $sum: '$amountKobo' }, inRange: { $sum: { $cond: [{ $gte: ['$createdAt', since] }, 1, 0] } }, koboInRange: { $sum: { $cond: [{ $gte: ['$createdAt', since] }, '$amountKobo', 0] } } } }]),
    Refund.aggregate<{ _id: string; n: number; kobo: number }>([{ $group: { _id: '$status', n: { $sum: 1 }, kobo: { $sum: '$amountKobo' } } }]),
    Payment.aggregate<{ _id: string; kobo: number; n: number }>([{ $match: { status: 'paid', paidAt: { $gte: since } } }, { $group: { _id: { $dateToString: { date: '$paidAt', format: '%Y-%m-%d', timezone: 'Africa/Lagos' } }, kobo: { $sum: '$amountKobo' }, n: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Level.find({}, { _id: 0, slug: 1, title: 1, number: 1 }).sort({ number: 1 }).lean(),
    Progress.aggregate<{ _id: string; n: number; learners: string[] }>([{ $group: { _id: '$levelSlug', n: { $sum: 1 }, learners: { $addToSet: '$childId' } } }]), Progress.aggregate<{ _id: string; n: number }>([{ $match: { status: 'complete' } }, { $group: { _id: '$levelSlug', n: { $sum: 1 } } }]),
    QuizAttempt.aggregate<{ _id: null; n: number; avg: number; passed: number }>([{ $group: { _id: null, n: { $sum: 1 }, avg: { $avg: '$score' }, passed: { $sum: { $cond: ['$passed', 1, 0] } } } }]),
    Project.aggregate<{ _id: { slug: string; status: string }; n: number }>([{ $group: { _id: { slug: '$slug', status: '$status' }, n: { $sum: 1 } } }]),
    QuizAttempt.aggregate<{ _id: string; n: number; avg: number }>([{ $group: { _id: '$lessonId', n: { $sum: 1 }, avg: { $avg: '$score' } } }, { $sort: { avg: 1 } }, { $limit: 8 }]),
    User.aggregate<{ _id: string; n: number }>([{ $match: { role: 'parent', createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: 'Africa/Lagos' } }, n: { $sum: 1 } } }]),
  ]);
  const p = (s: string) => pay.find((x) => x._id === s) ?? { n: 0, kobo: 0, inRange: 0, koboInRange: 0 };
  const titles = new Map((await Lesson.find({ id: { $in: hard.map((h) => h._id) } }, { id: 1, title: 1, number: 1 }).lean()).map((l) => [l.id, `${l.number}. ${l.title}`]));
  const byDay = new Map(daily.map((d) => [d._id, d])), signupDay = new Map(signups.map((d) => [d._id, d.n]));
  return {
    days,
    totals: { parents, newParents, learners, activeLearners, payingCustomers: paying.length, conversion: parents ? Math.round((paying.length / parents) * 1000) / 10 : 0, revenueKobo: p('paid').kobo, revenueInRangeKobo: p('paid').koboInRange },
    payments: { paid: p('paid').n, failed: p('failed').n, pending: p('pending').n, review: p('review').n, refunded: p('refunded').n + p('refunding').n, refundedKobo: refunds.filter((r) => r._id !== 'failed').reduce((n, r) => n + r.kobo, 0) },
    daily: Array.from({ length: days }, (_, i) => { const date = new Date(since.getTime() + (i + 1) * 86_400_000 + 3_600_000).toISOString().slice(0, 10); return { date, revenueKobo: byDay.get(date)?.kobo ?? 0, sales: byDay.get(date)?.n ?? 0, signups: signupDay.get(date) ?? 0 }; }),
    levels: levels.map((l) => { const s = started.find((x) => x._id === l.slug); return { ...l, learners: s?.learners.length ?? 0, started: s?.n ?? 0, completed: complete.find((x) => x._id === l.slug)?.n ?? 0 }; }),
    quizzes: { attempts: quiz[0]?.n ?? 0, averageScore: Math.round(quiz[0]?.avg ?? 0), passRate: quiz[0]?.n ? Math.round((quiz[0].passed / quiz[0].n) * 100) : 0, hardest: hard.map((h) => ({ lessonId: h._id, title: titles.get(h._id) ?? h._id, attempts: h.n, average: Math.round(h.avg) })) },
    projects: ['ai-storybook', 'logic-game', 'python-app', 'mini-ai-agent'].map((slug) => { const n = (s: string) => projects.find((x) => x._id.slug === slug && x._id.status === s)?.n ?? 0; return { slug, draft: n('draft'), complete: n('complete') }; }),
  };
}
