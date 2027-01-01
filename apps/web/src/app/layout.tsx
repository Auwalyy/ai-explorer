import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { brand } from '@aen/shared';
import './globals.css';
const url = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(url), title: { default: `${brand.name}: AI lessons for children aged 9–14`, template: `%s · ${brand.name}` },
  description: '100 hands-on lessons that help children aged 9–14 understand AI and build with it. Blocks, Python and four projects. One payment, no monthly fee.',
  openGraph: { type: 'website', locale: 'en_NG', siteName: brand.name },
};
export const viewport: Viewport = { themeColor: '#1b2559', width: 'device-width', initialScale: 1 };
export default function Root({ children }: { children: ReactNode }) { return <html lang="en-NG"><body>{children}</body></html>; }
