import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqList, PageHead } from '@/components/site/blocks';
import { FAQS } from '@/lib/content';
export const metadata: Metadata = { title: 'Questions' };
export default function Page() { return <><PageHead title="Questions, answered plainly." /><div className="wrap max-w-4xl space-y-12 py-14">{(['Learning', 'Safety', 'Buying'] as const).map((g) => <section key={g}><h2 className="display-2 mb-5">{g}</h2><FaqList items={FAQS.filter((f) => f.group === g)} /></section>)}<p>Something else? <Link href="/contact" className="underline">Send us a message</Link>.</p></div></>; }
