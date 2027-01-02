# Prepare commerce revisions

Use the existing commerce-production workflow and approved commit. The prepare operation is separate from publishing. Supply ops/commerce-prepare.json in a reviewed commit with exactly three keys, live, rollback and candidate. Each value contains revision (full Cloud Run revision name) and digest (64 lowercase hex characters for an existing image in the fixed commerce repository). Preserve all previously downloadable editions in both images. Do not commit private manifests, paid files, keys or order data.

The production template must match the serving revision. Pin traffic explicitly before preparation. With the existing protected approval, prepare creates the rollback revision first and the candidate second without traffic or new tags. It verifies ready state, immutable image, service, runtime configuration and unchanged traffic and catalogue. If interrupted inspect the latest created revision before retrying. Never reassign traffic to latest.

Preparation does not grant permissions, upload images, prove download access or authorize sales. Test the actual revision pair and complete the separate reviewed commerce-release.json evidence before publishing. Use rollback after activation to preserve new purchases.
