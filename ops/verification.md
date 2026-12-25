# Phase A verification record

## Deployment evidence
- The previous email source commit 20bf3df was pushed to the private release branch. Public main was not changed.
- Private Mumbai revision commerce-test-api-00006-jj4 was deployed from the controlled Dockerfile input archive with SHA-256 b99d6ff092c30e9779891cf36afc739408ccd7470faaf3f0b8f79ad52688740b. It received 100% of test traffic. The prior stable revision was commerce-test-api-00005-r6l.
- Verified razorpay-test, checkout disabled, no extra customers enrolled, setup route disabled and review attachment disabled. GET /pilot returned 200. Anonymous reads of the order desk and library returned 403. An unsigned Razorpay test webhook returned 403.
- No live transaction, new customer invitation or email was sent in this round. No monitoring, backup schedule, production database or billing changes were applied.

## Local acceptance
- TypeScript passed. Public production build rendered 547 routes. All 526 sitemap locations resolved with title, description and matching canonical. No unresolved root-relative links from those pages. The entry JS was about 642 KiB compressed. This is a performance follow-up, not a field performance result.
- No public PDF files, source maps, selected private key markers, embedded PDF prefix or private checkout scripts were found. This does not prove absence of client-side premium data. Public country research and PDF generators still exist. Define exclusive paid material and serve it only after entitlement checks.
- Chromium rendered home, dossiers, pricing, digital delivery, refunds, privacy, terms and contact at 390 and 1366 pixels without horizontal overflow or the Razorpay widget. Offline rendering excludes external fonts, maps and analytics. Real-device and accessibility acceptance remain open.
- Nine emulator tests passed with the private review PDF. Two independent test buyers received separate orders and simulated messages. Other-owner downloads, mismatched email, unverified users and unauthorized admin access were rejected. Concurrent rate limits were tested.
- Browser checkout simulation passed in Chromium, Firefox and WebKit at 390 pixels with cancel, retry, support link, two matching downloads and HTTP refund tests. Chromium also passed desktop. External calls were intercepted. These are browser-engine simulations, not physical phones.
- Separate Chromium fixture verified the optional same-origin library, wrong-owner response rejection, admin search, refund status and absence of customer download controls in the operator view. Signed-in acceptance of this new revision is pending.

## What remains
Keep subscription and recurring checkout off. A production payment adapter, separate storage and account onboarding, routing, audit logs, edge controls, invoice decisions, monitored recovery and a combined hosted payment-to-mail test remain. The private allowlist and single-product order model are unsuitable for an unrestricted rollout.
