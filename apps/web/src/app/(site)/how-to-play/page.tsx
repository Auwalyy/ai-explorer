import type { Metadata } from 'next';
import { HowToPlay } from '@/components/how-to-play';
import { PageHead } from '@/components/site/blocks';
export const metadata: Metadata = { title: 'How to play', description: 'A picture guide for children: how to sign in, do a lesson, answer questions and get help.' };
export default function Page() { return <><PageHead title="How to play"><p>Seven small steps. Read them together, and try the two practice games.</p></PageHead><div className="wrap max-w-4xl py-10 sm:py-14"><HowToPlay /></div></>; }
