import { NextResponse, type NextRequest } from 'next/server';

const dev = process.env.NODE_ENV !== 'production';
/** Signed-in areas render per request, so their scripts carry a one-time nonce. Marketing pages are static and cannot. */
const PRIVATE = /^\/(learn|parent|admin|checkout)(\/|$)/;

export function proxy(req: NextRequest) {
  const strict = PRIVATE.test(req.nextUrl.pathname);
  const nonce = btoa(crypto.randomUUID());
  const script = strict ? `'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}` : `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`;
  const csp = [
    "default-src 'self'", `script-src ${script}`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' https:", "font-src 'self' data:",
    `connect-src 'self'${dev ? ' ws:' : ''}`, "worker-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
  ].join('; ');
  const headers = new Headers(req.headers);
  headers.set('content-security-policy', csp);
  if (strict) headers.set('x-nonce', nonce); else headers.delete('x-nonce');
  const res = NextResponse.next({ request: { headers } });
  res.headers.set('content-security-policy', csp);
  if (strict) res.headers.set('cache-control', 'private, no-store');
  return res;
}
export const config = { matcher: ['/((?!api/|_next/static|_next/image|pyodide/|workers/|blockly-media/|.*\\.(?:svg|png|webp|ico|txt|xml|webmanifest)$).*)'] };
