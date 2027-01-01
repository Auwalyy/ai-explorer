import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { clearDemo, seedDemo } from '../demo/seed-demo';
import { DEMO_DOMAIN, DEMO_PIN } from '../demo/logins';
import { env } from '../env';
import { explorerName } from '../lib/crypto';
// Puts the made-up families in the live database, with private logins that are kept only on this computer.
//   npm run seed:live             load them, or put them back to how they started
//   npm run seed:live -- --remove take them out again
const LIVE = 'explorerkids';
const file = fileURLToPath(new URL('../../../../.data/live-test-logins.json', import.meta.url));
await mongoose.connect(env.MONGODB_URI, { dbName: LIVE, compressors: ['zlib'] });
if (process.argv.includes('--remove')) { await clearDemo(); console.log(`Test families removed from ${LIVE}.`); }
else {
  if (!existsSync(file)) {
    let pin = DEMO_PIN; while (pin === DEMO_PIN) pin = String(randomInt(100_000, 1_000_000));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify({ password: [explorerName(), explorerName()].join('-'), pin }, null, 2), { mode: 0o600 });
  }
  const logins = JSON.parse(readFileSync(file, 'utf8')) as { password: string; pin: string };
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
  console.log(`Test families ready in ${LIVE}`, await seedDemo({ ...logins, live: true }));
  console.log(`Accounts end in ${DEMO_DOMAIN}. The password and PIN are in ${file}`);
}
await mongoose.disconnect();
