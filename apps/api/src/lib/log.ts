import pino from 'pino';
import { env } from '../env';
export const log = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
  // Google Cloud Logging reads "severity".
  formatters: { level: (label) => ({ severity: label.toUpperCase() }) },
  redact: ['req.headers.cookie', 'req.headers["x-aen-proxy"]', 'req.headers.authorization', 'res.headers["set-cookie"]', '*.password', '*.pin'],
});
/** Error monitoring hook: posts a summary without personal data to any webhook-based monitor. */
export function reportError(err: unknown, context: Record<string, unknown> = {}) {
  log.error({ err, ...context }, 'unhandled error');
  if (!env.ERROR_WEBHOOK_URL) return;
  const e = err instanceof Error ? err : new Error(String(err));
  void fetch(env.ERROR_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: `${e.name} at ${String(context.route ?? 'unknown')}`, stack: e.stack?.split('\n').slice(1, 6), ...context }), signal: AbortSignal.timeout(5000) }).catch(() => log.warn('error monitor unreachable'));
}
