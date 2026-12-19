# FORGE Engineering — production readiness

## 1. Data and quotation infrastructure

- [x] Dedicated Supabase project in an EU region.
- [x] Quotation workflow: validated project brief, unique reference, staff queue, status and notes.
- [x] Private technical-document storage with signed uploads/downloads.
- [x] Server-only database grants, row-level security, rate limiting and explicit staff allow-list.
- [x] Vercel production environment configured with server-only secrets and quotation feature flag.
- [ ] Verify a non-sensitive test quotation against the hosted database.
- [ ] Create the first Auth staff account and verify authorized dashboard login.

## 2. Contact and recruitment

- [x] Contact submission API and bilingual form.
- [x] Application submission API and bilingual form, including optional private PDF CV.
- [x] Separate contact and recruitment inboxes with status, notes, pagination and signed downloads.
- [x] Data table and security migration applied to the hosted database.
- [x] Unit tests and protected-by-default demo mode.
- [ ] Enable contact and recruitment only after the actual contact details, real vacancies and privacy notices are ready.
- [ ] Test live contact and application submission, CV download and staff role permissions before launch.

## 3. Operational readiness (next)

- [ ] Staff role separation (sales, HR, administrators), individual accounts and MFA.
- [ ] Real email notifications for incoming enquiries with delivery monitoring; avoid including attachments or confidential data in notification emails.
- [ ] Scheduled cleanup, company-approved data retention and deletion procedures.
- [ ] Malware scanning/quarantine for attachments; separate data and document backups with tested restore drills.
- [ ] Error monitoring, uptime checks and incident-response ownership.
- [ ] Production hosting plan, capacity limits, vendor contracts and access reviews.
- [ ] Real company information, current job listings, company-approved privacy notices, actual domain and indexing settings.
- [ ] Final accessibility, mobile, performance, security and workflow acceptance tests.
