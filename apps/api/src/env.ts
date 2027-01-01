import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

// Automatic tests never read .env, so they cannot reach a real database or service.
if (process.env.NODE_ENV !== 'test' && process.env.EPHEMERAL_DB !== 'true') for (const f of ['.env', '../../.env']) { const p = resolve(process.cwd(), f); if (existsSync(p)) { process.loadEnvFile(p); break; } }

const flag = z.enum(['true', 'false']).default('false').transform((v) => v === 'true');
const opt = z.string().optional().transform((v) => v || undefined);
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4100),
  MONGODB_URI: z.string().default('mongodb://127.0.0.1:27018/ai-explorer'),
  WEB_ORIGIN: z.url().default('http://localhost:3000').transform((v) => new URL(v).origin), // browsers send it without a slash at the end
  /** Mixed into stored token and IP hashes. */
  SESSION_SECRET: z.string().default('dev-only-secret-change-me-please-0000'),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),
  /** Shared with the website. When set, the API answers only requests that came through it. */
  PROXY_SECRET: opt,
  LOG_LEVEL: z.string().default('info'),
  EMAIL_PROVIDER: z.enum(['resend', 'outbox', 'off']).default('outbox'),
  RESEND_API_KEY: opt,
  EMAIL_FROM: z.string().default('ExplorerKids <hello@example.com>'),
  PAYMENTS_PRIMARY: z.enum(['paystack', 'flutterwave', 'sandbox']).default('paystack'),
  PAYMENTS_SANDBOX: flag,
  PAYSTACK_SECRET_KEY: opt,
  FLUTTERWAVE_SECRET_KEY: opt,
  FLUTTERWAVE_WEBHOOK_HASH: opt,
  STORAGE_PROVIDER: z.enum(['local', 's3', 'off']).default('local'),
  STORAGE_LOCAL_DIR: z.string().default('.data/uploads'),
  S3_ENDPOINT: opt, S3_BUCKET: opt, S3_REGION: z.string().default('auto'), S3_ACCESS_KEY_ID: opt, S3_SECRET_ACCESS_KEY: opt,
  ERROR_WEBHOOK_URL: opt,
});

export type Env = z.infer<typeof schema>;
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const e = schema.parse(source);
  const bad: string[] = [];
  if (e.EMAIL_PROVIDER === 'resend' && !e.RESEND_API_KEY) bad.push('RESEND_API_KEY is required when EMAIL_PROVIDER=resend');
  if (e.STORAGE_PROVIDER === 's3' && !(e.S3_ENDPOINT && e.S3_BUCKET && e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY)) bad.push('S3_* values are required when STORAGE_PROVIDER=s3');
  if (e.FLUTTERWAVE_SECRET_KEY && !e.FLUTTERWAVE_WEBHOOK_HASH) bad.push('FLUTTERWAVE_WEBHOOK_HASH is required with FLUTTERWAVE_SECRET_KEY');
  if (e.NODE_ENV === 'production') {
    if (e.SESSION_SECRET.length < 32 || e.SESSION_SECRET.startsWith('dev-only')) bad.push('SESSION_SECRET must be a random value of 32+ characters');
    if (e.PAYMENTS_SANDBOX || e.PAYMENTS_PRIMARY === 'sandbox') bad.push('Sandbox payments cannot be enabled in production');
    if (!e.WEB_ORIGIN.startsWith('https://')) bad.push('WEB_ORIGIN must use https');
    if (e.EMAIL_PROVIDER === 'outbox') bad.push('EMAIL_PROVIDER must be resend or off (outbox keeps sign-in links readable in the database)');
    if (e.STORAGE_PROVIDER === 'local') bad.push('STORAGE_PROVIDER must be s3 or off (local disk is not durable)');
    if (e.PROXY_SECRET && e.PROXY_SECRET.length < 32) bad.push('PROXY_SECRET must be a random value of 32+ characters');
    if (source.RENDER && !e.PROXY_SECRET) bad.push('PROXY_SECRET is required on Render, because the API has a public address');
    if (!source.MONGODB_URI) bad.push('MONGODB_URI is required');
  }
  if (bad.length) throw new Error(`Invalid environment:\n- ${bad.join('\n- ')}`);
  return e;
}
export const env = parseEnv(process.env);
/** With email off nobody can receive a link, so parents are not asked to confirm their address. */
export const emailOff = () => env.EMAIL_PROVIDER === 'off';
export const isProd = env.NODE_ENV === 'production';
