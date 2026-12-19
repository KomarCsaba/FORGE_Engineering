# FORGE live quotation system — deployment guide

The public website remains a demonstration when `NUXT_PUBLIC_INQUIRIES_ENABLED=false`. When explicitly enabled, its quotation wizard sends the project brief to a Nuxt server API, which persists it in Supabase and issues short-lived upload URLs for private technical files. A successful confirmation includes a unique reference. Contact messages and career applications have separate opt-in flags, a private PDF upload capability for CVs and staff inboxes. Public content management is a future phase.

## 1. Supabase setup

1. Create a dedicated project, preferably in an EU region for a Hungarian deployment.
2. Run `supabase/migrations/20261219150705_forge_quote_inquiries.sql` once in the SQL editor or using the Supabase CLI. It creates the inquiry table, staff allow-list, rate limits and private bucket. Never use a public bucket for project documents.
   Apply `supabase/migrations/20261219151953_forge_contact_career_submissions.sql` as well. This creates a separate server-only contact and recruitment inbox; it shares the private document bucket.
   Then apply `20261219155453_forge_staff_security.sql` (roles, sessions, audit log) and `20261219163832_forge_lead_operations.sql` (priority, owner, follow-up dates, contact history, separate recruitment pipeline, notification opt-in, email outbox and dashboard summaries), in filename order. The lead-operations migration maps existing applications onto the new recruitment stages (`reviewing`/`replied` → `screening`, `closed` → `not_selected`); deploy the matching application version at the same time. Finally apply `20261219165427_forge_document_safety.sql` (lookup of stored files no record references, used by the daily cleanup); it is additive and safe to apply before or after the deploy. Then apply `20261219171821_forge_privacy_requests.sql` (personal-data lookup and erasure for the Data requests tab; also additive). Security headers, the data-request procedure, credential rotation and incident steps are in `docs/security-review.md`.
3. In Authentication, disable public sign-ups and create or invite individual staff accounts with strong passwords. Set a sensible access-token expiry (no more than one hour).
4. For each authorized employee, run this statement in the SQL editor with their actual Auth user ID:

```sql
insert into public.forge_staff (user_id)
values ('REPLACE_WITH_AUTH_USER_UUID'::uuid);
```

For departing employees, revoke their access immediately by setting `active = false` for their staff row and disabling their Auth account.

## 2. Deployment configuration

Set these variables in Vercel (and in `.env` for local development):

| Variable | Value |
|---|---|
| NUXT_SUPABASE_URL | Project URL, e.g. https://your-project.supabase.co |
| NUXT_SUPABASE_PUBLISHABLE_KEY | Supabase publishable key (legacy anon JWT supported) |
| NUXT_SUPABASE_SECRET_KEY | Supabase secret key (legacy service_role JWT supported), **server-only** |
| NUXT_INQUIRY_RATE_LIMIT_SECRET | Generate a random secret of at least 32 characters, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| NUXT_PUBLIC_INQUIRIES_ENABLED | true only when the inquiry service is configured, tested and ready |
| NUXT_PUBLIC_CONTACT_ENABLED | false until actual contact details, privacy notice and contact procedures are ready |
| NUXT_PUBLIC_CAREERS_ENABLED | false until actual job vacancies, recruitment privacy notice and access procedures are ready |
| NUXT_PUBLIC_SITE_URL | Actual deployed HTTPS domain |

Never put the secret key in source control or prefix it with `NUXT_PUBLIC_`. Redeploy after changing live-mode settings because public pages are prerendered.

Visit `/hu/admin` or `/en/admin` to sign in. The dashboard is not included in the sitemap, and its routes are non-cached and non-indexable. Staff access is enforced by authentication plus the server-side staff allow-list on every data request. Sessions expire within one hour; users can sign in again.

All three inboxes support search (reference, name, company, email), filters by status, priority, owner, submission date and overdue follow-up, pagination, an owner and follow-up date per record, an append-only contact history, and time-limited document downloads. Access follows the staff role: sales and engineering see quotations, sales also sees contact messages, and only HR and administrators see applications. Administrators, sales (quotations and contact) and HR (applications) may export the filtered list as CSV, up to 1,000 records. Exports leave out internal notes, messages and document names, are protected against spreadsheet formula injection, and every export is written to the audit log with its record count and filter scope. A workload overview shows open, new, overdue and unassigned records and the quotation conversion rate. Recruitment has its own pipeline (new → screening → interview → offer → hired / not selected / withdrawn); outcomes are only ever set by a person. The optional CV must be PDF, at most 10 MB; extension and size checks are not malware screening. Keep the contact and careers flags disabled while the site has demo content. Remove expired drafts in both tables through the staff dashboard.

### Email confirmations and staff notifications

