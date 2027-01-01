'use client';
import Link from 'next/link';
import { AnalyticsView } from '@/components/admin/analytics';
import { ADMIN_NAV, Head, useCan } from '@/components/admin/shell';
export default function Page() {
  const can = useCan();
  if (can('analytics:read')) return <AnalyticsView />;
  return <><Head title="Overview">Choose a section to start.</Head><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ADMIN_NAV.filter((n) => can(n[2])).map(([h, t]) => <li key={h}><Link href={h} className="block rounded-2xl bg-white p-6 font-display text-xl font-semibold hover:bg-lamp-soft">{t}</Link></li>)}</ul></>;
}
