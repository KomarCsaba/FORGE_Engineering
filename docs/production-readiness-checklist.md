# FORGE Engineering — production-readiness checklist

**Updated:** 19 December 2026  
**Scope:** From functional portfolio reference to a maintainable, secure, real-company B2B website. Actual content entry is a separate handover dependency. No paid upgrade, new vendor, or production activation is implied by listing a task.

**Priority:** P0 = before collecting real customer or applicant data; P1 = before public/company launch; P2 = recommended operational maturity; P3 = optional business expansion.

## Completed baseline

- [x] Responsive bilingual Nuxt website with services, projects, case studies, engineering diagrams, timelines, insights and careers.
- [x] Corrected language switcher layout and Vercel image prerender issue.
- [x] Structured content and existing search/filter, SEO, accessibility and build checks.
- [x] Dedicated Supabase project in Frankfurt; private document bucket; server-only permissions, RLS and rate limits.
- [x] Eight-step live quotation workflow with persisted records, reference numbers, status and staff notes.
- [x] Contact and career submission APIs and bilingual forms; optional PDF CV; independent activation flags.
- [x] Protected staff dashboard and three separate inboxes.
- [x] Vercel secrets configured; quote flag enabled; synthetic quotation submitted and matching database record verified.
- [x] Public Auth registration disabled; first individual staff account created, confirmed and allow-listed.
- [x] 31 unit tests, 20 browser regression tests, type check, lint, production build, GitHub CI and Vercel deployment passed for commit 45474b5.

## Phase 1 — Close current verification gaps (P0)

- [x] Sign into the live staff dashboard with the first authorized account; verify the synthetic quotation appears and logout works.
- [ ] Verify HU/EN live quotation submission with no attachments, a genuine synthetic PDF and multiple permitted technical files.
- [ ] Verify actual direct signed uploads, attachment size/type errors, duplicate files, interrupted uploads, expiration, retries and final submission.
- [ ] Verify staff-only signed downloads, invalid and expired download links, and denial of anonymous/direct file access.
- [ ] Test live contact and career flows end to end in an isolated test environment; verify CV upload, submission reference, dashboard item and status update.
- [ ] Verify correct error/success feedback, no duplicate record after retry, and concurrent edit conflict behavior.
- [x] Add automated tests exercising the live server/DB workflows, not only the non-transmitting demo and mocked UI.
- [x] Keep live contact and recruiting disabled on the fictional site; label live quotation testing clearly and do not enter genuine personal or confidential documents until approved launch.

## Phase 2 — Staff identity, permissions and administration (P0)

- [x] Implement permission tiers: administrator, sales/engineering, HR, content editor, and read-only where needed.
- [x] Enforce permissions on every server route and download; isolate recruitment/CV information from general staff.
- [ ] Build staff management for invitation, activation/deactivation, role changes and offboarding. *(Built: roles, activation and offboarding work; invitations wait for SMTP in Phase 3.)*
- [ ] Add secure password reset and invitation acceptance flows; verify correct redirect allow-list and email delivery. *(Built; email delivery not yet configured or verified.)*
- [ ] Add MFA for privileged users and appropriate session expiry/re-authentication; verify session revocation.
- [x] Add a protected audit trail for access-sensitive actions, account changes, status changes, file downloads, and expired-draft cleanup. (Exports and submitted-record deletions are not implemented yet; their audit events must accompany those features.)
- [x] Test unauthorized, deactivated and wrong-role users against all APIs, including direct requests and ID tampering. *(Automated against a simulated backend; a test fails if a new admin route is not covered. Repeat live in staging.)*


### Current verification (19 December 2026)

