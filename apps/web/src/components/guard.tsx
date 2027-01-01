'use client';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useApi } from '@/lib/api';
import type { ChildView, Me, UserView } from '@/lib/types';
import { Failed, Loading } from './ui';
const Ctx = createContext<Me>({ kind: 'guest' });
/** For navigation only. The API checks every request itself. */
export function Guard({ kind, children }: { kind: 'learner' | 'parent' | 'staff'; children: ReactNode }) {
  const { data, error, mutate } = useApi<Me>('/auth/me');
  const path = usePathname(), r = useRouter();
  const ok = data?.kind === kind;
  useEffect(() => { if (data && !ok) r.replace(kind === 'learner' ? '/play' : data.kind === 'learner' ? `/login?next=${encodeURIComponent(path)}` : data.kind === 'parent' ? '/parent/dashboard' : data.kind === 'staff' ? '/admin' : `/login?next=${encodeURIComponent(path + (typeof location === 'undefined' ? '' : location.search))}`); }, [data, ok, kind, path, r]);
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  return ok && data ? <Ctx.Provider value={data}>{children}</Ctx.Provider> : <Loading />;
}
export const useParent = () => (useContext(Ctx) as { user: UserView }).user;
export const useStaff = useParent;
export const useLearner = () => (useContext(Ctx) as { child: ChildView }).child;
/** Lets staff try a lesson with a stand-in profile. Nothing is saved. */
export const PreviewLearner = ({ children }: { children: ReactNode }) => <Ctx.Provider value={{ kind: 'learner', child: { id: 'preview', displayName: 'Preview', ageBand: '9–10', avatar: 'lamp', levelSlug: 'ai-explorers', username: 'preview', preferences: { openNavigation: true, readAloud: false, reduceMotion: false, language: 'en' }, status: 'active', hasSeat: true, lastActiveAt: null, purgeAfter: null } }}>{children}</Ctx.Provider>;
