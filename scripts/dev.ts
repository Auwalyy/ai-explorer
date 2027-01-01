/** One command for local work: database, seed, API and web. Data is kept in .data/db. Busy ports are skipped. */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

// A temporary test database never reads local settings, so tests cannot touch real services.
if (process.env.EPHEMERAL_DB !== 'true' && existsSync('.env')) process.loadEnvFile('.env');

const free = (port: number) => new Promise<boolean>((r) => { const s = createServer().once('error', () => r(false)).once('listening', () => s.close(() => r(true))).listen(port); });
const pick = async (from: number) => { for (let p = from; p < from + 50; p++) if (await free(p)) return p; throw new Error(`No free port near ${from}`); };

const webPort = Number(process.env.WEB_PORT) || (await pick(3000)), apiPort = Number(process.env.API_PORT) || (await pick(4100));
const env: NodeJS.ProcessEnv = { ...process.env, WEB_ORIGIN: `http://localhost:${webPort}`, API_INTERNAL_URL: `http://127.0.0.1:${apiPort}`, NEXT_PUBLIC_SITE_URL: `http://localhost:${webPort}` };
env.PAYMENTS_SANDBOX ??= 'true';
env.PAYMENTS_PRIMARY ??= env.PAYSTACK_SECRET_KEY ? 'paystack' : 'sandbox';
let mongo: MongoMemoryServer | undefined;
if (!env.MONGODB_URI) {
  // EPHEMERAL_DB gives end-to-end tests a clean database that disappears afterwards.
  const temporary = env.EPHEMERAL_DB === 'true', port = await pick(temporary ? 27118 : 27018);
  const dbPath = resolve('.data/db');
  if (!temporary) mkdirSync(dbPath, { recursive: true });
  mongo = await MongoMemoryServer.create({ instance: { port, storageEngine: 'wiredTiger', dbName: 'ai-explorer', ...(temporary ? {} : { dbPath }) } });
  env.MONGODB_URI = `mongodb://127.0.0.1:${port}/ai-explorer`;
  // The end-to-end tests reset the rate limits here. Written only for a temporary database.
  if (temporary) { mkdirSync('.data', { recursive: true }); writeFileSync('.data/e2e-db', env.MONGODB_URI); }
}
const run = (args: string[], more: Record<string, string> = {}) => spawn('npm', args, { env: { ...env, ...more }, stdio: 'inherit', shell: true });
const done = (p: ChildProcess) => new Promise<number>((r) => p.on('exit', (c) => r(c ?? 1)));
if ((await done(run(['run', 'seed']))) !== 0) { await mongo?.stop({ doCleanup: false }); process.exit(1); }
// A staff account for end-to-end tests, in the temporary database only.
if (env.EPHEMERAL_DB === 'true' && env.E2E_ADMIN_PASSWORD) await done(run(['run', 'admin:create', '--', 'TestAdmin', 'admin@example.com', 'super_admin'], { ADMIN_PASSWORD: env.E2E_ADMIN_PASSWORD }));
const web = env.WEB_MODE === 'start' ? 'start' : 'dev';
const procs = [run(['run', 'dev', '-w', '@aen/api'], { PORT: String(apiPort) }), run(['run', web, '-w', '@aen/web'], { PORT: String(webPort) })];
console.log(`\nWeb  http://localhost:${webPort}\nAPI  http://127.0.0.1:${apiPort}\nDB   ${env.MONGODB_URI}\n`);
const stop = async () => { for (const p of procs) if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/t', '/f']); else p.kill(); await mongo?.stop({ doCleanup: env.EPHEMERAL_DB === 'true' }); process.exit(0); };
process.on('SIGINT', () => void stop()); process.on('SIGTERM', () => void stop());
