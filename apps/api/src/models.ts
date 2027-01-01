import mongoose, { Schema, type InferSchemaType, type HydratedDocument } from 'mongoose';
import { LEVEL_SLUGS, PROJECT_SLUGS, STAFF_ROLES, type Block, type Lesson as LessonT, type Quiz as QuizT } from '@aen/shared';

const oid = Schema.Types.ObjectId;
const opts = { timestamps: true, minimize: false } as const;
const ref = (r: string) => ({ type: oid, ref: r, required: true }) as const;

const userSchema = new Schema({
  email: { type: String, required: true, unique: true }, name: { type: String, required: true }, phone: { type: String, default: '' },
  passwordHash: { type: String, required: true }, role: { type: String, enum: ['parent', ...STAFF_ROLES], default: 'parent', index: true },
  status: { type: String, enum: ['active', 'suspended', 'deleted'], default: 'active' }, emailVerifiedAt: Date, marketingOptInAt: Date,
  termsAcceptedAt: Date, failedLogins: { type: Number, default: 0 }, lockedUntil: Date, lastLoginAt: Date,
}, opts);
userSchema.index({ createdAt: -1 });

const sessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true }, prevHash: { type: String, index: true }, prevValidUntil: Date,
  kind: { type: String, enum: ['user', 'learner'], required: true }, userId: { ...ref('User'), index: true }, childId: { type: oid, index: true },
  expiresAt: { type: Date, required: true, expires: 0 }, rotatedAt: { type: Date, required: true },
}, opts);

const tokenSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true }, userId: { ...ref('User'), index: true },
  purpose: { type: String, enum: ['verify-email', 'reset-password'], required: true }, expiresAt: { type: Date, required: true, expires: 0 },
}, opts);

const childSchema = new Schema({
  parentId: { ...ref('User'), index: true }, displayName: { type: String, required: true }, ageBand: { type: String, required: true }, avatar: { type: String, required: true },
  levelSlug: { type: String, enum: LEVEL_SLUGS, required: true }, username: { type: String, required: true, unique: true }, pinHash: { type: String, required: true },
  preferences: { openNavigation: { type: Boolean, default: false }, readAloud: { type: Boolean, default: false }, reduceMotion: { type: Boolean, default: false }, language: { type: String, default: 'en' } },
  status: { type: String, enum: ['active', 'paused', 'consent-withdrawn'], default: 'active' }, entitlementId: { type: oid, ref: 'Entitlement', default: null, index: true },
  failedPins: { type: Number, default: 0 }, lockedUntil: Date, lastActiveAt: Date, purgeAfter: Date,
}, opts);

const consentSchema = new Schema({
  parentId: { ...ref('User'), index: true }, childId: { ...ref('Child'), index: true }, version: { type: String, required: true }, scopes: { type: [String], required: true },
  signedName: { type: String, required: true }, relationship: { type: String, required: true }, method: { type: String, required: true },
  ipHash: String, grantedAt: { type: Date, required: true }, withdrawnAt: Date,
}, opts);

const productSchema = new Schema({
  slug: { type: String, required: true, unique: true }, name: { type: String, required: true }, description: { type: String, default: '' }, kind: { type: String, enum: ['individual', 'family', 'school'], required: true },
  priceKobo: { type: Number, required: true, min: 0 }, learnerCount: { type: Number, required: true, min: 1 }, features: { type: [String], default: [] }, highlight: { type: Boolean, default: false },
  active: { type: Boolean, default: true }, quoteOnly: { type: Boolean, default: false }, sort: { type: Number, default: 0 }, editedInAdmin: { type: Boolean, default: false },
}, opts);

const couponSchema = new Schema({
  code: { type: String, required: true, unique: true }, type: { type: String, enum: ['percent', 'fixed'], required: true }, value: { type: Number, required: true, min: 1 },
  maxUses: { type: Number, default: null }, usedCount: { type: Number, default: 0 }, expiresAt: { type: Date, default: null }, active: { type: Boolean, default: true }, productSlugs: { type: [String], default: [] },
}, opts);

const paymentSchema = new Schema({
  reference: { type: String, required: true, unique: true }, parentId: { ...ref('User'), index: true }, provider: { type: String, required: true }, providerTransactionId: String,
  product: { slug: { type: String, required: true }, name: { type: String, required: true }, learnerCount: { type: Number, required: true }, listPriceKobo: { type: Number, required: true } },
  amountKobo: { type: Number, required: true }, discountKobo: { type: Number, default: 0 }, currency: { type: String, default: 'NGN' }, couponCode: String,
  status: { type: String, enum: ['pending', 'paid', 'failed', 'review', 'refunding', 'refunded'], default: 'pending', index: true },
  checkoutUrl: String, failureReason: String, paidAt: Date, fulfilledAt: Date, couponCounted: { type: Boolean, default: false }, lastCheckedAt: Date,
}, opts);
paymentSchema.index({ createdAt: -1 });

