import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense, type ReactNode } from 'react';
import { Guard } from '@/components/guard';
import { Logo } from '@/components/site/nav';
export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };
export default async function Layout({ children }: { children: ReactNode }) { await connection(); return <div className="min-h-dvh bg-tint"><header className="bg-white"><div className="wrap flex h-16 items-center"><Logo /></div></header><main className="mx-auto max-w-2xl px-4 py-10"><Suspense><Guard kind="parent">{children}</Guard></Suspense></main></div>; }
