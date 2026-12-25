# Global personalisation strategy

The product is a destination dossier with optional personalisation for any nationality. India is one example. Stock PDFs are a cache, never the eligibility list. Keep general browsing, the free preview, the index and the original chapter choices.

## First implementation steps

1. Use explicit saved citizenship or the passport selected for this request. Remove the origin and residence fallbacks in getUserSavedNationality. Ask when unknown, allow dual citizens to select a passport and permit a neutral edition. Checkout overrides apply only to that order unless explicitly saved. Never infer citizenship from payment, currency, location or residence. No passport numbers.
2. Model nationality, current residence, destination and relevant tax residences separately. Ask about relocation stage, purpose, income source and transfer route only where they change guidance. Allow unknowns. Model any additional regulatory residence tests separately.
3. Replace hard-coded India branching in research, hashing, generation, catalogue and delivery with stable IDs and approved data records. Preserve existing records and migrate legacy IDs explicitly. Separate destination research, nationality guidance, residence rules and directional country agreements. Verify consular jurisdiction including non-resident missions. Distinguish short visits, residence and work. For tax treaty and exchange-control rules check applicability, effective dates and exceptions. Do not infer eligibility from citizenship.
4. Share the same resolved facts across country tabs, checkout coverage summary and personalised PDFs. Show verified, incomplete or unavailable coverage before purchase. Missing evidence is not proof that an agreement does not exist. Link to authorities. Describe local reception using documented experiences, language, community resources and reported barriers with appropriate context. Avoid national stereotypes and invented scores.
5. Use one editorial workflow from Codex and the authenticated dashboard. Track evidence, commercial rights, scope, review date, effective dates and dependencies for each fact. Invalidate affected outputs on publication. Cache reusable chapters, generate the personalised file on demand and limit access to the entitled buyer. Preserve purchased versions. Keep private inputs out of shared files, URLs and analytics.

## Acceptance cases before commercial release

- Indian passport, living in Colombia, viewing Colombia. Provide local consular and resident help. Ask about applicable financial status before showing Indian rules as applicable.
- Same resident viewing Portugal. Keep India as passport, Colombia as current residence and Portugal as destination. Check treaty relevance independently.
- Brazilian passport, moving from Brazil to Portugal. Verify Brazilian consular coverage, entry and residence, banking and treaty sources. No India-specific text.
- Missing citizenship, dual citizenship, unsupported research, checkout override, stale source and two buyers requesting different variants. Verify isolation and identical facts on screen and in PDFs.

Coverage expands in reviewed batches. Portugal remains the first destination. No change to checkout or existing sales permissions.
