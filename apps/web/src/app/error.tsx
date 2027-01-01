'use client';
import { Tila } from '@/components/art';
import { Button } from '@/components/ui';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><Tila className="mx-auto w-36" mood="think" /><h1 className="display-2 mt-6">Something broke on this page</h1><p className="mt-3 text-muted">Saved work is safe. Try loading the page again.</p><Button className="mt-6" onClick={reset}>Load again</Button></div></main>; }
