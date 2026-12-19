# FORGE Engineering — production-readiness checklist

**Updated:** 19 December 2026 — finished items are removed; only remaining work is listed.  
**Scope:** From functional portfolio reference to a maintainable, secure, real-company B2B website. Actual content entry is a separate handover dependency. No paid upgrade, new vendor, or production activation is implied by listing a task.

**Priority:** P0 = before collecting real customer or applicant data; P1 = before public/company launch; P2 = recommended operational maturity; P3 = optional business expansion.

## Phase 1 — Close current verification gaps (P0)

These are live checks; they need the staging project once its setup is finished (Phase 6) and an MFA sign-in.

- [ ] Verify HU/EN live quotation submission with no attachments, a genuine synthetic PDF and multiple permitted technical files.
- [ ] Verify actual direct signed uploads, attachment size/type errors (including a renamed file being rejected), duplicate files, interrupted uploads, expiration, retries and final submission.
- [ ] Verify staff-only signed downloads, invalid and expired download links, and denial of anonymous/direct file access.
- [ ] Test live contact and career flows end to end in an isolated test environment; verify CV upload, submission reference, dashboard item and status update.
- [ ] Verify correct error/success feedback, no duplicate record after retry, and concurrent edit conflict behavior.

## Phase 2 — Staff identity, permissions and administration (P0)

- [ ] Send staff invitations once email works (Phase 3); the rest of staff management is built.
- [ ] Verify password reset and invitation acceptance emails, including the redirect allow-list, once email works.
- [ ] Verify live that session revocation works, and that each staff member signs in again and enrolls their own TOTP authenticator.
- [ ] Repeat the unauthorized, deactivated and wrong-role tests live in staging (they pass against a simulated backend).

## Phase 3 — Notifications and lead operations (P1; security-sensitive parts P0)

