# Thailand | Independent cost evidence and practical corrections

Private research, 25 December 2026 UTC. Supplements [the initial review](spain-thailand-review.md). Official tariffs, direct supplier observations and example arithmetic are distinguished below. None of these figures is a national retirement budget. No customer-facing data has changed. Prices are in Thai baht (THB) unless specified.

## What a direct residential meter can cost

For a provincial household on **PEA normal rate 1.1.2** with a direct meter, [PEA's tariff index](https://www.pea.co.th/en/our-services/tariff) lists [Schedule 1, page 1](https://www.pea.co.th/sites/default/files/documents/tariff/EN_Electricity_Tariffs_May_2023.pdf). The meter classification matters. Do not infer a tariff solely from one month's consumption. These examples exclude VAT, concessions, special contracts and shared-building charges.

- First 150 kWh at 3.2484, next 250 at 4.2218 and subsequent kWh at 4.4217. Add a 24.62 monthly service fee.
- The [September–December 2026 fuel adjustment](https://www.pea.co.th/sites/default/files/ft/2026/Ft%20surcharge%20SEP-DEC%202026%20Eng.pdf) adds 0.1623 per kWh. Refresh from the [Ft schedule](https://www.pea.co.th/en/our-services/tariff/ft) when selecting a different billing period.

| Illustrative kWh/month | Energy | Fuel | Electricity including service before VAT |
|---:|---:|---:|---:|
| 200 | 698.35 | 32.46 | 755.43 |
| 300 | 1,120.53 | 48.69 | 1,193.84 |
| 400 | 1,542.71 | 64.92 | 1,632.25 |
| 500 | 1,984.88 | 81.15 | 2,090.65 |

**Water.** [Provincial Waterworks Authority, tables 2 and 3](https://www.pwa.co.th/contents/service/table-price) gives household consumption charges of 10.20 per cubic metre for the first 10 m³ and 16 for the next 10. Table 2 names the Phuket branch. Confirm that the address actually uses PWA. The volume component is 102 at 10 m³, 182 at 15 m³ and 262 at 20 m³. Select branch, user class and meter size in the [official calculator](https://www.pwa.co.th/calculate/water-tariff) before presenting a final bill.

**Worked example.** A 300 kWh and 15 m³ household on these assumptions has 1,193.84 + 182 = **1,375.84** before remaining water fees and taxes. Using 500 kWh instead raises this subtotal by 896.81. This is a sensitivity example, not a prediction of air conditioner consumption. Internet, mobile, cooking fuel and common fees are separate. Keep Bangkok and private submeter arrangements outside this example. Replace the flat assumptions in `src/data/countryHousingAndRentals.ts:357` with supplier and meter distinctions.

## A small reproducible shopping check

One unit of each item, no postcode or retailer membership selected, no delivery fees, coupons or multi-buy discounts. Online availability, outlet pricing and promotions vary. The reference column uses the higher displayed comparator for discounted items and the single-bottle price for oil.

| Big C Thailand product | Observed offer | Reference |
|---|---:|---:|
| [Fragrant brown rice, 5 kg](https://www.bigc.co.th/en/product/big-c-happy-price-pro-fragrant-brown-rice-100-5-kg.15563047) | 159 | 179 |
| [Plain low-fat UHT milk, 6 × 225 ml](https://www.bigc.co.th/en/product/foremost-uht-low-fat-milk-plain-flavor-225-ml-pack-6.628) | 59 | 74 |
| [Palm olein, 1 litre](https://www.bigc.co.th/en/product/big-c-happy-price-pro-refined-palm-olein-from-pericarp-1-l.89842) | 51 | 51 |
| **Three items** | **269** | **304** |

Replacing brown rice with [Benjarong jasmine rice, 5 kg](https://www.bigc.co.th/en/product/banjarong-jasmine-rice-5-gg.705) at 188 against 243 gives 298 against 368. This illustrates why a promotion should not determine a permanent grocery index. Add fruit, vegetables, eggs, protein, drinking water and household necessities at multiple outlets in each destination. Record quantity per person and frequency before deriving a monthly estimate. Do not republish retailer images, descriptions or listings.

## Practical destination checks

- **Phuket transport.** [Phuket Smart Bus fares](https://phuketsmartbus.com/payment) show 100 per ride between the airport, Patong and Rawai, 50 on the Bus Terminal–Patong service and free travel on the Dragon Line. Twelve one-way rides on the first service would cost 1,200. [30-day passes](https://phuketsmartbus.com/pass) list 1,990 on Route 1 and 1,590 on Route 2 for non-students. Confirm the matching route and current timetable before comparing tickets. Do not assume whole-island coverage.
- **Chiang Mai accommodation lead only.** [Huay Kaew Residence](https://www.huaykaewresidence.com/) lists 12,000 and 14,000 for one-bedroom units with living rooms. The accessible text did not establish the billing interval, contract length, availability or effective date. Exclude both from published rent calculations pending confirmation. Existing rental velocity, 1.8% annual growth, universal free brokerage and deposit claims in `countryHousingAndRentals.ts:341–357` need independent evidence. No corroborated Hua Hin rent series yet.
- **Medical costs.** [Mahidol University Thai Travel Clinic](https://www.thaitravelclinic.com/cost.html) separates doctor 200, hospital 100, injection 20 and first registration 20 charges. A standard first visit with one injection therefore adds 340 before the vaccine price. Extended hours differ. This is a Bangkok travel clinic example only, not a monthly healthcare estimate, private hospital average or insurance premium. Remove unsupported arthritis relief and percentage savings claims in `countryTravelMobility.ts:255–264` pending clinical and cost evidence.
- **Arrival.** Direct travellers to the [official free Thailand Digital Arrival Card](https://tdac.immigration.go.th/arrival-card/) and [Immigration Bureau instructions](https://tdac.immigration.go.th/manual/en/index.html). Distinguish the pre-entry form from a visa and from post-arrival address reporting. Check applicability and the three-day window close to travel.
- **Bank protection.** Expand `countryFinancesAndTaxes.ts:111`. Thailand's [Deposit Protection Agency](https://www.dpa.or.th/coverage-limit) aggregates eligible deposits across branches and accounts up to 1 million per depositor **per covered institution**. Verify [institution](https://www.dpa.or.th/Protected-Financial-Institutions), [product](https://www.dpa.or.th/Protected-Financial-Products) and [account status](https://www.dpa.or.th/Protected-Depositors). Foreign-currency deposits and designated Non-Resident Baht Accounts are excluded. A foreign passport alone does not establish this account classification.
- **Conversion discipline.** [ECB reference history](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml) for 24 December 2026 gives 36.267 THB and 1.0695 USD per EUR. Dividing yields 33.910238 THB per USD. Thus 65,000 THB ≈ US$1,917 and 800,000 THB ≈ US$23,592. These are illustrations of conversion only. Preserve the legal currency and date, verify immigration thresholds separately and do not silently mix provider dates or treat reference rates as bank offers.

## Publication decision

Keep paid Thailand disabled. No existing national monthly estimate, rent, index or downstream FIRE calculation is cleared by these observations. Confirm city leases, full monthly baskets, insurance by age, residence-route rules and source reuse terms. Retest calculator outputs and generated chapters against the same approved data. The official Thai statistical office household survey remains an open evidence gap.

## 26 December 2026 UTC • monthly spending plans for commercial review

These new, independent scenarios supersede the old national dollar amounts for review purposes. They use explicit spending limits. They are **not observed national averages, promises of available housing, visa tests or personalised medical offers**. All amounts are in Thai baht per month unless otherwise marked. The underlying FX observation and utility periods are dated above.

| Item | Single adult | Couple | Basis |
|---|---:|---:|---|
| Housing | 18,000 | 24,000 | Set a search ceiling for a year-long lease. Couples allow extra space, without assuming a specific bedroom count. |
| Food at home | 7,500 | 13,000 | Four shopping envelopes at 1,875 or 3,250, including fresh food and restocking. |
| Household services | 2,700 | 3,600 | Use the 300 kWh + 15 m³ and 500 kWh + 15 m³ examples above respectively. The remaining 1,324.16 and 1,327.35 allow for taxes, water fees, internet, phone and other bills. Check actual supplier contracts. |
| Health provision | 12,000 | 24,000 | Two adults each get a full reserve. See the 61–65 premium comparison below. No major uncovered treatment or deductible is funded by this line. |
| Meals out | 1,500 | 3,000 | Ten meals at a chosen 150 spending limit per adult. |
| Local travel | 2,000 | 4,000 | Per adult. Compare to a Phuket Route 1 pass at 1,990. Obtain local pricing in each city, especially for taxis or private vehicles. |
| **Monthly total** | **43,700** | **71,600** | Excludes income tax, relocation, visa and international travel costs and emergency savings. |
| **Annual total** | **524,400** | **859,200** | Twelve months. A refundable security deposit is separate. |
| **Monthly USD, rounded** | **1,289** | **2,111** | THB × 1.0695 ÷ 36.267, rounded after summing. [ECB historical rates](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist.xml), 24 December 2026. |

As a withdrawal illustration, thirty thousand baht of additional annual rent requires 750,000 more capital at an assumed 4% withdrawal rate. This is arithmetic for sensitivity testing, not a safe-return forecast. A household paying two months of security plus the first month upfront at 18,000 should have 54,000 available for move-in. That is an example contract, not a general legal requirement.

### Checking one-bedroom asking prices

Six individual FazWaz detail pages checked 26 December 2026. Each displayed a one-year monthly asking price. The examples span different buildings, unit sizes, conditions and availability dates. This small convenience sample from one platform does not represent the market or signed lease costs. Keep listing details private for review. Do not reproduce listing copy, photographs or site statistics in the commercial product.

| Destination | Two asking-price checks per month | Selected housing ceiling | Single monthly plan including 25,700 non-rent |
|---|---|---:|---:|
| Chiang Mai | [Suthep, 40.78 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-chom-doi-square-condominium-1-in-suthep-chiang-mai-u7139679) 12,000 and [Wat Ket, 34.76 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-the-base-height-chiang-mai-in-wat-ket-chiang-mai-u7023670) 17,000 | 12,000 | **37,700 (US$1,112)** |
| Hua Hin | [Nong Kae, 42 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-summer-hua-hin-in-nong-kae-hua-hin-u6968408) 20,000 and [Nong Kae, 34 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-cabanas-hua-hin-in-nong-kae-hua-hin-u7052266) 23,000 | 20,000 | **45,700 (US$1,348)** |
| Phuket | [Kathu, 30.02 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-the-scene-in-kathu-phuket-u7119473) 15,900 and [Wichit, 33 m²](https://www.fazwaz.com/property-rent/1-bedroom-condo-for-rent-at-phyll-phuket-by-central-pattana-in-wichit-phuket-u1959430) 22,000 on detail page, reduced from 26,000 | 24,000 | **49,700 (US$1,466)** |

The Wat Ket listing also quoted 19,000 monthly for six months, a 2,000 difference in that particular offer. Do not extrapolate a nationwide short-lease premium. The Wichit detail and search results differed. Reconfirm exact monthly price, dates, furnishings and charges before relying on any listing. Use Phuket alone for this illustration. No Krabi lease was sampled.

### Annual health costs and deductibles

The [Thai General Insurance Association O-A directory](https://longstay.tgia.org/companiesoa) links to both providers below. These are published examples checked 26 December 2026, not binding quotes or proof of eligibility.

- [Thai Health, O-A one-year product](https://www.thaihealth.co.th/en/non-immigrant-o-a-1-year/) shows 135,944 in the 3M column at ages 61–65, equivalent to about 11,329 per month if spread over a year. The planning provision rounds upward to 12,000. For ages 66–70 the same column shows 190,149, about 15,846 per month. Using 16,000 instead lifts the single scenario to 47,700. The 71–75 and 76–80 rows are marked renewal only. Confirm the billed annual premium, taxes, coverage limits and certificate with the insurer. Monthly equivalents do not imply monthly instalments.
- [Chubb Samaggi Long Stay Visa Health Premium](https://www.chubb.com/th-en/personal/long-stay-visa-premium.html), [brochure page 10](https://www.chubb.com/content/dam/chubb-sites/chubb-com/th-th/cl/long-stay-visa/long-stay-visa-premium.pdf), quotes 37,100 **net per person per year** for Plan 1 at ages 61–70 alongside a **300,000 deductible per disability** in the price table. At 71–80 it quotes 74,800 for that plan. Check the actual policy definition of confinement, visits and associated expenses. The brochure excludes pre-existing conditions and requires approval. A lower annual premium may shift substantial financial risk to the retiree.

### Additional grocery checks

On 26 December 2026 the following Big C product pages provided six more price checks. The first number is the displayed price, the second, if different, is the comparison price. Keep the observations as internal evidence.

- [30 size 2 eggs](https://www.bigc.co.th/en/product/we-are-fresh-fresh-egg-no-2-pack-30.26922) 149, [carrots per kg](https://www.bigc.co.th/en/product/carrot-0214803.26492) 17 versus 21 and [chicken breast per kg](https://www.bigc.co.th/en/product/fresh-chicken-breast-per-kg.58860) 82.
- [Six 1.5 L bottles](https://www.bigc.co.th/en/product/big-c-happy-price-pro-drinking-water-1500-ml-pack-6.89400) 38 versus 44, [frozen seabass, one piece](https://www.bigc.co.th/en/product/we-are-fresh-frozen-seabass-butterfly-cut-size-500-600-g-pcs-500-g.11887736) 195 and [25 black tea bags](https://www.bigc.co.th/en/product/big-c-happy-price-pro-black-tea-tea-bags-2-g-x-25-sachets.14892435) 65 versus 75.

At one of each item, with exactly 1 kg each for carrots and chicken, the six total 546 versus 566. Including the prior day's three items yields 815 versus 870 across the nine checks. This spans two days and excludes delivery. It is neither a complete diet nor a repeat weekly purchase. More regions, stores and seasonal orders are needed before describing observed household food costs.

**Release gate.** The above scenarios can be reviewed as original planning assumptions. No blanket commercial licence for provider listings, insurance tables or retailer catalogues is assumed. Do not republish these research tables as a national market survey. Check local contracts, source permissions and the final website and PDF treatment before authorising sales.

## 26 December 2026 UTC • visa, tax and health evidence update

These checks narrow the gaps identified in the initial review. The Royal Thai Embassy in Bern publishes application instructions for its own jurisdiction. They verify the listed route and document examples there. A reader living elsewhere must consult the Thai mission responsible for that place of residence.

### Which passport and which reason for travel?

- **Short visits.** The [Royal Thai Embassy’s exemption page](https://www.thaiembassy.ch/Content/Embassy/188.html) links to a [Thai government chart for ordinary passports](https://thaiembassy.ch/Images/editor_upload/1788253883_2_4.jpg), dated 31 August 2026 and effective 15 September 2026. It lists India, the USA, the UK and EU member countries including Spain and Portugal under the 30-day exemption. Brazil appears in the 90-day bilateral group, also confirmed by the [Ministry of Foreign Affairs ordinary passport list](https://image.mfa.go.th/mfa/0/zE6021nSnu/0303/Bilat_Ordinary.pdf). The chart's reciprocal terms for Thai nationals concern the opposite direction of travel. Never use those reciprocal terms for inbound eligibility. Link to the chart rather than reproducing it.
- **At entry.** Bern advises carrying evidence of adequate funds and onward travel. A qualifying traveller may apply for up to 30 days of extension, subject to approval. This check did not establish the fee or automatic eligibility under every bilateral route. The embassy confirms the online arrival card window within three days before arrival. Passport, travel purpose, entry method and residence must be independent fields.
- **DTV.** [Bern’s Destination Thailand Visa guidance](https://www.thaiembassy.ch/Content/Embassy/217.html) describes multiple entries over five years, 180 days per stay and a possible further 180 days before departure and re-entry within visa validity. Bern's [workcation](https://thaiembassy.ch/files_upload/editor_upload/1788181352_required-documents---dtv1-digital-nomad.pdf), [eligible activities](https://thaiembassy.ch/files_upload/editor_upload/1788181449_required-documents---dtv2-thai-soft-power.pdf) and [family](https://thaiembassy.ch/files_upload/editor_upload/1788181377_required-documents---dtv3-spouses.pdf) checklists, all dated 1 September 2026, specify THB 500,000 financial evidence and criminal clearance. Cite the checklist date and mission. The 31 August chart date concerns the exemption regime. DTV is separate from a pensioner's residence route.

### Retirement application, extension and insurance are separate checks

| Route | Evidence | Suggested customer-facing distinction |
|---|---|---|
| Non-Immigrant O-A | [Mission route list](https://www.thaiembassy.ch/Content/Embassy/59.html) and [O-A checklist dated 1 May 2025](https://thaiembassy.ch/files_upload/editor_upload/VISA/1746035308_required-documents---non-immigrant-oa.pdf), items 3–8 | Bern’s one-year long-stay route has local eligibility restrictions. Show monthly income of at least THB 65,000 **or** THB 800,000 current balance. Include medical and police documents, insurance certification and qualifying illness cover including COVID-19 with **US$100,000 or THB 3,000,000** minimum insured sum. These are two published alternatives. Never substitute a currency converter's value for the stated dollar threshold. Check age at the application date with the mission, especially at exactly 50. |
| Non-Immigrant O retirement application | [O2 pensioner checklist dated 1 May 2025](https://thaiembassy.ch/files_upload/editor_upload/VISA/1746035282_required-documents---non-immigrant-o2-retirement.pdf) | Bern describes a state pensioner aged 50 or above, up to 90 days and evidence of residence. It lists THB 65,000 or a current balance of THB 800,000. This embassy checklist does not establish domestic extension seasoning, renewal balances, insurance exceptions or exclusive banks. Verify those separately with immigration. |
| LTR | [BOI FAQ](https://ltr.boi.go.th/page/faq.html) and [annual reporting instructions](https://ltr.boi.go.th/page/1-year-reporting.html) | BOI cautions that unsubstantiated withdrawals of principal do not count as qualifying passive income. Prepare health cover or eligible alternative evidence at application. For continuous stays over one year, LTR uses annual reporting. After re-entry the due date runs from the latest arrival. Check the notification card. Do not assign the standard 90-day interval to every visa. |

The THB 800,000 balance is one financial evidence option in the above examples. Never add it to every customer's FIRE target or count the same cash both as an unrestricted portfolio and a ring-fenced reserve. In a deposit scenario only, a THB 43,700 monthly spending plan requires THB 524,400 annually. Dividing by an illustrative 4% withdrawal rate gives THB 13,110,000. Reserving an additional THB 800,000 outside the investment portfolio gives THB 13,910,000. Exclude unsupported recurring extras unless itemised.

### Tax treatment and reporting

1. [Revenue Code section 41](https://www.rd.go.th/english/37749.html) counts an aggregate **180 days or more** in the tax year. Apply that threshold consistently. The [Revenue Department's guidance for foreigners](https://www.rd.go.th/fileadmin/user_upload/lorkhor/newspr/2024/FOREIGNERS_PAY_TAX2024.pdf), pages 2–4, distinguishes qualifying foreign income earned from 1 January 2024 while resident in the earning year and subsequently remitted, even in a later year. Its examples distinguish pre-2024 earnings and earnings from nonresident years. Keep evidence of origin and dates. A transfer alone does not identify taxable income. Before making a current-law claim about proposed relief, obtain the later enacted instrument and effective dates.
2. [Royal Decree 743, sections 5–7](https://ltr.boi.go.th/documents/Royal%20Decree%20issued%20under%20the%20Revenue%20Code%20No.743%20%28EN%29.pdf) covers designated LTR Wealthy Global Citizens, Wealthy Pensioners and Work-from-Thailand Professionals for specified qualifying foreign-source income brought into Thailand. The translation refers to previous-tax-year income from employment, business conducted abroad or property abroad. Do not promise a blanket exemption on every pension, asset sale or transfer. Continued eligibility matters.
3. Sections 3–4 concern 17% withholding on qualifying employment for High-Skilled Professionals in targeted industries. [Director-General Notification 427, clauses 2–4](https://ltr.boi.go.th/documents/Notification%20of%20Income%20Tax%20No.427%20%28EN%29.pdf) sets conditions including employer procedures and P.N.D. 95 filing for that employment treatment. Do not display 17% as the pensioner's income tax rate. [BOI lists both Thai originals and English translations](https://ltr.boi.go.th/page/laws-regulations.html). Reconfirm with Thai-language legislation and the relevant pension treaty before calculating tax.

### Health and safety corrections

[UK government health guidance](https://www.gov.uk/foreign-travel-advice/thailand/health) and [emergency directory](https://www.gov.uk/foreign-travel-advice/thailand/getting-help) identify ambulance **1669**, police **191**, fire **199** and tourist police **1155**. Do not delay emergency help to obtain insurance approval. Keep insurer contacts and payment documents accessible. [British resident guidance](https://www.gov.uk/guidance/living-in-thailand) says the UK has no reciprocal healthcare agreement with Thailand. This is a UK-specific point. Never infer an equivalent rule for every nationality or universal public insurance entitlement from visa approval.

In `countryHealthcare.ts`, qualify the all-Thailand insurance flag by route and remove unsupported age-band price ranges and guaranteed renewal language. Use the actual insurer illustrations above with deductible and acceptance conditions. Review the public page, preview and generated Master for threshold, reporting and currency consistency before publication.

## 26 December 2026 UTC • source rights and tax follow-through

### Rules for publishing the material

- **FX notice required.** The [ECB's copyright conditions](https://www.ecb.europa.eu/services/disclaimer/html/index.en.html) for its own data require accuracy, attribution and a statement of modifications. A publisher of paid information must also inform buyers before payment and every time they access the information that the underlying data are freely available. Suggested notice for offer, download view and each PDF using these rates — “The European Central Bank provides the underlying [exchange rates free of charge](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html). ReFIREly calculated and rounded these conversions.” Keep the reference date and calculation visible. Open direct ECB links outside frames. This permission does not extend to every signed publication or third-party source.
- **Photographs.** The two [Railay records](spain-thailand-review.md#cost-media-and-publication-gates) identify kallerna and offer [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Use the source title, creator, record link, licence link and accurate edit notes wherever the selected image appears. A distributed adaptation needs the same or compatible licence. Do not apply the dossier's personal-use restrictions to the photograph. Match the final asset and credit separately for each fallback. If these conditions cannot be satisfied, leave that photo out.
- **Commercial scope.** Treat broker pages, insurer brochures, grocery listings and operator schedules as internal evidence. No licence for copying these tables, imagery, text or collections has been established. Use ReFIREly-authored scenarios and explicitly dated, independently expressed facts with attribution and links. Do not reproduce embassy graphics, legal translations or checklists wholesale. Check image credits and notices in the actual paid and preview outputs.

### Remittances, relief and tax credits

The Thai Revenue Department's [instruction index](https://www.rd.go.th/1598.html) links to [P.161/2566, 15 September 2023](https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dn161A.pdf) and [P.162/2566, 20 November 2023](https://www.rd.go.th/fileadmin/user_upload/kormor/newlaw/dn162A.pdf). The former applies to relevant assessable income remitted from 1 January 2024 and requires recognition in the remittance year. The latter excludes income arising before that date from the new interpretation. Read together with residence in the year earned, applicable domestic exemptions and the relevant treaty. Do not assume an exemption merely because the remittance occurs in a different year.

The reviewed [ministerial regulation index](https://www.rd.go.th/6160.html) listed 2026 numbers 402–405 on electronic taxation, a defence retirement programme, an ASEAN ageing centre and flood relief. Neither those instruments nor the reviewed instructions establish the proposed general same-year or following-year remittance exemption. **Do not model this relief.** This scoped review does not prove no other legislation exists. Remove the old dated claim about the legislative status of a draft and require the applicable gazetted instrument before applying a future exemption.

The [Revenue Department's foreign tax credit tool](https://www.rd.go.th/68221.html) and [November 2025 manual](https://www.rd.go.th/fileadmin/user_upload/porphor/GuideTaxFromAbroad_EN.pdf), especially steps 1 and 4, confirm at least 180 aggregate days in the earning year. Where a treaty permits ordinary credit, calculate separately by source country and income type, limited to the Thai tax attributable to the relevant income. The manual does not allow excess credit to carry forward. Keep remittance dates, foreign income and foreign tax records. For the tool use the remittance-date commercial bank rate or the Bank of Thailand reference rate at the close of the preceding business day. ECB budget conversions are not filing rates.

### Retirement extension inside Thailand

[Phuket Immigration’s order register](https://www.phuketimmigration.go.th/order.php) links to [Immigration Bureau Order 242/2566](https://www.phuketimmigration.go.th/downloads/imm242-66.pdf), dated 27 September 2023. Section 2.22, printed pages 17–18 (PDF pages 19–20), establishes separate domestic extension criteria. Keep them separate from the issuing consulate's initial visa checklist.

- Ordinary retirement applicants must hold non-immigrant status and be at least 50. Each extension is for up to one year. The income option requires evidence of at least THB 65,000 per month.
- The deposit option requires THB 800,000 in a commercial bank in Thailand for at least two months before filing and at least three months after permission is granted. Thereafter retain at least THB 400,000 and restore THB 800,000 in time for the next filing. These balances constrain liquidity and should not be counted as annual spending.
- The combination option allows annual income plus a Thai commercial bank deposit totalling at least THB 800,000 at filing. The order cross-references the deposit holding and withdrawal conditions. Confirm the acceptable balance and evidence with the handling office before relying on this route.
- Clause 6 specifically addresses O-A holders. The order requires qualifying health insurance or foreign government coverage including COVID-19 of at least USD 100,000 or THB 3 million for the stay. Extension duration depends on coverage. Foreign documentation requires certification. Clause 6.3 provides a separate route for documented full or partial insurance refusal involving Thai deposits or deposits combined with other coverage totalling at least THB 3 million. Do not advertise a general opt-out or apply O-A requirements to every retirement applicant.

Before publication check for superseding orders and the local office's current evidence requirements. The order describes a legacy exception for certain continuous pre-21 October 1998 cases, which should stay outside the new-arrival calculator.

## Thailand Master v2.7 review decision

The destination record and export templates now use the same December 2026 assumptions. The Thai baht is the basis for the Chapter 07 spending plan. Annual USD projections use the displayed rounded monthly USD inputs. The local annual spending limits are THB 524,400 and THB 859,200. The calculator's internal grocery coefficient uses THB 7,500 converted to USD and divided by 7.5. This is an internal scaling factor, not a published national price index. The other lifestyle and nomad illustrations remain scenarios. Walkability, social and climate scores are editorial estimates.

The locally stored [Railay Beach 5](https://commons.wikimedia.org/w/index.php?title=File:Railay_Beach_5.jpg&oldid=1312103811) by kallerna is the sole selected destination photograph. The downloaded 960-pixel thumbnail has SHA-256 e5a916af6b663d73466dc9ffb4956856419c93fb8a35abc46526a20c82fd7bb3. The image and its crop remain available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The cover links to the author record and licence. The ReFIREly restrictions apply to original material only. Do not apply DRM to this photograph. The secondary photo was excluded. This review assumes continued permission for the ReFIREly brand and existing fonts.

**For private editorial review.** No broker or insurer table was republished. Do not represent market allowances as offers. Before sale, surface the ECB free-source notice before purchase and at delivery, recheck recent immigration orders for supersession, confirm national supplements per issuing mission and complete approval of the final files. No commercial publication or live Thailand checkout was requested. The colour-only hosting build uses the prior public Thailand record.

### Review file SHA-256 checksums

    70240bd162d2ed43d8e7244ea18c4b4c59245db150bc8970edca5d95fff2f2e9  ReFIREly-Thailand-Contents-v2.7.pdf
    a1059f220d70b2d554934979536a5c51a743593d5190dc6cddaacb0a6d58f328  ReFIREly-Thailand-Master-v2.7.pdf
    1a5487fd9c2fb2f7ac340500c811527e25394c7fb2405e395a7aec968c79647a  ReFIREly-Thailand-Preview-v2.7.pdf

## Supplementary evidence and v2.7 output audit, 26 December 2026

### How residence and citizenship affect the guidance

- **Filing from France.** The [Royal Thai Embassy in Paris, O-A](https://www.thaiembassy.fr/fr/visa-rdv/les-types-de-visa-et-les-documents-necessaires/visa-o-long-stay/) asks for the most recent tax return as residence evidence, a passport valid at least 18 months at departure, and monthly income of at least €2,000 or a bank statement showing €24,000 in an unrestricted account over the last three months. The post lists a €175 fee, police and medical records, and a year of insurance starting on arrival. Its French wording says over 50 while its English purpose field includes age 50. Direct an applicant exactly 50 to confirm before filing. Keep these fixed euro figures tied to Paris. Do not convert Bern’s Thai thresholds into local filing requirements.
- **Different passport, same filing post.** Item 5 of [Paris’s O checklist](https://www.thaiembassy.fr/fr/visa-rdv/les-types-de-visa-et-les-documents-necessaires/visa-non-immigrant-o/) calls for recent French address evidence for European passport holders and a residence permit for non-European nationals. An Indian citizen resident in France should therefore see the French filing guidance where eligible and Indian consular contacts in Thailand. Eligibility still depends on the route and post.
- **Indian nationals in Thailand.** [Embassy of India, Bangkok, emergency contact](https://embassyofindiabangkok.gov.in/eoibk_pages/MTY1) and [consular contact](https://embassyofindiabangkok.gov.in/eoibk_pages/NTk,) agree on +66 61 881 9218 for Indian nationals in distress outside working hours and on holidays only. Keep routine enquiries separate at cons.bangkok@mea.gov.in. Do not describe this as a 24-hour visa helpdesk.
- **British nationals.** [British Embassy Bangkok](https://www.gov.uk/world/organisations/british-embassy-bangkok) directs urgent cases first to local responders, including medical emergency 1669, police 191 and English-speaking tourist police 1155, then to FCDO support when needed.
- **Scope of verification.** Phuket still lists Order 242/2566. The [Chiang Mai announcement page](https://chiangmai.immigration.go.th/en/announce-order/) did not establish a superseding section 2.22. The central and Bangkok Immigration sites denied automated access. Thai issuing posts in New Delhi, London, Washington and Brasília returned HTTP 429 and the [e-Visa portal](https://www.thaievisa.go.th/) redirected to maintenance. Leave jurisdiction-specific filing checklists for those posts unconfirmed. For applicants without a verified supplement, show the named source jurisdiction and a prompt to consult the responsible Thai post. Do not claim worldwide document equivalence or definitive absence of amendments.

### Rights and presentation checks against the files above

- The [ECB terms](https://www.ecb.europa.eu/services/using-our-site/disclaimer/html/index.en.html) still require the notices described above. Master chapter 07 contains a free-source note and page 38 identifies the calculation, date and free data. The free preview contains converted estimates without ECB attribution in its extracted text. Add the source, date and calculation disclosure there. Check pre-payment and every-access notices separately in the actual buying and download views before charging.
- The Commons revision confirms kallerna and CC BY-SA 3.0. Both Master and preview page 1 include crop credit and working PDF annotations to the source and licence. The contents file has no such photo attribution. Keep it photo-free unless the same credits are added.
- Master cover text extraction ends at “Western” where the preview continues with “cities”. Use a shorter complete cover sentence. Page 3 repeats “established large established” in the community description. All three outputs should use the canonical country route. The preview and contents currently link to the plural path /countries/thailand. Recheck that redirect or use /country/thailand directly.

### Private v2.8 corrections

Only the Thailand research fingerprint changed among 209 destinations. The shared country record now has a shorter cover line and distinguishes tax factors from visa status. The Indian emergency contact now specifies after-hours or holiday distress use. The retirement matrix distinguishes Paris from Bern. The summary no longer repeats the community description. Preview and contents use the canonical /country/ path. The preview includes the ECB source, rate date, free availability and conversion notice. The prior audit above describes v2.7 only. The public buying and delivery notices remain a separate site-level check.

### Private v2.9 tax and entry update

The preceding v2.8 draft is superseded. Review of its rendered visa matrix identified a dated statement about the legislative status of proposed tax relief. The v2.9 country record, FAQ, detailed guidance and table instead explain the earning-year residence test, remittance timing and treaty checks. The source list links to the [Thai Revenue Department instructions](https://www.rd.go.th/1598.html). The tourist-entry caveat distinguishes bilateral treatment without suggesting that every passport changed from 60 to 30 days. No new sales or release permissions are implied.

#### Private review files and SHA-256 digests

    6a40974c56b3fa0a3b4470de40e2e14be388fa81152563f7ac6e1cb404884736  ReFIREly-Thailand-Brazil-v2.9.pdf
    459a59b3e9ec79634df707ed4b5320f2a0c116f1ba33a255ddfc4e8bcdea6a36  ReFIREly-Thailand-Contents-v2.9.pdf
    c9150af5dbfb2a93c6ddb175e454c634fd19019b3904bf3eca44690f5271c7fe  ReFIREly-Thailand-India-v2.9.pdf
    01f28dd09c621da7601411e58592cee43f5d0509daa61f238966e5119a8ec3ba  ReFIREly-Thailand-Master-v2.9.pdf
    605b3b190ec954f7ad7a761770c41ab56f5fd0de9582b774c92612be3390bd9c  ReFIREly-Thailand-Preview-v2.9.pdf

### Private v2.10 safety and nationality review

The v2.9 local mobile instruction accidentally combined an ambulance number with a private provider description. Its hotel instruction also implied dispatch always receives the caller's address automatically. Both are superseded. Chapter 18C now distinguishes 191 (police) from 1669 (medical), asks callers to give the location and callback number, and recommends asking reception for help. The [British Embassy emergency guidance](https://www.gov.uk/world/organisations/british-embassy-bangkok) supports the short codes.

For the short-visit table, use the exemption and bilateral evidence above and check individual entry conditions. No fixed extension fee, universal visa-processing time, automatic extension or assured bank account opening is promised. Consular supplements distinguish 30-day Indian and 90-day Brazilian ordinary-passport tourism examples from residence and employment. The Brazilian edition links to [Brazil's Bangkok mission](https://www.gov.br/mre/pt-br/embaixada-bangkok) without claiming an unverified phone number, address or opening hours. India-specific tax collection and transfer limits are questions for the bank or adviser because residence and purpose determine treatment. This version makes no claim that a particular TCS rate, treaty article or LRS threshold applies to everyone with that passport.

[ECB exchange rates, 24 December 2026](https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml) were checked again. EUR 1 equals THB 36.267, INR 99.3505 and BRL 6.0418. ReFIREly converted the original THB 43,700 and 71,600 monthly scenarios directly into INR 119,713 and 196,142 or BRL 7,280 and 11,928, rounding once. The earlier provisional INR 94.5/USD and inconsistent back-conversions from rounded USD budgets are superseded.

The local offer and library components include the Thailand-specific free-source notice. Confirm the notices appear on the intended production paths when the product is enabled. Missing filing checklists outside the explicitly named examples do not preclude publication of those examples. Check only the jurisdictions and claims being offered. Approval and live release are separate decisions.

The regenerated Master contains 39 pages and 34 indexed sections. The six-page preview and one-page contents match all 34. Both nationality editions contain 40 pages and match all 35 sections. Hashes, emergency guidance, expected conversions, licence links, country links and page boundaries were checked. No launch-blocking discrepancy remains in the checked outputs. This is a scoped verification of the files, not a commercial release.

#### Private v2.10 SHA-256 digests

    de4438a04d2156882bf736709717f77652a1a2eac13ca92b9ec6aaf177143623  ReFIREly-Thailand-Master-v2.10.pdf
    4d3b24efc7baa19fb23eaa01e42c972e1eec3e418682c0bf07c2142260e5f7e2  ReFIREly-Thailand-Preview-v2.10.pdf
    c378dc1f4cc8ceb44563c5e69007a068fe573cc588be63ed840e7881958fbabc  ReFIREly-Thailand-Contents-v2.10.pdf
    484a9165d1b82b6b2b6c25389cc4dd1d5fc0eb22b0f5c284c6685c5f40faedc3  ReFIREly-Thailand-India-v2.10.pdf
    1ce57ac71db584a93339ce23ddeb52fa22091d9ce046adf8eb811b38679c2037  ReFIREly-Thailand-Brazil-v2.10.pdf
