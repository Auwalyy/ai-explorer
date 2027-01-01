import Link from 'next/link';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatNaira } from '@aen/shared';
import type { ProductRow } from '@/lib/types';
import { Tila } from '../art';
import { World } from '../worlds';
import { ButtonLink, Notice, Ticks } from '../ui';
import { cx } from '@/lib/style';

export function PageHead({ title, children, art }: { title: string; children?: ReactNode; art?: ReactNode }) {
  return <section className="on-dark relative isolate overflow-hidden bg-ink text-white"><World level={4} pos="xMaxYMax" className="absolute inset-x-0 bottom-0 -z-10 h-full w-full opacity-45" /><div className={cx('wrap grid items-center gap-8 pb-20 pt-14 sm:pb-28 sm:pt-20', !!art && 'md:grid-cols-[1.4fr_1fr]')}><div><h1 className="display-1 max-w-3xl">{title}</h1>{children && <div className="mt-5 max-w-2xl text-xl text-[#d5dcf7]">{children}</div>}</div>{art}</div></section>;
}
export const FaqList = ({ items }: { items: { q: string; a: string }[] }) => <div className="space-y-3">{items.map((f) => <details key={f.q} className="group rounded-2xl border-2 border-line bg-white px-5 transition-colors open:border-adire hover:border-line-lip"><summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">{f.q}<span className="grid size-9 shrink-0 place-items-center rounded-full bg-tint transition-colors group-open:bg-lamp"><Plus className="size-5 transition-transform group-open:rotate-45" aria-hidden /></span></summary><p className="max-w-2xl pb-5 text-muted">{f.a}</p></details>)}</div>;

export function Pricing({ products }: { products: ProductRow[] | null }) {
  if (!products?.length) return <Notice tone="warn" title="Prices are not available right now">Please refresh in a moment, or <Link className="underline" href="/contact">contact us</Link>.</Notice>;
  return (
    <div className="grid items-stretch gap-6 pt-4 md:grid-cols-3">{products.map((p) => (
      <article key={p.slug} className={cx('relative flex flex-col rounded-[2rem] p-6 sm:p-8', p.highlight ? 'on-dark bg-ink text-white shadow-lift md:-my-4 md:py-12' : 'border-2 border-line bg-white')}>
        <h3 className="text-2xl">{p.name}</h3><p className={p.highlight ? 'text-[#d5dcf7]' : 'text-muted'}>{p.description}</p>
        <p className="mt-5 font-display text-[2.75rem] font-extrabold leading-none tracking-tight">{p.quoteOnly ? 'Ask us' : formatNaira(p.priceKobo)}</p>
        <p className={p.highlight ? 'text-[#d5dcf7]' : 'text-muted'}>{p.quoteOnly ? 'Priced for your group' : p.learnerCount > 1 ? `Once. ${formatNaira(Math.round(p.priceKobo / p.learnerCount / 100) * 100)} per child for ${p.learnerCount}.` : 'Once. No monthly fee.'}</p>
        <Ticks items={p.features} className={cx('my-6', p.highlight && '[&_svg]:text-lamp')} />
        <ButtonLink className="mt-auto" look={p.highlight ? 'lamp' : p.quoteOnly ? 'quiet' : 'primary'} href={p.quoteOnly ? '/contact?topic=school' : `/checkout?package=${p.slug}`}>{p.quoteOnly ? 'Request a quotation' : `Choose ${p.name}`}</ButtonLink>
      </article>))}</div>
  );
}
export const FinalCall = () => <section className="relative isolate overflow-hidden bg-lamp"><World level={1} className="absolute inset-0 -z-10 h-full w-full" /><div className="wrap flex flex-col items-center gap-6 pb-36 pt-14 text-center sm:pb-44 sm:pt-20"><h2 className="display-1 max-w-3xl">Sit together for the first lesson.</h2><p className="max-w-xl text-xl">Three lessons are free. You will know within 20 minutes whether it suits your child.</p><ButtonLink href="/register">Create a parent account</ButtonLink></div><Tila className="absolute bottom-3 left-1/2 w-24 -translate-x-1/2 sm:bottom-4 sm:w-28" mood="wow" /></section>;
export const Prose = ({ children }: { children: ReactNode }) => <div className="wrap py-14"><div className="max-w-3xl space-y-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h3]:mt-6 [&_h3]:text-xl [&_li]:ml-6 [&_li]:list-disc [&_a]:underline [&_a]:decoration-lamp [&_a]:decoration-2 [&_a]:underline-offset-4">{children}</div></div>;
