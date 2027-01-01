import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatNaira } from '@aen/shared';
import type { ProductRow } from '@/lib/types';
import { Adire, Tila } from '../art';
import { ButtonLink, Notice, Ticks } from '../ui';
import { cx } from '@/lib/style';

export function PageHead({ title, children, art }: { title: string; children?: ReactNode; art?: ReactNode }) {
  return <section className="on-dark relative overflow-hidden bg-ink text-white"><div className="absolute inset-0 opacity-45"><Adire id="adire-head" ink="#27336f" /></div><div className={cx('wrap relative grid items-center gap-8 py-14 sm:py-18', !!art && 'md:grid-cols-[1.4fr_1fr]')}><div><h1 className="display-1 max-w-3xl">{title}</h1>{children && <div className="mt-5 max-w-2xl text-xl text-[#d5dcf7]">{children}</div>}</div>{art}</div></section>;
}
export const FaqList = ({ items }: { items: { q: string; a: string }[] }) => <div className="divide-y-2 divide-line border-y-2 border-line">{items.map((f) => <details key={f.q} className="group"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">{f.q}<Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden /></summary><p className="max-w-2xl pb-5 text-muted">{f.a}</p></details>)}</div>;

export function Pricing({ products }: { products: ProductRow[] | null }) {
  if (!products?.length) return <Notice tone="warn" title="Prices are not available right now">Please refresh in a moment, or <Link className="underline" href="/contact">contact us</Link>.</Notice>;
  return (
    <div className="grid gap-5 md:grid-cols-3">{products.map((p) => (
      <article key={p.slug} className={cx('flex flex-col rounded-2xl p-6 sm:p-7', p.highlight ? 'on-dark bg-ink text-white' : 'border-2 border-line bg-white')}>
        <h3 className="text-2xl">{p.name}</h3><p className={p.highlight ? 'text-[#d5dcf7]' : 'text-muted'}>{p.description}</p>
        <p className="mt-5 font-display text-4xl font-extrabold">{p.quoteOnly ? 'Ask us' : formatNaira(p.priceKobo)}</p>
        <p className={p.highlight ? 'text-[#d5dcf7]' : 'text-muted'}>{p.quoteOnly ? 'Priced for your group' : p.learnerCount > 1 ? `Once. ${formatNaira(Math.round(p.priceKobo / p.learnerCount / 100) * 100)} per child for ${p.learnerCount}.` : 'Once. No monthly fee.'}</p>
        <Ticks items={p.features} className={cx('my-6', p.highlight && '[&_svg]:text-lamp')} />
        <ButtonLink className="mt-auto" look={p.highlight ? 'lamp' : p.quoteOnly ? 'quiet' : 'primary'} href={p.quoteOnly ? '/contact?topic=school' : `/checkout?package=${p.slug}`}>{p.quoteOnly ? 'Request a quotation' : `Choose ${p.name}`}</ButtonLink>
      </article>))}</div>
  );
}
export const FinalCall = () => <section className="bg-lamp"><div className="wrap flex flex-col items-center gap-8 py-14 text-center md:flex-row md:text-left"><Tila className="w-32 shrink-0" mood="wow" /><div className="flex-1"><h2 className="display-2">Sit together for the first lesson.</h2><p className="mt-2 text-xl">Three lessons are free. You will know within 20 minutes whether it suits your child.</p></div><ButtonLink href="/register">Create a parent account</ButtonLink></div></section>;
export const Prose = ({ children }: { children: ReactNode }) => <div className="wrap py-14"><div className="max-w-3xl space-y-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:text-xl [&_li]:ml-6 [&_li]:list-disc [&_a]:underline [&_a]:decoration-lamp [&_a]:decoration-2 [&_a]:underline-offset-4">{children}</div></div>;
