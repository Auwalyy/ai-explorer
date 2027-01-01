import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/art';
import { FinalCall, PageHead } from '@/components/site/blocks';
import { Ticks } from '@/components/ui';
export const metadata: Metadata = { title: 'For parents', description: 'What you can see, what you control and how we protect your child.' };
const S = [
  ['You own the account', 'classroom', ['Create, edit, pause or delete a child’s profile', 'Choose the starting level, and allow skipping ahead if you wish', 'Set the PIN your child signs in with', 'Hand over your phone: parent pages then need your password']],
  ['You can see real progress', 'data-table', ['Which lessons are finished, and when', 'Quiz results and the skills behind them', 'Every project, opened in full', 'What to do next, and a question to ask at home']],
  ['You decide about information', 'shield', ['Give permission in writing, and withdraw it at any time', 'Download everything we hold as a file', 'Ask us to delete your account', 'No child’s email, phone number, school or photo is requested']],
] as const;
export default function Page() {
  return <><PageHead title="You stay in charge."><p>Children learn on their own profile. You hold the account, the permission and the full picture.</p></PageHead>
    <div className="wrap space-y-16 py-16">{S.map(([t, a, l], i) => <section key={t} className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr] md:gap-14"><div className={i % 2 ? 'md:order-2' : ''}><h2 className="display-2">{t}</h2><Ticks items={[...l]} className="mt-5 text-lg" /></div><Art name={a} className="w-full rounded-3xl" /></section>)}
      <section className="rounded-3xl bg-lamp-soft p-6 sm:p-10"><h2 className="display-2">You do not need to be technical</h2><p className="mt-3 max-w-3xl text-lg">Ask your child to show you something they changed, and why. Ask how they know an answer is right. Those two questions do more than any lecture about computers.</p></section>
      <p>More detail is in our <Link className="underline" href="/parent-notice">notice to parents</Link> and <Link className="underline" href="/privacy">privacy policy</Link>.</p></div><FinalCall /></>;
}
