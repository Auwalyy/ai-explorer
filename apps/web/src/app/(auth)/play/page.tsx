import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LearnerLogin } from '@/components/auth/forms';
export const metadata: Metadata = { title: 'Explorer sign-in', robots: { index: false }, referrer: 'no-referrer' };
export default function Page() { return <Suspense><LearnerLogin /></Suspense>; }
