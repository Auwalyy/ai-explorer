# Deployment

Two ways are prepared. [Vercel and Render](#vercel-and-render) is the simpler one. [Google Cloud Run](#google-cloud-run) keeps the API without any public address.

## Vercel and Render

Vercel runs the website and passes API calls to Render, which runs the API. Both build from the same GitHub repository. Files: [apps/web/vercel.json](../apps/web/vercel.json) and [render.yaml](../render.yaml).

> The exact build commands and live settings were tried on a computer from a clean copy. They have not yet been run on Vercel or Render themselves.

**Before you start**

- **Atlas:** make a database user for the live site with a new password. Under Network Access allow `0.0.0.0/0`, because Render's addresses are shared. Use the database name `explorerkids`, never the development one. Before real families join, take out any test families with `npm run seed:live -- --remove`.
- **Email:** it starts off (`EMAIL_PROVIDER=off`), which is fine for a trial. Parents then use an account without confirming the address, and get no receipts, notices or password reset links. Before launch set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY` and `EMAIL_FROM`; parents who joined earlier are then asked to confirm.
- **Resend, when you turn email on:** an API key. Without your own domain, it delivers only to your own address, so parents cannot confirm their accounts.
- **Paystack:** the secret key. A test key (`sk_test_`) lets you try checkout, but anyone with Paystack's public test card could then open the course free. Switch to the live key before telling people about the site. Left empty, checkout says payment is unavailable.

**1. Render (API)**

1. New → Blueprint → choose the repository. Render reads `render.yaml`.
2. Fill in the values it asks for. `WEB_ORIGIN` is the website's address, such as `https://explorerkids.vercel.app`, with no slash at the end. If the address turns out different, correct it after step 2.
3. Wait for the first deploy. It also loads the lessons. Open `https://YOUR-API.onrender.com/health/ready`: it should say `ok`.
4. Under Environment, copy `PROXY_SECRET`.

**2. Vercel (website)**

1. Add New → Project → choose the repository. Set **Root Directory** to `apps/web`.
2. Add these for Production: `API_INTERNAL_URL` (the Render address), `PROXY_SECRET` (copied from Render) and `NEXT_PUBLIC_SUPPORT_EMAIL`. With your own domain, also `NEXT_PUBLIC_SITE_URL`.
3. Deploy. If the address is not the one in `WEB_ORIGIN`, correct it in Render, or every sign-in will be refused.

**3. After both are running**

1. Make your staff account from your own computer, in Git Bash: `MONGODB_URI="LIVE ADDRESS" ADMIN_PASSWORD="a long passphrase" npm run admin:create -- "Your Name" you@example.com`
2. In Paystack, set the webhook to `https://YOUR-SITE/api/v1/webhooks/paystack`. Use the website's address: the API refuses calls that do not come through it.

**Good to know**

- Render's free plan sleeps after 15 quiet minutes. The next visitor may see "lessons could not be loaded" for about a minute, and email retries and payment checks stop. Change `plan: free` to `starter` before launch.
- Vercel's free Hobby plan is for non-commercial use. Selling the course needs Pro.
- Changing `API_INTERNAL_URL` or a `NEXT_PUBLIC_` value needs a new Vercel deploy.
- Vercel preview addresses show pages but cannot sign in, because only `WEB_ORIGIN` is accepted.
- Staff uploads are off until you set `STORAGE_PROVIDER=s3` and the `S3_` values. The four ebooks work without it.

## Google Cloud Run

The suggested setup is one Google Cloud Run service with two containers: the website receives traffic, and the API sits beside it with no public address. Any host that runs containers will do.

> The website and API bundles were tested with production settings. The container images, Cloud Run file and CI workflow were **not** run, because Docker and a cloud account were not available. Expect to fix small things the first time, and use a staging copy.

### 1. Accounts you need

| Service | For | What to set up |
|---|---|---|
| MongoDB Atlas | Database | A paid tier with continuous backup; a user limited to this database |
| Paystack | Payments | A verified business; live secret key |
| Resend | Email | Your domain, with SPF and DKIM |
| S3-compatible bucket | Ebooks and uploads | **Private** bucket; a key limited to it |
| Google Cloud | Hosting | Artifact Registry, Secret Manager, Cloud Run |
| A domain | | HTTPS is required |

### 2. Settings

Every setting is explained in [.env.example](../.env.example). The API lists what is wrong and refuses to start if a production setting is unsafe or missing. Keep secrets in Secret Manager. Make the session secret with `openssl rand -base64 48`.

`API_INTERNAL_URL` and everything starting with `NEXT_PUBLIC_` is fixed when the website image is **built**.

### 3. Build

```bash
docker build -f infrastructure/api.Dockerfile -t REGISTRY/api:TAG .
docker build -f infrastructure/web.Dockerfile -t REGISTRY/web:TAG \
  --build-arg NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN \
  --build-arg NEXT_PUBLIC_BRAND_NAME="Your brand" \
  --build-arg NEXT_PUBLIC_SUPPORT_EMAIL=hello@YOUR-DOMAIN .
```

`docker compose -f infrastructure/docker-compose.yml up --build` tries both images together on your computer.

### 4. First start

Run these once with the API image and the same settings, for example as Cloud Run jobs:

1. `node dist/seed.mjs` adds lessons, products and ebooks. It is safe to run again after each release, and it keeps admin edits.
2. `node dist/create-admin.mjs "Name" email` with `ADMIN_PASSWORD` set. Delete the job afterwards, because it holds the password.

Then fill in `infrastructure/cloud-run.yaml`, deploy it, and point your domain at the service.

In Paystack, set the webhook address to `https://YOUR-DOMAIN/api/v1/webhooks/paystack`. For Flutterwave use `/api/v1/webhooks/flutterwave` and its secret hash.

### 5. The `TRUST_PROXY` setting

Sign-in limits depend on knowing each visitor's real address. `TRUST_PROXY=1` is right when exactly one proxy, such as Cloud Run's, sits in front of the website. Add one for each extra proxy, such as a CDN. Too high a number lets people fake their address; too low makes everyone share one limit. Never let the API or website be reached around the proxy.

## Health, logs and jobs

- `/health/live` and `/health/ready` on the API port. Ready includes the database.
- Logs are JSON for Cloud Logging, without bodies, cookies or query strings.
- `ERROR_WEBHOOK_URL` sends error summaries to a chat or monitoring tool.
- Keep the CPU always on, as in the Cloud Run file, or run `node dist/jobs.mjs` every 10 minutes from a scheduler. Email retries need the always-on setting.

## Backups

Turn on Atlas continuous backup, with at least 7 days to choose from, and daily copies for 30 days. Turn on versioning for the bucket. Practise a restore before launch and twice a year. After restoring, run the payment check so that payments made since the backup are found again.

## Going back

Send traffic to the previous Cloud Run revision. Database changes so far only add fields, so the previous release can read them.

## Launch checklist

- [ ] Lawyer has approved the privacy notice, terms, refund policy and parent notice
- [ ] Brand name checked for trademarks; support address works
- [ ] Teachers have read the lessons, and children have tried them
- [ ] One real ₦ payment, receipt, webhook and refund on the live site
- [ ] `EMAIL_PROVIDER` is `resend`, not `off`
- [ ] Confirmation and reset emails arrive in Gmail and Yahoo inboxes, not spam
- [ ] Ebook downloads work from the real bucket, and the bucket is not public
- [ ] Sign-in limits tested from two networks (`TRUST_PROXY`)
- [ ] CI is green, including container builds
- [ ] Backup restored once
- [ ] Tried on a low-cost Android phone with slow data, and in Safari
- [ ] Incident contacts filled in
- [ ] Staff accounts reviewed; second sign-in step added or the risk accepted
