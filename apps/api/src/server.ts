import mongoose from 'mongoose';
import { createApp } from './app';
import { hasPublicLogin } from './demo/logins';
import { env } from './env';
import { retryEmails } from './lib/email';
import { log, reportError } from './lib/log';
import { applyRetention } from './services/accounts';
import { reconcile } from './services/purchases';

await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
// The demo password is published, so it must never open anything on the live service.
if (env.NODE_ENV === 'production' && (await hasPublicLogin())) { log.fatal('this database holds demo accounts with the published password; remove them, or reload them with npm run seed:live'); process.exit(1); }
if (env.EMAIL_PROVIDER === 'off') log.warn('email is off: addresses are not confirmed, and no receipts or password links are sent');
const server = createApp().listen(env.PORT, (e?: Error) => {
  // Express reports a failed start here too. Exit, so nobody mistakes another program on this port for the API.
  if (e) { log.fatal({ err: e, port: env.PORT }, 'api could not start'); process.exit(1); }
  log.info({ port: env.PORT }, 'api ready');
});

/** Each job is idempotent, so running on several instances is safe. */
const every = (ms: number, name: string, job: () => Promise<unknown>) => setInterval(() => void job().catch((e: unknown) => reportError(e, { route: `job:${name}` })), ms).unref();
every(60_000, 'emails', retryEmails);
every(10 * 60_000, 'reconcile', reconcile);
every(6 * 3_600_000, 'retention', applyRetention);

const stop = () => { server.close(() => void mongoose.disconnect().then(() => process.exit(0))); setTimeout(() => process.exit(1), 9000).unref(); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
process.on('unhandledRejection', (e) => reportError(e, { route: 'unhandledRejection' }));
