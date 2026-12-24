# Phase 2B.3 | Portugal sandbox

Run from the repository root with Node 24, installed project dependencies, Firebase CLI 14.27, Python 3 with Playwright, /usr/bin/chromium and pdftotext. Interactive sessions use 9099 and 5186. Automated checks use 9198 and 5187 in a disposable copy.

    bash tests/local/commerce/run.sh test
    bash tests/local/commerce/run.sh demo

For the interactive version open http://127.0.0.1:5186 on the same machine. Use an invented lowercase alias and a disposable test password. Stop with Ctrl+C. The launcher copies only prototype files into a disposable folder with a loopback Firebase Auth emulator. Never expose these ports, use real credentials or deploy this demonstration.

## Walkthrough

1. Download the five-page public preview. Create a fictional member. Select the simulated Portugal package. Check Test orders and confirm the fictional payment. The three private worksheets and an eight-page personalised edition become available immediately.
2. Add monthly access and confirm its simulated payment. Redeem another edition, download twice and check the credit count. Cancel renewal. Advance the demo date once. The separate Portugal right continues. Advance again and only the library remains. Sign out and back in with the same alias to recover the library during this run.
3. Try annual access with a second alias. The five credits reset on the monthly anniversary. The seven test versions use identical sample content with different labels to exercise quotas. No price or editorial content is final.

## Boundaries

This standalone service reads no live configuration. The sign-in emulator supplies user IDs. Local HTTP-only session cookies expire after one real hour or on logout. No production authentication or admin override is simulated. The browser receives only the selected public or authorized content. Each file request resolves against the current account. Already downloaded PDFs can still be copied.

## Persistence and verification

Interactive demo mode saves a private SQLite file under the local state directory, normally ~/.local/state/refirely-demo-2b. The local Auth emulator exports fictional identities alongside it at clean shutdown. Allow shutdown to finish. Abrupt interruption can lose emulator identities. Never mix this folder with production data or share it. Use a fresh XDG_STATE_HOME to start a separate demonstration. Automated tests always use disposable storage.

The session ends with the server process. Sign in again to resume. An open order is reused for 15 real minutes for the same account and plan. An expired order needs a new checkout. The order records the amount in cents and the server-selected product, currency and provider order reference. SQLite commits the simulated payment, rights and private file together. Unique payment and event references prevent reusing a confirmation for a second order. A rendering failure leaves the simulation pending. The clock for access periods starts on 31 January 2028 UTC per member. Advance simulates successful renewal unless cancelled. Expiry preserves saved editions.

