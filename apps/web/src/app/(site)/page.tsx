import Link from 'next/link';
import { connection } from 'next/server';
import { ArrowRight, Ban, BookOpen, Eye, FlaskConical, Hammer, KeyRound, Lock, MessageCircleQuestion, MessagesSquare, Search, Sprout } from 'lucide-react';
import { Adire, Art, LevelLamps } from '@/components/art';
import { NightVillage, World } from '@/components/worlds';
import { TilaLive } from '@/components/tila-live';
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
      <section className="on-dark relative isolate overflow-hidden bg-ink-deep text-white">
        <NightVillage className="absolute inset-0 -z-10 h-full w-full" />
        <div className="wrap grid items-end gap-8 pb-44 pt-12 lg:grid-cols-[1.35fr_1fr] lg:pb-52 lg:pt-20">
          <div className="self-center">
            <h1 className="display-1">Show your child what’s inside AI. Then let them build.</h1>
            <p className="mt-6 max-w-xl text-xl text-[#d5dcf7]">100 hands-on lessons for ages 9–14, across four levels. They question AI, write real Python and finish projects of their own. No coding experience needed.</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"><ButtonLink href="/register" look="lamp">Try three lessons free</ButtonLink><ButtonLink href="/learning-path" look="plain" className="text-white hover:decoration-white">See all 100 lessons</ButtonLink></div>
            <p className="mt-6 text-[#d5dcf7]">Learn at any pace. One payment, no monthly fee.</p>
          </div>
          <TilaLive size="w-44 sm:w-52 lg:w-60" lines={['Hello! I am Tila. Tap me.', 'How does a computer know a mango is ripe?', 'It learned from examples. That is all!', 'So what happens if the examples are wrong?', 'Good question. Try the mango game below.']} />
        </div>
      </section>
      <section className="wrap relative z-10 -mt-32 lg:-mt-36" aria-label="Try an activity"><HeroDemo /></section>

      <section className="wrap py-16 sm:py-24">
        <h2 className="display-2 max-w-2xl">AI is already in your child’s day.</h2><p className="mt-4 max-w-2xl text-lg text-muted">It picks the next video, finishes their sentences and answers homework questions. Children who know how it works can use it well, and can tell when it is wrong.</p>
        <dl className="mt-10 grid gap-5 md:grid-cols-3">{([[MessageCircleQuestion, 'marigold', 'They ask better questions', 'How does it know that? What did it learn from? Who checked? Every level comes back to these.'], [Hammer, 'zobo', 'They make things, not just watch', 'Each lesson has activities that respond to what the child does. Nothing is finished by scrolling to the end.'], [Sprout, 'palm', 'They learn skills that last', 'Logic, clear writing, Python and working with data stay useful whatever the next AI tool is called.']] as const).map(([I, c, t, d]) => <div key={t} className={cx('rounded-[2rem] p-6 sm:p-8', tone(c).soft)}><dt className="font-display text-2xl font-bold leading-tight"><span className={cx('mb-5 grid size-14 place-items-center rounded-2xl', tone(c).solid)}><I className="size-7" aria-hidden /></span>{t}</dt><dd className="mt-2">{d}</dd></div>)}</dl>
      </section>

      <section className="bg-page py-16 sm:py-24">
        <div className="wrap">
          <h2 className="display-2 max-w-2xl">Four levels, and one more lamp lit at each.</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">25 lessons and a finished project in every level. Ages are a guide, not a test.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">{LEVEL_INFO.map((l) => (
            <Link key={l.slug} href={`/learning-path/${l.slug}`} className="card group flex flex-col overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-lift">
              <div className="relative h-48 overflow-hidden sm:h-56"><World level={l.number} className="h-full w-full transition-transform duration-700 group-hover:scale-105" /><span className="absolute left-5 top-5 rounded-full bg-white px-4 py-1 font-display font-bold">Level {l.number}</span></div>
              <div className="flex flex-1 flex-col p-6 sm:p-7"><div className="flex items-start justify-between gap-4"><div><h3 className="text-3xl">{l.title}</h3><p className="mt-1 text-muted">Ages {l.ages}</p></div><LevelLamps level={l.number} className="w-28 shrink-0" /></div><p className="mt-3 flex-1 text-lg">{l.body}</p><p className={cx('mt-5 flex items-center gap-1.5 font-display text-lg font-bold', tone(l.colour).text)}>View lessons <ArrowRight className="size-5 transition-transform group-hover:translate-x-1.5" aria-hidden /></p></div>
            </Link>))}</div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <h2 className="display-2">What happens in a lesson</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">About 20 to 25 minutes, always in this order.</p>
        <ol className="relative mt-12 grid gap-5 md:grid-cols-5 md:gap-4"><span aria-hidden className="absolute inset-x-[10%] top-8 hidden border-t-[6px] border-dotted border-line md:block" />{STAGE_INFO.map((s, i) => { const I = [Search, BookOpen, FlaskConical, Hammer, MessagesSquare][i]!, c = ['marigold', 'zobo', 'palm', 'adire', 'marigold'][i]; return <li key={s.title} className="relative flex gap-5 md:flex-col md:items-center md:text-center"><span className={cx('grid size-16 shrink-0 place-items-center rounded-[1.4rem] ring-8 ring-white transition-transform hover:-rotate-6 hover:scale-110', tone(c).solid)}><I className="size-8" aria-hidden /></span><div><h3 className="text-2xl">{s.title}</h3><p className="mt-1 text-muted">{s.body}</p></div></li>; })}</ol>
      </section>

      <section className="bg-page py-16 sm:py-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="display-2 max-w-xl">Four projects they can point to and say “I made that”.</h2><ButtonLink href="/projects" look="plain">About the projects</ButtonLink></div>
          <div className="mt-10 grid gap-5 md:grid-cols-6">{PROJECT_INFO.map((p, i) => <article key={p.slug} className={cx('card group overflow-hidden transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift', i === 0 || i === 3 ? 'md:col-span-4 md:grid md:grid-cols-2' : 'md:col-span-2')}><Art name={p.art} className={cx('w-full object-cover', i === 0 || i === 3 ? 'h-44 md:h-full' : 'h-44')} /><div className="p-6"><h3 className="text-2xl">{p.title}</h3><p className="mt-2 text-muted">{p.what}</p></div></article>)}</div>
        </div>
      </section>

      <section className="wrap grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div><h2 className="display-2">You can see what they learned, not just that they logged in.</h2><p className="mt-4 text-lg text-muted">Your dashboard shows finished lessons, quiz results, growing skills and every project. Each lesson also gives you one question to ask at dinner.</p><ButtonLink href="/for-parents" look="quiet" className="mt-7">What parents can do</ButtonLink></div>
        <figure className="rounded-[2rem] bg-adire p-4 sm:p-8"><div className="rounded-3xl bg-white p-5 shadow-lift sm:p-7">
          <div className="flex items-center justify-between"><p className="font-display text-xl font-bold">Example: Zainab’s week</p><p className="text-muted">Level 2</p></div>
          <div className="mt-4 space-y-4">{[['Clear instructions', 6, 9, 'zobo'], ['Logic', 3, 8, 'palm'], ['Critical thinking', 8, 12, 'adire']].map(([n, v, m, c]) => <div key={n as string}><div className="mb-1 flex justify-between"><span>{n}</span><span className="text-muted">{v} of {m} lessons</span></div><Meter value={v as number} max={m as number} label={n as string} colour={c as string} /></div>)}</div>
          <p className="mt-6 rounded-xl bg-lamp-soft p-4"><strong className="font-display">Ask tonight:</strong> How would you check whether an answer from an AI is true?</p>
        </div><figcaption className="mt-3 text-center text-white">Example with made-up information</figcaption></figure>
      </section>

      <section className="bg-lamp-soft py-16 sm:py-24"><div className="wrap"><h2 className="display-2">Build a prompt</h2><p className="mb-8 mt-3 max-w-2xl text-lg">A prompt is an instruction for an AI. This is a taste of Level 2.</p><PromptDemo /></div></section>

      <section className="wrap py-16 sm:py-24"><h2 className="display-2 max-w-2xl">Safe enough to hand over the phone.</h2><div className="mt-10 grid gap-5 sm:grid-cols-2">{SAFE.map(([I, t, d], i) => <div key={t} className="flex gap-5 rounded-3xl border-2 border-line p-6"><span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl', tone(['adire', 'marigold', 'zobo', 'palm'][i]).solid)}><I className="size-7" aria-hidden /></span><div><h3 className="text-2xl">{t}</h3><p className="mt-1 text-muted">{d}</p></div></div>)}</div><p className="mt-8"><Link href="/parent-notice" className="font-semibold underline decoration-lamp decoration-2 underline-offset-4">Read the notice to parents</Link></p></section>

      <section className="bg-page py-16 sm:py-24"><div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.6fr]"><div><h2 className="display-2">Four ebooks come with the course.</h2><p className="mt-3 text-lg text-muted">Written for families to read together. Download the PDFs from your dashboard after you buy.</p></div><ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">{EBOOKS.map(([t, c], i) => <li key={t} className={cx('relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-l-md rounded-r-2xl p-4 shadow-lift transition-transform duration-300 before:absolute before:inset-y-0 before:left-0 before:w-2 before:bg-ink/25 hover:-translate-y-2 hover:-rotate-2', c)}><div className="absolute inset-x-0 top-0 h-1/2 opacity-40"><Adire id={`adire-book-${i}`} ink={i === 3 ? '#1b2559' : '#ffffff'} /></div><span className="relative font-display text-lg font-bold leading-tight">{t}</span></li>)}</ul></div></section>

      <section className="wrap py-16 sm:py-24" id="pricing"><h2 className="display-2">Pay once. Keep it.</h2><p className="mb-10 mt-3 max-w-2xl text-lg text-muted">Every package includes all 100 lessons, both playgrounds, four projects and certificates.</p><Pricing products={products} /></section>

      <section className="wrap grid gap-8 pb-20 lg:grid-cols-[1fr_2fr]"><div><h2 className="display-2">Questions parents ask</h2><ButtonLink href="/faq" look="plain" className="mt-3">All questions</ButtonLink></div><FaqList items={[0, 2, 3, 4, 7, 8].map((i) => FAQS[i]!)} /></section>
      <FinalCall />
    </>
  );
}
