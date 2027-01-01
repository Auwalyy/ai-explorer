import mongoose, { type Types } from 'mongoose';
import { CONSENT_SCOPES, CONSENT_VERSION, isInteractive, type Avatar, type LevelSlug, type ProjectSlug, type StaffRole } from '@aen/shared';
import { gradeBlock, gradeQuiz } from '@aen/engine';
import { code, hashPassword } from '../lib/crypto';
import { Award, Certificate, Child, Consent, Coupon, Entitlement, Lesson, Payment, Product, Progress, Project, Quiz, QuizAttempt, Refund, Session, Ticket, User } from '../models';
import { CERTIFICATE_TITLES, earnedSoFar } from '../services/learning';
import { seed } from '../services/seed';
import { DEMO_DOMAIN, DEMO_PASSWORD, DEMO_PIN, demoEmails as like } from './logins';
import { solveBlock, solveQuestion } from './answers';

/**
 * Made-up families for trying the product.
 * Everything belongs to addresses ending in @demo.example, a name reserved for examples, so it can be found and replaced.
 * The API refuses to start in production while any of them opens with the published password or PIN; scripts/seed-live.ts sets private ones.
 */
const DAY = 86_400_000;

interface Kid { name: string; user: string; age: string; avatar: Avatar; level: LevelSlug; done: number; started?: boolean; weak?: number; projects?: ProjectSlug[]; drafts?: ProjectSlug[]; last: number; openNavigation?: boolean; readAloud?: boolean; paused?: boolean }
interface Family { email: string; name: string; joined: number; plan?: 'individual' | 'family'; paidDaysAgo?: number; coupon?: string; refund?: boolean; failed?: boolean; pending?: boolean; unverified?: boolean; kids: Kid[] }
const FAMILIES: Family[] = [
  { email: 'parent', name: 'Amina Bello', joined: 88, plan: 'family', paidDaysAgo: 82, kids: [
    { name: 'Musa', user: 'bright-drum-1001', age: '9–10', avatar: 'drum', level: 'ai-explorers', done: 9, started: true, last: 0, readAloud: true, drafts: ['ai-storybook'] },
    { name: 'Zainab', user: 'bright-kite-1002', age: '10–11', avatar: 'kite', level: 'prompt-creators', done: 34, started: true, weak: 5, last: 1, projects: ['ai-storybook'], drafts: ['logic-game'] },
    { name: 'Kamsi', user: 'bright-rocket-1003', age: '12–14', avatar: 'rocket', level: 'future-creators', done: 100, last: 2, projects: ['ai-storybook', 'logic-game', 'python-app', 'mini-ai-agent'] },
  ] },
  { email: 'free', name: 'Chinedu Okafor', joined: 6, kids: [{ name: 'Ada', user: 'bright-fish-1004', age: '9–10', avatar: 'fish', level: 'ai-explorers', done: 2, last: 0 }] },
  { email: 'new', name: 'Folake Adeyemi', joined: 0, kids: [] },
  { email: 'refunded', name: 'Ibrahim Sani', joined: 40, plan: 'individual', paidDaysAgo: 38, refund: true, kids: [{ name: 'Halima', user: 'bright-lamp-1005', age: '11–13', avatar: 'lamp', level: 'ai-explorers', done: 3, last: 30 }] },
  { email: 'ngozi', name: 'Ngozi Eze', joined: 27, plan: 'individual', paidDaysAgo: 25, coupon: 'DEMO10', kids: [{ name: 'Obi', user: 'bright-baobab-1006', age: '11–13', avatar: 'baobab', level: 'ai-builders', done: 58, weak: 7, started: true, last: 1, projects: ['ai-storybook', 'logic-game'], drafts: ['python-app'] }] },
  { email: 'tunde', name: 'Tunde Balogun', joined: 21, plan: 'family', paidDaysAgo: 20, kids: [{ name: 'Simi', user: 'bright-tortoise-1007', age: '9–10', avatar: 'tortoise', level: 'ai-explorers', done: 17, last: 3 }, { name: 'Dayo', user: 'bright-weaver-1008', age: '10–11', avatar: 'weaver-bird', level: 'prompt-creators', done: 28, last: 2, weak: 6, projects: ['ai-storybook'] }] },
  { email: 'hauwa', name: 'Hauwa Garba', joined: 16, plan: 'individual', paidDaysAgo: 12, kids: [{ name: 'Yusuf', user: 'bright-drum-1009', age: '9–10', avatar: 'drum', level: 'ai-explorers', done: 12, started: true, last: 1 }] },
  { email: 'emeka', name: 'Emeka Nwosu', joined: 11, failed: true, kids: [{ name: 'Chidi', user: 'bright-rocket-1010', age: '11–13', avatar: 'rocket', level: 'ai-explorers', done: 3, last: 5 }] },
  { email: 'bisi', name: 'Bisi Ogunleye', joined: 9, plan: 'individual', paidDaysAgo: 8, kids: [{ name: 'Tola', user: 'bright-kite-1011', age: '10–11', avatar: 'kite', level: 'ai-explorers', done: 6, last: 7, paused: true }] },
  { email: 'grace', name: 'Grace Effiong', joined: 5, plan: 'family', paidDaysAgo: 3, kids: [{ name: 'Idara', user: 'bright-fish-1012', age: '9–10', avatar: 'fish', level: 'ai-explorers', done: 5, last: 0, started: true }] },
  { email: 'pending', name: 'Yakubu Danjuma', joined: 2, pending: true, kids: [{ name: 'Rahila', user: 'bright-lamp-1013', age: '9–10', avatar: 'lamp', level: 'ai-explorers', done: 1, last: 1 }] },
  { email: 'unverified', name: 'Sola Martins', joined: 1, unverified: true, kids: [] },
];
const STAFF: [StaffRole, string][] = [['super_admin', 'Demo Super Admin'], ['curriculum_admin', 'Demo Curriculum Admin'], ['support_admin', 'Demo Support Admin'], ['finance_admin', 'Demo Finance Admin']];

