'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DRAFTS } from '@/components/learn/shell';
import { api, apiRetry } from './api';
type Map = Record<string, unknown>;
/** Autosaves unfinished answers. Anything the server has not confirmed is also kept for this tab, so a refresh loses nothing. */
export function useDrafts(childId: string, lessonId: string, server: Map) {
  const key = `${DRAFTS}${childId}:${lessonId}`;
  const [values, setValues] = useState<Map>(() => { try { return { ...server, ...(JSON.parse(sessionStorage.getItem(key) ?? '{}') as Map) }; } catch { return server; } });
  const [state, setState] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const dirty = useRef<Map>({}), last = useRef<string | undefined>(undefined), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), busy = useRef(false), flushRef = useRef<() => Promise<void>>(async () => {});
  const keep = useCallback(() => { try { if (Object.keys(dirty.current).length) sessionStorage.setItem(key, JSON.stringify(dirty.current)); else sessionStorage.removeItem(key); } catch { /* storage full or blocked: the server save still runs */ } }, [key]);
  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const drafts = { ...dirty.current };
    if (!Object.keys(drafts).length) return;
    if (busy.current) { timer.current = setTimeout(() => void flushRef.current(), 1000); return; }
    busy.current = true; setState('saving');
    try {
      await apiRetry(`/learn/lessons/${lessonId}/drafts`, { method: 'PUT', body: { drafts, ...(last.current ? { lastBlockId: last.current } : {}) } });
      for (const [k, v] of Object.entries(drafts)) if (dirty.current[k] === v) delete dirty.current[k];
      keep(); setState('saved');
      if (Object.keys(dirty.current).length) timer.current = setTimeout(() => void flushRef.current(), 600);
    } catch { setState('unsaved'); timer.current = setTimeout(() => void flushRef.current(), 15_000); } finally { busy.current = false; }
  }, [lessonId, keep]);
  useEffect(() => { flushRef.current = flush; }, [flush]);
  const set = useCallback((id: string, v: unknown) => {
    setValues((o) => ({ ...o, [id]: v })); dirty.current[id] = v; if (id !== 'quiz') last.current = id; keep(); setState('saving');
    clearTimeout(timer.current); timer.current = setTimeout(() => void flushRef.current(), 1200);
  }, [keep]);
  const sent = useCallback((id: string) => { delete dirty.current[id]; keep(); if (!Object.keys(dirty.current).length) setState('saved'); }, [keep]);
  const visit = useCallback((id: string) => { last.current = id; void api(`/learn/lessons/${lessonId}/drafts`, { method: 'PUT', body: { drafts: {}, lastBlockId: id } }).catch(() => undefined); }, [lessonId]);
  useEffect(() => {
    try { const left = JSON.parse(sessionStorage.getItem(key) ?? '{}') as Map; if (Object.keys(left).length) { dirty.current = { ...left, ...dirty.current }; timer.current = setTimeout(() => void flushRef.current(), 300); } } catch { sessionStorage.removeItem(key); }
    const bye = () => { const drafts = dirty.current; if (Object.keys(drafts).length) void api(`/learn/lessons/${lessonId}/drafts`, { method: 'PUT', body: { drafts }, keepalive: JSON.stringify(drafts).length < 60_000 }).catch(() => undefined); };
    const on = () => void flushRef.current();
    addEventListener('pagehide', bye); addEventListener('online', on);
    return () => { removeEventListener('pagehide', bye); removeEventListener('online', on); clearTimeout(timer.current); bye(); };
  }, [key, lessonId]);
  return { values, set, sent, visit, state };
}
