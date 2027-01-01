import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetForm } from '@/components/auth/forms';
export const metadata: Metadata = { title: 'New password', robots: { index: false }, referrer: 'no-referrer' };
export default function Page() { return <Suspense><ResetForm /></Suspense>; }
