import type { Metadata } from 'next';
import { Art } from '@/components/art';
import { FinalCall, PageHead } from '@/components/site/blocks';
import { Pill } from '@/components/ui';
import { cx } from '@/lib/style';
import { PROJECT_INFO } from '@/lib/content';
export const metadata: Metadata = { title: 'Projects', description: 'Four projects children design, build, test and keep.' };
export default function Page() {
  return <><PageHead title="Things worth showing at home."><p>Each level ends in a project. Children plan it, build it, fix it and explain it. The ideas are theirs.</p></PageHead>
    <div className="wrap space-y-14 py-16">{PROJECT_INFO.map((p, i) => <section key={p.slug} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14"><Art name={p.art} className={cx('w-full rounded-3xl', i % 2 === 1 && 'lg:order-2')} /><div><h2 className="display-2">{p.title}</h2><p className="text-muted">Made in {p.level}</p><p className="mt-4 text-lg">{p.what}</p><ol className="mt-5 list-decimal space-y-1.5 pl-6 marker:font-bold marker:text-adire">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol><div className="mt-5 flex flex-wrap gap-2">{p.skills.map((s) => <Pill key={s}>{s}</Pill>)}</div></div></section>)}
    <p className="rounded-2xl bg-tint p-6 text-lg">Projects are private. Only your child and you can open them, and we never use them in advertising without asking you separately.</p></div><FinalCall /></>;
}