- Live: the owner confirmed sign-in, quotation visibility, real PDF upload and authorized download, and sign-out. Multiple technical files and expired/invalid signed links still need live checks.
- Automated: isolated server-handler tests exercise authentication, inactive/revoked accounts, role-based access and direct IDs; draft creation, missing/mismatched file metadata, repeated finalization, expired/incorrect tokens, and stale edits. A real Supabase transaction verified the audit trigger, real Auth session registration/revocation, denied self-demotion and invalid session IDs; all test changes were rolled back.
- Staff security: six roles; HR-only recruitment access (plus administrators); TOTP for all staff before access to records; Secure HttpOnly SameSite=Strict cookie for up to one hour. Public Auth registration is disabled. Supabase TOTP is enabled and password-only sessions have a 15-minute verification limit. The current authorized account was promoted to administrator. Staff must re-sign in and enroll a TOTP authenticator themselves.
- Staff emails: exact production callback is allow-listed in Supabase; invitation and recovery APIs/UI are implemented but intentionally disabled until SMTP delivery is configured and tested in Phase 3. No new vendor or paid plan was added. A real staging environment and end-to-end CV/contact tests remain outstanding.
- The fictional site now warns users to submit only synthetic data. HU/EN privacy notice is printable and linked before submission; it is a demonstration notice, not a company-approved GDPR notice. The real controller identity, processing bases, retention and other required details must be completed and approved before actual personal data is collected.
- Requested UX follow-ups: branded sign-out confirmation and custom bilingual month calendar with direct month entry and year navigation.

## Phase 3 — Notifications and lead operations (P1; security-sensitive parts P0)

- [ ] Select and configure a transactional email provider and verified sender domain; configure SPF, DKIM and DMARC.
- [ ] Send a customer/candidate confirmation with reference number and appropriate next-step wording in the selected language. *(Built, bilingual; switched off until SMTP is configured.)*
- [ ] Route new quote, contact and recruitment notifications to designated staff; avoid PII or confidential attachments in notification emails. *(Built: administrator opt-in per staff member, filtered by role; reference number and link only. Switched off until SMTP is configured.)*
- [ ] Add an outbox/queue with idempotent delivery, retries, delivery/bounce status and failure alerts. *(Built: idempotent outbox, leased delivery, backoff retries, sent/failed status and a dashboard alert. Not built: post-acceptance bounce tracking, which needs the chosen provider's webhook.)*
- [x] Add dashboard search, filters by reference/date/status, priority and assignee; retain pagination.
- [x] Assign owners, internal follow-up dates and reminders; record changes and contact history. *(Reminders are overdue flags and counts in the dashboard; no reminder emails.)*
- [ ] Add business-approved status pipelines, including contact and hiring workflows; keep hiring outcomes under human control. *(Built: separate contact and recruitment pipelines; outcomes are set only by staff. The stages still need the company's approval.)*
- [x] Add secure, permission-checked export and reporting with privacy safeguards, or a CRM integration instead of duplicate lead systems.
- [x] Add dashboard summaries of new, overdue and completed work and basic quote conversion metrics.

### Phase 3 verification (19 December 2026)

- Code: migration `20261219200000_forge_lead_operations.sql`; search, filter and export endpoints; contact history; workload summary; notification opt-in; SMTP email outbox with a scheduled retry worker. See `docs/quote-inquiries-setup.md`.
- Automated: 67 unit tests (including all admin routes against signed-out, deactivated, revoked and wrong-role sessions; export permissions and audit; assignee limits; cross-inbox ID tampering; outbox retry and failure classification; locale message compilation), 20 browser regression tests, type check, lint and production build all pass. The dashboard was checked visually in both languages and on mobile against a mocked API.
- Not yet done: the migration has only been syntax-checked with the PostgreSQL parser. It has not been applied to the hosted Supabase project. Email stays switched off (`NUXT_EMAIL_ENABLED=false`) until an SMTP service and sender domain (SPF, DKIM, DMARC) are chosen and verified; this is a vendor decision for the owner. The recruitment stages need business approval.

## Phase 4 — Secure document handling and abuse protection (P0)

- [ ] Define allowed document types, size/count limits, and business requirements for large CAD/BIM transfers.
- [ ] Validate file content/signature and server-side metadata, not just filenames/MIME declarations.
- [ ] Quarantine new files; scan for malware using a vetted scanner and release only clean files for staff access.
- [ ] Restrict risky active content and enforce safe download response headers; never render untrusted uploaded documents inline.
- [ ] Add automated expired-draft/object reconciliation and orphan cleanup; verify cleanup cannot delete submitted or retained documents.
- [ ] Harden anti-spam, per-route rate limits, CAPTCHA/bot protection if justified, and request body/time limits.
- [ ] Add safe idempotency/retry handling, duplicate submission controls and protection against file upload abuse/cost spikes.
- [ ] Test storage access isolation, signed URL scope/expiry, malicious files, abuse bursts and interrupted requests.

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
- [ ] Standardize local setup, environment variables, and reproducible Supabase migrations; reconcile hosted/local migration version history.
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
