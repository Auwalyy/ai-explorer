'use client';
import { formatDateTime, type ProjectSlug } from '@aen/shared';
import { Head, List } from '@/components/admin/shell';
import { Pill } from '@/components/ui';
import { PROJECTS } from '@/lib/projects';
import Link from 'next/link';
interface P { _id: string; slug: ProjectSlug; status: string; childId: string; updatedAt: string; createdAt: string }
export default function Page() { return <><Head title="Projects">You can see what type of project each learner has and how far it is. Children’s writing and code are not shown to staff.</Head><List<P> path="/admin/projects" caption="Projects" id={(p) => p._id} cols={() => [{ head: 'Project', cell: (p) => PROJECTS[p.slug].name }, { head: 'Status', cell: (p) => <Pill colour={p.status === 'complete' ? 'palm' : 'marigold'}>{p.status === 'complete' ? 'Finished' : 'In progress'}</Pill> }, { head: 'Learner', cell: (p) => <Link className="underline" href={`/admin/students/${p.childId}`}>Open profile</Link> }, { head: 'Started', cell: (p) => formatDateTime(p.createdAt) }, { head: 'Last changed', cell: (p) => formatDateTime(p.updatedAt) }]} /></>; }
