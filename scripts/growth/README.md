# Growth review

Generate private, noindex review pages outside the public build with the following commands from the repository root.

    node_modules/.bin/tsx scripts/growth/build.mjs ../Growth
    python scripts/growth/check.py ../Growth
    node_modules/.bin/tsx scripts/growth/events.test.ts
    node services/commerce/bundle-review.test.mjs
    npm run build
    python scripts/check-search.py
    python scripts/growth/smoke.py ../Growth

Review.html contains the art and internal navigation. Links marked with an arrow open the public site. The script also writes HTML per route for content checks. The static pages lack the production shell, login and checkout. Do not publish the directory. A release needs route integration, a collision check, approved metadata and content, internal links, updated sitemap and changed-page notification after deployment. Keep preview-only routes and bundle quotes out of search.

## Data and measurement

The 30 guide angles and 30 pairs are editorial hypotheses. Demand validation is pending. Guides use planning examples. Category places come from the existing 15-country study, with ties retained and zero ranks excluded. Do not infer global rank or immigration eligibility. Before launch, review route citations, country details and the editorial fit of each comparison with its audience. The 40-country chooser is a design model and must be replaced by an authenticated eligible product list for payments.

In GA4 use country_view, comparison_view, view_item, preview_request, begin_checkout, purchase and library_download. The preview event indicates a request only. Purchase requires the live order to be Ready. The gateway order ID is used for deduplication. A browser leaving before confirmation, declining measurement or blocking tags can leave an event missing. The payment ledger remains authoritative. Never send email, user IDs or profile data as event parameters. Audit the tag container, verify signup and purchase events with DebugView and check for duplicate automatic page views before deploying. Consent changes need owner approval. Hosted preview and production builds are different. Use the deployed source as the baseline when merging.

Order reports use one currency and date range at a time. An order capture rate is not a visitor conversion rate. GA4 acquisition and Search Console reports remain separate. No API credentials are included. Do not infer abandonment from a pending payment alone.

## Approval gates

The owner must approve design and proposed prices. No bundle order, entitlement, refund or customer email can be triggered here. Production bundle work requires atomic per-item entitlement, revision pinning, existing ownership checks, signed webhook reconciliation, library access and a refund policy. Confirm whether bundle refunds must be whole-order only before implementing partial refunds.
