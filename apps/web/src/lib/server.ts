import 'server-only';
import type { ProductRow } from './types';
import type { LevelSlug } from '@aen/shared';
const base = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';
/** Returns null when the API cannot be reached, so pages can say so instead of failing. */
async function get<T>(path: string, revalidate: number): Promise<T | null> {
  try { const r = await fetch(`${base}/api/v1${path}`, { next: { revalidate }, signal: AbortSignal.timeout(6000) }); return r.ok ? ((await r.json()) as T) : null; } catch { return null; }
}
export const getProducts = async () => (await get<{ products: ProductRow[] }>('/products', 60))?.products ?? null;
export interface PublicLevel { slug: LevelSlug; number: number; title: string; ages: string; tagline: string; description: string; colour: string; project: { slug: string; title: string }; lessons: { id: string; number: number; title: string; description: string; isFreePreview: boolean }[] }
export const getLevels = async () => (await get<{ levels: PublicLevel[] }>('/levels', 300))?.levels ?? null;
