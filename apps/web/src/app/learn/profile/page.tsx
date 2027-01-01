'use client';
import { useState } from 'react';
import { AVATARS } from '@aen/shared';
import { AvatarArt, avatarName } from '@/components/art';
import { useLearner } from '@/components/guard';
import { Top } from '@/components/learn/shell';
import { Choices } from '@/components/lesson/controls';
import { Notice, Tick } from '@/components/ui';
import { cx } from '@/lib/style';
import { api, message, refresh } from '@/lib/api';
export default function Page() {
  const me = useLearner(), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const save = async (body: object) => { setErr(''); setBusy(true); try { await api('/learn/profile', { method: 'PATCH', body }); await refresh('/auth/me'); } catch (e) { setErr(message(e)); } finally { setBusy(false); } };
  return <div className="wrap max-w-3xl space-y-6 py-7 sm:py-10"><Top title="Profile">Your explorer name is <strong className="text-ink">{me.username}</strong>. Your parent or guardian can change your name or PIN.</Top>{err && <Notice tone="bad">{err}</Notice>}
    <fieldset disabled={busy} className="card p-5 sm:p-8"><legend className="sr-only">Choose a picture</legend><p aria-hidden className="mb-4 font-display text-2xl font-bold">Choose a picture</p><div className="grid grid-cols-4 gap-3 sm:grid-cols-8">{AVATARS.map((a) => <button key={a} type="button" aria-pressed={me.avatar === a} aria-label={avatarName(a)} onClick={() => void save({ avatar: a })} className={cx('rounded-full border-4 p-0.5 transition-transform hover:-rotate-6 hover:scale-110', me.avatar === a ? 'border-lamp' : 'border-transparent')}><AvatarArt name={a} className="w-full" /></button>)}</div></fieldset>
    <section className="card p-5 sm:p-8"><h2 className="mb-2 text-2xl">Make it comfortable</h2><Tick label="Show buttons that read lessons aloud" checked={me.preferences.readAloud} disabled={busy} onChange={(e) => void save({ readAloud: e.target.checked })} /><Tick label="Keep pictures and buttons still" checked={me.preferences.reduceMotion} disabled={busy} onChange={(e) => void save({ reduceMotion: e.target.checked })} /></section>
    <section className="card p-5 sm:p-8"><Choices inline disabled={busy} label="Language for menus and buttons" options={[{ value: 'en', text: 'English' }, { value: 'ha', text: 'Hausa (early version)' }]} value={me.preferences.language} onChange={(language) => void save({ language })} /><p className="mt-2 text-base text-muted">Lessons are in English for now.</p></section></div>;
}
