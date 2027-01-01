import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots { const u = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'; return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/learn', '/parent/', '/admin', '/checkout', '/certificate/', '/verify-email', '/reset-password'] }, sitemap: `${u}/sitemap.xml` }; }