Submissions queue emails in the `forge_email_outbox` table when they are finalized: a bilingual confirmation with the reference number to the submitter, and a notification to each active staff member whom an administrator has opted in (Staff management → “Email notifications”) and whose role can read that inbox. Notifications contain only the reference number and a dashboard link, never submitted personal data or files. Each message is queued once (idempotent keys), sent straight after the submission where the platform allows background work, and retried with backoff (2 min, 10 min, 30 min, 2 h, 6 h). After six attempts, or on a permanent SMTP rejection, a message is marked failed. Recipient addresses are erased from the outbox once a message is sent or abandoned, and stored errors are short codes only. Administrators see queued, retrying, failed and sent counts in the workload overview, with an alert when any message has failed.

| Variable | Value |
|---|---|
| NUXT_EMAIL_ENABLED | `true` only after SMTP delivery and the sender domain are verified |
| NUXT_SMTP_HOST / NUXT_SMTP_PORT | Authenticated SMTP server, port 587 (STARTTLS) or 465 (TLS) |
| NUXT_SMTP_USER / NUXT_SMTP_PASSWORD | SMTP credentials, **server-only** |
| NUXT_EMAIL_FROM | Sender on the company domain, e.g. `FORGE Engineering <no-reply@company.hu>` |
| NUXT_EMAIL_REPLY_TO | Optional monitored reply address |
| CRON_SECRET | Random 32+ character secret for the email retry worker and the daily maintenance job |

Before enabling: publish SPF, DKIM and DMARC records for the sender domain at the DNS provider, and send test messages to a few mailbox providers. The same SMTP account can be configured in Supabase (Authentication → Emails → SMTP settings) so staff invitations and password resets work, after which `NUXT_STAFF_EMAIL_ENABLED=true` can be set. Schedule `GET /api/forge/internal/outbox` with the header `Authorization: Bearer <CRON_SECRET>` every 5–10 minutes (for example with Vercel Schedules) so retries happen without new traffic. Bounces that arrive after the SMTP server has accepted a message are not tracked yet; that needs the chosen provider's webhook.

### Document safety and abuse limits

- **File content checks:** at submission, the first 4 KB of every upload is checked against its extension (PDF, PNG, JPG, DOCX, XLSX, DWG, DXF, IFC). A file whose content does not match, or that was stored with a browser-renderable type (HTML, SVG, XML, script), is deleted and the submission is refused with a bilingual message. Uploads are stored as `application/octet-stream`, and staff downloads are short-lived signed links served as attachments.
- **Malware scanning is not in place.** Documents stay labelled as unscanned in the dashboard until a scanner is chosen.
- **Limits:** per client address per hour: 8 quote drafts, 6 contact/career drafts, 40 finalize calls. Per sender email address and form: 4 drafts an hour. Site-wide: 200 drafts and 60 drafts with uploads an hour. API bodies must be JSON of at most 64 KB; server functions on Vercel stop after 60 seconds. Values are in `server/utils/forgeAbuse.ts` and the route files.
- **Daily maintenance:** `vercel.json` schedules `GET /api/forge/internal/maintenance` at 03:30 UTC. Vercel sends `Authorization: Bearer <CRON_SECRET>`; without the variable the job is refused. It deletes expired drafts (the row first, then only that row's files, so submitted documents are never touched) and then stored files that no record references and that are older than a day. The **Clean up drafts** button in the dashboard runs the same job.

## 3. Verification before launch

- Submit a non-sensitive test inquiry with zero attachments and another with a test PDF. Check that the confirmation reference matches the dashboard entry.
- Test incorrect credentials, a Supabase user not on the staff list, and a deactivated staff user. Confirm direct unauthenticated API requests cannot retrieve records or file links.
- Confirm the private bucket cannot serve an object publicly. Test signed document download from an authorized staff session.
- Check that repeated submissions are rate limited, that expired upload URLs fail gracefully, and that concurrent staff updates return a conflict rather than silently overwrite notes.
- Remove demo branding and fictional information when onboarding a real company. Publish company-approved privacy and retention notices before collecting personal or confidential data.
- Configure actual database and **separate Storage-object backups** with tested restores. The database backups do not contain the uploaded files.
- Email delivery is built but disabled until SMTP is configured (see above). There is still no malware scanning, external CRM or scheduled backup/cleanup. Do not treat file metadata or extensions as a malware check. Add scanning before allowing untrusted files into internal workflows, and agree a retention schedule with the company. Use the dashboard's “Remove expired drafts” operation regularly; it only removes unsubmitted drafts after the upload window plus one hour. Add a scheduled, authenticated cleanup job for unattended operation.
- Review rate limiting, storage usage limits and required file size with the business before launching. The existing limit is 5 files of 10 MB each; larger BIM files should use a separate secure transfer workflow or resumable upload implementation.

## 4. Rollback

Set `NUXT_PUBLIC_INQUIRIES_ENABLED=false` and redeploy to return the public quote wizard to non-transmitting demo mode. This disables the deployed admin interface and API but does not delete Supabase data.
