import { Suspense } from 'react';
import { ProjectPage } from '@/components/projects/workspace';
export default async function Page({ params }: { params: Promise<{ projectId: string }> }) { const { projectId } = await params; return <Suspense><ProjectPage key={projectId} id={projectId} /></Suspense>; }
