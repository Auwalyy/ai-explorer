import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/forms';
export const metadata: Metadata = { title: 'Sign in', robots: { index: false }, referrer: 'no-referrer' };
export default function Page() { return <Suspense><LoginForm /></Suspense>; }
