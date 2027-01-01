import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { pinoHttp } from 'pino-http';
import { env, isProd } from './env';
import { ApiError, csrf, errorHandler, guardBody, onlyFromWebsite } from './lib/http';
import { log } from './lib/log';
import { loadSession } from './lib/session';
import { admin } from './routes/admin';
import { auth } from './routes/auth';
import { learn } from './routes/learn';
import { parent } from './routes/parent';
import { dev, pub, webhooks } from './routes/public';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('query parser', 'simple');
  app.use(pinoHttp({ logger: log, autoLogging: { ignore: (r) => r.url?.startsWith('/health') ?? false }, serializers: { req: (r: { method: string; url: string; id: unknown }) => ({ id: r.id, method: r.method, path: r.url.split('?')[0] }), res: (r: { statusCode: number }) => ({ status: r.statusCode }) } }));
  app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }, hsts: isProd ? { maxAge: 63_072_000, includeSubDomains: true } : false }));
  app.get('/health/live', (_req, res) => { res.json({ status: 'ok' }); });
  app.get('/health/ready', (_req, res) => { const ok = mongoose.connection.readyState === 1; res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'database unavailable' }); });

  const v1 = express.Router();
  v1.use(onlyFromWebsite);
  v1.use('/webhooks', webhooks);
  v1.use((_req, res, next) => { res.set('cache-control', 'no-store'); next(); });
  v1.use(express.json({ limit: '300kb' }), cookieParser(), guardBody, csrf, loadSession);
  v1.use('/auth', auth);
  v1.use('/parent', parent);
  v1.use('/learn', learn);
  v1.use('/admin', admin);
  if (!isProd) v1.use('/dev', dev);
  v1.use(pub);
  // No CORS headers are sent, so other origins cannot read responses.
  app.use('/api/v1', v1);
  app.use(() => { throw new ApiError(404, 'not_found', 'That address does not exist.'); });
  app.use(errorHandler);
  return app;
}
