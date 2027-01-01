import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/shell';
import { Guard } from '@/components/guard';
export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export default async function Layout({ children }: { children: ReactNode }) { await connection(); return <Guard kind="staff"><AdminShell>{children}</AdminShell></Guard>; }
