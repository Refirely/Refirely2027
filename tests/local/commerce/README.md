# Phase 2B.2 | Portugal sandbox

Run from the repository root with Node 24, installed project dependencies, Firebase CLI 14.27, Python 3 with Playwright, /usr/bin/chromium and pdftotext. Leave 9099 and 5186 free.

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

The dedicated checkout page uses Razorpay Standard Checkout and a server-signed response check. The server creates orders via POST /v1/orders and verifies capture via GET /v1/payments/{id} or GET /v1/orders/{id}/payments. Secrets stay server-side. The simulator confirmation routes are disabled. If order creation times out or returns an invalid response, check the merchant test records by receipt before retrying. The local order stays blocked for manual reconciliation. After 15 minutes the checkout page stops opening, while status checks remain available. File generation can be retried for an already verified purchase.

Automated tests replace both the external script and API with fixtures. They cannot confirm merchant activation, hosted Checkout compatibility, actual capture settings or network access. Do not run fixture.mjs outside the disposable test harness.

## Next stage

Verify real Test Mode responses, then add asynchronous webhook processing, reconciliation for ambiguous creation, refunds and dispute states. The current subscription buttons only simulate periods and do not implement recurring mandates.

A production release also needs verified Firebase sessions, shared durable storage, private file delivery, monitoring and removal of premium fields from public outputs. The existing site, full free PDF, admin tools and 90-day transition remain unchanged.
