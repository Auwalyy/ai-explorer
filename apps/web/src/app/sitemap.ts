import type { MetadataRoute } from 'next';
import { LEVEL_INFO } from '@/lib/content';
export default function sitemap(): MetadataRoute.Sitemap { const u = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'; return ['', '/how-it-works', '/learning-path', ...LEVEL_INFO.map((l) => `/learning-path/${l.slug}`), '/projects', '/for-parents', '/pricing', '/about', '/contact', '/faq', '/privacy', '/terms', '/refund-policy', '/parent-notice'].map((p) => ({ url: u + p })); }