const blocks = (chain: unknown) => ({ blocks: { languageVersion: 0, blocks: [{ type: 'aen_start', id: 'start', x: 24, y: 24, deletable: false, next: { block: chain } }] } });
const PROJECTS: Record<ProjectSlug, { title: string; data: Record<string, unknown> }> = {
  'ai-storybook': { title: 'The Tortoise Who Asked Why', data: { hero: 'Tobi the tortoise', heroTrait: 'curious', setting: 'a night market in Ibadan', goal: 'find the lost festival drum', moral: 'Check before you believe', chapters: [
    { title: 'The quiet drum', scene: 'market', text: 'On the night of the festival the big drum was gone. Everybody at the market had an answer. “The goat took it,” said one trader. “The wind took it,” said another. Tobi the tortoise looked at the empty stand and asked, “How do you know?” Nobody could say.' },
    { title: 'A very sure robot', scene: 'robot-sorter', text: 'A small robot rolled up and said it was one hundred percent sure the drum was in the river. Tobi walked all the way there, slowly, and found only fish. “You sounded sure,” said Tobi, “but sounding sure is not the same as being right.” The robot said it had only learned from stories about rivers.' },
    { title: 'Following the clues', scene: 'map', text: 'So Tobi looked for clues. There was red dust on the stand, and red dust on the road to the school. At the school the children were mending the drum, because its skin had torn. They had left a note, and the wind really had taken that. Everyone danced, and the robot learned a new story.' },
  ] } },
  'logic-game': { title: 'Lantern Run', data: { character: 'lamp', stageId: 'first-steps', stage: { grid: ['.....', 'S..G.', '.....'], facing: 'right', collectAll: false }, workspace: blocks({ type: 'aen_until', id: 'loop', inputs: { DO: { block: { type: 'aen_move', id: 'move' } } } }), program: { main: [{ op: 'untilGoal', body: [{ op: 'move' }] }], functions: {} }, notes: 'I first used three move blocks. Then I changed it to a loop that repeats until the goal, so it still works if the road gets longer.' } },
  'python-app': { title: 'Market Money Helper', data: { template: 'market', code: 'prices = {"yam": 1500, "pepper": 400, "rice": 2200}\ntotal = 0\n\nfor item, price in prices.items():\n    amount = int(input(f"How many {item}? "))\n    cost = amount * price\n    print(item, "costs", cost, "naira")\n    total = total + cost\n\nprint("Total:", total, "naira")\n', inputs: '2\n3\n1', explanation: 'My app asks how many of each thing you want to buy and adds up the price. The loop goes through every item, so I can add a new item without writing more code.', lastRunOk: true } },
  'mini-ai-agent': { title: 'Clean-up Day Planner', data: { goal: 'Plan a clean-up day for our street', problem: 'There is litter near the school gate and nobody is organising a clean-up', tools: ['notebook', 'messenger'], steps: [{ text: 'List the jobs that need doing', tool: 'notebook', approval: false }, { text: 'Write a message to the neighbours', tool: 'notebook', approval: false }, { text: 'Send the message', tool: 'messenger', approval: true }], rules: ['Never share names or addresses', 'Stop and ask if something is not clear'], stopAfter: 10, review: 'I added a rule that a person must approve the message before it is sent, because an agent could send something wrong to a lot of people at once.' } },
};

