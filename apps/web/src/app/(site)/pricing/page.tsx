import type { Metadata } from 'next';
import { connection } from 'next/server';
import { FaqList, PageHead, Pricing } from '@/components/site/blocks';
import { FAQS } from '@/lib/content';
import { getProducts } from '@/lib/server';
export const metadata: Metadata = { title: 'Pricing', description: 'One payment in naira for the full course. No monthly fee.' };
export default async function Page() {
  await connection();
  return <><PageHead title="One payment. No monthly fee."><p>Try the first three lessons free, then decide. Course access does not expire.</p></PageHead><div className="wrap py-14"><Pricing products={await getProducts()} /><div className="mt-16 max-w-3xl"><h2 className="display-2 mb-6">About paying</h2><FaqList items={FAQS.filter((f) => f.group === 'Buying')} /></div></div></>;
}
