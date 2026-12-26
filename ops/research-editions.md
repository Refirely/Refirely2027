# Country research and PDF workflow

The original country records, topic profiles and nationality notes are the common source. Never sell the separate Portugal RC1 edition. A source correction belongs in the shared country or topic data first. The website generator retains its chapter and nationality choices. The general edition and optional variants exclude private notes, community and personal details. Do not cache individual buyer exports in shared storage.

1. Edit the country source or topic profile, checking figures, dates, attribution and commercial rights. Set lastVerified only after a factual review. Browser-local edits are drafts and must be reconciled into the published source. The edition date records a new snapshot and is distinct from verification.
2. Run `python3 tools/refresh-research.py /workspace/editions-final portugal` from the private repo. Add approved destination IDs for a batch. Append `--stage` on an authenticated machine with gcloud for private, checksum-verified, write-once storage. The script needs Python, PyMuPDF, Playwright, Chromium, npm dependencies and Node. Run `npm run editions` for research changes without a PDF batch. Review and commit editionHistory.json with data changes. The public build rejects stale history.
3. Inspect the general edition and any requested variants, page breaks, all source dates, the free preview and free index. Ensure any extra origin guidance matches the profile and no personal records are present. The research version tracks changes to covered data. Renderer changes alter the cache key independently. Check separate illustration and reference changes manually.
4. Customer release is separate. Approve a specific file only after editorial, rights and price review. The live catalogue starts empty. A Portugal entry is keyed by portugal/version/variant/sha256 and records version, variant, pages, sha256, approved and onSale. Keep prior approved entries with onSale false to support previous customers. Read permissions must be scoped to the exact approved objects. No entitlement for previews, review drafts or RC1.
5. Before subscription restrictions, move premium tab payloads behind authenticated reads and exclude them from public bundles and pre-rendered HTML. Preserve free previews and contents. No tab has been locked yet.

Suggested research order, subject to owner priorities, starts with Portugal, Spain, Thailand, Malaysia and Costa Rica. Each destination needs an independent release decision. This is a proposed batch, not a popularity ranking.

Routine review generates the general Master, preview and contents. Set DOSSIER_PASSPORTS=india,brazil only for an explicit nationality check.

## Combined paths • private review

Use DOSSIER_PATHS=1 python tools/editions.py /workspace/reading-candidates portugal spain thailand colombia malaysia greece to build the general Master (none.pdf), retiree and nomad variants, standard preview and contents. Do not specify DOSSIER_PASSPORTS unless testing that separate dimension. Run python tools/check-reading-paths.py on each directory containing manifest.json. The data version is unchanged. Assign distinct release identifiers and immutable object paths before any future publication. Never overwrite an existing purchased object.

The shared chapters intentionally keep cross-references to both lifestyles. The Retiree focus omits 09B. The Digital Nomad focus omits 07B and 09. The cost module controls whether the detailed budget worksheets appear. A different opening chart and cover are selected by focus. The standard index and preview always describe the complete Master.

The private Portugal worksheet experiment is a separate post-processing option. Run python tools/worksheet-review.py /path/to/Portugal-Master.pdf /path/to/new-output.pdf on this 43-page review build only. Do not apply hardcoded page positions to other releases. If approved, move it into the renderer using measured remaining space. Never collect or upload the user's form values.

The review branch adds a signed-in custom-access check to the live service source. Test it in staging with a real owner and a refunded order before release. Ship service support before the client. The client generates a copy from current research. Browser rendering cannot enforce confidentiality of the underlying public research. The purchased PDF remains a server-authorised download. The custom route does not increment original-file download counts.

The six-country exporter now includes the approved workbook as chapter 19B. Run python tools/check-planner.py PRIVATE_BUILD_DIRECTORY after tools/editions.py and check that each requested destination has a manifest. Preview and contents are calculated from the rendered standard edition and must stay free of writable fields. Nationality checks are optional arguments to check-portugal-index.py. The separate Portugal design preview is for owner review only.