const webhookEventSchema = new Schema({ provider: { type: String, required: true }, eventKey: { type: String, required: true }, type: String, reference: String, outcome: String, processedAt: Date }, opts);
webhookEventSchema.index({ provider: 1, eventKey: 1 }, { unique: true });

const refundSchema = new Schema({
  paymentId: { ...ref('Payment'), unique: true }, amountKobo: { type: Number, required: true }, reason: { type: String, required: true }, status: { type: String, enum: ['processing', 'processed', 'failed'], default: 'processing' },
  requestedBy: ref('User'), providerRefundId: String, error: String,
}, opts);

const entitlementSchema = new Schema({
  parentId: { ...ref('User'), index: true }, paymentId: { type: oid, ref: 'Payment' }, productSlug: { type: String, required: true }, productName: { type: String, required: true }, scope: { type: String, default: 'full-course' },
  learnerCount: { type: Number, required: true, min: 1 }, status: { type: String, enum: ['active', 'refunded', 'revoked'], default: 'active' }, source: { type: String, enum: ['purchase', 'school', 'grant'], default: 'purchase' },
  /** null means permanent access. */
  expiresAt: { type: Date, default: null }, note: String,
}, opts);
entitlementSchema.index({ paymentId: 1 }, { unique: true, partialFilterExpression: { paymentId: { $type: 'objectId' } } });

const levelSchema = new Schema({
  slug: { type: String, required: true, unique: true }, number: { type: Number, required: true }, title: { type: String, required: true }, ages: { type: String, required: true }, tagline: { type: String, default: '' }, description: { type: String, default: '' },
  project: { slug: { type: String, enum: PROJECT_SLUGS }, title: String }, colour: String, editedInCms: { type: Boolean, default: false },
}, opts);

const lessonSchema = new Schema<LessonT & { status: 'draft' | 'published'; editedInCms: boolean; revision: number; translations: Record<string, { title?: string; description?: string; blocks?: Block[] }> }>({
  id: { type: String, required: true, unique: true }, number: { type: Number, required: true, index: true }, slug: { type: String, required: true, unique: true }, levelSlug: { type: String, required: true, index: true },
  title: { type: String, required: true }, description: { type: String, default: '' }, ageBand: String, objectives: [String], prerequisites: [String], durationMinutes: Number, skills: [String], isFreePreview: Boolean,
  blocks: { type: Schema.Types.Mixed, default: [] }, quizId: { type: String, default: null }, completion: { type: Schema.Types.Mixed, required: true }, projectSlug: { type: String, default: null }, parentQuestion: String,
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true }, editedInCms: { type: Boolean, default: false }, revision: { type: Number, default: 1 }, translations: { type: Schema.Types.Mixed, default: {} },
} as never, { ...opts, id: false });

const quizSchema = new Schema<QuizT & { editedInCms: boolean }>({
  id: { type: String, required: true, unique: true }, lessonId: { type: String, required: true, index: true }, title: String, passMark: Number, questions: { type: Schema.Types.Mixed, default: [] }, editedInCms: { type: Boolean, default: false },
} as never, { ...opts, id: false });

const progressSchema = new Schema({
  childId: ref('Child'), lessonId: { type: String, required: true }, lessonNumber: { type: Number, required: true }, levelSlug: { type: String, required: true }, status: { type: String, enum: ['started', 'complete'], default: 'started' },
  completedBlockIds: { type: [String], default: [] }, blockTypes: { type: Schema.Types.Mixed, default: {} }, drafts: { type: Schema.Types.Mixed, default: {} }, lastBlockId: String,
  quizBest: { type: Number, default: null }, quizPassed: { type: Boolean, default: false }, quizAttempts: { type: Number, default: 0 }, completedAt: Date,
}, opts);
progressSchema.index({ childId: 1, lessonId: 1 }, { unique: true });
progressSchema.index({ status: 1, levelSlug: 1 });

const attemptSchema = new Schema({ childId: { ...ref('Child'), index: true }, quizId: { type: String, required: true, index: true }, lessonId: String, score: { type: Number, required: true }, passed: { type: Boolean, required: true }, wrong: { type: [String], default: [] } }, opts);

const projectSchema = new Schema({
  childId: { ...ref('Child'), index: true }, parentId: { ...ref('User'), index: true }, slug: { type: String, enum: PROJECT_SLUGS, required: true }, title: { type: String, required: true }, data: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['draft', 'complete'], default: 'draft' }, revision: { type: Number, default: 1 }, completedAt: Date,
}, opts);

const awardSchema = new Schema({ childId: ref('Child'), achievementId: { type: String, required: true } }, opts);
awardSchema.index({ childId: 1, achievementId: 1 }, { unique: true });