- [ ] Choose a transactional email provider (SMTP) and verified sender domain; configure SPF, DKIM and DMARC. *(Owner's vendor decision; this unblocks the items below and Phase 2 emails.)*
- [ ] Turn on email: set the SMTP variables, `NUXT_EMAIL_ENABLED=true` and `CRON_SECRET`; send test confirmations to a few mail providers.
- [ ] Choose which staff receive new-submission notifications (Staff management).
- [ ] Schedule the email retry worker (`/api/forge/internal/outbox`, every 5–10 minutes).
- [ ] Add bounce tracking through the chosen provider's webhook.
- [ ] Get the company's approval for the contact and recruitment pipeline stages.

## Phase 4 — Secure document handling and abuse protection (P0)

- [ ] Confirm with the company the allowed types (PDF, DWG, DXF, IFC, XLSX, DOCX, PNG, JPG) and the 10 MB / 5-file limits; decide how large CAD/BIM packages are transferred.
- [ ] Choose a malware scanner (hosted service or self-hosted) and scan new uploads, releasing only clean files to staff. Until then the dashboard marks documents as unscanned.
- [ ] Set `CRON_SECRET` (at least 32 characters) in Vercel so the daily cleanup schedule in `vercel.json` runs; check its first run.
- [ ] Decide whether bot protection (CAPTCHA or Vercel BotID) is needed once real traffic is seen.
- [ ] Live checks in staging: storage access isolation, signed-link scope and expiry, a burst of submissions, and an interrupted upload.

## Phase 5 — Data handling, privacy and security review (P0)

- [ ] Agree the data inventory, data owners, purpose, retention periods and authorized recipients for quote, contact and applicant data.
- [ ] Publish company-approved bilingual privacy and recruitment notices, and clear document/confidentiality instructions at relevant forms.
- [ ] Decide how correction requests are handled. *(Lookup, export and erasure are built: Data requests tab, administrators only.)*
- [ ] Automate approved retention/deletion rules and safe exceptions for records requiring preservation. *(Needs the retention periods above first.)*
- [ ] Review hosting/data location, vendor arrangements, confidentiality, logging and access with the company's responsible person/legal reviewer.
- [ ] Turn on leaked-password protection in Supabase Auth (Authentication → Password security).
- [ ] Name the incident owner and data-protection contact for the procedures in `docs/security-review.md`.
- [ ] Perform independent security testing and resolve high-risk findings before collecting actual data.

## Phase 6 — Reliability, environments and recovery (P0/P1)

Runbook: `docs/operations.md` (local setup, migrations, release, rollback, maintenance mode, monitoring, logs).

- [ ] Finish staging setup (project `forge-engineering-staging` exists with all migrations): turn off public sign-ups, create a staff test admin, and put its keys in Vercel's Preview environment.
- [ ] Rehearse a Vercel Instant Rollback once, following the runbook.
- [ ] Configure production hosting/database plan and usage limits appropriate to commercial traffic, availability and document volume; no purchase without owner approval.
- [ ] Decide on backups: the free plan has no downloadable database backups and Supabase never backs up stored files. Either a paid plan, or a scheduled export of the database and documents to company-controlled private storage.
- [ ] Test restoring database and files in staging; document recovery objectives and ownership.
- [ ] Turn on the uptime check: set the GitHub repository variable `SITE_URL` and choose who receives failure emails.
- [ ] Decide on error alerting beyond the uptime check (an error-reporting service or Vercel log alerts); structured logs and request IDs are in place.
- [ ] Load-test representative simultaneous submissions/uploads in staging; measure latency and capacity and remediate bottlenecks.

## Phase 7 — Content management (P1/P2)

- [ ] Switch the CMS on (docs/operations.md, section 7): on staging first, set `NUXT_PUBLIC_CMS_ENABLED=true` with the Supabase keys, sign in as an administrator, run the one-time import, and check editing, preview, publishing, a slug change, restore and an image upload end to end. Then do the same in production and assign editor/publisher roles.

## Phase 8 — Public UX, accessibility and performance (P1)

Implemented in code & automated tests: bilingual `app/error.vue` recovery page (`404`/`503`/`5xx`), non-sensitive `sessionStorage` quote draft recovery (`app/utils/quoteDraftStorage.ts`), ARIA validation summaries with first-invalid-field focus, focus trapping in mobile and career modals, live-form offline/network retry recovery, non-binding & expected-response notices, and automated broken-link + WCAG 2.2 AA `axe-core` checks across public routes. Remaining external/manual checks:

- [ ] Review homepage/service pages, key calls to action, contact paths, and form response-time SLAs against the company's actual customer journey.
- [ ] Complete manual accessibility testing with keyboard and screen readers (VoiceOver, NVDA); fix any remaining manual findings.
- [ ] Test Firefox, Safari, and Edge alongside physical mobile browsers and real low-bandwidth conditions.
- [ ] Measure Core Web Vitals on deployed production pages after Phase 10 activation; fine-tune mobile LCP, image delivery, caching, and bundle budgets if needed.

## Phase 9 — Search visibility and business analytics (P1/P2)

Implemented in code & automated tests: normalized canonical/hreflang generation (`app/utils/seo.ts`, `useForgeSeo.ts`), preview/demo/staging `noindex` & `robots.txt` guards (`buildRobotsTxt`, `X-Robots-Tag` on `/admin`, `/privacy`, `/forge-staff-auth`, `/api/forge/**`), bilingual `sitemap.xml` with `xhtml:link` alternates and XML escaping, `realCompanyMode`-gated Schema.org JSON-LD builders (`app/utils/structuredData.ts`), and strict PII-free `@vercel/analytics` conversion tracking (`app/utils/analytics.ts`, `useForgeAnalytics.ts`). Remaining launch/external items:

- [ ] Set the live domain (`NUXT_PUBLIC_SITE_URL`), verify HTTPS redirects on the custom domain, and enable `NUXT_PUBLIC_REAL_COMPANY_MODE=true` + `NUXT_PUBLIC_ALLOW_INDEXING=true` only at Phase 10 launch approval.
- [ ] Validate rendered JSON-LD (`Organization`, `Service`, `Article`, and legitimate `JobPosting`) with Google Rich Results Test / Schema Validator once real company content is active.
- [ ] Configure Google Search Console and relevant webmaster tools; submit `sitemap.xml`, check canonicals, and verify private/admin/preview routes remain unindexed.
- [ ] Review live Vercel Web Analytics conversion funnels (`quote_started`, `quote_step_completed`, `quote_submitted`, `contact_submitted`, `career_application_submitted`, content interest) and set up production alerting if tracking failures occur.

## Phase 10 — Company handover and launch gate (P0/P1; content inputs excluded from development estimates)

- [ ] Replace fictional contact, organization, services, projects, staff, vacancies, photos and claims with verified, approved real information.
- [ ] Obtain rights/approval for real imagery, plans, client references, staff details and any claims; remove unverified credentials/certification claims.
- [ ] Confirm legal/brand/privacy copy and confidentiality expectations with the responsible company stakeholders.
- [ ] Set up real domain, verified email sender, operational inbox owners and response times.
- [ ] Document deployment, staff onboarding, editors' workflows, backup/restore, data requests, incident response and ongoing maintenance.
- [ ] Update README, setup instructions and architectural notes to reflect current live functionality, migrations and feature switches.
- [ ] Define release acceptance criteria and have staff complete operational UAT: quote, file, contact, HR and content flows.
- [ ] Run typecheck, lint, unit, integration, end-to-end, accessibility, security, performance and restore checks; record release evidence.
- [ ] Remove or clearly isolate synthetic test records according to the agreed cleanup process; ensure actual data never enters staging.
- [ ] Approve the launch checklist, activate eligible feature flags and indexing, smoke-test the production site, and hand over access.

## Phase 11 — Ongoing maintenance (P2)

- [ ] Define maintenance owner, support contact, review intervals and incident escalation process.
- [ ] Schedule dependency/security upgrades, automated regression tests and regular backup restore drills.
- [ ] Review permissions, inactive accounts, rate limits, logs, storage/database usage, cost and incident alerts.
- [ ] Review content freshness, accessibility, broken links, analytics and real enquiry conversion regularly.
- [ ] Reassess storage/security, retention and hosting arrangements as the company grows.

## Phase 12 — Optional business extensions (P3; only if the company needs them)

- [ ] CRM/ERP integration and automated lead handoff to existing sales tools (if not included in Phase 3).
- [ ] Client portal with authenticated project/document access and explicit per-client permissions.
- [ ] Secure tender/document exchange for large BIM/CAD packages with resumable transfer.
- [ ] Project progress updates and milestone reporting for authorized clients.
- [ ] Advanced proposal/quotation generation, versioning and approval workflow; no automated binding engineering estimate.
- [ ] Recruitment ATS integration, interview coordination and applicant communications.
- [ ] Additional languages, office locations and market-specific services.

**Definition of done:** An authorized business representative can independently manage content, leads and staff; public submissions and private files work securely; incidents, backups and recovery are tested; the real company approves content and data-handling arrangements; and production launch passes documented acceptance checks.
