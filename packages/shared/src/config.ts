/** Everything brand-specific lives here and can be overridden by environment. */
const env = (k: string): string | undefined => (typeof process === 'undefined' ? undefined : process.env[k]);
export const brand = {
  name: env('NEXT_PUBLIC_BRAND_NAME') || env('BRAND_NAME') || 'Fitila',
  tagline: 'Light up what’s inside AI.',
  mascot: 'Tila',
  supportEmail: env('NEXT_PUBLIC_SUPPORT_EMAIL') || env('SUPPORT_EMAIL') || 'support@example.com',
};
export const locale = { currency: 'NGN', timeZone: 'Africa/Lagos', language: 'en-NG' } as const;

/** Money is stored in kobo, as whole numbers. */
export const formatNaira = (kobo: number) =>
  '₦' + new Intl.NumberFormat('en-NG', { minimumFractionDigits: kobo % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(kobo / 100);
/** DD/MM/YYYY in Lagos time. */
export const formatDate = (d: string | number | Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: locale.timeZone, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(d));
export const formatDateTime = (d: string | number | Date) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: locale.timeZone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(d));

export const CONSENT_VERSION = '2027-01-v1';
export const CONSENT_SCOPES = ['learning-account', 'progress-records', 'project-storage'] as const;
export type ConsentScope = (typeof CONSENT_SCOPES)[number];

export const STAFF_ROLES = ['super_admin', 'curriculum_admin', 'support_admin', 'finance_admin'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export const PERMISSIONS = [
  'content:read', 'content:write', 'media:write', 'parents:read', 'parents:write', 'students:read', 'students:write',
  'products:write', 'payments:read', 'payments:refund', 'coupons:write', 'ebooks:write', 'certificates:read', 'certificates:revoke',
  'support:read', 'support:write', 'analytics:read', 'reports:export', 'settings:write', 'audit:read', 'staff:write',
] as const;
export type Permission = (typeof PERMISSIONS)[number];
export const ROLE_PERMISSIONS: Record<StaffRole, readonly Permission[]> = {
  super_admin: PERMISSIONS,
  curriculum_admin: ['content:read', 'content:write', 'media:write', 'ebooks:write', 'certificates:read', 'analytics:read'],
  support_admin: ['content:read', 'parents:read', 'parents:write', 'students:read', 'students:write', 'certificates:read', 'support:read', 'support:write'],
  finance_admin: ['parents:read', 'payments:read', 'payments:refund', 'products:write', 'coupons:write', 'analytics:read', 'reports:export'],
};
export const can = (role: string | undefined, p: Permission) => !!role && Object.hasOwn(ROLE_PERMISSIONS, role) && ROLE_PERMISSIONS[role as StaffRole].includes(p);

/** Built-in original illustrations, used as image sources in lessons ("art:market"). */
export const ART_KEYS = [
  'lamp-wave', 'market', 'robot-sorter', 'classroom', 'pattern-cloth', 'neural-lamps', 'data-table', 'farm',
  'weather', 'keke', 'radio', 'map', 'shield', 'storybook', 'code-screen', 'agent-desk',
] as const;
export type ArtKey = (typeof ART_KEYS)[number];
export const AVATARS = ['lamp', 'drum', 'kite', 'tortoise', 'weaver-bird', 'baobab', 'rocket', 'fish'] as const;
export type Avatar = (typeof AVATARS)[number];
export const AGE_BANDS = ['9–10', '10–11', '11–13', '12–14'] as const;
