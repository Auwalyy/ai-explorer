import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ForgotForm } from '@/components/auth/forms';
export const metadata: Metadata = { title: 'Reset your password', robots: { index: false }, referrer: 'no-referrer' };
export default function Page() { return <Suspense><ForgotForm /></Suspense>; }
