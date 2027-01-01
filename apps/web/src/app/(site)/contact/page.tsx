import type { Metadata } from 'next';
import { Suspense } from 'react';
import { brand } from '@aen/shared';
import { PageHead } from '@/components/site/blocks';
import { ContactForm } from '@/components/site/contact-form';
export const metadata: Metadata = { title: 'Contact' };
export default function Page() { return <><PageHead title="Talk to a person."><p>Parents, schools and learning centres: tell us what you need.</p></PageHead><div className="wrap grid gap-12 py-14 lg:grid-cols-[1.6fr_1fr]"><Suspense><ContactForm /></Suspense><aside className="space-y-5 self-start rounded-2xl bg-tint p-6"><div><h2 className="text-xl">Email</h2><p><a className="break-all underline" href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a></p></div><div><h2 className="text-xl">Schools</h2><p className="text-muted">Choose “A school or learning centre” and tell us how many learners you have. We reply with a quotation.</p></div><div><h2 className="text-xl">If a child is in danger</h2><p className="text-muted">We are not an emergency service. In Nigeria, call 112.</p></div></aside></div></>; }
