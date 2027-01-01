import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { Guard } from '@/components/guard';
import { LearnerShell } from '@/components/learn/shell';
export const metadata: Metadata = { title: 'Learn', robots: { index: false } };
export default async function Layout({ children }: { children: ReactNode }) { await connection(); return <Guard kind="learner"><LearnerShell>{children}</LearnerShell></Guard>; }
