# Phase 2B.1 | Portugal sandbox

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

The simulator uses separate, randomly generated local keys to exercise the [checkout signature](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/) and [raw webhook verification](https://razorpay.com/docs/webhooks/validate-test/) contracts. A checkout signature by itself grants nothing. Only the offline simulator can produce the sample capture. No Razorpay SDK, API call, merchant credentials or public webhook route are present. The local purchase button can simulate success by design. Never deploy it.

## Next stage

Implement a separate test-only transport for one-time purchases. Keep external requests outside database transactions. Store the provider order before opening Checkout. Handle independently arriving callbacks and webhooks, verify merchant and mode, fetch authoritative capture details and reconcile delayed events. Persist verified payments before attempting delivery and retry failed file generation without recharging. Add refund and dispute states. The current subscription buttons only simulate periods and do not implement recurring mandates.

A production release also needs verified Firebase sessions, shared durable storage, private file delivery, monitoring and removal of premium fields from public outputs. The existing site, full free PDF, admin tools and 90-day transition remain unchanged.
