# FORGE Engineering — pre-client readiness checklist

**Updated:** 19 December 2026  
**Scope:** Remaining development, synthetic staging verification and reusable documentation that can be completed without a real customer, company data, a customer-owned domain or paid provider. Completed items are not listed. This is **not** a production launch approval.

**After a client is signed:** Follow the [revised Hungarian launch and handover manual (v1.1)](FORGE_Elesitesi_es_Ugyfelatadasi_Kezikonyv.md). The [PDF](FORGE_Elesitesi_es_Ugyfelatadasi_Kezikonyv.pdf) on GitHub is still the earlier revision; use the v1.1 source until the regenerated PDF has been uploaded. Customer-dependent procurement, configuration, final acceptance, live activation, ongoing customer operations and optional business extensions are documented there, not in this checklist. No real personal or confidential data in developer staging.

**Priority:** P0 = reusable security or functional gate; P1 = pre-client quality/verification; P2 = reusable maintenance preparation. Phase numbers remain aligned with the previous roadmap.

## Phase 1 — Close current verification gaps (P0)

- [ ] Verify HU/EN quotation submission in isolated staging: no attachments, a genuine synthetic PDF and multiple permitted technical-file fixtures.
- [ ] Verify direct signed uploads, attachment size/type errors (including renamed files), duplicate files, interrupted uploads, expiration, retries and final submission.
- [ ] Verify staff-only signed downloads, invalid and expired download links, and denial of anonymous/direct file access.
- [ ] Test contact and career flows end to end using only synthetic records/CVs: reference, dashboard item, download if applicable and status update.
- [ ] Verify success/error feedback, retry without duplicate records and concurrent edit conflict behavior.

## Phase 2 — Staff identity, permissions and administration (P0)

- [ ] Verify session revocation and individual TOTP enrollment with synthetic staff test accounts; test approved role, MFA, unauthorized, deactivated and wrong-role cases in staging.
- [ ] Exercise invitation/password-reset paths, exact redirect allow-list and expiry in an isolated Auth email test setup (controlled test mail only, no customer sender/domain required).

## Phase 3 — Notifications and lead operations (P1; security-sensitive parts P0)

- [ ] Exercise bilingual notifications and staff routing with synthetic recipients and a local/isolated test SMTP sink or fake sender; verify outbox processing, idempotency, retry/permanent error handling and no sensitive attachments or unnecessary PII.
- [ ] Test authenticated invocation of the outbox worker, including denied requests and failed delivery/recovery, without activating a real customer schedule or domain.

## Phase 4 — Secure document handling and abuse protection (P0)

- [ ] Implement and test reusable fail-closed upload quarantine/scanning integration: pending, clean, infected, error and timeout states; no downloadable link for non-clean documents. Use a fake scanner or harmless fixtures in tests; production scanner selection/integration acceptance is a client launch gate.
- [ ] Verify maintenance endpoint authentication and draft/orphan cleanup against synthetic records; confirm submitted records and documents are preserved, and missing/incorrect secrets are denied.
- [ ] Live staging checks: storage access isolation, signed-link scope and expiry, burst submissions and interrupted uploads.

## Phase 5 — Data handling, privacy and security (P0)

- [ ] Implement configurable, default-disabled retention enforcement, a dry-run, preservation/hold exceptions and safe related-file cleanup; test approved-rule simulations with synthetic data. Real periods, legal basis, exceptions and activation are client decisions.
- [ ] Test admin lookup, export and erasure with synthetic records; verify role authorization, redacted logs, associated-file cleanup and failure recovery.
- [ ] Complete reusable security review and negative tests of Auth/RLS/API/storage, rate limits, secrets, upload and data handling; fix high-risk findings. Independent review of the actual client deployment remains part of launch.

## Phase 6 — Reliability, environments and recovery (P0/P1)

- [ ] Finish the existing staging setup: separate Preview credentials, disabled public signups, test admin/MFA, access protection, no indexing, no production data. Verify health reports the configured database is healthy.
- [ ] Rehearse application rollback in an isolated test deployment; verify compatibility and that no live data/environment is affected.
- [ ] Rehearse synthetic database, Auth/role relationships and both storage buckets backup/restore into an isolated recovery target; document results and limitations, including file bytes and integrity.
- [ ] Verify the uptime workflow and failure/alert path using a controlled test target, and check structured log redaction and request IDs.
- [ ] Load-test representative simultaneous synthetic submissions/uploads in staging; measure latency/capacity and remediate bottlenecks.

## Phase 7 — Content management (P1)

- [ ] Enable CMS in staging only, run one-time synthetic import, and verify bilingual editing, preview, publication/unpublication, slug change, revision restore, image upload, role boundaries and public/private content isolation.

## Phase 8 — Public UX, accessibility and performance (P1)

- [ ] Complete manual keyboard and screen-reader testing (NVDA/VoiceOver or available equivalents); fix findings.
- [ ] Test Firefox, Safari and Edge, physical mobile browsers and representative low-bandwidth conditions.
- [ ] Measure baseline page performance and Core Web Vitals proxies on deployed test pages; tune image delivery, caching/mobile LCP and bundle budgets. Actual customer traffic metrics are checked after launch.

## Phase 9 — Search visibility and business analytics (P1)

- [ ] Smoke-test deployed demo/preview noindex, robots, bilingual canonical/hreflang and sitemap behavior, private-route restrictions and PII-free analytics events using synthetic data. Domain registration, real-company schema validation, Search Console and real conversion analytics are client tasks.

## Phase 10 — Reusable release and handover preparation (P0/P1)

- [ ] Complete reusable deployment, staff onboarding, editor, support, backup/restore, data requests, incident and maintenance instructions; reconcile the runbooks with implemented functionality and current migration/feature-switch instructions.
- [ ] Update README, setup instructions and architectural notes to reflect current implementation.
- [ ] Run typecheck, lint, unit, integration, end-to-end, accessibility, security, performance and restore checks against the release candidate with synthetic data; record evidence and test the generic release gates.

## Phase 11 — Reusable maintenance preparation (P2)

- [ ] Document/test dependency and security update procedure, automated regression testing and staged backup/restore drill process; client maintenance schedule, ownership and recurring production operations are not pre-client tasks.

**Definition of done:** A documented, deployable template passes its reusable functional, security, recovery and quality gates in an isolated synthetic environment. Real customer data collection and public launch still require the separate customer-specific approvals, configuration and acceptance in the launch/hand-over guide.
