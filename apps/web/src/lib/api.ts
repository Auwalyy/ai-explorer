'use client';
import useSWR, { mutate as globalMutate, type SWRConfiguration } from 'swr';

export class ApiFailure extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly fields: Record<string, string> = {}) { super(message); }
  get offline() { return this.status === 0; }
}
export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown; form?: FormData; keepalive?: boolean } = {}): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/v1${path}`, {
      method: init.method ?? (init.body !== undefined || init.form ? 'POST' : 'GET'), credentials: 'same-origin',
      headers: { 'x-aen-client': 'web', ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}) },
      body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : null), keepalive: init.keepalive ?? false,
    });
  } catch { throw new ApiFailure(0, 'offline', 'You seem to be offline. Check your connection and try again.'); }
  const data = (await r.json().catch(() => null)) as { error?: { code: string; message: string; fields?: Record<string, string> } } | null;
  if (!r.ok) throw new ApiFailure(r.status, data?.error?.code ?? 'error', data?.error?.message ?? 'We could not reach the server. Please try again.', data?.error?.fields);
  return data as T;
}
/** Tries again on lost connections and server faults, with growing pauses. */
export async function apiRetry<T>(path: string, init: Parameters<typeof api>[1], tries = 4): Promise<T> {
  for (let i = 0; ; i++) try { return await api<T>(path, init); } catch (e) {
    const f = e as ApiFailure;
    if (i >= tries - 1 || !(f.status === 0 || f.status >= 500)) throw e;
    await new Promise((r) => setTimeout(r, 800 * 2 ** i + Math.random() * 300));
  }
}
export const useApi = <T,>(path: string | null, o: SWRConfiguration<T, ApiFailure> = {}) =>
  useSWR<T, ApiFailure>(path, (p: string) => api<T>(p), { revalidateOnFocus: false, shouldRetryOnError: (e) => e.status === 0 || e.status >= 500, errorRetryCount: 3, ...o });
export const refresh = (prefix: string) => globalMutate((k) => typeof k === 'string' && k.startsWith(prefix));
export const resetCache = () => globalMutate(() => true, undefined, { revalidate: false });
/** Use after the signed-in person changes. A full page load drops everything held for the person before, which matters on a shared phone. */
export const enter = (path: string) => window.location.assign(new URL(path, window.location.origin).pathname + new URL(path, window.location.origin).search);
export const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');
