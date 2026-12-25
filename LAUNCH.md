# ReFIREly commercial launch

**Hold public sales.** Owner completed Video KYC. Razorpay shows account activated on 25 December 2026, access Complete, and https://refirely.com Approved. Production payments and settlements remain untested. This file is the cross-session record on [release3/portugal-pilot](https://github.com/Refirely/Refirely2027/blob/release3/portugal-pilot/LAUNCH.md). Use the latest branch version. Update it after each verified milestone. Record code, deployment and acceptance separately. Never put secrets or customer records here.

## Production connected · public checkout disabled

- Pages f98e3c5 and bcd19ca deployed successfully. The store links to the Portugal dossier, which links back to the store and country guide. Verified live pricing hero at 1200 × 630 and built social metadata. Four routes passed local layout checks at 390 and 1366 px.
- Mumbai commerce-live-api-00002-c9m serves 100% of traffic with a separate commerce-live database and service identity. RC1 is staged privately with object-specific read access and a pinned checksum. Live key generated without IP restriction with owner acceptance. Standard cloud charges can apply. No dedicated NAT.
- Read-only Razorpay startup check passed. Live webhook enabled with payment.captured, payment.failed, order.paid, refund.created, refund.processed and refund.failed. Unsigned probe rejected (403), locally signed unknown-order probe ignored (204). Gmail refresh returned 200 with send scope. No real transaction or mail sent. Operator order panel returned zero orders. Signed-out reads rejected (401), public order creation rejected (403).
- Before selling, wire the internal reserve function to a separately approved gated checkout and verify normal customer access, actual provider signature, automatic library-link email, PDF download, refund revocation and settlement. Review delivery retries and alerting. The admin session redirects to the operator panel. No customer session tested against production yet. Fixture tests cover signature, amount, pending refund and permanent full refund. RC1 staging is not editorial approval.

## Baseline
Public discovery site, Firebase sign-in and dashboard exist. Mumbai private pilot verified customer and operator roles, test capture, signed payment and refund events, two matching PDF downloads, refund and access removal. The pilot briefly allowed a download during webhook delay. The deployed fix rechecks payment and has a regression test. Workspace Gmail accepted a separate review attachment and the recipient confirmed receipt. Hosted automatic library-link email accepted by Gmail. Recipient confirmed exactly one message. Checkout and the one-time attachment route were disabled.

## Current checkpoint

**Historical frontend 817b2b0** • [Pages deployment](https://github.com/Refirely/Refirely2027/actions/runs/51747661107) passed. Former Portugal planner and [member dashboard](https://refirely.com/dashboard) verified on the public domain. Customer saved Portugal, opened the dashboard library and removed the test bookmark. View purchases opened prelaunch history. Admin URL redirected the customer home. Verified operator access to Commerce Management, review URLs, order, email, plan and comparison previews. No live keys or payment changes. Local type check, build, 526 sitemap entries, checkout exclusion and 390/1366 calculator tests passed.

**Private pilot • Cloud Run commerce-test-api-00010-77n • mail enabled, checkout off.** Progress updates during active work sessions only. No recurring task. Review [test evidence](ops/verification.md), [Portugal findings](ops/portugal-review.md), [rights register](ops/rights-register.csv), [sender readiness](ops/sender.md) and [operations plan](ops/README.md). Check git history for later changes.

**Next P0 decisions** — review the [replacement edition](ops/portugal-rc1.md), verify the statutory sources and approve the final file. Confirm promotional dates, India eligibility and tax treatment. Repeat token refresh after day seven before external release. Public sales remain off until commercial clearance and production testing.

## Phase A • before live activation

| Work | Priority | Evidence and next acceptance check |
|---|---|---|
| A1 Source sync B22 | P1 | Done. GitHub received email commit 20bf3df. |
| A2 Sender B07–08 | P0 | Workspace Internal grant deployed. Refresh, sender identity, send-only Gmail scope and permission cleanup verified. Hosted Gmail send and refund passed. One receipt confirmed. Repeat refresh after day seven. |
| A3 Product F03–04 B09 | P0 | Rebuilt 41-page RC1 with new artwork and Eurostat data. Owner and professional review pending. ₹999 India promotion planned, disabled. Master list ₹2,499, US$34.99, €34.99. See [offer](ops/portugal-offer.json). |
| A4 Customer frontend F02 F05 F09–10 | P0 | Built and tested. Hosted download and revocation passed. P1 stale success text corrected in test checkout source. Local 390px simulated refund regression passed. Private bundle rebuild and deployment pending. Same-origin account adapter disabled on static Pages until a production API is routed. |
| A5 Backend B04–06 B13–14 B20 | P0 | Private revision deployed. Two-buyer separation, mail routing, admin controls, rate limits and refund checks tested locally. Enrollment unchanged. Production onboarding, edge protection, scheduled recovery and data isolation remain. |
| A6 Admin F11 B15–17 | P1 | Read-only order search and delivery status deployed privately. Mock admin UI passed. Private admin previously showed refunded order. Public admin review tabs passed with production order service disconnected. No live refund execution, invoice generation or settlement accounting. |
| A7 Policies F07 F12 | P0 | Prelaunch policies reviewed. Public terms describe proposed services. Owner/adviser validation of tax, grievance contact, buyer rights and timeline still due. |
| A8 Protection F08 B10 B12 | P0 | Public build scan passed. Paid-only research separation, photo/data licences and independent security review outstanding. |
| A9 Operations B18–19 B21 B23 | P1 | Prepared only, as requested. Daily backup with seven-day retention, disabled alert template, restore and rollback instructions. No billing changes. No restore performed. |
| A10 QA F06 F13–16 | P1 | 9 tests passed. 3 mobile-width engines, 16 Chromium layout checks, 526 sitemap entries. Physical devices, accessibility and real performance follow-up remain. |

## After Phase A
- **B • P0** B01–03 B11 F01. Account activation confirmed. Verify settlement readiness. Isolate production data, keys and signed webhooks. Validate approved pricing and final file. Explicit authorization for live purchase, invoice, email, library, settlement, refund and revocation.
- **C • controlled release** Invite a small group only after approval. Monitor support, failures, downloads and reconciled settlements. Resolve blockers before wider access.
- **D • public release** Owner go-live approval, public checkout, marketing, conversion and refund monitoring.
- **Later P2/P3** Additional countries, subscriptions and credits, comparison, reviews, analytics, coupons, personalization, currencies, localization, referrals and affiliates.
