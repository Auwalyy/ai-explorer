# Incident response

Fill in the names before launch: **incident lead** ______, **deputy** ______, **lawyer** ______, **data protection contact** ______.

## What counts

Someone sees data they should not, a secret leaks, money goes wrong, children's content is unsafe, or the site is down for more than 30 minutes. If in doubt, treat it as an incident.

## First hour

1. Write down the time and what was seen. Keep everything; delete nothing.
2. Stop the harm:
   - *Stolen staff account:* suspend it in Admin → Staff, then read the audit log.
   - *Leaked secret:* make a new one at the provider, save it in Secret Manager, deploy again, and then turn off the old one.
   - *Bad release:* send traffic back to the previous Cloud Run revision.
   - *Wrong lesson content:* unpublish the lesson.
   - *Everyone may be affected:* delete all documents in the `sessions` collection. Every person must sign in again.
3. Tell the incident lead. Use one channel, and put no children's details in it.

## First day

- Work out whose data was involved, which kind, and for how long, using the audit log and request logs.
- Ask the lawyer about telling the regulator and families. The Nigeria Data Protection Act 2023 sets a short deadline, commonly given as 72 hours for reporting to the Commission. **Confirm the current rule with the lawyer.**
- Tell affected parents plainly: what happened, what was involved, what we did, and what they should do. Write to parents, never to children.

## Afterwards

Within a week, write one page: what happened, why, what will change, who will do it and by when. Add a test that would have caught it.

## Practise

Twice a year, restore a backup to a separate database and walk through a stolen staff account.
