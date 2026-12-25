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

## 25 December 2026 • hosted Gmail purchase rehearsal
Supersedes the earlier pending hosted test. Nine local tests passed. Private revision 00009-ntt used a separate order scope derived from the test gateway scope and /gmail-rehearsal-1 to preserve the existing refunded order. No production changes. This does not demonstrate repeat purchase after refund in a single scope.

- Signed-in customer started with no active edition. Razorpay demo netbanking succeeded. Provider confirmed captured INR 999.00 against the matching Portugal order.
- Automatic protected library link sent through Workspace Internal Gmail. Firestore recorded sent before refund and retained the sent timestamp after revocation. Recipient confirmed receipt exactly once. Header alignment unverified.
- Purchased edition opened through My Library. Two downloads matched the pinned private review SHA-256 and the file had 41 pages. RC1 was outside this test.
- One full test refund reached processed. Before any customer refresh, provider showed refunded and the backend showed inactive access and blocked mail. Stale Download PDF action returned unavailable and produced no download. Refresh showed Refunded and removed the edition from My Library.
- P1 defect in TestCheckout.tsx. The success message persisted after refresh above the refunded order. Clear or derive status from latest order and add regression coverage. Already downloaded copies cannot be revoked.
- Stable image restored as commerce-test-api-00010-77n at 100% traffic. Verified checkout off and mail on. Rehearsal records stay isolated from the original scope. Public sales remain off.

## Live frontend • 25 December 2026
GitHub Pages build and deployment 51747661107 succeeded for main 817b2b0. Razorpay Activation details showed Account Activated On and Complete account access. Business website details listed https://refirely.com as Approved. No key changes, merchant submissions, live payment or settlement verification.

- Verified customer identity on the public site. Admin URL redirected to home. Selected Save to My Library in the live Portugal planner, saw one saved item, opened the dashboard library, verified Portugal, removed the temporary bookmark and opened order history via View purchases.
- Verified administrator identity on the public site. Opened Commerce Management, checked all three review URLs, switched email, subscription, comparison and order tabs. Public order data and live purchase actions remain disconnected.
- Local production output at 390 and 1366 pixels passed planner input, reset and save tests. Verified the fragment positioned the calculator below the header. Public build and 526 sitemap checks passed. Customer bookmarks are local to the browser and account.
- Separate private source change clears the ready message after a refund on refresh. Chromium emulator journey with TEST_BROWSER=yes QA_WIDTH=390 passed, including a simulated refunded account response. The pinned private pilot bundle has not been redeployed.
