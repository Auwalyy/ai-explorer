# Deployment

The suggested setup is one Google Cloud Run service with two containers: the website receives traffic, and the API sits beside it with no public address. Any host that runs containers will do.

> The website and API bundles were tested with production settings. The container images, Cloud Run file and CI workflow were **not** run, because Docker and a cloud account were not available. Expect to fix small things the first time, and use a staging copy.

## 1. Accounts you need

| Service | For | What to set up |
|---|---|---|
| MongoDB Atlas | Database | A paid tier with continuous backup; a user limited to this database |
| Paystack | Payments | A verified business; live secret key |
| Resend | Email | Your domain, with SPF and DKIM |
| S3-compatible bucket | Ebooks and uploads | **Private** bucket; a key limited to it |
| Google Cloud | Hosting | Artifact Registry, Secret Manager, Cloud Run |
| A domain | | HTTPS is required |

## 2. Settings

Every setting is explained in [.env.example](../.env.example). The API lists what is wrong and refuses to start if a production setting is unsafe or missing. Keep secrets in Secret Manager. Make the session secret with `openssl rand -base64 48`.

`API_INTERNAL_URL` and everything starting with `NEXT_PUBLIC_` is fixed when the website image is **built**.

## 3. Build

```bash
docker build -f infrastructure/api.Dockerfile -t REGISTRY/api:TAG .
docker build -f infrastructure/web.Dockerfile -t REGISTRY/web:TAG \
  --build-arg NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN \
  --build-arg NEXT_PUBLIC_BRAND_NAME="Your brand" \
  --build-arg NEXT_PUBLIC_SUPPORT_EMAIL=hello@YOUR-DOMAIN .
```

`docker compose -f infrastructure/docker-compose.yml up --build` tries both images together on your computer.

## 4. First start

Run these once with the API image and the same settings, for example as Cloud Run jobs:

1. `node dist/seed.mjs` adds lessons, products and ebooks. It is safe to run again after each release, and it keeps admin edits.
2. `node dist/create-admin.mjs "Name" email` with `ADMIN_PASSWORD` set. Delete the job afterwards, because it holds the password.

Then fill in `infrastructure/cloud-run.yaml`, deploy it, and point your domain at the service.

In Paystack, set the webhook address to `https://YOUR-DOMAIN/api/v1/webhooks/paystack`. For Flutterwave use `/api/v1/webhooks/flutterwave` and its secret hash.

## 5. The `TRUST_PROXY` setting

Sign-in limits depend on knowing each visitor's real address. `TRUST_PROXY=1` is right when exactly one proxy, such as Cloud Run's, sits in front of the website. Add one for each extra proxy, such as a CDN. Too high a number lets people fake their address; too low makes everyone share one limit. Never let the API or website be reached around the proxy.

## 6. Health, logs and jobs

- `/health/live` and `/health/ready` on the API port. Ready includes the database.
- Logs are JSON for Cloud Logging, without bodies, cookies or query strings.
- `ERROR_WEBHOOK_URL` sends error summaries to a chat or monitoring tool.
- Keep the CPU always on, as in the Cloud Run file, or run `node dist/jobs.mjs` every 10 minutes from a scheduler. Email retries need the always-on setting.

## 7. Backups

Turn on Atlas continuous backup, with at least 7 days to choose from, and daily copies for 30 days. Turn on versioning for the bucket. Practise a restore before launch and twice a year. After restoring, run the payment check so that payments made since the backup are found again.

## 8. Going back

Send traffic to the previous Cloud Run revision. Database changes so far only add fields, so the previous release can read them.

## Launch checklist

- [ ] Lawyer has approved the privacy notice, terms, refund policy and parent notice
- [ ] Brand name checked for trademarks; support address works
- [ ] Teachers have read the lessons, and children have tried them
- [ ] One real ₦ payment, receipt, webhook and refund on the live site
- [ ] Confirmation and reset emails arrive in Gmail and Yahoo inboxes, not spam
- [ ] Ebook downloads work from the real bucket, and the bucket is not public
- [ ] Sign-in limits tested from two networks (`TRUST_PROXY`)
- [ ] CI is green, including container builds
- [ ] Backup restored once
- [ ] Tried on a low-cost Android phone with slow data, and in Safari
- [ ] Incident contacts filled in
- [ ] Staff accounts reviewed; second sign-in step added or the risk accepted
