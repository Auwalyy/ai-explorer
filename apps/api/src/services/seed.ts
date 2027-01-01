import { LEVELS, loadCurriculum } from '@aen/curriculum';
import { Ebook, Lesson, Level, Product, Quiz, Setting } from '../models';

const PRODUCTS = [
  { slug: 'individual', name: 'Individual', kind: 'individual', priceKobo: 2_500_000, learnerCount: 1, sort: 1, highlight: false, quoteOnly: false, description: 'The full course for one child.', features: ['One learner profile', 'All 100 lessons and four projects', 'Python and block playgrounds', 'Parent dashboard and certificates', 'Four ebooks to download'] },
  { slug: 'family', name: 'Family', kind: 'family', priceKobo: 6_000_000, learnerCount: 3, sort: 2, highlight: true, quoteOnly: false, description: 'The full course for up to three children.', features: ['Up to three learner profiles', 'Everything in Individual, for each child', 'Separate progress and projects', 'One parent dashboard'] },
  { slug: 'school', name: 'Schools', kind: 'school', priceKobo: 0, learnerCount: 30, sort: 3, highlight: false, quoteOnly: true, description: 'Licences for classes, clubs and learning centres.', features: ['Learner places in the number you need', 'Invoice and bank transfer', 'Help setting up'] },
] as const;
const EBOOKS = [
  { slug: 'think-and-create-safely', title: 'Think & Create Safely', subtitle: 'Good judgement for families using AI', description: 'How to check what AI says, protect private information and keep your own ideas at the centre.' },
  { slug: 'code-without-fear', title: 'Code Without Fear', subtitle: 'A calm first guide to programming', description: 'What code is, how to read it, and why errors are useful.' },
  { slug: 'build-your-first-app-with-ai', title: 'Build Your First App with AI', subtitle: 'From an idea to a program that runs', description: 'Plan a small app, ask for help well, and check every line before trusting it.' },
  { slug: 'ai-business-starter', title: 'AI Business Starter', subtitle: 'Solve a real problem, carefully', description: 'Find a problem worth solving, work out costs in naira, and use AI honestly.' },
];
const DISCOVERIES = [
  'A spelling checker can follow a word list. Predicting your next word needs patterns learned from lots of text.', 'When an app says it is 90% sure, it can still be wrong. Sure and right are different things.', 'Ask the same question in two ways and compare the answers. What changed?',
  'Your eyes see a mango. A computer starts with a grid of numbers, one for each dot of colour.', 'A traffic light on a timer is clever engineering, but it is not AI.', 'If a recommendation surprises you, ask what it might have learned from.',
  'Bugs are named mistakes. Finding one means you understand your program better than before.', 'A model that has only seen photos taken in sunshine may struggle in harmattan haze.', 'Before sharing anything online, ask: would I put this on a poster at the market?', 'Good instructions help people too. Try explaining a game to someone without showing them.',
];

/** Safe to run any number of times. Anything edited in the admin area is left alone unless `force` is set. */
export async function seed(force = false) {
  const { lessons, quizzes } = loadCurriculum();
  const skip = (field: string) => (force ? {} : { [field]: { $ne: true } });
  /** Insert when missing; refresh only when nobody has edited it. */
  const ops = <T extends Record<string, unknown>>(list: T[], id: keyof T & string, field: string, onInsert: Record<string, unknown> = {}) => list.flatMap((d) => [
    { updateOne: { filter: { [id]: d[id] }, update: { $setOnInsert: { ...d, ...onInsert } }, upsert: true } },
    { updateOne: { filter: { [id]: d[id], ...skip(field) }, update: { $set: force ? { ...d, [field]: false } : d } } },
  ]);
  const rows = <T>(l: readonly T[]) => l as unknown as Record<string, unknown>[];
  await Level.bulkWrite(ops(rows(LEVELS), 'slug', 'editedInCms') as never);
  await Lesson.bulkWrite(ops(rows(lessons), 'id', 'editedInCms', { status: 'published', revision: 1, translations: {} }) as never);
  await Quiz.bulkWrite(ops(rows(quizzes), 'id', 'editedInCms') as never);
  await Ebook.bulkWrite(ops(rows(EBOOKS.map((e, i) => ({ ...e, sort: i + 1, fileKey: `builtin:ebooks/${e.slug}.pdf` }))), 'slug', 'editedInCms', { version: 1, active: true }) as never);
  await Product.bulkWrite(ops(rows(PRODUCTS), 'slug', 'editedInAdmin', { active: true }) as never);
  for (const [key, value] of Object.entries({ dailyDiscoveries: DISCOVERIES, announcement: '' })) await Setting.updateOne({ key }, { $setOnInsert: { value } }, { upsert: true });
  return { levels: LEVELS.length, lessons: lessons.length, quizzes: quizzes.length, ebooks: EBOOKS.length, products: PRODUCTS.length };
}
