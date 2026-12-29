#!/usr/bin/env bash
set -euo pipefail
for f in src/components/{GuideBundles,GuideShelf,GuidePreview,ReleaseArtwork,OrderDesk,PurchaseReceipt}.tsx services/commerce/{live,sample-media,stage-pdf}.mjs; do
  test -s "$f" || { echo "::error::Current production source missing: $f"; exit 1; }
done
grep -q ReleaseArtwork src/components/GuideBundles.tsx
grep -q ReleaseArtwork src/components/GuideShelf.tsx
grep -q GuidePreview src/components/CountryDossierPdfPage.tsx
grep -q 'fetchOrders' src/components/OrderDesk.tsx
grep -q 'stagePdf' services/commerce/live.mjs
grep -q 'serveMedia' services/commerce/live.mjs
grep -q 'stage-pdf.mjs' services/commerce/Dockerfile.live
grep -qi 'bundle' services/commerce/live.mjs
test -s services/commerce/receipt-logo.png
test -s package-lock.json
test -s services/commerce/package-lock.json
