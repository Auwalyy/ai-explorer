import { verifyPassword } from '../lib/crypto';
import { Child, User } from '../models';

export const DEMO_DOMAIN = '@demo.example';
/** Published in the README, so these two must never open anything on the live service. */
export const DEMO_PASSWORD = 'harmattan-lamp-77';
export const DEMO_PIN = '482913';
export const demoEmails = { $regex: `${DEMO_DOMAIN.replace('.', '\\.')}$` };

/** True when a demo account can be opened with the published password or PIN. */
export async function hasPublicLogin() {
  const users = await User.find({ email: demoEmails }).select('+passwordHash').lean();
  if (!users.length) return false;
  const kids = await Child.find({ parentId: { $in: users.map((u) => u._id) } }).select('+pinHash').lean();
  // Demo accounts share one hash, so this is normally two checks.
  for (const h of new Set(users.map((u) => u.passwordHash))) if (await verifyPassword(h, DEMO_PASSWORD)) return true;
  for (const h of new Set(kids.map((k) => k.pinHash))) if (await verifyPassword(h, DEMO_PIN)) return true;
  return false;
}
