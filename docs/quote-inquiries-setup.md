# FORGE live quotation system — deployment guide

The public website remains a demonstration when `NUXT_PUBLIC_INQUIRIES_ENABLED=false`. When explicitly enabled, its quotation wizard sends the project brief to a Nuxt server API, which persists it in Supabase and issues short-lived upload URLs for private technical files. A successful confirmation includes a unique reference. Contact messages and career applications have separate opt-in flags, a private PDF upload capability for CVs and staff inboxes. Public content management is a future phase.

## 1. Supabase setup

1. Create a dedicated project, preferably in an EU region for a Hungarian deployment.
2. Run `supabase/migrations/202612190001_quote_inquiries.sql` once in the SQL editor or using the Supabase CLI. It creates the inquiry table, staff allow-list, rate limits and private bucket. Never use a public bucket for project documents.
   Apply `supabase/migrations/20261219151953_forge_contact_career_submissions.sql` as well. This creates a separate server-only contact and recruitment inbox; it shares the private document bucket.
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

Contact and application inboxes support pagination, status changes, internal notes, and time-limited CV downloads. All allow-listed staff currently have access to all three inboxes; do not authorize general staff until a role-based access policy (including recruitment access) is agreed. The optional CV must be PDF, at most 10 MB; extension and size checks are not malware screening. No email notification is sent yet. Keep the two new flags disabled while the site has demo content. Remove expired drafts in both tables through the staff dashboard.

## 3. Verification before launch

- Submit a non-sensitive test inquiry with zero attachments and another with a test PDF. Check that the confirmation reference matches the dashboard entry.
- Test incorrect credentials, a Supabase user not on the staff list, and a deactivated staff user. Confirm direct unauthenticated API requests cannot retrieve records or file links.
- Confirm the private bucket cannot serve an object publicly. Test signed document download from an authorized staff session.
- Check that repeated submissions are rate limited, that expired upload URLs fail gracefully, and that concurrent staff updates return a conflict rather than silently overwrite notes.
- Remove demo branding and fictional information when onboarding a real company. Publish company-approved privacy and retention notices before collecting personal or confidential data.
- Configure actual database and **separate Storage-object backups** with tested restores. The database backups do not contain the uploaded files.
- The first release does not provide automatic email delivery, malware scanning, external CRM, MFA workflow, or scheduled backup/cleanup. Do not treat file metadata or extensions as a malware check. Add scanning before allowing untrusted files into internal workflows, and agree a retention schedule with the company. Use the dashboard's “Remove expired drafts” operation regularly; it only removes unsubmitted drafts after the upload window plus one hour. Add a scheduled, authenticated cleanup job for unattended operation.
- Review rate limiting, storage usage limits and required file size with the business before launching. The existing limit is 5 files of 10 MB each; larger BIM files should use a separate secure transfer workflow or resumable upload implementation.

## 4. Rollback

Set `NUXT_PUBLIC_INQUIRIES_ENABLED=false` and redeploy to return the public quote wizard to non-transmitting demo mode. This disables the deployed admin interface and API but does not delete Supabase data.
