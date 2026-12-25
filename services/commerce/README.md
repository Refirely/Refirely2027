# ReFIREly private Test Mode service

This branch is separate from the public website. It has no live payment path. Use a dedicated service identity with narrowly scoped access. Do not run local trials against production accounts. No PDFs, private keys or service account files belong in this repository.

## Run offline tests

Use Node 22, npm ci and npm test in this folder. Start a disposable Firestore emulator at 127.0.0.1 port 8488 first. Tests force project demo-refirely and inject fake Razorpay and Gmail responses. They create fictional data. No actual merchant or email credentials are needed.

## Cloud configuration still required

1. Verify the commerce-test database and published rules for the existing project. Deny direct client access to every commerceTest collection and subcollection. Verify backup and restore, budget alerts and a separate private bucket with public access prevention. Keep all paid PDFs outside Pages.
2. Run `node tools/pilot.mjs` from the repository root after installing frontend dependencies. Build this directory using the Dockerfile. Use asia-south1 where available, zero minimum instances and an initial maximum of two. Restrict ingress and rate-limit checkout, webhook and download routes. Use a dedicated identity with object read access only and minimal Firestore and Auth privileges. Do not enable traffic until controls have been tested.
3. Set MODE to razorpay-test. Set TEST_UID to the verified tester UID. Set PRIVATE_BUCKET and EDITION_SHA256 to the private bucket and approved Portugal review digest. The service expects private/dossiers/portugal/v1.pdf. Configure RAZORPAY_TEST_KEY_ID, RAZORPAY_TEST_KEY_SECRET, RAZORPAY_TEST_WEBHOOK_SECRET and a separate random RECOVERY_TOKEN of at least 32 characters through secret bindings. No values go in browser builds.
4. Deliver test payment and refund webhooks to /webhooks/razorpay-test. Schedule an authenticated POST to /internal/recover every minute with the recovery bearer credential. Only enable TEST_CHECKOUT_ENABLED=yes for a supervised test. Use a separate test revision for the website built with VITE_TEST_COMMERCE_ORIGIN set to the exact service origin. On refirely.com the tester must also set sessionStorage item refirely-private-test to yes. The server verifies identity independently. The browser flag is only a visual control.
5. Optional Standard drafts use private/standard/{country-id}/{sha256}.pdf and private/standard/manifest.json. Pin STANDARD_MANIFEST_SHA256 only after validating uploads. Never sell unreviewed drafts. Explicitly verify USD and subscription support. Set MONTHLY_TEST_PLAN, ANNUAL_TEST_PLAN and the corresponding MONTHLY_TEST_CYCLES and ANNUAL_TEST_CYCLES only after approving mandate duration. Use /webhooks/subscription-test for subscription.charged events. Keep SUBSCRIPTIONS_TEST_ENABLED off until the full recurring lifecycle, failed mandates, refunds, cancellation timing and re-enrolment are tested with the provider.
6. Keep TEST_MAIL_ENABLED off until the Workspace administrator authorizes Gmail send-only OAuth for the support mailbox. Bind GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN privately. Test delivery only to the verified tester. Check jobs left in preparing or review against sent mail before manually retrying. A failed email must never trigger another payment.
7. Stop new orders by disabling the checkout and subscription flags. Preserve signed webhook handling and recovery. Keep existing files and grants when rolling back. No production migration is part of this branch.

## Limitations

One tester by default, one purchase SKU and one edition per account. The service uses a protected library, separate from existing free country pages. The current website still distributes public research. No subscription paywall should be advertised as secure until premium data is served exclusively from authorized endpoints. The operator screens from the local emulator require separate production identity and permission integration. This service is pre-release and must not be used for live payments.

## Release 2 test boundaries

The test backend and the private reader are separate containers. CI builds both and only the private reader has a conditional deployment job. No credential-bearing checkout container is published. For local regression the optional LOCAL_PILOT_PDF environment variable points to the approved Portugal file outside this repository. CI uses synthetic bytes.

The dedicated service derives its local commerceAdmin flag from a separate verified TEST_ADMIN_UID after checking the signed token and current Firebase account via accounts:lookup. This grants no site-wide role. The private operations panel exposes only the test account's order, email and membership states. It can queue an unsettled order for verification. It cannot mark an order paid, grant access or send email. The recovery worker must run separately.

Configure refund.processed and payment.refunded on the signed subscription endpoint in addition to subscription.charged. Verify the provider's invoice linkage (payment.invoice_id, invoice.subscription_id and payment_id), renewal periods, USD eligibility and status fields in Test Mode before enabling signups. Partial refunds suspend the affected term and its credited downloads pending review. A full refund revokes them. This conservative test policy requires business review before launch. Cancellation alone preserves paid access through the term.

