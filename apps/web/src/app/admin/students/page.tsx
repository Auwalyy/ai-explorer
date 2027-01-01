'use client';
import Link from 'next/link';
import { formatDate } from '@aen/shared';
import { Head, List } from '@/components/admin/shell';
import { Pill } from '@/components/ui';
import { LEVEL_INFO } from '@/lib/content';
interface C { _id: string; displayName: string; username: string; ageBand: string; levelSlug: string; status: string; completed: number; entitlementId?: string; lastActiveAt?: string }
export default function Page() { return <><Head title="Students">Display names only. Full names are never collected.</Head><List<C> path="/admin/students" caption="Students" search="Display name or explorer name" id={(c) => c._id} cols={() => [{ head: 'Name', cell: (c) => <Link className="font-semibold underline underline-offset-4" href={`/admin/students/${c._id}`}>{c.displayName}</Link> }, { head: 'Explorer name', cell: (c) => <span className="font-mono">{c.username}</span> }, { head: 'Ages', cell: (c) => c.ageBand }, { head: 'Level', cell: (c) => LEVEL_INFO.find((l) => l.slug === c.levelSlug)?.title }, { head: 'Lessons', right: true, cell: (c) => c.completed }, { head: 'Last active', cell: (c) => c.lastActiveAt ? formatDate(c.lastActiveAt) : 'Not yet' }, { head: 'Status', cell: (c) => <Pill colour={c.status === 'active' ? 'palm' : 'zobo'}>{c.status.replace('-', ' ')}</Pill> }]} /></>; }
