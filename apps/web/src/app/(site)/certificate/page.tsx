import type { Metadata } from 'next';
import { PageHead } from '@/components/site/blocks';
import { CertificateLookup } from '@/components/site/certificate';
export const metadata: Metadata = { title: 'Check a certificate' };
export default function Page() { return <><PageHead title="Check a certificate"><p>Enter the number to see whether it is genuine.</p></PageHead><div className="wrap py-14"><CertificateLookup /></div></>; }
