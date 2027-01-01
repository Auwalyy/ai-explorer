import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site/footer';
import { SiteNav } from '@/components/site/nav';
export default function Site({ children }: { children: ReactNode }) { return <><SiteNav /><main id="main">{children}</main><SiteFooter /></>; }
