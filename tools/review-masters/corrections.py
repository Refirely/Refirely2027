# Narrow replacements for frozen private inputs. Only match whole typeset lines.
def correction(cid, s):
 if s=='Category · Temporary Visitor (VLS)':return 'Category · Entry and residence'
 if cid=='greece':
  return {
   'seasonal transport. Use EUR 3,500 a month as a planning test only. Ask the consulate':'seasonal transport. For the financially independent route, ask the consulate',
   'Use EUR 3,500 a month as a planning test only. Ask the consulate to confirm current':'For financially independent residence, ask the consulate to confirm current',
   'Financial requirement · Planning test EUR 3,500 a month. Confirm the current':'Financial requirement · Use the current passive income',
   'Financial requirement · EUR 3,500/month net remote earnings. Check dependant':'Financial requirement · The 2023 code cites EUR 3,500 monthly. Check family',
   'Remote work visa details · The digital nomad route requires net income of at least':'Remote work visa details · The 2023 code sets a remote income test of',
   'number, and proof of overseas pension or passive income meeting the stated':'number, and evidence showing the source of overseas transfers.',
   'threshold (about US$3,744/month; FX reference Dec 2026). Due to international':'Ask your bank which documents it accepts. Due to international'
  }.get(s)
 if cid=='malaysia' and s.startswith('Sarawak S-MM2H (Separate State Scheme'):return 'Sarawak S-MM2H · State requirements'
 if cid=='colombia':
  return {
   'and proof of overseas pension or passive income meeting the stated threshold':'and records showing the source of pension income or other transfers.',
   '(about US$1,551/month; FX reference Dec 2026). Due to international anti-money':'Ask the bank which documents it accepts. Due to international anti-money',
   'housing before choosing a base. Budget in pesos. Three times a COP 1,750,905 wage':'housing before choosing a base. Budget in pesos. Set aside application costs.',
   'is COP 5,252,715 per month. Confirm the wage in force, pension evidence and health':'Confirm the wage in force, pension evidence and required health',
   'Budget in pesos. Three times a COP 1,750,905 wage is COP 5,252,715 per month.':'Budget in pesos. Prepare a separate visa budget.',
   'Under-50 Eligibility: Pensionado Open to Any Adult with Lifetime Pension':'Pensionado eligibility and evidence',
   'Eligible title · Available to Adults of Any Age (18+)':'Eligibility · Ask about age and pension conditions.',
   'No senior minimum age — requires a certified lifetime pension equal to 3×':'Request a pension certificate showing payment frequency, currency and',
   'Colombia’s legal minimum monthly wage.':'duration. Confirm the wage basis at filing.',
   'Under-50s without a lifetime pension can apply via Rentista (passive/investment':'Keep passive income and earnings from overseas work separate.',
   'income) or Colombia’s Digital Nomad Visa.':'Confirm passport eligibility for the intended route.',
   'Duration · Up to 2 Years':'Duration · Check validity on issue.',
   'Duration · 1 Year':'Duration · Check validity on issue.',
   'Financial requirement · Confirm three minimum wages per month and required bank':'Financial requirement · Confirm the applicable income test and required bank',
   'Processing time · 30 days':'Processing time · Allow for appointment availability.',
   'Estimated cost · ~$250 USD total fees':'Estimated cost · Check fees by nationality.',
   'Category · Temporary Visitor (VLS)':'Category · Visitor (V)',
   'Account opening · Easy (Passport / Non-Resident OK)':'Account opening · Ask which identity and residence records the bank accepts.'
  }.get(s)
 if cid=='ecuador':
  return {
  'For retirement planning, the 2026 Expat Ecuador guide uses a lifetime pension of':'For Jubilado residence, obtain a pension letter stating the monthly payment,',
  'three unified basic salaries (SBU). At USD 482 per SBU that is USD 1,446 monthly. This':'currency and duration. Ask the issuing office for the current income requirement,',
  'is a dated example. Confirm the filing-year wage, pension certification and additional':'certification rules and any additional amount per dependant. Keep the',
  'dependant amounts directly with the issuing office.':'pension documents separate from evidence of remote work.',
  'Permitted activities · For retirement planning, the 2026 Expat Ecuador guide uses a':'Permitted activities · Obtain separate guidance on employment before working.',
  'lifetime pension of three unified basic salaries (SBU). At USD 482 per SBU that is USD':'Request a pension letter giving payment frequency, duration and currency.',
  '1,446 monthly. This is a dated example. Confirm the filing-year wage, pension':'Confirm the current income requirement, document',
  'Financial requirement · Lifetime pension · verify current SBU':'Financial requirement · Confirm the pension evidence for your household.'
  }.get(s)
