import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { Guard } from '@/components/guard';
import { ParentShell } from '@/components/parent/shell';
export const metadata: Metadata = { title: 'Parent dashboard', robots: { index: false } };
export default async function Layout({ children }: { children: ReactNode }) { await connection(); return <Guard kind="parent"><ParentShell>{children}</ParentShell></Guard>; }
