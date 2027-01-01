# Security and child safety

## Children

- A profile holds a display name, an age band, a picture chosen from eight, and learning records. Children have no email address and cannot message anyone.
- A profile needs a signed permission, confirmed with the parent's password. The signed version is stored.
- Nothing a child writes leaves our systems. There is no AI service, analytics script or advertising.
- Project titles and stories are private to the family and authorised staff. Only a certificate is public, and only by its code.

## Accounts

| Control | Setting |
|---|---|
| Passwords | Argon2id; common passwords refused |
| PINs | Six digits, hashed; easy ones refused; locked for 15 minutes after 5 mistakes |
| Parent lock | 15 minutes after 8 wrong passwords |
| Sessions | Random, stored as a hash, HTTP-only and Secure, changed daily. Staff 8 hours, parents 7 days, children 14 days |
| Email links | One use. Confirmation 24 hours, password reset 1 hour. With `EMAIL_PROVIDER=off` none are made: addresses are unproven, so somebody could sign up with another person's address. Trial use only |
| Registration and reset | Same answer whether or not the address exists |

Four staff roles (super, curriculum, support, finance) have separate permissions, checked by the API on every request. Staff actions are written to an audit log that the site cannot edit.

## Requests

- Zod checks every body. Database operators and prototype keys are refused anywhere in a request.
- On Render the API has a public address, so it answers only requests carrying a secret shared with the website.
- Cross-site writes are blocked by origin, `Sec-Fetch-Site` and a custom header. No CORS permission is given.
- Limits are counted in the database, so they hold across several copies of the API.
- Signed-in pages use a content policy with a fresh nonce. Public pages are pre-built, so their policy allows inline scripts from our own pages; they show no private data.
- Uploads are identified by their contents (pictures and PDFs only), renamed and limited in size.

## Payments

Card details never reach us. Webhook signatures are checked over the exact bytes received, and the server then asks the payment company for the status, amount, currency and reference. A mismatch is held for review. The API refuses to start in production with pretend payments, a weak secret, no HTTPS, or test email and storage.

## Children's code

Python runs only in the child's browser, in a worker that cannot reach the page, the account or any other address, and is stopped after 8 seconds. Tests try to break out through `js`, `pyodide.http`, `run_js` and `urllib`.

## Known gaps

1. **Staff have no second sign-in step.** Add one before giving several people staff accounts. Until then, use long unique passphrases and the fewest possible roles.
2. Python results are reported by the child's browser. A skilled child could fake one. It affects only their own progress.
3. Feedback data for simulations reaches the browser, so its answers can be found by someone looking. Quiz answers are not sent.
4. No outside security test has been done.
5. The privacy notice, terms and parent notice are drafts. A Nigerian lawyer should check them against the Nigeria Data Protection Act 2023, including whether registration with the Commission and an impact assessment are needed.

See [the incident plan](INCIDENT_RESPONSE.md).
