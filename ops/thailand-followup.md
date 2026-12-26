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
