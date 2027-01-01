import { z } from 'zod';
import { AGE_BANDS, AVATARS, CONSENT_SCOPES, CONSENT_VERSION } from './config';
import { LEVEL_SLUGS } from './lesson';

/** Accepts 0803..., 234803..., +234 803 ... and returns +234XXXXXXXXXX. */
export function normaliseNigerianPhone(raw: string): string | null {
  const d = raw.replace(/[\s().-]/g, '');
  const m = /^(?:\+?234|0)([789][01]\d{8})$/.exec(d);
  return m ? `+234${m[1]}` : null;
}
export const phoneSchema = z.string().trim().transform((v, ctx) => {
  const n = normaliseNigerianPhone(v);
  if (!n) { ctx.addIssue({ code: 'custom', message: 'Enter a Nigerian mobile number, for example 0803 123 4567' }); return z.NEVER; }
  return n;
});
export const emailSchema = z.string().trim().toLowerCase().max(200).pipe(z.email('Enter a valid email address'));
const COMMON = ['password', '12345678', 'qwerty', 'letmein', 'nigeria', 'iloveyou', 'abc123'];
export const passwordSchema = z.string().min(10, 'Use at least 10 characters').max(128)
  .refine((p) => !COMMON.some((c) => p.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(c) && p.length < 16), 'That password is too easy to guess');
const personName = z.string().trim().min(2, 'Enter your name').max(80).regex(/^[^<>{}$]+$/, 'Remove any symbols');

export const registerSchema = z.object({
  name: personName, email: emailSchema, phone: z.union([z.literal(''), phoneSchema]).optional(), password: passwordSchema,
  isAdult: z.literal(true, { error: 'You must be a parent or legal guardian aged 18 or over' }),
  acceptTerms: z.literal(true, { error: 'Please accept the terms and privacy notice' }),
  marketingOptIn: z.boolean().default(false),
});
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password').max(128) });
export const forgotSchema = z.object({ email: emailSchema });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password: passwordSchema });
export const learnerLoginSchema = z.object({ username: z.string().trim().toLowerCase().min(3, 'Enter your explorer name').max(60), pin: z.string().regex(/^\d{6}$/, 'Your PIN has 6 numbers') });
export const profileSchema = z.object({ name: personName, phone: z.union([z.literal(''), phoneSchema]), marketingOptIn: z.boolean() });
export const changePasswordSchema = z.object({ current: z.string().min(1).max(128), password: passwordSchema });

const displayName = z.string().trim().min(2, 'Use at least 2 letters').max(24).regex(/^[\p{L}\p{M}\p{N} '’-]+$/u, 'Use letters, numbers and spaces only')
  .refine((v) => !/\d{5,}/.test(v), 'Do not use phone numbers');
export const childFields = z.object({
  displayName, ageBand: z.enum(AGE_BANDS), avatar: z.enum(AVATARS), levelSlug: z.enum(LEVEL_SLUGS),
  pin: z.string().regex(/^\d{6}$/, 'Choose 6 numbers').refine((p) => !/^(\d)\1+$/.test(p) && p !== '123456' && p !== '654321', 'Choose a PIN that is harder to guess'),
  preferences: z.object({ openNavigation: z.boolean().default(false), readAloud: z.boolean().default(false), reduceMotion: z.boolean().default(false), language: z.enum(['en', 'ha']).default('en') })
    .default({ openNavigation: false, readAloud: false, reduceMotion: false, language: 'en' }),
});
/** Consent is a separate, deliberate act: legal name, relationship, each scope, and the account password again. */
export const consentSchema = z.object({
  version: z.literal(CONSENT_VERSION), signedName: personName, relationship: z.enum(['parent', 'legal-guardian']),
  scopes: z.array(z.enum(CONSENT_SCOPES)).refine((s) => CONSENT_SCOPES.every((x) => s.includes(x)), 'Each permission is needed before a child can start'),
  password: z.string().min(1, 'Enter your password to sign').max(128),
});
export const createChildSchema = childFields.extend({ consent: consentSchema });
export const updateChildSchema = childFields.partial();

export const contactSchema = z.object({
  name: personName, email: emailSchema, topic: z.enum(['general', 'account', 'payment', 'school', 'privacy', 'technical']),
  message: z.string().trim().min(10, 'Tell us a little more').max(4000), website: z.string().max(0).optional(),
  organisation: z.string().trim().max(120).optional(), learners: z.coerce.number().int().min(1).max(100_000).optional(),
});
export const checkoutSchema = z.object({ productSlug: z.string().min(1).max(60), coupon: z.string().trim().toUpperCase().max(40).optional(), provider: z.enum(['paystack', 'flutterwave', 'sandbox']).optional() });
export type RegisterInput = z.input<typeof registerSchema>;
export type ChildInput = z.input<typeof createChildSchema>;
