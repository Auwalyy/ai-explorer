import mongoose from 'mongoose';
import { DEMO_DOMAIN, DEMO_PASSWORD, DEMO_PIN } from '../demo/logins';
import { seedDemo } from '../demo/seed-demo';
import { env } from '../env';
// Development only. Running it again puts the demo families back to how they started.
if (env.NODE_ENV === 'production') { console.error('Demo data is for development only.'); process.exit(1); }
await mongoose.connect(env.MONGODB_URI, { compressors: ['zlib'] });
await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
console.log('Demo data ready', await seedDemo());
console.log(`Parent: parent${DEMO_DOMAIN}   Staff: super${DEMO_DOMAIN}   Password for both: ${DEMO_PASSWORD}`);
console.log(`Explorers: bright-drum-1001 (Musa), bright-kite-1002 (Zainab), bright-rocket-1003 (Kamsi)   PIN: ${DEMO_PIN}`);
await mongoose.disconnect();