The simulator uses separate, randomly generated local keys to exercise the [checkout signature](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [raw webhook verification](https://razorpay.com/docs/webhooks/validate-test/) contracts. A checkout signature by itself grants nothing. Only the offline simulator can produce the sample capture. The default simulator never makes Razorpay requests. No public webhook is exposed. The local purchase button can simulate success by design. Never deploy it.

## Razorpay Test Mode only

The separate launcher connects to Razorpay for one fictional Portugal purchase at ₹499. The price is a test fixture. This is independent of USD simulator records, live Firebase and the main site. The interactive test uses separate local Auth and SQLite state. Use one key pair and one instance per state directory.

1. Use the Razorpay Dashboard in **Test Mode**. Under Account & Settings → API Keys use a saved test pair or generate a first test pair. Never rotate an existing pair just for this demo.
2. In a trusted interactive terminal with the prerequisites above run `bash tests/local/commerce/run.sh razorpay-test` from the repository root. Type the test key ID and secret at the two hidden prompts. The launcher also supports private runtime variables RAZORPAY_TEST_KEY_ID and RAZORPAY_TEST_KEY_SECRET. Never put key values in command arguments, source files, screenshots, browser forms or chat. A private temporary pipe passes configuration to the backend. Only the public test ID goes to Checkout.
3. Open http://127.0.0.1:5186 in the same machine’s browser. Create a disposable fictional account, choose Create Razorpay test order and Open Test Mode checkout. Use [Razorpay test methods](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) exclusively. Exercise failure first and verify the library remains locked. Then use a successful test method. Use Check payment status if the callback is lost or payment is still authorized. Access requires a matching captured payment with zero refunds.
4. Verify the personal PDF and sign out. Stop the server with Ctrl+C and allow export to finish. All local Auth accounts and test reports are fictional. Real Razorpay test orders remain in the merchant’s Test Mode history.

The dedicated checkout page uses Razorpay Standard Checkout and a server-signed response check. The server creates orders via POST /v1/orders and verifies capture via GET /v1/payments/{id} or GET /v1/orders/{id}/payments. Secrets stay server-side. The simulator confirmation routes are disabled. If creation is interrupted, the worker looks up the original receipt. Zero or ambiguous matches require manual review. No second order is posted. After 15 minutes the checkout page stops opening, while status checks remain available. File generation can be retried for an already verified purchase.

Automated tests replace both the external script and API with fixtures. They cannot confirm merchant activation, hosted Checkout compatibility, actual capture settings or network access. Do not run fixture.mjs outside the disposable test harness.

## Phase 2B.3 | Recovery while the test server runs

The worker checks up to 20 due orders per sweep, on startup and every 15 seconds. New checkouts are polled about every 30 seconds. Delivered and older orders normally refresh every 15 minutes. Errors back off to 15 minutes. Stopping the server pauses recovery. Confirmed captures are saved before rendering. If a PDF fails, the next attempt rechecks payment and retries delivery. Closing the browser requires no new purchase. Only one Portugal package per account and test key is supported. Repurchase after a refund needs a new fictional account.

The worker only looks up local test receipts, provider orders and payments. The API determines access. An authorization alone grants nothing. Multiple captures need review. Processed refunds must match the payment ID, currency and aggregate refunded amount. Ambiguous data, including more refunds than the first 100 can reconcile, requires review. Partial refunds preserve previously issued access pending review. A full processed refund ends the single-country right and removes the stored library file. Copies already downloaded cannot be recalled. This service never initiates a refund.

### Test notifications

Optional private runtime variable `RAZORPAY_TEST_WEBHOOK_SECRET` must be distinct from the API secret and at least 16 characters. Without it the local POST /webhooks/razorpay-test endpoint returns 503. Verify signatures over unmodified request bytes. The database stores an event ID and payload digest and schedules a provider check in one transaction. Repeated notifications cannot grant access directly. Polling covers dropped, early and out-of-order events.

The endpoint is loopback only. No merchant dashboard configuration or public forwarding is included. Before external testing, authorize a dedicated HTTPS test endpoint exposing only this handler and preserving the expected upstream host and raw bytes. Never expose the demo server or emulator. In the merchant's Test Mode only, subscribe to payment.captured, payment.failed, order.paid, refund.created, refund.processed and refund.failed. Verify real notifications, retries, a closed checkout and test refunds against a dedicated fictional order before release.

### Private local report

Run `node tests/local/commerce/report.mjs` from the repository root under the same OS account and state directory after starting the upgraded Test Mode server. For an offline report use `(umask 077; node tests/local/commerce/report.mjs --html > "$HOME/refirely-test-orders.html")`. It reads the local SQLite file in read-only mode. No customer-facing report URL exists. The report spans local test runs and shows truncated receipts, amounts, delivery, last check and review flags. Net excludes fees and taxes. It is not a settlement report.

## Remaining work

Confirm the integration with external Test Mode events before rollout. The current subscription buttons only simulate periods and do not implement recurring mandates.

A production release also needs verified Firebase sessions, shared durable storage, private file delivery, monitoring and removal of premium fields from public outputs. The existing site, full free PDF, admin tools and 90-day transition remain unchanged.

## Phase 2C and 3A | Local delivery and country access

The automated test uses the local app on 5187 and disposable Auth emulator on 9198. Use demo mode above for a manual walkthrough.

1. Sign in with a fictional alias and confirm a simulated Portugal purchase. Visit /inbox and follow the notice to /library. Sign out and reopen /library to check the return after sign-in.
2. Check the saved edition from another account. Only its owner can download it. A file insert queues a notice in the same SQLite transaction. The worker captures notices locally with bounded retries. File removal cancels access. The inbox simulates hola@refirely.com without sending mail or attaching a PDF.
3. Compare /countries/portugal and /countries/spain before purchase, after purchase and under simulated membership. The temporary server catalogue contains selected fields from 209 records. The server checks access before including visa, healthcare and tax details in responses.

This exercise does not restrict the existing public site. Before launch, isolate paid fields from public bundles, static exports and other routes, verify permissions in staging, and connect verified payment events to durable private storage. Test sender authentication and retries before enabling email.

## Phase 3B | Offline memberships

Use demo mode only. In another terminal from the repository root, inspect or change local settings with these commands.

    node tests/local/commerce/membership-admin.mjs
    node tests/local/commerce/membership-admin.mjs promo on
    node tests/local/commerce/membership-admin.mjs monthly off
    node tests/local/commerce/membership-admin.mjs annual on

Each setting accepts on or off. Only a local operator with filesystem access can use these controls. They target the demo database and have no web route. A plan pause blocks new sales, pending confirmations and new upgrade requests. Existing renewals and already scheduled switches continue.

Create a fictional account before first enabling the promotion. Only accounts present in the offline accounts table at that moment qualify. Older emulator identities with no saved state must sign in before that snapshot. Switching the offer off pauses claims. Switching it back on keeps the original list. Each eligible account without a current subscription can claim once. Its 90 days start on claim and give online access only. Paid conversion immediately replaces the offer. No automatic billing follows a trial.

Monthly members receive three credits per month. Annual members receive five per month. Unspent credits expire at each monthly boundary. Schedule an annual upgrade during an active monthly term and advance the clock to simulate a successful renewal. Cancellation stops both the upgrade and renewal. Saved files remain available. Simulated renewals assume success and do not create provider transactions. Before launch require verified billing events, failed renewal handling and an audited admin interface.

## Phase 3C | Local commercial dashboard

Start the offline demo with bash tests/local/commerce/run.sh demo. In a second terminal under the same local account, run bash tests/local/commerce/admin.sh and choose a unique temporary password of 16–128 printable ASCII characters without spaces. Open http://127.0.0.1:5190 in a private browser window with username admin and that password. Stop with Ctrl+C and close the private window to clear cached credentials. Keep the server on loopback. Never publish it or reuse a real password.

The dashboard shares only the offline orders.sqlite demo. It does not connect to the separate Razorpay test store. Refresh after customer activity. The first promotion activation snapshots eligible demo accounts. Exclude or restore individual members within that group. Terms apply to new orders, new upgrade requests and new claims. Pending checkout terms and existing allowances are preserved. The seven sample editions limit the configurable monthly allowance to seven.

Reports show simulated gross completed orders in USD. Automatic renewals and switches have no checkout record. Download history starts with this version and records completed HTTP responses. Resend queues another local inbox notice after a one-minute cooldown. No external email is sent.

Run python tests/local/commerce/dashboard-check.py with port 5190 free for the separate operator browser test. Before production use, replace local operator authentication with verified admin roles, add an audit trail and reconcile payments and refunds with the provider.

## Phase 3D | Customer membership dashboard

Sign in to the offline demo and select My membership (/member). This route uses the current session only and is disabled in the separate Razorpay test server. The demo date drives benefits and the complimentary countdown. Checkout dates use UTC wall time. History lists simulated orders only, excluding automatic renewals and plan switches.

Compare plans, choose an offer, then confirm the simulation under My purchases. Redeem a credit in My Library. Manage subscription lets you cancel renewal, including a scheduled switch. Advancing the demo clock tests expiry. Locked country sections link back to plan choices. Only Portugal has an individual PDF offer.

Run node tests/local/commerce/member-preview.mjs > member-preview.html to generate a standalone five-account illustration from in-memory fictional data. The selector changes the view and commercial actions are disabled.

## Phase 3E | Offline storefront

Open /pricing in the offline demo. Sign in from the Portugal page and return via Prices. Reviews use the stored order price and allowance. Only the owner can open /purchase/{order ID}. Refreshing the receipt reads the order without submitting another payment. The standalone storefront and review routes are disabled in the separate Razorpay test server.

Annual savings compare one annual payment against twelve monthly payments. Whole percentages round down. The comparison disappears if either plan is paused. Prices are illustrative USD amounts.

Run node tests/local/commerce/storefront-preview.mjs > storefront-preview.html for an offline walkthrough with fictional data and embedded sample PDFs. The illustration saves no state and performs no authentication or billing.

## Phase 4F — offline delivery rehearsal

Run `bash run.sh test` with Node 24, project dependencies, Firebase CLI, Python Playwright, Chromium and Poppler. For a disposable Firebase CLI configuration use `XDG_CONFIG_HOME="$(mktemp -d)" bash run.sh test`. Use only fictional identities. The Portugal demo uses a short fixture PDF and demo terms. Never publish this test server or use its prices as the live catalogue.

A fulfilled Portugal order links from My purchases to the saved edition in My Library. The file insert also queues a notice. A worker prepares the local inbox preview. The customer can download independently of email. After five failed attempts the owner can request another notice, subject to the one-minute limit. The notice points to the library and carries no file link or sign-in credentials.

Before production, reconcile terms with the live catalogue, verify the buyer email, check payment capture and order ownership on a trusted backend, store the actual edition privately and recheck access on each download. Test full refunds and independent rights. Establish a real authenticated library route before using an absolute HTTPS link in email. Configure a send-only Workspace integration for hola@refirely.com and verify sender authentication, duplicate prevention, bounce handling and delivery to an approved test inbox. The local inbox has no outbound transport.
