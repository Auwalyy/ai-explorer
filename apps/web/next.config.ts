import type { NextConfig } from 'next';

const api = (process.env.API_INTERNAL_URL ?? 'http://localhost:4100').replace(/\/$/, '');
// A missing address would build a site whose lessons never load, so stop the build instead.
if (process.env.VERCEL) for (const k of ['API_INTERNAL_URL', 'PROXY_SECRET']) if (!process.env[k]) throw new Error(`Set ${k} in the Vercel project settings. See docs/DEPLOYMENT.md.`);
const common = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()' },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
];
/**
 * Child-written Python runs here. This policy belongs to the worker itself: it can load the Python
 * runtime and nothing else, so learner code has no way to reach any other address.
 */
const workerPolicy = "default-src 'none'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; connect-src 'self'; frame-ancestors 'none'";

const config: NextConfig = {
  transpilePackages: ['@aen/shared', '@aen/engine'],
  poweredByHeader: false,
  agentRules: false,
  output: process.env.NEXT_STANDALONE === 'true' ? 'standalone' : undefined,
  outputFileTracingRoot: new URL('../../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  async rewrites() { return [{ source: '/api/v1/:path*', destination: `${api}/api/v1/:path*` }]; },
  async headers() {
    return [
      { source: '/:path*', headers: common },
      { source: '/workers/:path*', headers: [{ key: 'Content-Security-Policy', value: workerPolicy }, { key: 'Cache-Control', value: 'no-cache' }] },
      { source: '/pyodide/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};
export default config;
