# Database schema

MongoDB, 27 collections. Field-level definitions are in `apps/api/src/models.ts`. Every collection except rate limits has `createdAt` and `updatedAt`. The API creates the indexes each time it starts.

| Model | Holds | Links | Indexes besides `_id` |
|---|---|---|---|
| `User` | Parents and staff | – | `email` unique, `role`, `{ createdAt: -1 }` |
| `Session` | Signed-in devices; only a hash of the cookie is stored | userId → User | `tokenHash` unique, `prevHash`, `userId`, `childId` |
| `Token` | One-time email links, hashed | userId → User | `tokenHash` unique, `userId` |
| `Child` | Learner profiles: a display name and age band, never a full name or birth date | parentId → User | `username` unique, `parentId`, `entitlementId` |
| `Consent` | Signed parental permission, its version and when it ended | childId → Child, parentId → User | `parentId`, `childId` |
| `Product` | Packages and prices | – | `slug` unique |
| `Coupon` | Discount codes | – | `code` unique |
| `Payment` | Each checkout and its result | parentId → User | `reference` unique, `parentId`, `status`, `{ createdAt: -1 }` |
| `WebhookEvent` | Events already handled, so repeats do nothing | – | `{ provider: 1, eventKey: 1 }` unique |
| `Refund` | Refund requests, one for each payment | paymentId → Payment, requestedBy → User | `paymentId` unique |
| `Entitlement` | Paid, school or granted access, and how many learners it covers | parentId → User | `parentId`, `{ paymentId: 1 }` unique |
| `Level` | The 4 levels | – | `slug` unique |
| `Lesson` | Lessons and their blocks | – | `id` unique, `slug` unique, `number`, `levelSlug`, `status` |
| `Quiz` | Quiz questions and answers | – | `id` unique, `lessonId` |
| `Progress` | One record for each child and lesson, with drafts | childId → Child | `{ childId: 1, lessonId: 1 }` unique, `{ status: 1, levelSlug: 1 }` |
| `QuizAttempt` | Every quiz result | childId → Child | `childId`, `quizId` |
| `Project` | Children’s projects | childId → Child, parentId → User | `childId`, `parentId` |
| `Award` | Achievements earned | childId → Child | `{ childId: 1, achievementId: 1 }` unique |
| `Certificate` | Certificates and their public codes | childId → Child, parentId → User | `code` unique, `parentId`, `{ childId: 1, kind: 1 }` unique |
| `Ebook` | Ebook details and file keys | – | `slug` unique |
| `EmailMessage` | Email queue and history | – | `userId`, `template`, `{ dedupeKey: 1 }` unique, `{ status: 1, nextAttemptAt: 1 }` |
| `Ticket` | Contact messages | – | `reference` unique, `parentId`, `status` |
| `DataRequest` | Export and deletion requests | parentId → User | `reference` unique, `parentId` |
| `AuditLog` | Staff actions and account events | – | `actorId`, `action`, `{ createdAt: -1 }` |
| `Setting` | Announcement, daily facts | – | `key` unique |
| `RateLimit` | Counters that expire by themselves | – | `key` unique |
| `Media` | Uploaded lesson pictures | – | `key` unique |

## Choices worth knowing

- **Money** is whole kobo. A payment copies the product name, price and learner count, so later price changes never alter history.
- **No transactions are required.** Unique indexes and conditional updates make each step safe to repeat: one payment gives one entitlement, one child gets one progress record for each lesson, one webhook event is handled once.
- **Lessons** keep the ids from the curriculum files (`lesson-001`). Content edited in the admin area is marked `editedInCms`, and seeding again leaves it alone.
- **`translations`** on lessons is ready for Hausa text.

## How long data is kept

| Data | Kept |
|---|---|
| Learning data after permission is withdrawn | 30 days, then deleted |
| Account after a deletion request | 14 days, in case the parent changes their mind, then deleted |
| Payment records | Kept for accounting, with the person's identity removed |
| Consent records | Kept as proof, with the signed name removed on account deletion |
| Emails | 180 days |
| Sessions, links and rate limits | Removed automatically when they expire |
