import { siteUrl } from '@/lib/site-url';
import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots { const u = siteUrl; return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/learn', '/parent/', '/admin', '/checkout', '/certificate/', '/verify-email', '/reset-password'] }, sitemap: `${u}/sitemap.xml` }; }
