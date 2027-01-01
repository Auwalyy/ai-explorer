'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Head, Table } from '@/components/admin/shell';
import { Failed, inputClass, Loading } from '@/components/ui';
import { useApi } from '@/lib/api';
interface Q { id: string; title: string; passMark: number; questionCount: number; lessonTitle: string; number: number }
export default function Page() {
  const { data, error, mutate } = useApi<{ items: Q[] }>('/admin/quizzes'), [q, setQ] = useState('');
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  return <><Head title="Quizzes" /><input type="search" aria-label="Search by lesson" placeholder="Search by lesson" className={`${inputClass} mb-4 max-w-md`} value={q} onChange={(e) => setQ(e.target.value)} /><Table caption="Quizzes" id={(x) => x.id} rows={data.items.filter((x) => x.lessonTitle.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.number - b.number)} cols={[{ head: 'Lesson', cell: (x) => <Link className="font-semibold underline underline-offset-4" href={`/admin/quizzes/${x.id}`}>{x.number}. {x.lessonTitle}</Link> }, { head: 'Questions', right: true, cell: (x) => x.questionCount }, { head: 'Pass mark', right: true, cell: (x) => `${x.passMark}%` }]} /></>;
}
