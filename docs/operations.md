# FORGE Engineering — operations guide

How to run, release, roll back, pause and monitor the site. Supabase setup and feature switches are in `quote-inquiries-setup.md`; security procedures are in `security-review.md`.

## 1. Local setup

1. Install Node.js 22 or newer, then run `npm ci`.
2. Copy `.env.example` to `.env`. With no values filled in, the site runs as the non-transmitting demo; nothing is sent anywhere.
3. To work on the live forms or dashboard, point `.env` at the **staging** Supabase project (never production), set `NUXT_PUBLIC_INQUIRIES_ENABLED=true`, and fill in the staging keys and a 32+ character `NUXT_INQUIRY_RATE_LIMIT_SECRET`.
4. `npm run dev` starts the site at http://localhost:3000. Security headers and the dashboard's strict policy apply only to production builds (`npm run build`, then `node .output/server/index.mjs`).
5. Before pushing: `npm run typecheck`, `npm run lint`, `npm run test:unit`, and for UI changes `npm run build` followed by `npm run test:e2e`. GitHub CI runs the same checks on every push.

## 2. Environments

| Environment | Hosting | Database | Data |
|---|---|---|---|
| Local | Your machine | Staging project, or none (demo) | Synthetic only |
| Preview | Vercel Preview deployments | Staging project | Synthetic only |
| Production | Vercel Production (`main`) | `forge-engineering` (Frankfurt) | Real data after launch |

### Staging project

- Supabase project `forge-engineering-staging` (ref `intcanwdalvrlqsllkxl`, Frankfurt, free plan), API URL `https://intcanwdalvrlqsllkxl.supabase.co`. Same organization as production.
- It has every migration, with the same version history as production. Its schema, grants and bucket were checked to be identical to production.
- Keep only synthetic data in it: made-up names, `@example.com` addresses, test files.
- The free plan pauses a project after a week without use. Restore it from the Supabase dashboard before testing (it takes a minute or two).
- Its keys are in Supabase → Project Settings → API Keys. Put them only in your local `.env` and in Vercel's **Preview** environment, never in Production or in git.
- Setting it up for use (once): in Authentication, turn off public sign-ups, as in production. Then create a staff test account, and make it an administrator in the SQL editor:

  ```sql
  insert into public.forge_staff (user_id, role) values ('<auth user id>'::uuid, 'admin');
  ```

## 3. Database migrations

- Migration files live in `supabase/migrations/`, named `<14-digit version>_<name>.sql`. A unit test rejects other names and duplicate versions.
- **The file's version must equal the version recorded in Supabase** (Database → Migrations, or `supabase migration list`). Applying with the Supabase CLI (`supabase db push`) uses the file name automatically. If a migration is applied another way (SQL editor or an assistant tool), Supabase records the current time instead: rename the file to that recorded version in the same commit.
- Apply every migration to staging first, then to production. If it was applied with a tool that recorded a different version, align both projects to the file's version (or rename the file before production gets it).
- **Write backward-compatible migrations.** Add columns, tables and functions before the code that uses them ships; remove or rename things only in a later release, once no deployed code uses them. Then a code rollback never meets a database it cannot work with.
- Migrations are forward-only. To undo one, write a new migration that reverses it. Destructive changes (dropping or rewriting data) need a backup taken just before.

## 4. Releasing

1. Merge to `main` after CI passes. Vercel builds and deploys production automatically.
2. If the release includes a migration, apply it **before** the deploy when it is additive (the usual case), or follow the release notes when it is not.
3. After the deploy: open the home page, the quote form and the staff dashboard, and check `/api/forge/health` returns `{"status":"ok"}`.

## 5. Rolling back

- **Code:** in Vercel → Deployments, open the last good production deployment and choose **Instant Rollback**. It takes effect in seconds and does not rebuild. Because migrations are backward-compatible, the database does not need to change.
- **Database:** write and apply a reversing migration (section 3). Restoring a whole backup loses everything written since it was taken, so use it only for corruption or data loss.
- After a rollback, fix forward on `main`; a new production deploy replaces the rolled-back one.

## 6. Maintenance mode

Use it during risky migrations, incidents, or storage problems.

1. In Vercel, set `NUXT_PUBLIC_MAINTENANCE_MODE=true` and redeploy (the public pages are prebuilt, so the switch takes effect with the next deploy).
2. While it is on: new quote, contact and application submissions are refused with a "temporarily unavailable" message, the visitor's answers stay on the page, and the form pages show the direct email and phone contact. Submissions that were already in progress can still finish, so no upload is lost. The staff dashboard keeps working.
3. Set it back to `false` and redeploy to resume.

