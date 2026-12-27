# ReFIREly standard edition publication

Register the approved artwork with `python tools/register-dossier-cover.py country-id /path/to/approved-master.pdf` from the repo root. It reads the first page and exports only the embedded landscape illustration. Check the country, art rights and crop. Commit the resulting WebP with the release. The shared thumbnail resolver discovers these assets at build time. Verify the Explore card, store, country hero and dossier book after publishing. Until artwork is registered the original country imagery remains available.

The private bucket's commerce-standard-dossier-pdfs binding allows commerce-live-api read access to PDFs under editions/ in none, preview and contents paths. There is no expiry. Portugal v2.5 is excluded. Keep drafts and customer material outside these paths. File naming alone does not prove publication approval. Do not grant additional per-file permissions for ordinary releases covered by this rule.

Place only approved files under editions/{country}/{version}/{kind}/{sha256}.pdf. Compare hashes with the release manifest, confirm anonymous access is denied and verify the active Cloud Run identity and storage policy. Confirm the current prices and publish through the revision-checked product catalogue. Verify downloads and pricing from the public website. This permission does not authorize payments or refunds.
