# FORGE Engineering — security review and operating procedures

**Review date:** 19 December 2026 (internal review, not an independent penetration test)
**Scope:** Nuxt application, server API routes, Supabase database/Auth/Storage configuration, dependencies and repository.

## 1. What was checked

| Area | Result |
|---|---|
| HTTPS | Vercel serves HTTPS only; the site now also sends `Strict-Transport-Security` (2 years, subdomains). |
| Security headers | Added site-wide: Content-Security-Policy, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. API responses use `default-src 'none'`. |
| Content Security Policy | Public pages: scripts only from the site itself; Nuxt's two inline bootstrap scripts need `'unsafe-inline'` because the pages are prerendered. Public pages render no visitor-supplied data. **Staff dashboard** (which shows submitted data): strict policy, inline scripts run only with a fresh per-request nonce, connections only to the site. No third-party scripts, framing, plugins or external form targets anywhere. |
| CSRF / origin | Every route that changes data calls `requireSameOrigin` (a test fails if a new one does not). Staff cookie is `HttpOnly`, `Secure`, `SameSite=Strict`, scoped to `/api/forge/admin`. |
| Injection / XSS | All input validated with Zod; database access through PostgREST with validated UUIDs and a restricted search alphabet; Vue escapes output; CSV export neutralises spreadsheet formulas. |
| Access control / IDOR | Role matrix enforced server-side on every admin route and document download; direct-ID tampering and wrong-role tests pass; a test fails if a new admin route is not covered. |
| Sessions | TOTP MFA required for all staff; one-hour sessions registered server-side and revocable. |
| Caching | API and dashboard responses are `no-store`. |
| Uploads | See Phase 4: content checks, opaque storage type, size/count limits, attachment-only downloads. |
| Database | RLS on every FORGE table with no client access; only the server key can reach data; elevated functions are narrow and live in a private schema. Supabase's "RLS enabled, no policy" notices are expected for this design. |
| Dependencies | `npm audit` (production and development): 0 known vulnerabilities. |
| Secrets | No keys, tokens or passwords in the repository or anywhere in its git history; only `.env.example` (no values) is tracked. No secret uses the `NUXT_PUBLIC_` prefix. |
| Cookies and analytics | The only cookie is the essential staff session cookie. Language selection sets no cookie. Vercel Web Analytics is cookieless and collects no personal form data. **No consent banner is needed today**; one is required before adding any non-essential cookie or tracker. |

## 2. Remaining risks and recommendations

- **Leaked-password protection is off** in Supabase Auth (Authentication → Password security). Turn it on; it checks staff passwords against known breaches.
- **No malware scanning** of uploads yet (Phase 4 item). Staff are warned in the dashboard.
- **Public pages allow inline scripts** (`'unsafe-inline'`), a consequence of prerendering. Acceptable while public pages show no visitor-supplied content; revisit if that changes or if a CMS (Phase 7) renders rich text.
- **No independent security test yet.** Commission one before real customer data is collected.
- **No staging environment** (Phase 6), so the live behaviour of these controls is only partly verified.

## 3. Personal-data requests (access, export, erasure)

Administrators use **Data requests** in the staff dashboard. Searching is by the email address the person submitted with; it finds quotes, contact messages and applications, drafts included.

- **Access / portability:** *Export a copy* downloads a JSON file with every matching record, its status, internal notes, document names and contact history.
- **Erasure:** after reviewing the list, the administrator types `ERASE`. The records, their stored documents, contact history and queued emails are deleted in one database transaction (files follow through Storage; any left over are removed by the daily cleanup). The audit log keeps only the reference number of each erased record.
- **Correction:** not built yet. Until it is, correct data by asking the person to resubmit and erasing the old record, or record the correction as a note.
- Before erasing, check that no legal obligation (for example accounting or employment law) requires keeping the record. Every lookup, export and erasure is audited.

## 4. Credential rotation

Rotate a credential immediately if it may have leaked, when a person with access leaves, and otherwise at least yearly.

| Credential | Where | How to rotate |
|---|---|---|
| `NUXT_SUPABASE_SECRET_KEY` | Supabase → Project Settings → API keys | Create a new secret key, set it in Vercel, redeploy, then delete the old key. |
| `NUXT_SUPABASE_PUBLISHABLE_KEY` | Same | Same procedure (low sensitivity; it grants no data access by itself). |
| `NUXT_INQUIRY_RATE_LIMIT_SECRET` | Vercel only | Set a new random 32+ character value and redeploy. Current rate-limit counters reset; nothing else is affected. |
| `CRON_SECRET` | Vercel only | Set a new random 32+ character value and redeploy; scheduled jobs use it automatically. |
| `NUXT_SMTP_PASSWORD` | Email provider + Vercel (+ Supabase SMTP settings if reused) | Create a new password or API key at the provider, update every place it is used, then revoke the old one. |
| Staff accounts | Staff management in the dashboard | Deactivate the account and use *Revoke all sessions*; the person must re-enrol MFA if reinstated. |

## 5. Incident response

1. **Contain:** deactivate affected staff accounts and revoke sessions; switch off the affected form with its `NUXT_PUBLIC_*_ENABLED` flag and redeploy; rotate any credential that may be exposed (section 4).
2. **Preserve evidence:** export the staff audit log and Vercel/Supabase logs for the period before changing anything else.
3. **Assess:** which records and documents were exposed, whose data, and for how long. Use the audit log (downloads, exports, changes) to scope it.
4. **Notify:** the company's data-protection contact decides on notification. Under the GDPR, a personal-data breach must be reported to the supervisory authority (in Hungary, the NAIH) within 72 hours of becoming aware of it unless it is unlikely to result in a risk, and affected people must be told without undue delay when the risk is high.
5. **Recover and learn:** fix the cause, restore from backup if data was altered (Phase 6), re-enable services, and record what happened and what changed.

The company must name the incident owner and data-protection contact (Phase 10 / Phase 11).