## 7. Content management

Services, industries, projects, team, careers, articles and the contact details can be edited in the staff dashboard's **Content** tab. The engineering, process and sustainability pages stay in code.

**How it works.** Content lives in Supabase (`forge_content`), one row per item, with a draft and a published copy. Visitors only ever get published copies. Every save, publish and restore adds an entry to the item's history (`forge_content_revisions`). Publishing, taking offline, restoring, deleting and importing are also written to the staff audit log. Images live in the public `forge-media` bucket and are served from the site's own address (`/media/<id>.webp`).

**Roles.**

| Role | Can do |
|---|---|
| Content editor (`editor`) | Edit and save drafts, upload images, preview |
| Publisher (`publisher`) | Everything an editor can, plus publish, take offline, delete drafts and images |
| Administrator (`admin`) | Everything, plus the one-time import |

**Switching it on (once per environment).**

1. Apply the migrations (the CMS tables are in `20261219174248_forge_cms.sql`).
2. Set `NUXT_PUBLIC_CMS_ENABLED=true` in Vercel, alongside the Supabase keys, and redeploy. Content pages are then rendered on request and cached by the CDN for a minute instead of being prebuilt.
3. Sign in as an administrator, open **Content** and choose **Import the current site content**. This copies the content built into the code into the editor as published items. It never overwrites an existing item, so running it again is harmless.
4. Give editors and publishers their roles in **Staff management**.

Until step 3 is done, pages show a "temporarily unavailable" error, so do steps 2 and 3 together (or import on staging first to check). With the switch off (the default) the site uses the content in the code and the Content tab is hidden.

**Everyday use.**

- **Edit → Save draft.** The public site does not change.
- **Preview** opens the real page with the drafts shown. It works only in the browser of a signed-in staff member; the server never puts drafts in a page. A banner shows while previewing.
- **Publish** checks the draft and its links across the site (for example a project pointing to a service that is not published) and refuses with a list of problems. Visitors see the change within about a minute.
- **Changing an address (slug)** of a published project, service or article automatically sends the old address to the new one (301), so links keep working.
- **Take offline** is refused while other published items still link to the item; remove those links first. Published items cannot be deleted: take them offline first.
- **History → Restore** puts an older version back as the draft. Publish it to make it live.
- If two people edit the same item, the second save is refused with "changed by someone else" instead of overwriting.
- **Images** are resized to at most 2400 pixels and converted to WebP in the browser before upload, which also strips camera data such as GPS location. Alternative text in both languages and a credit are required. An image still used by any draft or published item cannot be deleted. Abandoned uploads are removed by the daily maintenance job.

**If Supabase is unreachable,** each server instance keeps serving the last content it loaded. A freshly started instance with nothing loaded shows a "temporarily unavailable" error rather than old or wrong content.

## 8. Monitoring and logs

- **Health endpoint:** `GET /api/forge/health` returns `200 {"status":"ok"}` when the site and database work, and `503` when the database is failing. It reveals no data and is cached for 30 seconds.
- **Uptime check:** `.github/workflows/uptime.yml` checks the home pages, the quote form and the health endpoint every 15 minutes. Set the repository variable `SITE_URL` (GitHub → Settings → Secrets and variables → Actions → Variables) to the production address to turn it on. A failure emails the repository's notification recipients (GitHub → Settings → Notifications → Actions).
- **Server logs:** Vercel → Logs. FORGE writes one JSON line per notable event, without email addresses, form content, query strings or credentials:

  | Event | Meaning |
  |---|---|
  | `backend_request_failed`, `backend_unreachable` | A Supabase call failed (includes the status code and resource). |
  | `server_error` | Any unexpected 5xx error. |
  | `upload_rejected` | A submitted file's content did not match its type. |
  | `email_enqueue_failed`, `email_delivery_failed`, `email_delivery_abandoned` | Email problems (once email is on). |
  | `maintenance_run` | The daily cleanup ran (drafts and leftover files removed). |

- **Request IDs:** every API response carries an `X-Request-Id` header, and every log line includes it. When someone reports a failed submission, ask for the time; search the logs for `"level":"error"` around it, then filter by its `requestId`.
- **Storage and database usage:** Supabase → Project → Usage. The free plan allows 500 MB of database and 1 GB of file storage; check it monthly.

## 9. Backups and restore

**Current state:** the free Supabase plan keeps no downloadable database backups, and Supabase never backs up stored files. This must be decided before real data is collected (see the checklist): either a paid Supabase plan with daily backups, or a scheduled export of the database and the document bucket to private storage the company controls. A restore must then be rehearsed in the staging project.