Supplementary research is optional. Pin RESEARCH_MANIFEST_SHA256 for private/research/manifest.json containing an array of unique {id,sha256} rows. Each private/research/{id}/{sha256}.json contains id and plain text for visa, healthcare and finances. Do not publish notes under Pages. Existing public content remains open. Full paid enforcement requires removing any equivalent data from client assets and public database reads, plus server-side comparison rendering. Keep new notes disabled until reviewed. The Portugal grant supplies 12 months of online access. PDF access is checked separately.

## Portugal purchase rehearsal

Run npm test with the local emulator described above. journey.test.mjs uses the HTTP service, real gateway adapter and email formatting with simulated external responses and a synthetic PDF. It checks the INR 999 order, denied access before capture, duplicate notifications, concurrent recovery, one email, admin status, download and refund revocation. No external payment or email is sent. To also check the private file, set LOCAL_PILOT_PDF to its local path outside the checkout before running the suite. The checkout container and optional checkout file test use the approved digest in edition.mjs. Changing an environment variable alone cannot substitute another PDF.

For hosted acceptance, use the separate test revision and verified tester described above. Confirm the provider shows a captured INR 999 test payment, one matching order in My Library and, only if email is configured, one message in the tester inbox. Compare the downloaded file against the approved digest. Confirm a second account cannot download it. Process a full test refund and check that My Library and admin show the refund and fresh download requests are denied. Record the outcome without credentials or personal details. Disable test checkout after the session and keep recovery active for pending events.
The reader and isolated Test Mode checkout use the 41-page Portugal review file. Only the authenticated tester may purchase it in Test Mode. Never publish this file or use it for live checkout. The public build excludes checkout. Use the authorized Cloud Run origin at `/pilot` to sign in.

### Browser checkout regression

With the emulator running, install the root JS dependencies, Python Playwright and Chromium at /usr/bin/chromium. Run `TEST_BROWSER=yes npm test` here. The optional journey bundles TestCheckout and dossierClient with a stub Firebase user. Chromium intercepts the storefront, regional Cloud Run URL and Razorpay widget and routes API requests to the local service. It cancels once, retries, verifies the downloaded fixture checksum and continues with webhook and refund tests. No merchant requests are made. Run this only with fictional accounts.

## Private Gmail delivery

Pin TEST_RECIPIENT to the verified email for TEST_UID. Only bind the three Gmail secrets to the private service. The Google OAuth testing grant can expire in seven days. Check authorization before a new test. The send-only scope cannot confirm inbox placement.

With TEST_MAIL_ENABLED=yes the captured payment webhook or checkout callback attempts one queued library-link notification. Recovery handles missed work. Check the Gmail Sent folder before retrying any ambiguous result.

The one-off review attachment is independent of purchase records. Enable TEST_REVIEW_ATTACHMENT=yes only with TEST_CHECKOUT_ENABLED=no. The authenticated internal POST /internal/review-email takes no body. It verifies the pinned PDF digest and reserves a Firestore record per tester and edition before contacting Gmail. Disable the flag after the test. An accepted result indicates Gmail returned a message ID. Attachments cannot be revoked on refund.

## Phase A controls

TEST_CUSTOMERS is optional JSON containing up to 19 additional {uid,email} pairs beyond TEST_UID and TEST_RECIPIENT. Use a private configuration channel and lowercase verified addresses. Leave unset for the existing pilot. The operator cannot be included. Extra accounts can use only the Portugal purchase, confirmation and download paths. Do not enroll real buyers or use live credentials. Each customer has one order per edition. Refunded editions cannot be repurchased in this pilot.

GET /api/operations/orders returns an operator-only summary across enrolled orders. It omits customer identities, addresses and provider identifiers. Recovery processes all configured customers and reports partial failure. Authenticated requests have shared per-account per-minute ceilings of 90 reads, 20 writes and 10 downloads. These are pilot limits, not edge protection. Revisit them before scaling. Unauthenticated traffic still needs gateway-level protection.

The optional same-origin dashboard uses VITE_ACCOUNT_API=same-origin only when the website and authenticated API share a host. Leave unset for the static public deployment. GitHub Pages cannot route these requests to Cloud Run by itself. Use a separate production service and verified front door before enabling this switch. Never connect the public website to the pilot database.

Run the ordinary emulator tests plus node tools/account-browser.mjs at the repository root. For optional browser tests set TEST_BROWSER=yes, QA_ENGINE to chromium, firefox or webkit and QA_WIDTH to viewport pixels. Python Playwright and corresponding engines must be installed. Run python3 tools/launch-audit.py and python3 tools/public-layout.py after a public build. Test only with mock merchant data.
