'use client';
import Link from 'next/link';
import { formatDate } from '@aen/shared';
import { Head, List } from '@/components/admin/shell';
import { Pill } from '@/components/ui';
interface P { _id: string; name: string; email: string; createdAt: string; emailVerifiedAt?: string; status: string; children: number }
export default function Page() { return <><Head title="Parents" /><List<P> path="/admin/parents" caption="Parents" search="Name or email" id={(p) => p._id} cols={() => [{ head: 'Name', cell: (p) => <Link className="font-semibold underline underline-offset-4" href={`/admin/parents/${p._id}`}>{p.name}</Link> }, { head: 'Email', cell: (p) => <span className="break-all">{p.email}</span> }, { head: 'Children', right: true, cell: (p) => p.children }, { head: 'Joined', cell: (p) => formatDate(p.createdAt) }, { head: 'Status', cell: (p) => p.status === 'suspended' ? <Pill colour="zobo">Suspended</Pill> : p.emailVerifiedAt ? <Pill colour="palm">Active</Pill> : <Pill colour="marigold">Email not confirmed</Pill> }]} /></>; }
