# Implementation progress

Last updated 01/01/2027. "Tested" means an automatic test exercises it and passes.

## Built and tested

- **Public site:** 13 pages plus one for each level, a working prompt builder, certificate checking
- **Accounts:** registration, email confirmation, sign-in, password reset, session control, signed permission and withdrawal, data export, account deletion, child sign-in by PIN and by handover
- **Learning:** 100 lessons, 100 quizzes, all 15 simulations, drafts, refresh and offline recovery, unlocking, 10 achievements, certificates
- **Projects:** storybook with PDF, logic game, Python app, mini AI agent
- **Playgrounds:** Python (isolated, time limit, 5 exercises) and blocks (mouse and touch)
- **Payments:** prices, coupons, checkout, signed webhooks, repeated and missing webhooks, refunds, family places. Tested with a pretend provider and with imitated Paystack replies
- **Admin:** analytics from real records, lesson and quiz editing, media, ebooks, parents, students, products, coupons, payments, refunds, certificates, support, settings, staff, audit log, four roles
- **Quality:** 103 unit and integration tests, 29 browser tests, lesson checker, accessibility checks, no known vulnerable production packages (`npm audit`)

On an imitated slow phone (1.6 Mbit/s, processor 4 times slower) the home page showed its main content in 2.5 seconds at 314 KB. Since the illustrated redesign it downloads 387 KB; the slow-phone time has not been measured again.

## Built, waiting for accounts

| Part | Needs |
|---|---|
| Paystack | A verified business and a live key. Never run against the real service |
| Flutterwave | The same. Message formats are tested. A refund it reports as still processing must be checked in its dashboard |
| Resend email | A domain and key |
| S3-compatible storage | A bucket and key |
| MongoDB Atlas | A separate live database. Development has been run on Atlas; tests use a local MongoDB |

## Written but never run

Container images, the Cloud Run file, the CI workflow, and the Vercel and Render setup on those services. Docker and a cloud account were not available.

## Partly done

- **Hausa:** draft interface words only, not read by a fluent speaker; lessons are in English
- **Schools:** quotation form and licences granted by staff; no teacher accounts or class pages
- **Legal pages:** complete drafts, not reviewed by a lawyer

## Not done

- A second sign-in step for staff
- Review by teachers, and trials with children
- Safari, Firefox, real phones, screen readers, and load testing
- An independent security test
- A trademark check on "ExplorerKids"

Open decisions are in [the product requirements](PRODUCT_REQUIREMENTS.md#decisions-to-confirm-before-launch); the launch checklist is in [deployment](DEPLOYMENT.md#launch-checklist).
