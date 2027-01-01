'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useState } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { AGE_BANDS, AVATARS, childFields, CONSENT_SCOPES, CONSENT_VERSION, consentSchema, createChildSchema, updateChildSchema, type ChildInput, type LevelSlug } from '@aen/shared';
import { api } from '@/lib/api';
import { applyErrors } from '@/lib/forms';
import type { ChildView } from '@/lib/types';
import { LEVEL_INFO } from '@/lib/content';
import { AvatarArt, avatarName } from '../art';
import { Button, Field, inputClass, Notice, Tick } from '../ui';
import { cx } from '@/lib/style';

const SCOPE_TEXT = { 'learning-account': 'Create a learning profile with a display name, age band, avatar and PIN', 'progress-records': 'Keep records of lessons, answers and quiz results', 'project-storage': 'Store the projects my child makes' } as const;
type AnyForm = UseFormReturn<ChildInput>;

export function ProfileFields({ f, editing }: { f: AnyForm; editing?: boolean }) {
  const e = f.formState.errors, avatar = f.watch('avatar');
  return <>
    <Field label="Display name" hint="A nickname is best. Please do not use a full name." error={e.displayName?.message}><input className={inputClass} autoComplete="off" maxLength={24} {...f.register('displayName')} /></Field>
    <div className="grid gap-5 sm:grid-cols-2"><Field label="Age band"><select className={inputClass} {...f.register('ageBand', { onChange: (x: { target: { value: string } }) => { if (!editing) { const l = LEVEL_INFO.find((v) => v.ages === x.target.value); if (l) f.setValue('levelSlug', l.slug as LevelSlug); } } })}>{AGE_BANDS.map((a) => <option key={a}>{a}</option>)}</select></Field>
      <Field label="Starting level"><select className={inputClass} {...f.register('levelSlug')}>{LEVEL_INFO.map((l) => <option key={l.slug} value={l.slug}>{l.number}. {l.title}</option>)}</select></Field></div>
    <fieldset><legend className="mb-2 font-display font-semibold">Avatar</legend><div className="flex flex-wrap gap-2">{AVATARS.map((a) => <label key={a} className={cx('cursor-pointer rounded-full border-4 has-focus-visible:outline-3 has-focus-visible:outline-adire', avatar === a ? 'border-lamp' : 'border-transparent')}><input type="radio" value={a} className="sr-only" aria-label={avatarName(a)} {...f.register('avatar')} /><AvatarArt name={a} className="size-13" /></label>)}</div></fieldset>
    <Field label={editing ? 'New PIN (leave empty to keep the current one)' : 'Six-digit PIN'} hint="Your child signs in with this. Avoid 123456 and birthdays." error={e.pin?.message}><input className={`${inputClass} max-w-48 font-mono text-xl tracking-[0.3em]`} inputMode="numeric" maxLength={6} autoComplete="off" {...f.register('pin')} /></Field>
    <fieldset className="space-y-1"><legend className="mb-1 font-display font-semibold">Learning choices</legend><Tick label="Allow any lesson, without finishing the one before it" {...f.register('preferences.openNavigation')} /><Tick label="Show a button that reads lessons aloud" {...f.register('preferences.readAloud')} /><Tick label="Reduce movement on the screen" {...f.register('preferences.reduceMotion')} /></fieldset></>;
}
/** `p` prefixes field names when consent is part of a larger form. */
export function ConsentFields({ f, p = '' }: { f: UseFormReturn<never>; p?: string }) {
  const form = f as unknown as UseFormReturn<Record<string, unknown>>;
  const err = (n: string) => { const s = form.getFieldState(p + n, form.formState); return s.error?.message; };
  return <div className="space-y-5 rounded-2xl border-2 border-ink p-5"><div><h3 className="text-xl">Your permission</h3><p className="mt-1 text-muted">Please read the <Link className="font-semibold text-ink underline" href="/parent-notice" target="_blank">notice to parents</Link> first. You can withdraw permission at any time in Settings.</p></div>
    <fieldset><legend className="font-display font-semibold">I give permission to</legend>{CONSENT_SCOPES.map((s) => <Tick key={s} value={s} label={SCOPE_TEXT[s]} {...form.register(`${p}scopes`)} />)}{err('scopes') && <p className="font-semibold text-zobo">{err('scopes')}</p>}</fieldset>
    <Field label="I am the child’s" error={err('relationship')}><select className={inputClass} {...form.register(`${p}relationship`)}><option value="parent">Parent</option><option value="legal-guardian">Legal guardian</option></select></Field>
    <Field label="Type your full name to sign" error={err('signedName')}><input className={inputClass} autoComplete="name" {...form.register(`${p}signedName`)} /></Field>
    <Field label="Your account password" hint="This shows that it is really you, not your child." error={err('password')}><input className={inputClass} type="password" autoComplete="current-password" {...form.register(`${p}password`)} /></Field></div>;
}
export function NewChildForm({ onDone }: { onDone: (c: ChildView) => void }) {
  const [fail, setFail] = useState('');
  const f = useForm<ChildInput>({ resolver: zodResolver(createChildSchema) as never, defaultValues: { displayName: '', ageBand: '9–10', avatar: 'lamp', levelSlug: 'ai-explorers', pin: '', preferences: { openNavigation: false, readAloud: false, reduceMotion: false, language: 'en' }, consent: { version: CONSENT_VERSION, signedName: '', relationship: 'parent', scopes: [], password: '' } } });
  return <form noValidate className="space-y-6" onSubmit={f.handleSubmit(async (d) => { setFail(''); try { onDone((await api<{ child: ChildView }>('/parent/children', { body: d })).child); } catch (e) { setFail(applyErrors(e, f.setError)); } })}><ProfileFields f={f} /><ConsentFields f={f as never} p="consent." />{fail && <Notice tone="bad">{fail}</Notice>}<Button type="submit" busy={f.formState.isSubmitting}>Sign and create profile</Button></form>;
}
export function EditChildForm({ child, onDone }: { child: ChildView; onDone: (c: ChildView) => void }) {
  const [fail, setFail] = useState('');
  const f = useForm<ChildInput>({ resolver: zodResolver(updateChildSchema.extend({ pin: z.union([z.literal(''), childFields.shape.pin]).optional() })) as never, defaultValues: { displayName: child.displayName, ageBand: child.ageBand as never, avatar: child.avatar, levelSlug: child.levelSlug, pin: '', preferences: child.preferences } });
  return <form noValidate className="space-y-6" onSubmit={f.handleSubmit(async ({ pin, ...d }) => { setFail(''); try { onDone((await api<{ child: ChildView }>(`/parent/children/${child.id}`, { method: 'PATCH', body: { ...d, ...(pin ? { pin } : {}) } })).child); } catch (e) { setFail(applyErrors(e, f.setError)); } })}><ProfileFields f={f} editing />{fail && <Notice tone="bad">{fail}</Notice>}<Button type="submit" busy={f.formState.isSubmitting}>Save changes</Button></form>;
}
export function GiveConsentAgain({ child, onDone }: { child: ChildView; onDone: () => void }) {
  const [fail, setFail] = useState('');
  const f = useForm({ resolver: zodResolver(consentSchema) as never, defaultValues: { version: CONSENT_VERSION, signedName: '', relationship: 'parent', scopes: [] as string[], password: '' } });
  return <form noValidate className="space-y-5" onSubmit={f.handleSubmit(async (d) => { setFail(''); try { await api(`/parent/children/${child.id}/consent`, { body: d }); onDone(); } catch (e) { setFail(applyErrors(e, f.setError)); } })}><ConsentFields f={f as never} />{fail && <Notice tone="bad">{fail}</Notice>}<Button type="submit" busy={f.formState.isSubmitting}>Sign and reopen profile</Button></form>;
}
