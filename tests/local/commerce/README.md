# Phase 2A | Portugal sandbox

Run from the repository root with Node 24, installed project dependencies, Firebase CLI 14.27, Python 3 with Playwright, /usr/bin/chromium and pdftotext. Leave 9099 and 5186 free.

    bash tests/local/commerce/run.sh test
    bash tests/local/commerce/run.sh demo

For the interactive version open http://127.0.0.1:5186 on the same machine. Use an invented lowercase alias and a disposable test password. Stop with Ctrl+C. The launcher copies only prototype files into a disposable folder with a loopback Firebase Auth emulator. Never expose these ports, use real credentials or deploy this demonstration.

## Walkthrough

1. Download the five-page public preview. Create a fictional member. Select the simulated Portugal package. The three private worksheets and an eight-page personalised edition become available immediately.
2. Add monthly access. Redeem another edition, download twice and check the credit count. Cancel renewal. Advance the demo date once. The separate Portugal right continues. Advance again and only the library remains. Sign out and back in with the same alias to recover the library during this run.
3. Try annual access with a second alias. The five credits reset on the monthly anniversary. The seven test versions use identical sample content with different labels to exercise quotas. No price or editorial content is final.

## Boundaries

This standalone service reads no live configuration. The sign-in emulator supplies user IDs. Local HTTP-only session cookies expire after one real hour or on logout. No production authentication or admin override is simulated. The browser receives only the selected public or authorized content. Each file request resolves against the current account. Already downloaded PDFs can still be copied.

Orders, rights, clocks and generated files exist in one server process and disappear on restart. Every demo purchase simulates immediate successful capture. The clock starts on 31 January 2028 UTC per member. Advance simulates successful renewal unless cancelled. Expiry ends online rights without erasing editions. A failed render leaves the allowance unchanged. The server serializes redemptions in memory. This does not test multi-server transactions.

Before any real sales, replace simulated capture with verified provider events, durable order and credit transactions, reconciliation, private storage, refund handling and operational monitoring. Separate actual premium fields from all public application outputs. The existing site, full free PDF, admin tools and 90-day transition remain unchanged. Test billing, cancellation and merchant eligibility separately.
