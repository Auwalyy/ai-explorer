import { siteUrl } from '@/lib/site-url';
import type { MetadataRoute } from 'next';
import { LEVEL_INFO } from '@/lib/content';
export default function sitemap(): MetadataRoute.Sitemap { const u = siteUrl; return ['', '/how-it-works', '/how-to-play', '/learning-path', ...LEVEL_INFO.map((l) => `/learning-path/${l.slug}`), '/projects', '/for-parents', '/pricing', '/about', '/contact', '/faq', '/privacy', '/terms', '/refund-policy', '/parent-notice'].map((p) => ({ url: u + p })); }
