import mongoose from 'mongoose';
import { env } from '../env';
import { retryEmails } from '../lib/email';
import { applyRetention } from '../services/accounts';
import { reconcile } from '../services/purchases';
// For a scheduled job when the API scales to zero and its timers do not run.
await mongoose.connect(env.MONGODB_URI);
console.log({ payments: await reconcile(), retention: await applyRetention() });
await retryEmails();
await mongoose.disconnect();
