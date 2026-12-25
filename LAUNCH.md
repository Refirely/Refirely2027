# ReFIREly commercial launch

**Hold public sales.** Video KYC and live activation are outstanding. This file is the cross-session record on [release3/portugal-pilot](https://github.com/Refirely/Refirely2027/blob/release3/portugal-pilot/LAUNCH.md). Use the latest branch version. Update it after each verified milestone. Record code, deployment and acceptance separately. Never put secrets or customer records here.

## Baseline
Public discovery site, Firebase sign-in and dashboard exist. Mumbai private pilot verified customer and operator roles, test capture, signed payment and refund events, two matching PDF downloads, refund and access removal. The pilot briefly allowed a download during webhook delay. The deployed fix rechecks payment and has a regression test. Workspace Gmail accepted a separate review attachment and the recipient confirmed receipt. The full automatic purchase email still needs a hosted rehearsal. Checkout and the one-time attachment route were disabled.

## Current checkpoint

**Private OAuth setup • Cloud Run commerce-test-api-00007-gn5 • mail and checkout paused.** Progress updates during active work sessions only. No recurring task. Review [test evidence](ops/verification.md), [Portugal findings](ops/portugal-review.md), [rights register](ops/rights-register.csv), [sender readiness](ops/sender.md) and [operations plan](ops/README.md). Check git history for later changes.

**Next P0 decisions** — review the [replacement edition](ops/portugal-rc1.md), verify the statutory sources and approve the final file. Confirm promotional dates, India eligibility and tax treatment. Resolve durable sender authorization before external delivery. Video KYC does not resolve these independent blockers.

## Phase A • before live activation

| Work | Priority | Evidence and next acceptance check |
|---|---|---|
| A1 Source sync B22 | P1 | Done. GitHub received email commit 20bf3df. |
| A2 Sender B07–08 | P0 | Tested separately. Temporary external Gmail consent. Workspace project refirely-mail created. Gmail API activation submitted. Internal audience verified. Consent pending. Remove temporary refresh-secret version adder and restore the 00006 image after setup. Verify all three bindings before enabling delivery. No publishing change. Hosted automatic purchase-to-mail acceptance pending. |
| A3 Product F03–04 B09 | P0 | Rebuilt 41-page RC1 with new artwork and Eurostat data. Owner and professional review pending. ₹999 India promotion planned, disabled. Master list ₹2,499, US$34.99, €34.99. See [offer](ops/portugal-offer.json). |
| A4 Customer frontend F02 F05 F09–10 | P0 | Built and tested. Support links, order detail and library access. Same-origin account adapter disabled on static Pages until a production API is routed. |
| A5 Backend B04–06 B13–14 B20 | P0 | Private revision deployed. Two-buyer separation, mail routing, admin controls, rate limits and refund checks tested locally. Enrollment unchanged. Production onboarding, edge protection, scheduled recovery and data isolation remain. |
| A6 Admin F11 B15–17 | P1 | Read-only order search and delivery status deployed privately. Mock admin UI passed. Verify signed-in hosted view. No live refund execution, invoice generation or settlement accounting. |
| A7 Policies F07 F12 | P0 | Prelaunch policies reviewed. Public terms describe proposed services. Owner/adviser validation of tax, grievance contact, buyer rights and timeline still due. |
| A8 Protection F08 B10 B12 | P0 | Public build scan passed. Paid-only research separation, photo/data licences and independent security review outstanding. |
| A9 Operations B18–19 B21 B23 | P1 | Prepared only, as requested. Daily backup with seven-day retention, disabled alert template, restore and rollback instructions. No billing changes. No restore performed. |
| A10 QA F06 F13–16 | P1 | 9 tests passed. 3 mobile-width engines, 16 Chromium layout checks, 526 sitemap entries. Physical devices, accessibility and real performance follow-up remain. |

## After Phase A
- **B • P0** B01–03 B11 F01. Owner completes KYC and bank activation. Isolate production data, keys and signed webhooks. Validate approved pricing and final file. Explicit authorization for live purchase, invoice, email, library, settlement, refund and revocation.
- **C • controlled release** Invite a small group only after approval. Monitor support, failures, downloads and reconciled settlements. Resolve blockers before wider access.
- **D • public release** Owner go-live approval, public checkout, marketing, conversion and refund monitoring.
- **Later P2/P3** Additional countries, subscriptions and credits, comparison, reviews, analytics, coupons, personalization, currencies, localization, referrals and affiliates.
