'use client';
import Link from 'next/link';
import { formatDate } from '@aen/shared';
import { Art } from '@/components/art';
import { Head } from '@/components/parent/shell';
import { Empty, Failed, Loading, Pill } from '@/components/ui';
import { useApi } from '@/lib/api';
import { PROJECT_INFO } from '@/lib/content';
import type { ProjectRow } from '@/lib/types';
export default function Page() {
  const { data, error, mutate } = useApi<{ projects: ProjectRow[] }>('/parent/projects');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <><Head title="Projects">Only you and your child can open these.</Head>{data.projects.length ? <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.projects.map((p) => { const i = PROJECT_INFO.find((x) => x.slug === p.slug)!; return <li key={p._id}><Link href={`/parent/projects/${p._id}`} className="block overflow-hidden rounded-2xl bg-white"><Art name={i.art} className="h-36 w-full" /><div className="p-5"><h2 className="text-xl">{p.title}</h2><p className="text-muted">{i.title} by {p.childName}</p><div className="mt-3 flex items-center justify-between"><Pill colour={p.status === 'complete' ? 'palm' : 'marigold'}>{p.status === 'complete' ? 'Finished' : 'In progress'}</Pill><span className="text-base text-muted">{formatDate(p.updatedAt)}</span></div></div></Link></li>; })}</ul> : <Empty title="No projects yet" art={<Art name="storybook" className="rounded-xl" />}>When your child starts a story, game, program or agent, you can open it here.</Empty>}</>;
}
