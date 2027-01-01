import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { hash as argonHash, verify as argonVerify } from '@node-rs/argon2';
import { env } from '../env';

export const newToken = () => randomBytes(32).toString('base64url');
/** Keyed hash, so a leaked database does not reveal usable tokens or addresses. */
export const hash = (v: string) => createHmac('sha256', env.SESSION_SECRET).update(v).digest('hex');
export const safeEqual = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

// Argon2id, OWASP baseline: 19 MiB, 2 passes.
const params = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };
export const hashPassword = (p: string) => argonHash(p, params);
export const verifyPassword = (h: string, p: string) => argonVerify(h, p).catch(() => false);
let decoy: Promise<string> | undefined;
/** Spends the same time as a real check, so response time does not reveal which accounts exist. */
export const burnPasswordCheck = async (p: string) => { await verifyPassword(await (decoy ??= hashPassword(newToken())), p); };

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const code = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const A = ['bright', 'swift', 'kind', 'clever', 'brave', 'sunny', 'steady', 'happy', 'bold', 'gentle', 'quick', 'golden'];
const B = ['kite', 'drum', 'baobab', 'weaver', 'tortoise', 'river', 'lantern', 'mango', 'falcon', 'pebble', 'canoe', 'comet'];
export const explorerName = () => `${A[randomInt(A.length)]}-${B[randomInt(B.length)]}-${randomInt(1000, 10000)}`;
