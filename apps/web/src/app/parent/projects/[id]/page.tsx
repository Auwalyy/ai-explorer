'use client';
import { useParams } from 'next/navigation';
import { formatDate } from '@aen/shared';
import { Head } from '@/components/parent/shell';
import { ProjectReader } from '@/components/projects/reader';
import { ButtonLink, Failed, Loading } from '@/components/ui';
import { useApi } from '@/lib/api';
import type { ProjectRow } from '@/lib/types';
export default function Page() {
  const { id } = useParams<{ id: string }>(); const { data, error } = useApi<{ project: ProjectRow & { data: unknown } }>(`/parent/projects/${id}`);
  if (error) return <Failed error={error} />;
  if (!data) return <Loading />;
  return <><Head title={data.project.title} action={<ButtonLink look="quiet" href="/parent/projects">All projects</ButtonLink>}>Last changed {formatDate(data.project.updatedAt)}</Head><ProjectReader slug={data.project.slug} title={data.project.title} data={data.project.data} /></>;
}
