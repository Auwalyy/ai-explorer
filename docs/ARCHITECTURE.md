# Architecture

```
Browser ── Website (Next.js) ──/api/v1──▶ API (Express) ──▶ MongoDB
   │                                        ├──▶ Paystack / Flutterwave
   └─ Python worker (Pyodide, isolated)     ├──▶ Resend (email)
                                            └──▶ S3-compatible storage
```

One API, split into modules, and one website. The website passes `/api/v1` on to the API, so the browser sees a single address: cookies stay first-party and the API needs no public address.

## Code

| Part | Job |
|---|---|
| `packages/shared` | Types, Zod schemas, roles, brand and locale |
| `packages/engine` | Pure functions: marking, 15 simulations, block interpreter, unlocking, certificates |
| `packages/curriculum` | Lessons as typed data, and the validator |
| `apps/api` | Routes, services, payment adapters, email, storage |
| `apps/web` | Public site, parent, learner and admin areas |

The brief suggested more packages. Three are enough here: a package exists only where both the website and the API, or the lessons, need the same code.

## Decisions

- **The server marks the work.** The browser marks too, for instant feedback, but the API marks again and only its result counts. Block programs are run again on the server. Python is the exception: the server never runs children's code, so it checks the source for the required parts and accepts the browser's test result.
- **One lesson page for all 100 lessons.** Lessons are lists of typed blocks. A new lesson needs data, not code. The admin forms are generated from the same schemas, so they cannot drift.
- **Access is worked out when asked**, from payments, places and finished lessons. Nothing stores "unlocked", so a refund takes effect at once.
- **Work survives a bad connection.** Answers are kept in the tab and sent when the connection returns. They are cleared on sign-out because phones are shared. Projects carry a revision number, so an old tab cannot overwrite newer work.
- **Changing person reloads the page.** When a parent hands the phone to a child, nothing of the parent's stays in memory.
- **Python runs in a worker with its own content policy.** It can load the Python runtime and nothing else, and it is stopped after 8 seconds.
- **Email is a queue in the database**, with retries. A failed email never breaks a payment.
- **Background work** (email retries every minute, payment checks every 10 minutes, data retention every 6 hours) runs inside the API. Each job can run twice without harm, so several copies of the API are fine.

## Size

Blocks (Blockly) and the code editor load only on pages that use them. Python is a 13 MB folder served from our own site, downloaded the first time a child presses Run, then cached for a week. Illustrations are drawn in code, so lessons need almost no image downloads.
