import type { Types } from 'mongoose';
import { brand, formatDate, formatNaira } from '@aen/shared';
import { emailOff, env } from '../env';
import { EmailMessage } from '../models';
import { log } from './log';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
interface Mail { subject: string; heading: string; body: string[]; action?: { label: string; path: string }; foot?: string }
const link = (path: string) => `${env.WEB_ORIGIN}${path}`;

export const templates = {
  welcome: (d: { name: string }): Mail => ({ subject: `Welcome to ${brand.name}`, heading: `Welcome, ${d.name}`, body: ['Your parent account is ready.', 'Next, create a profile for your child. The first three lessons are free, so you can both see how it works before paying for anything.'], action: { label: 'Create a child profile', path: '/parent/children' } }),
  verifyEmail: (d: { name: string; token: string }): Mail => ({ subject: 'Confirm your email address', heading: `Hello ${d.name}`, body: ['Please confirm this email address so you can add a child and make purchases.', 'The link works for 24 hours.'], action: { label: 'Confirm my email', path: `/verify-email?token=${d.token}` }, foot: 'If you did not create this account, you can ignore this email.' }),
  resetPassword: (d: { name: string; token: string }): Mail => ({ subject: 'Reset your password', heading: `Hello ${d.name}`, body: ['We received a request to reset your password. The link works for one hour and can be used once.'], action: { label: 'Choose a new password', path: `/reset-password?token=${d.token}` }, foot: 'If this was not you, ignore this email. Your password has not changed.' }),
  purchaseConfirmed: (d: { name: string; product: string; amountKobo: number; reference: string; paidAt: Date; learners: number }): Mail => ({ subject: `Receipt: ${d.product}`, heading: 'Payment received. Thank you.', body: [`Package: ${d.product}`, `Amount: ${formatNaira(d.amountKobo)} (NGN)`, `Date: ${formatDate(d.paidAt)}`, `Reference: ${d.reference}`, `This gives full course access to ${d.learners} learner${d.learners === 1 ? '' : 's'}. There is no monthly charge.`], action: { label: 'Go to my dashboard', path: '/parent/dashboard' } }),
  paymentFailed: (d: { name: string; product: string; reference: string }): Mail => ({ subject: 'Your payment did not go through', heading: `Hello ${d.name}`, body: [`Your payment for ${d.product} was not completed (reference ${d.reference}).`, 'If your bank shows a debit, it is usually reversed automatically. Reply with the reference if you need help.'], action: { label: 'Try again', path: '/pricing' } }),
  refundProcessed: (d: { name: string; product: string; amountKobo: number; reference: string }): Mail => ({ subject: 'Your refund is on its way', heading: `Hello ${d.name}`, body: [`We have refunded ${formatNaira(d.amountKobo)} for ${d.product} (reference ${d.reference}).`, 'Banks can take several working days to show it. Course access from this purchase has ended.'] }),
  ebooks: (d: { name: string; titles: string[] }): Mail => ({ subject: 'Your four ebooks are ready', heading: `Your ebooks, ${d.name}`, body: ['These come with your purchase:', ...d.titles.map((t) => `• ${t}`), 'Download them from your dashboard as often as you like.'], action: { label: 'Open my ebooks', path: '/parent/purchases' } }),
  childActivated: (d: { name: string; child: string; username: string; full: boolean }): Mail => ({ subject: `${d.child}’s profile is ready`, heading: `${d.child} can start learning`, body: [`Explorer name: ${d.username}`, 'Your child signs in with this name and the PIN you chose. We never send the PIN by email.', d.full ? 'Full course access is on.' : 'The free lessons are open. You can add the full course at any time.', 'You gave permission for this profile. You can review or withdraw it whenever you want in Settings.'], action: { label: 'Manage profiles', path: '/parent/children' } }),
  consentWithdrawn: (d: { name: string; child: string; purgeAfter: Date }): Mail => ({ subject: `Permission withdrawn for ${d.child}`, heading: 'Permission withdrawn', body: [`${d.child} can no longer sign in.`, `Learning records and projects will be deleted on ${formatDate(d.purgeAfter)}. You can give permission again before then to keep them.`], action: { label: 'Review', path: '/parent/settings' } }),
  courseComplete: (d: { name: string; child: string; title: string }): Mail => ({ subject: `${d.child} finished ${d.title}`, heading: `${d.child} finished ${d.title}`, body: ['Every lesson, quiz and the level project are complete.', 'A good question for dinner tonight: which part would you explain to a friend, and how?'], action: { label: 'See the progress', path: '/parent/progress' } }),
  certificateIssued: (d: { name: string; child: string; title: string; code: string }): Mail => ({ subject: `Certificate for ${d.child}: ${d.title}`, heading: `${d.child} earned a certificate`, body: [`${d.title}`, `Certificate number: ${d.code}`], action: { label: 'View and print', path: `/certificate/${d.code}` } }),
  supportReceived: (d: { name: string; reference: string }): Mail => ({ subject: `We received your message (${d.reference})`, heading: `Thank you, ${d.name}`, body: [`Your reference is ${d.reference}.`, 'A person will read your message and reply by email. This is not an emergency service.'] }),
  securityNotice: (d: { name: string; event: string }): Mail => ({ subject: 'Security notice for your account', heading: `Hello ${d.name}`, body: [d.event, 'If this was not you, reset your password now and contact us.'], action: { label: 'Reset my password', path: '/forgot-password' } }),
} as const;
type Templates = typeof templates;

