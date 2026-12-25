# ReFIREly commercial launch

**Hold public sales.** Video KYC and live activation are outstanding. This file is the cross-session record on [release3/portugal-pilot](https://github.com/Refirely/Refirely2027/blob/release3/portugal-pilot/LAUNCH.md). Use the latest branch version. Update it after each verified milestone. Record code, deployment and acceptance separately. Never put secrets or customer records here.

## Baseline
Public discovery site, Firebase sign-in and dashboard exist. Mumbai private pilot verified customer and operator roles, test capture, signed payment and refund events, two matching PDF downloads, refund and access removal. The pilot briefly allowed a download during webhook delay. The deployed fix rechecks payment and has a regression test. Workspace Gmail accepted a separate review attachment and the recipient confirmed receipt. The full automatic purchase email still needs a hosted rehearsal. Checkout and the one-time attachment route were disabled.

## Phase A • before live activation

| Work | Priority | Evidence and next acceptance check |
|---|---|---|
| A1 Source sync B22 | P1 | Done. GitHub received email commit 20bf3df. |
| A2 Sender B07–08 | P0 | Test grant only. Validate durable Workspace consent before relying on it. |
| A3 Product F03–04 B09 | P0 | Owner decision. 41 pages approved only for testing. Resolve the 49-page reference, content currency, licence and final pricing before publishing. |
| A4 Customer frontend F02 F05 F09–10 | P0 | Private library and history verified. Production origin and customer data pending. |
| A5 Backend B04–06 B13–14 B20 | P0 | Test adapter only. Keep pilot identities restricted. Require isolation, delivery, reconciliation and abuse checks. |
| A6 Admin F11 B15–17 | P1 | Pilot status verified. Need order lookup, recovery, refund handling and compliant invoices. |
| A7 Policies F07 F12 | P0 | Confirm business, tax, refunds, privacy, digital delivery, grievance, international sales and disclaimers with owner/adviser. |
| A8 Protection F08 B10 B12 | P0 | Private PDF protected. Audit browser assets, premium research and rules before selling. |
| A9 Operations B18–19 B21 B23 | P1 | Verify monitoring, alert delivery, budget, backups, restore and rollback. |
| A10 QA F06 F13–16 | P1 | Check mobile, desktop, browsers, SEO, navigation, performance and accessibility. |

## After Phase A
- **B • P0** B01–03 B11 F01. Owner completes KYC and bank activation. Isolate production data, keys and signed webhooks. Validate approved pricing and final file. Explicit authorization for live purchase, invoice, email, library, settlement, refund and revocation.
- **C • controlled release** Invite a small group only after approval. Monitor support, failures, downloads and reconciled settlements. Resolve blockers before wider access.
- **D • public release** Owner go-live approval, public checkout, marketing, conversion and refund monitoring.
- **Later P2/P3** Additional countries, subscriptions and credits, comparison, reviews, analytics, coupons, personalization, currencies, localization, referrals and affiliates.
