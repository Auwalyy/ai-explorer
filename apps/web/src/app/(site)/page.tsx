import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowRight, Ban, Eye, KeyRound, Lock } from 'lucide-react';
import { Adire, Art, LevelLamps, Tila } from '@/components/art';
import { FaqList, FinalCall, Pricing } from '@/components/site/blocks';
import { HeroDemo } from '@/components/site/hero-demo';
import { PromptDemo } from '@/components/site/prompt-demo';
import { ButtonLink, Meter } from '@/components/ui';
import { cx, tone } from '@/lib/style';
import { FAQS, LEVEL_INFO, PROJECT_INFO, STAGE_INFO } from '@/lib/content';
import { getProducts } from '@/lib/server';

const EBOOKS = [['Think & Create Safely', 'bg-ink text-white'], ['Code Without Fear', 'bg-palm text-white'], ['Build Your First App with AI', 'bg-zobo text-white'], ['AI Business Starter', 'bg-lamp text-ink']] as const;
const SAFE = [
  [Lock, 'Private from the start', 'Projects are seen by your child and you. There are no public profiles.'],
  [KeyRound, 'You hold the keys', 'You create the profile, give permission and can withdraw it at any time.'],
  [Ban, 'No live AI chat', 'AI activities are prepared simulations, and they say so on the screen.'],
  [Eye, 'No adverts or tracking', 'We do not profile children or sell information about them.'],
] as const;