const certificateSchema = new Schema({
  code: { type: String, required: true, unique: true }, childId: ref('Child'), parentId: { ...ref('User'), index: true }, kind: { type: String, required: true }, title: { type: String, required: true }, displayName: { type: String, required: true },
  issuedAt: { type: Date, required: true }, revokedAt: Date, revokedReason: String,
}, opts);
certificateSchema.index({ childId: 1, kind: 1 }, { unique: true });

const ebookSchema = new Schema({ slug: { type: String, required: true, unique: true }, title: { type: String, required: true }, subtitle: String, description: String, fileKey: { type: String, required: true }, version: { type: Number, default: 1 }, active: { type: Boolean, default: true }, sort: Number, editedInCms: { type: Boolean, default: false } }, opts);

const emailSchema = new Schema({
  to: { type: String, required: true }, userId: { type: oid, index: true }, template: { type: String, required: true, index: true }, subject: { type: String, required: true }, html: String, text: String, dedupeKey: { type: String },
  status: { type: String, enum: ['queued', 'sending', 'sent', 'failed'], default: 'queued' }, attempts: { type: Number, default: 0 }, nextAttemptAt: { type: Date, default: Date.now }, sentAt: Date, providerId: String, error: String,
}, opts);
emailSchema.index({ dedupeKey: 1 }, { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } });
emailSchema.index({ status: 1, nextAttemptAt: 1 });

const ticketSchema = new Schema({
  reference: { type: String, required: true, unique: true }, parentId: { type: oid, index: true }, name: String, email: String, topic: String, organisation: String, learners: Number, message: String,
  status: { type: String, enum: ['open', 'in-progress', 'closed'], default: 'open', index: true }, notes: { type: [{ by: String, text: String, at: Date }], default: [] },
}, opts);
const dataRequestSchema = new Schema({ reference: { type: String, required: true, unique: true }, parentId: { ...ref('User'), index: true }, type: { type: String, enum: ['export', 'deletion'], required: true }, status: { type: String, enum: ['open', 'completed', 'cancelled'], default: 'open' }, dueAt: Date, completedAt: Date, completedBy: oid }, opts);

const auditSchema = new Schema({ actorId: { type: oid, index: true }, actorRole: String, action: { type: String, required: true, index: true }, target: String, meta: { type: Schema.Types.Mixed, default: {} }, ipHash: String }, opts);
auditSchema.index({ createdAt: -1 });
const settingSchema = new Schema({ key: { type: String, required: true, unique: true }, value: Schema.Types.Mixed }, opts);
const rateSchema = new Schema({ key: { type: String, required: true, unique: true }, count: { type: Number, default: 0 }, expiresAt: { type: Date, required: true, expires: 0 } });
const mediaSchema = new Schema({ key: { type: String, required: true, unique: true }, name: String, alt: { type: String, default: '' }, contentType: String, size: Number, uploadedBy: oid }, opts);

export const User = mongoose.model('User', userSchema);
export const Session = mongoose.model('Session', sessionSchema);
export const Token = mongoose.model('Token', tokenSchema);
export const Child = mongoose.model('Child', childSchema);
export const Consent = mongoose.model('Consent', consentSchema);
export const Product = mongoose.model('Product', productSchema);
export const Coupon = mongoose.model('Coupon', couponSchema);
export const Payment = mongoose.model('Payment', paymentSchema);
export const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);
export const Refund = mongoose.model('Refund', refundSchema);
export const Entitlement = mongoose.model('Entitlement', entitlementSchema);
export const Level = mongoose.model('Level', levelSchema);
export const Lesson = mongoose.model('Lesson', lessonSchema);
export const Quiz = mongoose.model('Quiz', quizSchema);
export const Progress = mongoose.model('Progress', progressSchema);
export const QuizAttempt = mongoose.model('QuizAttempt', attemptSchema);
export const Project = mongoose.model('Project', projectSchema);
export const Award = mongoose.model('Award', awardSchema);
export const Certificate = mongoose.model('Certificate', certificateSchema);
export const Ebook = mongoose.model('Ebook', ebookSchema);
export const EmailMessage = mongoose.model('EmailMessage', emailSchema);
export const Ticket = mongoose.model('Ticket', ticketSchema);
export const DataRequest = mongoose.model('DataRequest', dataRequestSchema);
export const AuditLog = mongoose.model('AuditLog', auditSchema);
export const Setting = mongoose.model('Setting', settingSchema);
export const RateLimit = mongoose.model('RateLimit', rateSchema);
export const Media = mongoose.model('Media', mediaSchema);

export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>;
export type ChildDoc = HydratedDocument<InferSchemaType<typeof childSchema>>;
export type PaymentDoc = HydratedDocument<InferSchemaType<typeof paymentSchema>>;
export type SessionDoc = HydratedDocument<InferSchemaType<typeof sessionSchema>>;
