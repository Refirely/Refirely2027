# ReFIREly discovery and checkout

The public build runs the guide generator through scripts/prerender.mjs. The supported build and validation commands are

    npm run build
    python scripts/check-search.py
    node_modules/.bin/tsx scripts/growth/events.test.ts
    node --test services/commerce/bundles.test.mjs services/commerce/bundle-review.test.mjs

The separate, offline review option runs with the following commands

    node_modules/.bin/tsx scripts/growth/build.mjs ../Growth
    python scripts/growth/check.py ../Growth

Do not upload Review.html or its standalone pages to Hosting. The production renderer emits 30 planning guides, 30 comparisons, 12 category rankings and the guides hub inside the site shell. All internal links and social metadata must pass the canonical checker. These are editorial topics. Their order does not represent measured search volume. Rankings use only the existing 15 destination study, preserve ties and exclude missing places. Check source dates and scope when changing guidance.

## Commerce

Use Dockerfile.live for the live service. A quote uses verified customer identity and the current published catalogue. /api/bundles accepts 3, 5 or 10 distinct guides. Orders use the same gateway and recovery paths as individual purchases. Both PORTUGAL_OFFER and BUNDLE_OFFER must be public for new bundle orders. Disable BUNDLE_OFFER alone to pause new bundle sales while retaining download and payment reconciliation support. Keep a bundle-aware revision serving any paid orders. Do not roll back to pre-bundle code after purchases.

Payments pin the selected editions. An order appears once in reporting and exposes one library download per country. Partial refunds go to review. A full refund revokes all access to that order. Purchases do not grant personalised exports. Browser purchase events use the provider order ID for deduplication and require every item to be Ready. The server ledger is authoritative if browsers close early or tracking is declined. Never send customer contact information to analytics.

## Measurement

GA4 events include country_view, comparison_view, view_item, preview_request, begin_checkout, purchase and library_download. A preview request is not proof the customer saved the file. Capture rate in Commerce Management uses orders as its denominator. Visitor conversion rates and campaign attribution require matching analytics data. Check GA4 DebugView and the GTM configuration separately before reporting real conversions. Only notify IndexNow of changed public canonical URLs after release verification.
