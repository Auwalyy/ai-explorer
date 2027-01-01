'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { forgotSchema, learnerLoginSchema, loginSchema, passwordSchema, registerSchema, type RegisterInput } from '@aen/shared';
import { api, enter, message, resetCache, useApi } from '@/lib/api';
import { applyErrors } from '@/lib/forms';
import type { Me, UserView } from '@/lib/types';
import { Tila } from '../art';
import { Button, ButtonLink, Field, inputClass, Loading, Notice, Tick } from '../ui';

/** Only paths inside this site are allowed after sign-in. */
const safeNext = (v: string | null) => (v && /^\/(?![/\\])[\w\-/?=&%.]*$/.test(v) ? v : null);
const link = 'font-semibold underline decoration-lamp decoration-2 underline-offset-4';

export function LoginForm() {
  const q = useSearchParams();
  const next = safeNext(q.get('next'));
  const [failed, setFailed] = useState('');
  const f = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  return <><h1 className="display-2">Parent sign-in</h1><p className="mt-2 text-muted">Is this for a child? <Link className={link} href="/play">Go to explorer sign-in</Link>.</p>
    {q.get('reset') && <Notice tone="good" className="mt-5">Your password is changed. Sign in with the new one.</Notice>}
    <form noValidate className="mt-7 space-y-5" onSubmit={f.handleSubmit(async (d) => { setFailed(''); try { const { user } = await api<{ user: UserView }>('/auth/login', { body: d }); enter(user.role === 'parent' ? (next ?? '/parent/dashboard') : '/admin'); } catch (e) { setFailed(applyErrors(e, f.setError)); } })}>
      <Field label="Email address" error={f.formState.errors.email?.message}><input className={inputClass} type="email" autoComplete="email" {...f.register('email')} /></Field>
      <Field label="Password" error={f.formState.errors.password?.message}><input className={inputClass} type="password" autoComplete="current-password" {...f.register('password')} /></Field>
      {failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" className="w-full" busy={f.formState.isSubmitting}>Sign in</Button>
    </form><div className="mt-6 flex flex-wrap justify-between gap-3"><Link className={link} href="/forgot-password">Forgot password?</Link><Link className={link} href={`/register${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Create an account</Link></div></>;
}

export function RegisterForm() {
  const [sent, setSent] = useState(''); const [ready, setReady] = useState(false); const [failed, setFailed] = useState('');
  const f = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) as never, defaultValues: { name: '', email: '', phone: '', password: '', marketingOptIn: false } });
  const e = f.formState.errors;
  if (ready) return <><h1 className="display-2">You can sign in now</h1><p className="mt-4 text-lg">Use the email address and password you just entered. Keep the password somewhere safe, because we cannot send a reset link yet.</p><p className="mt-3 text-muted">If you already had an account, your old password still works.</p><ButtonLink href="/login?next=/parent/children" className="mt-7 self-start">Go to sign-in</ButtonLink></>;
  if (sent) return <><h1 className="display-2">Check your email</h1><p className="mt-4 text-lg">We sent a link to <strong className="break-all">{sent}</strong>. Open it to confirm your address, then sign in.</p><p className="mt-3 text-muted">It can take a minute or two. Look in your spam folder as well. If you already have an account, just sign in.</p><ButtonLink href="/login" className="mt-7 self-start">Go to sign-in</ButtonLink></>;
  return <><h1 className="display-2">Create a parent account</h1><p className="mt-2 text-muted">Three lessons are free, and you do not need a card. Already registered? <Link className={link} href="/login">Sign in</Link>.</p>
    <form noValidate className="mt-7 space-y-5" onSubmit={f.handleSubmit(async (d) => { setFailed(''); try { const r = await api<{ confirmByEmail: boolean }>('/auth/register', { body: d }); if (r.confirmByEmail) setSent(d.email); else setReady(true); } catch (x) { setFailed(applyErrors(x, f.setError)); } })}>
      <Field label="Your name" error={e.name?.message}><input className={inputClass} autoComplete="name" {...f.register('name')} /></Field>
      <Field label="Email address" error={e.email?.message}><input className={inputClass} type="email" autoComplete="email" {...f.register('email')} /></Field>
      <Field label="Phone number (optional)" hint="For help with payments. For example 0803 123 4567." error={e.phone?.message}><input className={inputClass} type="tel" autoComplete="tel" {...f.register('phone')} /></Field>
      <Field label="Password" hint="At least 10 characters. Three unrelated words work well." error={e.password?.message}><input className={inputClass} type="password" autoComplete="new-password" {...f.register('password')} /></Field>
      <div className="space-y-1"><Tick label="I am 18 or over, and a parent or legal guardian" error={e.isAdult?.message} {...f.register('isAdult')} /><Tick label={<>I accept the <Link className={link} href="/terms" target="_blank">terms</Link> and have read the <Link className={link} href="/privacy" target="_blank">privacy policy</Link></>} error={e.acceptTerms?.message} {...f.register('acceptTerms')} /><Tick label="Email me news and offers (optional)" {...f.register('marketingOptIn')} /></div>
      {failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" className="w-full" busy={f.formState.isSubmitting}>Create account</Button>
    </form></>;
}

export function LearnerLogin() {
  const [failed, setFailed] = useState('');
  const { data: me } = useApi<Me>('/auth/me');
  const f = useForm({ resolver: zodResolver(learnerLoginSchema), defaultValues: { username: '', pin: '' } });
  return <><Tila className="w-20 lg:hidden" /><h1 className="display-2 mt-4 lg:mt-0">Hello, explorer</h1><p className="mt-2 text-muted">Your parent or guardian has your explorer name.</p>
    {me?.kind === 'learner' && <Notice className="mt-5"><Link className={link} href="/learn/dashboard">Keep going as {me.child.displayName}</Link></Notice>}
    <form noValidate className="mt-7 space-y-5" onSubmit={f.handleSubmit(async (d) => { setFailed(''); try { await api('/auth/learner-login', { body: d }); enter('/learn/dashboard'); } catch (e) { setFailed(message(e)); } })}>
      <Field label="Explorer name" hint="For example, bright-kite-4821." error={f.formState.errors.username?.message}><input className={inputClass} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" {...f.register('username')} /></Field>
      <Field label="PIN" error={f.formState.errors.pin?.message}><input className={`${inputClass} font-mono text-2xl tracking-[0.4em]`} type="password" inputMode="numeric" maxLength={6} autoComplete="current-password" {...f.register('pin')} /></Field>
      {failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" look="lamp" className="w-full" busy={f.formState.isSubmitting}>Start learning</Button>
    </form><p className="mt-6 flex flex-wrap gap-x-6 gap-y-2"><Link className={link} href="/how-to-play">How to play</Link><Link className={link} href="/login">I am a parent</Link></p></>;
}

export function ForgotForm() {
  const [sent, setSent] = useState(false); const [failed, setFailed] = useState('');
  const f = useForm({ resolver: zodResolver(forgotSchema), defaultValues: { email: '' } });
  if (sent) return <><h1 className="display-2">Check your email</h1><p className="mt-4">If that address has an account, a link is on its way. It works for one hour.</p></>;
  return <><h1 className="display-2">Reset your password</h1><p className="mt-2 text-muted">We will email you a link.</p><form noValidate className="mt-7 space-y-5" onSubmit={f.handleSubmit(async (d) => { try { await api('/auth/forgot-password', { body: d }); setSent(true); } catch (e) { setFailed(message(e)); } })}><Field label="Email address" error={f.formState.errors.email?.message}><input className={inputClass} type="email" autoComplete="email" {...f.register('email')} /></Field>{failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" className="w-full" busy={f.formState.isSubmitting}>Send the link</Button></form></>;
}
export function ResetForm() {
  const token = useSearchParams().get('token') ?? ''; const [failed, setFailed] = useState('');
  const f = useForm({ resolver: zodResolver(z.object({ password: passwordSchema })), defaultValues: { password: '' } });
  if (!token) return <Notice tone="bad" title="This link is incomplete">Open the link from your email again, or <Link className={link} href="/forgot-password">ask for a new one</Link>.</Notice>;
  return <><h1 className="display-2">Choose a new password</h1><p className="mt-2 text-muted">Every device will be signed out.</p><form noValidate className="mt-7 space-y-5" onSubmit={f.handleSubmit(async (d) => { try { await api('/auth/reset-password', { body: { ...d, token } }); enter('/login?reset=1'); } catch (e) { setFailed(applyErrors(e, f.setError)); } })}><Field label="New password" hint="At least 10 characters." error={f.formState.errors.password?.message}><input className={inputClass} type="password" autoComplete="new-password" {...f.register('password')} /></Field>{failed && <Notice tone="bad">{failed}</Notice>}<Button type="submit" className="w-full" busy={f.formState.isSubmitting}>Save password</Button></form></>;
}
export function VerifyEmail() {
  const token = useSearchParams().get('token') ?? '';
  const [s, setS] = useState<'wait' | 'ok' | string>(token ? 'wait' : 'This link is incomplete.');
  const ran = useRef(false);
  const { data: me } = useApi<Me>('/auth/me');
  useEffect(() => { if (!token || ran.current) return; ran.current = true; api('/auth/verify-email', { body: { token } }).then(async () => { await resetCache(); setS('ok'); }, (e: unknown) => setS(message(e))); }, [token]);
  if (s === 'wait') return <Loading label="Confirming your address" />;
  if (s === 'ok') return <><h1 className="display-2">Email confirmed</h1><p className="mt-3 text-lg">Next, make a profile for your child.</p><ButtonLink href={me?.kind === 'parent' ? '/parent/children' : '/login?next=/parent/children'} className="mt-7 self-start">Continue</ButtonLink></>;
  return <><h1 className="display-2">We could not confirm that link</h1><Notice tone="bad" className="mt-5">{s}</Notice><ButtonLink href="/login" className="mt-7 self-start">Sign in</ButtonLink></>;
}
