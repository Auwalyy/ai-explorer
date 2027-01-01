'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { contactSchema } from '@aen/shared';
import { api } from '@/lib/api';
import { applyErrors } from '@/lib/forms';
import { Button, Field, inputClass, Notice } from '../ui';
type In = z.input<typeof contactSchema>;
const TOPICS = [['general', 'A general question'], ['account', 'My account'], ['payment', 'A payment'], ['school', 'A school or learning centre'], ['privacy', 'Privacy or my child’s information'], ['technical', 'Something is not working']] as const;
export function ContactForm() {
  const asked = useSearchParams().get('topic');
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState('');
  const f = useForm<In>({ resolver: zodResolver(contactSchema) as never, defaultValues: { name: '', email: '', topic: TOPICS.find((t) => t[0] === asked)?.[0] ?? 'general', message: '', website: '' } });
  const e = f.formState.errors;
  const school = useWatch({ control: f.control, name: 'topic' }) === 'school';
  if (done) return <Notice tone="good" title="Message received">Your reference is <strong>{done}</strong>. We have emailed you a copy, and a person will reply.</Notice>;
  return (
    <form noValidate className="space-y-5" onSubmit={f.handleSubmit(async (d) => { setFailed(''); try { setDone((await api<{ reference: string }>('/contact', { body: { ...d, learners: d.learners || undefined, organisation: d.organisation || undefined } })).reference); } catch (x) { setFailed(applyErrors(x, f.setError)); } })}>
      <Field label="What is it about?"><select className={inputClass} {...f.register('topic')}>{TOPICS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
      <div className="grid gap-5 sm:grid-cols-2"><Field label="Your name" error={e.name?.message}><input className={inputClass} autoComplete="name" {...f.register('name')} /></Field><Field label="Email address" error={e.email?.message}><input className={inputClass} type="email" autoComplete="email" {...f.register('email')} /></Field></div>
      {school && <div className="grid gap-5 sm:grid-cols-2"><Field label="School or centre" error={e.organisation?.message}><input className={inputClass} autoComplete="organization" {...f.register('organisation')} /></Field><Field label="Number of learners" error={e.learners?.message}><input className={inputClass} type="number" inputMode="numeric" min={1} {...f.register('learners', { setValueAs: (v: string) => (v === '' ? undefined : Number(v)) })} /></Field></div>}
      <Field label="Message" hint="Please leave out your child’s full name and school." error={e.message?.message}><textarea className={inputClass} rows={6} {...f.register('message')} /></Field>
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" {...f.register('website')} /></label></div>
      {failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" busy={f.formState.isSubmitting}>Send message</Button>
    </form>
  );
}