export default async function Home() {
  await connection();
  const products = await getProducts();
  return (
    <>
      <section className="on-dark relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 opacity-45"><Adire id="adire-hero" ink="#27336f" /></div>
        <div className="wrap relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <h1 className="display-1">Show your child what’s inside AI. Then let them build.</h1>
            <p className="mt-6 max-w-xl text-xl text-[#d5dcf7]">100 hands-on lessons for ages 9–14, across four levels. They question AI, write real Python and finish projects of their own. No coding experience needed.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3"><ButtonLink href="/register" look="lamp">Try three lessons free</ButtonLink><ButtonLink href="/learning-path" look="plain" className="text-white hover:decoration-white">See all 100 lessons</ButtonLink></div>
            <p className="mt-6 text-[#d5dcf7]">Learn at any pace. One payment, no monthly fee.</p>
          </div>
          <HeroDemo />
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div><h2 className="display-2">AI is already in your child’s day.</h2><p className="mt-4 text-lg text-muted">It picks the next video, finishes their sentences and answers homework questions. Children who know how it works can use it well, and can tell when it is wrong.</p><Tila className="mt-6 hidden w-36 lg:block" mood="think" /></div>
          <dl className="divide-y-2 divide-line border-y-2 border-line">{[['They ask better questions', 'How does it know that? What did it learn from? Who checked? Every level comes back to these.'], ['They make things, not just watch', 'Each lesson has activities that respond to what the child does. Nothing is finished by scrolling to the end.'], ['They learn skills that last', 'Logic, clear writing, Python and working with data stay useful whatever the next AI tool is called.']].map(([t, d]) => <div key={t} className="py-5"><dt className="font-display text-xl font-bold">{t}</dt><dd className="mt-1 text-muted">{d}</dd></div>)}</dl>
        </div>
      </section>

      <section className="bg-tint py-16 sm:py-20">
        <div className="wrap">
          <h2 className="display-2 max-w-2xl">Four levels, and one more lamp lit at each.</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">25 lessons and a finished project in every level. Ages are a guide, not a test.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{LEVEL_INFO.map((l) => (
            <Link key={l.slug} href={`/learning-path/${l.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-white">
              <div className={cx('px-5 pb-3 pt-6', tone(l.colour).soft)}><LevelLamps level={l.number} className="w-full" /></div>
              <div className="flex flex-1 flex-col p-5"><p className="text-muted">Level {l.number}, ages {l.ages}</p><h3 className="mt-0.5 text-2xl">{l.title}</h3><p className="mt-2 flex-1">{l.body}</p><p className="mt-4 flex items-center gap-1.5 font-display font-semibold">View lessons <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></p></div>
            </Link>))}</div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <h2 className="display-2">What happens in a lesson</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">About 20 to 25 minutes, always in this order.</p>
        <ol className="mt-10 grid gap-x-6 gap-y-8 md:grid-cols-5">{STAGE_INFO.map((s, i) => <li key={s.title} className="relative flex gap-4 md:block"><span className={cx('grid size-12 shrink-0 place-items-center rounded-full font-display text-xl font-bold', tone(['marigold', 'zobo', 'palm', 'adire', 'marigold'][i]).solid)}>{i + 1}</span>{i < 4 && <span aria-hidden className="absolute left-16 right-0 top-6 hidden border-t-4 border-dotted border-line md:block" />}<div className="md:mt-4"><h3 className="text-xl">{s.title}</h3><p className="mt-1 text-muted">{s.body}</p></div></li>)}</ol>
      </section>

      <section className="bg-tint py-16 sm:py-20">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="display-2 max-w-xl">Four projects they can point to and say “I made that”.</h2><ButtonLink href="/projects" look="plain">About the projects</ButtonLink></div>
          <div className="mt-10 grid gap-5 md:grid-cols-6">{PROJECT_INFO.map((p, i) => <article key={p.slug} className={cx('overflow-hidden rounded-2xl bg-white', i === 0 || i === 3 ? 'md:col-span-4 md:grid md:grid-cols-2' : 'md:col-span-2')}><Art name={p.art} className={cx('w-full object-cover', i === 0 || i === 3 ? 'h-44 md:h-full' : 'h-44')} /><div className="p-6"><h3 className="text-2xl">{p.title}</h3><p className="mt-2 text-muted">{p.what}</p></div></article>)}</div>
        </div>
      </section>

      <section className="wrap grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div><h2 className="display-2">You can see what they learned, not just that they logged in.</h2><p className="mt-4 text-lg text-muted">Your dashboard shows finished lessons, quiz results, growing skills and every project. Each lesson also gives you one question to ask at dinner.</p><ButtonLink href="/for-parents" look="quiet" className="mt-7">What parents can do</ButtonLink></div>
        <figure className="rounded-3xl bg-ink p-4 sm:p-6"><div className="rounded-2xl bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><p className="font-display text-xl font-bold">Example: Zainab’s week</p><p className="text-muted">Level 2</p></div>
          <div className="mt-4 space-y-4">{[['Clear instructions', 6, 9, 'zobo'], ['Logic', 3, 8, 'palm'], ['Critical thinking', 8, 12, 'adire']].map(([n, v, m, c]) => <div key={n as string}><div className="mb-1 flex justify-between"><span>{n}</span><span className="text-muted">{v} of {m} lessons</span></div><Meter value={v as number} max={m as number} label={n as string} colour={c as string} /></div>)}</div>
          <p className="mt-6 rounded-xl bg-lamp-soft p-4"><strong className="font-display">Ask tonight:</strong> How would you check whether an answer from an AI is true?</p>
        </div><figcaption className="mt-3 text-center text-[#d5dcf7]">Example with made-up information</figcaption></figure>
      </section>

      <section className="bg-lamp-soft py-16 sm:py-20"><div className="wrap"><h2 className="display-2">Build a prompt</h2><p className="mb-8 mt-3 max-w-2xl text-lg">A prompt is an instruction for an AI. This is a taste of Level 2.</p><PromptDemo /></div></section>

      <section className="wrap py-16 sm:py-20"><h2 className="display-2 max-w-2xl">Safe enough to hand over the phone.</h2><div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">{SAFE.map(([I, t, d]) => <div key={t} className="flex gap-4"><I className="mt-1 size-7 shrink-0 text-adire" aria-hidden /><div><h3 className="text-xl">{t}</h3><p className="mt-1 text-muted">{d}</p></div></div>)}</div><p className="mt-8"><Link href="/parent-notice" className="font-semibold underline decoration-lamp decoration-2 underline-offset-4">Read the notice to parents</Link></p></section>

      <section className="bg-tint py-16 sm:py-20"><div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.6fr]"><div><h2 className="display-2">Four ebooks come with the course.</h2><p className="mt-3 text-lg text-muted">Written for families to read together. Download the PDFs from your dashboard after you buy.</p></div><ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">{EBOOKS.map(([t, c], i) => <li key={t} className={cx('relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-lg p-4', c)}><div className="absolute inset-x-0 top-0 h-1/2 opacity-40"><Adire id={`adire-book-${i}`} ink={i === 3 ? '#1b2559' : '#ffffff'} /></div><span className="relative font-display text-lg font-bold leading-tight">{t}</span></li>)}</ul></div></section>

      <section className="wrap py-16 sm:py-20" id="pricing"><h2 className="display-2">Pay once. Keep it.</h2><p className="mb-10 mt-3 max-w-2xl text-lg text-muted">Every package includes all 100 lessons, both playgrounds, four projects and certificates.</p><Pricing products={products} /></section>

      <section className="wrap grid gap-8 pb-20 lg:grid-cols-[1fr_2fr]"><div><h2 className="display-2">Questions parents ask</h2><ButtonLink href="/faq" look="plain" className="mt-3">All questions</ButtonLink></div><FaqList items={[0, 2, 3, 4, 7, 8].map((i) => FAQS[i]!)} /></section>
      <FinalCall />
    </>
  );
}
