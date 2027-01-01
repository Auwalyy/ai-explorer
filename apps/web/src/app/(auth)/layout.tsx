import type { ReactNode } from 'react';
import { TilaLive } from '@/components/tila-live';
import { NightVillage } from '@/components/worlds';
import { Logo } from '@/components/site/nav';
export default function Auth({ children }: { children: ReactNode }) {
  return <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]"><div className="on-dark relative hidden overflow-hidden bg-ink-deep lg:block"><NightVillage className="absolute inset-0 h-full w-full" /><TilaLive className="sticky top-[22vh] px-8" size="w-64" lines={['Welcome! I keep the lamp lit.', 'What would you like to find out today?', 'Every question is a good place to start.']} /></div><div className="flex flex-col px-5 py-6 sm:px-10"><Logo /><main id="main" className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</main></div></div>;
}
