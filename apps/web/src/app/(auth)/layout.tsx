import type { ReactNode } from 'react';
import { Adire, Tila } from '@/components/art';
import { Logo } from '@/components/site/nav';
export default function Auth({ children }: { children: ReactNode }) {
  return <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]"><div className="relative hidden overflow-hidden bg-ink lg:block"><div className="absolute inset-0 opacity-60"><Adire id="adire-auth" ink="#2f3c80" /></div><Tila className="absolute left-1/2 top-1/2 w-64 -translate-x-1/2 -translate-y-1/2" /></div><div className="flex flex-col px-5 py-6 sm:px-10"><Logo /><main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</main></div></div>;
}
