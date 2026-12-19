# FORGE Engineering — production-readiness checklist

**Updated:** 19 December 2026 — finished items are removed; only remaining work is listed.  
**Scope:** From functional portfolio reference to a maintainable, secure, real-company B2B website. Actual content entry is a separate handover dependency. No paid upgrade, new vendor, or production activation is implied by listing a task.

**Priority:** P0 = before collecting real customer or applicant data; P1 = before public/company launch; P2 = recommended operational maturity; P3 = optional business expansion.

## Phase 1 — Close current verification gaps (P0)

These are live checks; they need a staging environment (Phase 6) and an MFA sign-in.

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
- [ ] Define and build staff-controlled access, correction, export and deletion requests, including related documents and logs.
- [ ] Automate approved retention/deletion rules and safe exceptions for records requiring preservation.
- [ ] Review cookie/analytics behavior and implement appropriate choices for optional tracking before enabling it.
- [ ] Review hosting/data location, vendor arrangements, confidentiality, logging and access with the company's responsible person/legal reviewer.
- [ ] Review Nuxt/API security: HTTPS, CSP and other headers, CSRF/origin handling, injection/XSS, request validation, IDOR, session security and caching.
- [ ] Audit dependency vulnerabilities, secrets in repository/build logs, and permission scope; document credential rotation and incident procedures.
- [ ] Perform independent security testing and resolve high-risk findings before collecting actual data.

## Phase 6 — Reliability, environments and recovery (P0/P1)

- [ ] Establish distinct development/staging and production environments, with isolated Supabase projects and synthetic staging data.
- [ ] Standardize local setup, environment variables, and reproducible Supabase migrations; reconcile hosted/local migration version history (hosted versions differ from the repo file names).
- [ ] Use safe migration rollout/backward compatibility with a documented rollback procedure; rehearse recovery from a failed deploy.
- [ ] Configure production hosting/database plan and usage limits appropriate to commercial traffic, availability and document volume; no purchase without owner approval.
- [ ] Configure scheduled database backups and separate Storage-object backups, encrypted and access-controlled as appropriate.
- [ ] Test restoring database and files in isolation; document recovery objectives, ownership and recovery instructions.
- [ ] Configure uptime checks for public pages, APIs, database workflow and dashboard; establish alert recipients.
- [ ] Add server error reporting, structured redacted logs, request correlation and alerting for failed/slow submissions, email failures and storage limits.
- [ ] Add maintenance mode, failure messaging and fallback contact route that does not lose submissions.
- [ ] Load-test representative simultaneous submissions/uploads; measure latency and capacity and remediate bottlenecks.

## Phase 7 — Content management (P1/P2)

- [ ] Build a restricted CMS for services, industries, projects/case studies, team, careers, insights and business/contact settings.
- [ ] Support CRUD, bilingual HU/EN editing, drafts, preview, publication/unpublication, slugs and redirects.
- [ ] Validate content relationships, required translations, media attributes, alt text and project timeline/technical fields.
- [ ] Implement media library with safe staff uploads, image optimization, ownership/credit information and accessible alternatives.
- [ ] Add editor/publisher role controls, revision history, audit logging and restore previous version.
- [ ] Ensure published changes update cached pages, project links, SEO metadata, sitemap and feeds safely.
- [ ] Migrate existing typed demo content into the CMS without losing current visual design or bilingual routes.

## Phase 8 — Public UX, accessibility and performance (P1)

- [ ] Review homepage/service pages, key calls to action and contact paths against the company's actual customer journey.
- [ ] Improve complex quote wizard guidance, validation, progress saving/recovery and mobile usability without retaining sensitive data unnecessarily.
- [ ] Make live forms clearly non-binding and provide accurate expected response instructions.
- [ ] Test mobile/desktop layouts, language switching, long translations, modal focus, keyboard navigation and form error announcements.
- [ ] Complete manual accessibility testing with keyboard and screen readers; fix remaining automatic/manual findings.
- [ ] Test Chrome, Firefox, Safari and Edge, supported mobile browsers, low bandwidth and reduced-motion behavior.
- [ ] Measure Core Web Vitals on deployed production pages; improve mobile LCP, image delivery, caching, loading and JavaScript bundle size.
- [ ] Add safe 404/error pages, loading states, validation states, broken-link checks and network failure recovery.

## Phase 9 — Search visibility and business analytics (P1/P2)

- [ ] Configure actual canonical domain, HTTPS redirects, localized hreflang, titles/descriptions, sitemap and robots rules.
- [ ] Add accurate structured data for the real organization, service, article and legitimate job listings; validate it.
- [ ] Ensure private/admin, staging and demo content stay out of public indexing; enable indexing only after owner approves launch.
- [ ] Configure Google Search Console and relevant webmaster tools; submit and check the sitemap, canonical URLs and indexed pages.
- [ ] Set up privacy-aware event tracking for quote starts/completion, contact submissions and service/project interest, without sending personal form details.
- [ ] Define reporting and conversion metrics useful to the business; validate data quality and alerting for failures.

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