export function render(m: Mail) {
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#eef2fc;font-family:Verdana,Arial,sans-serif;color:#1b2559"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:12px" cellpadding="0" cellspacing="0"><tr><td style="background:#1b2559;color:#ffb31a;padding:18px 28px;font-size:20px;font-weight:bold;border-radius:12px 12px 0 0">${esc(brand.name)}</td></tr><tr><td style="padding:28px"><h1 style="font-size:22px;margin:0 0 16px">${esc(m.heading)}</h1>${m.body.map((p) => `<p style="font-size:16px;line-height:1.6;margin:0 0 12px">${esc(p)}</p>`).join('')}${m.action ? `<p style="margin:24px 0"><a href="${esc(link(m.action.path))}" style="background:#1b2559;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">${esc(m.action.label)}</a></p><p style="font-size:13px;color:#56608f;word-break:break-all">${esc(link(m.action.path))}</p>` : ''}${m.foot ? `<p style="font-size:13px;color:#56608f">${esc(m.foot)}</p>` : ''}</td></tr></table><p style="font-size:12px;color:#56608f">${esc(brand.name)} · ${esc(brand.supportEmail)}</p></td></tr></table></body></html>`;
  const text = [m.heading, ...m.body, m.action ? `${m.action.label}: ${link(m.action.path)}` : '', m.foot ?? '', brand.name].filter(Boolean).join('\n\n');
  return { subject: m.subject, html, text };
}

/** Records the message first, then tries to send. A dedupeKey makes repeats harmless. */
export async function sendEmail<K extends keyof Templates>(to: string, template: K, data: Parameters<Templates[K]>[0], o: { userId?: Types.ObjectId; dedupeKey?: string } = {}) {
  // Nothing is kept either: messages can hold sign-in links.
  if (emailOff()) return;
  const r = render((templates[template] as (d: unknown) => Mail)(data));
  try {
    const m = await EmailMessage.create({ to, template, ...r, ...o });
    await deliver(m._id).catch((err: unknown) => log.warn({ err }, 'email will be retried'));
  } catch (e) { if ((e as { code?: number }).code !== 11000) throw e; }
}

async function deliver(id: Types.ObjectId) {
  const now = new Date();
  // Claiming the message stops two workers sending it twice.
  const m = await EmailMessage.findOneAndUpdate({ _id: id, status: { $in: ['queued', 'sending'] }, nextAttemptAt: { $lte: now } }, { status: 'sending', $inc: { attempts: 1 }, nextAttemptAt: new Date(now.getTime() + 120_000) }, { returnDocument: 'after' });
  if (!m) return;
  try {
    let providerId = 'outbox';
    if (env.EMAIL_PROVIDER === 'resend') {
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': String(m._id) }, body: JSON.stringify({ from: env.EMAIL_FROM, to: m.to, subject: m.subject, html: m.html, text: m.text }), signal: AbortSignal.timeout(10_000) });
      if (!r.ok) throw new Error(`Email provider returned ${r.status}`);
      providerId = ((await r.json()) as { id: string }).id;
      // Bodies can hold sign-in links, so they are not kept once sent.
      m.set({ html: undefined, text: undefined });
    }
    m.set({ status: 'sent', sentAt: new Date(), providerId, error: undefined });
  } catch (e) {
    m.set({ status: m.attempts >= 6 ? 'failed' : 'queued', error: (e as Error).message, nextAttemptAt: new Date(Date.now() + 60_000 * 2 ** m.attempts) });
  }
  await m.save();
}
export async function retryEmails() {
  if (emailOff()) return;
  const due = await EmailMessage.find({ status: { $in: ['queued', 'sending'] }, nextAttemptAt: { $lte: new Date() } }).limit(20).select('_id');
  for (const m of due) await deliver(m._id);
}
