# API specification

108 endpoints, all under `/api/v1`. This table was generated from the route files in `apps/api/src/routes`; they are the source of truth. Request shapes are the Zod schemas in `packages/shared/src/validators.ts` and beside each route.

## Rules for every request

- **Format:** JSON, 300 KB at most (uploads use multipart). Money is a whole number of kobo. Dates are ISO 8601 in UTC; the website shows them as DD/MM/YYYY in Lagos time.
- **Sign-in:** an HTTP-only cookie. There are no tokens in the page and no CORS permission for other sites.
- **Changing data:** needs the header `x-aen-client: web` and, when the browser sends an `Origin`, it must be the site's own. Payment webhooks are the exception; they are checked by signature.
- **Lists:** `?page=1&limit=25&search=` (limit 100 at most), returning `items` and `total`.
- **Ownership:** asking for another family's record returns 404, not 403, so ids reveal nothing.

Errors always look like this, and `message` is safe to show:

```json
{ "error": { "code": "invalid", "message": "Please check the highlighted fields.", "fields": { "email": "Enter a valid email address" } } }
```

| Status | Meaning |
|---|---|
| 400 | Unreadable or unsafe request |
| 401 / 403 | Not signed in / not allowed, or `csrf` |
| 404 | Not found, or not yours |
| 409 | Conflict, such as a project saved from another device |
| 422 | Fields need fixing |
| 429 | Too many attempts |
| 502 | The payment company could not be reached |

`GET /health/live` and `GET /health/ready` sit outside `/api/v1` and are not reachable through the website.

### Public

| Method | Path under `/api/v1` | Limit for one address |
|---|---|---|
| GET | `/products` | – |
| GET | `/levels` | – |
| GET | `/certificates/:code` | 60 in 5 min |
| POST | `/contact` | 6 in 60 min |
| GET | `/media/:key` | – |
| POST | `/quote` | 60 in 5 min |
| POST | `/payments/checkout` | – |
| GET | `/payments/:reference` | – |
| POST | `/webhooks/:provider` | Provider signature |
| POST | `/dev/sandbox/:reference` | Development only |
| GET | `/dev/outbox` | Development only |

### Auth

| Method | Path under `/api/v1` | Limit for one address |
|---|---|---|
| POST | `/auth/register` | 10 in 60 min |
| POST | `/auth/verify-email` | 30 in 15 min |
| POST | `/auth/resend-verification` | 5 in 15 min |
| POST | `/auth/login` | 30 in 15 min |
| POST | `/auth/learner-login` | 40 in 15 min |
| POST | `/auth/logout` | – |
| GET | `/auth/me` | – |
| POST | `/auth/forgot-password` | 8 in 15 min |
| POST | `/auth/reset-password` | 20 in 15 min |
| PATCH | `/auth/profile` | – |
| POST | `/auth/change-password` | 10 in 15 min |
| GET | `/auth/sessions` | – |
| POST | `/auth/logout-others` | – |

### Parent

| Method | Path under `/api/v1` | Limit for one address |
|---|---|---|
| GET | `/parent/overview` | – |
| GET | `/parent/children` | – |
| POST | `/parent/children` | – |
| GET | `/parent/children/:id` | – |
| PATCH | `/parent/children/:id` | – |
| POST | `/parent/children/:id/status` | – |
| POST | `/parent/children/:id/activate` | – |
| POST | `/parent/children/:id/launch` | – |
| POST | `/parent/children/:id/consent/withdraw` | – |
| POST | `/parent/children/:id/consent` | – |
| DELETE | `/parent/children/:id` | – |
| GET | `/parent/projects` | – |
| GET | `/parent/projects/:projectId` | – |
| GET | `/parent/certificates` | – |
| GET | `/parent/purchases` | – |
| GET | `/parent/ebooks/:slug/download` | – |
| GET | `/parent/data-requests` | – |
| POST | `/parent/data-requests` | 10 in 60 min |
| POST | `/parent/data-requests/:id/cancel` | – |
| GET | `/parent/account` | – |

### Learn

| Method | Path under `/api/v1` | Limit for one address |
|---|---|---|
| GET | `/learn/summary` | – |
| GET | `/learn/lessons/:id` | – |
| POST | `/learn/lessons/:id/blocks/:blockId` | – |
| PUT | `/learn/lessons/:id/drafts` | – |
| POST | `/learn/lessons/:id/quiz` | – |
| GET | `/learn/projects` | – |
| POST | `/learn/projects` | – |
| GET | `/learn/projects/:id` | – |
| PUT | `/learn/projects/:id` | – |
| POST | `/learn/projects/:id/complete` | – |
| DELETE | `/learn/projects/:id` | – |
| GET | `/learn/certificates` | – |
| PATCH | `/learn/profile` | – |

### Admin

| Method | Path under `/api/v1` | Permission |
|---|---|---|
| GET | `/admin/analytics` | analytics:read |
| GET | `/admin/parents` | parents:read |
| GET | `/admin/parents/:id` | parents:read |
| PATCH | `/admin/parents/:id` | parents:write |
| POST | `/admin/parents/:id/entitlements` | students:write |
| POST | `/admin/entitlements/:id/revoke` | students:write |
| GET | `/admin/students` | students:read |
| GET | `/admin/students/:id` | students:read |
| PATCH | `/admin/students/:id` | students:write |
| GET | `/admin/projects` | students:read |
| GET | `/admin/levels` | content:read |
| PATCH | `/admin/levels/:id` | content:write |
| GET | `/admin/lessons` | content:read |
| GET | `/admin/lessons/:id` | content:read |
| GET | `/admin/lessons/:id/preview` | content:read |
| PUT | `/admin/lessons/:id` | content:write |
| POST | `/admin/lessons` | content:write |
| POST | `/admin/lessons/:id/publish` | content:write |
| POST | `/admin/lessons/reorder` | content:write |
| GET | `/admin/quizzes` | content:read |
| GET | `/admin/quizzes/:id` | content:read |
| PUT | `/admin/quizzes/:id` | content:write |
| GET | `/admin/media` | content:read |
| POST | `/admin/media` | media:write |
| GET | `/admin/products` | products:write |
| POST | `/admin/products` | products:write |
| PATCH | `/admin/products/:id` | products:write |
| GET | `/admin/coupons` | coupons:write |
| POST | `/admin/coupons` | coupons:write |
| PATCH | `/admin/coupons/:id` | coupons:write |
| GET | `/admin/payments` | payments:read |
| GET | `/admin/payments/:id` | payments:read |
| POST | `/admin/payments/:id/recheck` | payments:read |
| POST | `/admin/payments/:id/refund` | payments:refund |
| POST | `/admin/payments-reconcile` | payments:refund |
| GET | `/admin/ebooks` | ebooks:write |
| PATCH | `/admin/ebooks/:id` | ebooks:write |
| GET | `/admin/ebooks/:id/file` | ebooks:write |
| POST | `/admin/ebooks/:id/file` | ebooks:write |
| GET | `/admin/certificates` | certificates:read |
| POST | `/admin/certificates/:id/revoke` | certificates:revoke |
| GET | `/admin/support` | support:read |
| PATCH | `/admin/support/:id` | support:write |
| POST | `/admin/data-requests/:id/complete` | parents:write |
| GET | `/admin/settings` | settings:write |
| PUT | `/admin/settings/:id` | settings:write |
| GET | `/admin/staff` | staff:write |
| POST | `/admin/staff` | staff:write |
| PATCH | `/admin/staff/:id` | staff:write |
| GET | `/admin/audit-logs` | audit:read |
| GET | `/admin/reports/:id` | reports:export |
