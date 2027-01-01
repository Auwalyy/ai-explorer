import type { Metadata } from 'next';
import { CertificateView } from '@/components/site/certificate';
export const metadata: Metadata = { title: 'Certificate', robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ code: string }> }) { return <div className="wrap max-w-4xl py-12"><CertificateView code={decodeURIComponent((await params).code)} /></div>; }
