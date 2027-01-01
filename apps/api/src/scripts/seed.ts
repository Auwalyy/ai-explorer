import mongoose from 'mongoose';
import { env } from '../env';
import { seed } from '../services/seed';
// --force also replaces content edited in the admin area.
await mongoose.connect(env.MONGODB_URI);
console.log('Seeded', await seed(process.argv.includes('--force')));
await mongoose.disconnect();
