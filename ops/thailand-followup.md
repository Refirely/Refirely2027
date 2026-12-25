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
