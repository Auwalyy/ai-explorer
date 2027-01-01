import { LessonPlayer } from '@/components/lesson/player';
export default async function Page({ params }: { params: Promise<{ lessonId: string }> }) { const { lessonId } = await params; return <LessonPlayer key={lessonId} id={lessonId} />; }
