# Emergency contact release

This scoped build uses the existing TypeScript data sources and the production module's seven exported functions. It reuses the deployed dependencies by their existing export names. Those names and the input digest are specific to this release. Do not reuse them after a general rebuild without checking the deployed imports and testing equivalence again.

With esbuild 0.25.12 available run python3 ops/emergency/request.py from the repository root. The existing protected public update workflow receives the complete generated module in its text replacement format. No editing of minified logic is needed. Only the public data module is in the request. Do not publish the full historical app.

Reviewed 30 December 2026 using https://www.police.gov.sg/Contact-Us and https://www.scdf.gov.sg/home/about-scdf/emergency-medical-services for Singapore, https://www.gov.uk/foreign-travel-advice/chile/getting-help for Chile and https://travel.state.gov/en/international-travel/travel-advisories/paraguay.html and https://www.gov.uk/foreign-travel-advice/paraguay/health for Paraguay. Keep Paraguayan medical and fire numbers informational in the emergency panel pending local coverage checks.

The unmodified build matched all 88,407 output comparisons across 209 destinations. Changes are limited to three emergency profiles and Paraguayan medical dispatch guidance. The release probe checks rendered links without placing calls. Research edition history changed only for these three records. No commercial document generation.
