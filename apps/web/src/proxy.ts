import { NextResponse, type NextRequest } from 'next/server';

const dev = process.env.NODE_ENV !== 'production';
/** Signed-in areas render per request, so their scripts carry a one-time nonce. Marketing pages are static and cannot. */
const PRIVATE = /^\/(learn|parent|admin|checkout)(\/|$)/;

const api = (process.env.API_INTERNAL_URL ?? 'http://localhost:4100').replace(/\/$/, '');

/** Passes API calls on with the shared secret and the visitor's address as the host reports it, never as the visitor claims it. */
function toApi(req: NextRequest) {
  const headers = new Headers(req.headers), secret = process.env.PROXY_SECRET;
  headers.delete('x-aen-proxy'); headers.delete('x-aen-client-ip');
  if (!secret) return NextResponse.next({ request: { headers } });
  headers.set('x-aen-proxy', secret);
  const ip = process.env.VERCEL ? (req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-real-ip'))?.split(',')[0]?.trim() : undefined;
  if (ip) headers.set('x-aen-client-ip', ip);
  return NextResponse.rewrite(new URL(req.nextUrl.pathname + req.nextUrl.search, api), { request: { headers } });
}

export function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith('/api/v1/')) return toApi(req);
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
export const config = { matcher: ['/api/v1/:path*', '/((?!api/|_next/static|_next/image|pyodide/|workers/|blockly-media/|.*\\.(?:svg|png|webp|ico|txt|xml|webmanifest)$).*)'] };