export const demoExists = () => User.exists({ email: like });
/** Removes only what an earlier run of this script created. */
export async function clearDemo() {
  const users = await User.find({ email: like }).distinct('_id'), kids = await Child.find({ parentId: { $in: users } }).distinct('_id'), pays = await Payment.find({ parentId: { $in: users } }).distinct('_id');
  const byKid = { childId: { $in: kids } }, byParent = { parentId: { $in: users } };
  await Promise.all([Progress.deleteMany(byKid), QuizAttempt.deleteMany(byKid), Project.deleteMany(byKid), Award.deleteMany(byKid), Certificate.deleteMany(byKid), Consent.deleteMany(byParent), Entitlement.deleteMany(byParent), Refund.deleteMany({ paymentId: { $in: pays } }), Session.deleteMany({ userId: { $in: users } }), Ticket.deleteMany({ reference: /^DEMO-/ }), Coupon.deleteMany({ code: 'DEMO10' })]);
  await Payment.deleteMany(byParent);
  await Child.deleteMany(byParent);
  await User.deleteMany({ _id: { $in: users } });
}
const at = (daysAgo: number, hour = 16) => { const d = new Date(Date.now() - daysAgo * DAY); d.setUTCHours(hour, 10, 0, 0); return d.getTime() > Date.now() ? new Date(Date.now() - 600_000) : d; };
const times = (created: Date, updated = created) => ({ createdAt: created, updatedAt: updated });
/** Keeps the dates given here instead of stamping everything with today. */
const keep = { timestamps: false } as never;

