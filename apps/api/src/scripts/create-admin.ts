import mongoose from 'mongoose';
import { emailSchema, passwordSchema, STAFF_ROLES, type StaffRole } from '@aen/shared';
import { env } from '../env';
import { hashPassword } from '../lib/crypto';
import { User } from '../models';
// ADMIN_PASSWORD='...' npm run admin:create -- "Full Name" email [role]
const [name, rawEmail, role = 'super_admin'] = process.argv.slice(2);
const password = process.env.ADMIN_PASSWORD;
if (!name || !rawEmail || !password || !STAFF_ROLES.includes(role as StaffRole)) { console.error('Usage: ADMIN_PASSWORD=... npm run admin:create -- "Full Name" email [' + STAFF_ROLES.join('|') + ']'); process.exit(1); }
const email = emailSchema.parse(rawEmail);
await mongoose.connect(env.MONGODB_URI);
if (await User.exists({ email })) { console.error('That email address already has an account.'); process.exit(1); }
await User.create({ name, email, role: role as StaffRole, passwordHash: await hashPassword(passwordSchema.parse(password)), emailVerifiedAt: new Date() });
console.log(`Created ${role}: ${email}`);
await mongoose.disconnect();
