import { Tila } from '@/components/art';
import { ButtonLink } from '@/components/ui';
export default function NotFound() { return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><Tila className="mx-auto w-36" mood="think" /><h1 className="display-2 mt-6">There is nothing at this address</h1><p className="mt-3 text-muted">The page may have moved. Check the spelling, or start from home.</p><ButtonLink href="/" className="mt-6">Go to the home page</ButtonLink></div></main>; }