export async function seedDemo({ password = DEMO_PASSWORD, pin = DEMO_PIN, live = false } = {}) {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo data is for development only.');
  if (!(await Lesson.exists({}))) await seed();
  await clearDemo();
  const [lessons, quizList, products, passwordHash, pinHash] = await Promise.all([Lesson.find({ status: 'published' }).sort({ number: 1 }).lean(), Quiz.find().lean(), Product.find().lean(), hashPassword(password), hashPassword(pin)]);
  const quizzes = new Map(quizList.map((q) => [q.id, q])), oid = () => new mongoose.Types.ObjectId();
  const users: object[] = [], kids: object[] = [], consents: object[] = [], payments: object[] = [], entitlements: object[] = [], refunds: object[] = [], progress: object[] = [], attempts: object[] = [], projects: object[] = [], people: { id: Types.ObjectId; parentId: Types.ObjectId; kid: Kid; from: number }[] = [];
  const staff = new Map<StaffRole, Types.ObjectId>();
  for (const [role, name] of STAFF) { const _id = oid(); staff.set(role, _id); users.push({ _id, name, role, email: `${role.split('_')[0]}${DEMO_DOMAIN}`, passwordHash, emailVerifiedAt: at(90), ...times(at(90)) }); }

  for (const [n, f] of FAMILIES.entries()) {
    const parentId = oid(), joined = at(f.joined, 9);
    users.push({ _id: parentId, name: f.name, email: `${f.email}${DEMO_DOMAIN}`, phone: '', passwordHash, role: 'parent', termsAcceptedAt: joined, ...(f.unverified ? {} : { emailVerifiedAt: joined }), ...times(joined) });
    const buy = f.plan ?? (f.failed || f.pending ? 'individual' : null);
    let entitlementId: Types.ObjectId | null = null;
    if (buy) {
      const p = products.find((x) => x.slug === buy)!, paymentId = oid(), when = at(f.paidDaysAgo ?? Math.max(0, f.joined - 1), 11), discountKobo = f.coupon ? Math.floor(p.priceKobo / 10) : 0, amountKobo = p.priceKobo - discountKobo;
      const status = f.refund ? 'refunded' : f.failed ? 'failed' : f.pending ? (live ? 'failed' : 'pending') : 'paid';
      payments.push({ _id: paymentId, reference: `AEN-DEMO-${String(n + 1).padStart(4, '0')}`, parentId, provider: 'sandbox', product: { slug: p.slug, name: p.name, learnerCount: p.learnerCount, listPriceKobo: p.priceKobo }, amountKobo, discountKobo, currency: 'NGN', ...(f.coupon ? { couponCode: f.coupon, couponCounted: true } : {}), status, ...(f.plan ? { paidAt: when, fulfilledAt: when, providerTransactionId: `demo-${n + 1}` } : {}), ...(f.failed ? { failureReason: 'The bank declined the card (example)' } : f.pending && live ? { failureReason: 'Checkout was not completed (example)' } : {}), ...times(when) });
      if (f.plan) { const id = oid(); entitlements.push({ _id: id, parentId, paymentId, productSlug: p.slug, productName: p.name, learnerCount: p.learnerCount, status: f.refund ? 'refunded' : 'active', source: 'purchase', expiresAt: null, ...times(when) }); if (!f.refund) entitlementId = id; }
      if (f.refund) refunds.push({ paymentId, amountKobo, reason: 'Bought by mistake (example)', status: 'processed', requestedBy: staff.get('finance_admin'), providerRefundId: 'demo-refund', ...times(at(33)) });
    }
    for (const kid of f.kids) {
      const id = oid(), from = Math.max(f.joined - 1, kid.last);
      kids.push({ _id: id, parentId, displayName: kid.name, ageBand: kid.age, avatar: kid.avatar, levelSlug: kid.level, username: kid.user, pinHash, entitlementId, status: kid.paused ? 'paused' : 'active', lastActiveAt: at(kid.last), preferences: { openNavigation: false, readAloud: !!kid.readAloud, reduceMotion: false, language: 'en' }, ...times(at(f.joined, 10)) });
      consents.push({ parentId, childId: id, version: CONSENT_VERSION, scopes: [...CONSENT_SCOPES], signedName: f.name, relationship: 'parent', method: 'verified-email+password', grantedAt: at(f.joined, 10), ...times(at(f.joined, 10)) });
      people.push({ id, parentId, kid, from });
      const count = Math.min(lessons.length, kid.done + (kid.started ? 1 : 0));
      for (const [i, l] of lessons.slice(0, count).entries()) {
        const complete = i < kid.done, when = at(from - ((from - kid.last) * (i + 1)) / count, 15), active = l.blocks.filter((b) => isInteractive(b.type)), did = complete ? active : active.slice(0, Math.ceil(active.length / 2));
        const drafts: Record<string, unknown> = {}, blockTypes: Record<string, string> = {}, done: string[] = [];
        for (const b of did) { const a = solveBlock(b); if (!gradeBlock(b, a).correct) throw new Error(`Demo answer is wrong: ${l.id} ${b.id}`); drafts[b.id] = a; done.push(b.id); blockTypes[b.id] = b.type === 'simulation' ? `simulation:${b.setup.simulation}` : b.type; }
        const quiz = complete && l.quizId ? quizzes.get(l.quizId) : undefined;
        let best: number | null = null, tries = 0;
        if (quiz) {
          const right = Object.fromEntries(quiz.questions.map((q) => [q.id, solveQuestion(q)]));
          // Some learners miss one question, and try again only when they did not pass.
          const miss = !!kid.weak && i % kid.weak === 0, first = miss ? Object.fromEntries(Object.entries(right).slice(1)) : right;
          for (const answers of [first, ...(miss && !gradeQuiz(quiz as never, first).passed ? [right] : [])]) { const o = gradeQuiz(quiz as never, answers); attempts.push({ childId: id, quizId: quiz.id, lessonId: l.id, score: o.score, passed: o.passed, wrong: o.results.filter((r) => !r.result.correct).map((r) => r.questionId), ...times(when) }); best = Math.max(best ?? 0, o.score); tries++; }
          drafts.quiz = right;
        }
        progress.push({ childId: id, lessonId: l.id, lessonNumber: l.number, levelSlug: l.levelSlug, status: complete ? 'complete' : 'started', completedBlockIds: done, blockTypes, drafts, lastBlockId: done.at(-1), quizBest: best, quizPassed: !!quiz, quizAttempts: tries, ...(complete ? { completedAt: when } : {}), ...times(when) });
      }
      for (const [list, status] of [[kid.projects, 'complete'], [kid.drafts, 'draft']] as const) for (const slug of list ?? []) projects.push({ childId: id, parentId, slug, title: PROJECTS[slug].title, data: PROJECTS[slug].data, status, revision: 3, ...(status === 'complete' ? { completedAt: at(kid.last + 1) } : {}), ...times(at(kid.last + 4), at(kid.last + 1)) });
    }
  }
  await User.insertMany(users, keep);
  await Child.insertMany(kids, keep);
  await Promise.all([Consent.insertMany(consents, keep), Payment.insertMany(payments, keep), Entitlement.insertMany(entitlements, keep), Refund.insertMany(refunds, keep), Progress.insertMany(progress, keep), QuizAttempt.insertMany(attempts, keep), Project.insertMany(projects, keep),
    Coupon.create({ code: 'DEMO10', type: 'percent', value: 10, maxUses: 100, usedCount: 1, active: !live }),
    Ticket.insertMany([
      { reference: 'DEMO-0001', name: 'Hauwa Garba', email: `hauwa${DEMO_DOMAIN}`, topic: 'general', message: 'Yusuf would like to skip a lesson he already knows. Is that possible?', status: 'open', ...times(at(1)) },
      { reference: 'DEMO-0002', name: 'Mrs Peters', email: `school${DEMO_DOMAIN}`, topic: 'school', organisation: 'Example Primary School', learners: 40, message: 'Please send a quotation for two classes.', status: 'in-progress', notes: [{ by: 'Demo Support Admin', text: 'Quotation being prepared.', at: at(1) }], ...times(at(4)) },
      { reference: 'DEMO-0003', name: 'Ibrahim Sani', email: `refunded${DEMO_DOMAIN}`, topic: 'payment', message: 'I bought this by mistake. Can I have a refund?', status: 'closed', ...times(at(34)) },
    ], keep)]);
  // Achievements and certificates come from the same rules the live service uses, never from a list written here.
  await Promise.all(people.map(async ({ id, parentId, kid }) => {
    const e = await earnedSoFar(id), when = at(kid.last);
    await Award.insertMany(e.achievements.map((achievementId) => ({ childId: id, achievementId, ...times(when) })), keep);
    await Certificate.insertMany(e.certificates.map((kind) => ({ code: `AEN-${code(4)}-${code(4)}-${code(4)}`, childId: id, parentId, kind, title: CERTIFICATE_TITLES[kind], displayName: kid.name, issuedAt: when, ...times(when) })), keep);
  }));
  return { parents: FAMILIES.length, staff: STAFF.length, learners: kids.length, lessonsOpened: progress.length, quizAttempts: attempts.length, projects: projects.length, payments: payments.length };
}
