import {sixPlans} from './sixReviews'
// Explicit local-currency scenarios. Prices represent spending choices, not national averages.
export type ReviewPlan={healthShare?:string;homicideRate?:string;checks?:string[];credit:string;license:string;licenseName:string;image:string;plan:string;visa:string;note:string;groceries:number;refs:{label:string;url:string}[];fx:number;sha256:string};
export const reviewPlans:Record<string,ReviewPlan|undefined>={
  ...sixPlans,
  "colombia": {
    "healthShare": "14.6%", "homicideRate": "24.91",
    "credit": "El Peñol · Sebastian Reategui",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "licenseName": "CC0 1.0",
    "image": "https://commons.wikimedia.org/wiki/File:El_Pe%C3%B1ol_de_Guatap%C3%A9_%28The_Rock_of_Guatape%29_2017-04-10.jpg",
    "plan": "Monthly COP plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 2,100,000 + 850,000 + 370,000 + 650,000 + 350,000 + 430,000 = 4,750,000. Two: 2,750,000 + 1,487,500 + 480,000 + 1,300,000 + 630,000 + 640,000 = 7,287,500.",
    "visa": "3 x SMLMV",
    "note": "Budget in pesos. Three times a COP 1,750,905 wage is COP 5,252,715 per month. Confirm the wage in force, pension evidence and health cover with Cancillería before applying.",
    "groceries": 251,
    "checks": [
      "Rent check · 26 December 2026. Medellín · Three advertised one-bedroom units of 39–45 m² with administration included asked COP 2.50m, 3.50m and 4.355m per month. All exceed the COP 2.10m rent allowance. Using the middle ask takes the solo plan to COP 6.15m before any change in utilities. Compare the same lease length and furnishing before deciding. These are three advertised amounts, not a market average or completed leases.",
      "Compare monthly amounts in current statutory minimum wages. Pensionado generally needs a certified lifetime pension of at least three. Eligible remote applicants should document three over each of the last three months and check passport eligibility and insurance. Rentista generally needs ten from qualifying passive income. Ask the consulate about evidence and work limits.",
      "Article 16 of Law 820 prohibits requiring cash deposits or real security to guarantee tenant obligations in covered urban housing contracts. Article 15 treats public utilities separately. Confirm whether your accommodation falls within this law before transferring money.",
      "Ask for a quote at your age and again at renewal. SafetyWing lists exclusions for pre-existing conditions. Cigna lists different limits by age band and plan. Ask about deductibles, waiting periods, direct billing and evacuation. A travel policy may not meet residence requirements."
    ],
    "refs": [
      {"label": "Medellín Guru · pension evidence", "url": "https://medellinguru.com/retirement-visa/"},
      {"label": "Medellín Guru · passive income", "url": "https://medellinguru.com/rentista-visa/"},
      {"label": "Medellín Guru · remote workers", "url": "https://medellinguru.com/digital-nomad-visa/"},
      {"label": "WHO via World Bank \u00b7 health spending", "url": "https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=COL"},
      {"label": "UNODC via World Bank \u00b7 homicide rate", "url": "https://data.worldbank.org/indicator/VC.IHR.PSRC.P5?locations=COL"},
      {
        "label": "TRM exchange rate",
        "url": "https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1"
      },
      {
        "label": "Entry and documents (UK passport)",
        "url": "https://www.gov.uk/foreign-travel-advice/colombia/entry-requirements"
      },
      {
        "label": "Medical care and insurance",
        "url": "https://www.gov.uk/foreign-travel-advice/colombia/health"
      },
      {
        "label": "DIAN tax statute, Article 10",
        "url": "https://normograma.dian.gov.co/dian/compilacion/docs/estatuto_tributario.htm"
      },
      {
        "label": "Travel safety and local laws for UK visitors",
        "url": "https://www.gov.uk/foreign-travel-advice/colombia/safety-and-security"
      },
      {
        "label": "World Bank WDI, 2024 female share converted to ratio",
        "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=CO"
      },
      {
        "label": "Medellín one-bedroom asking rents",
        "url": "https://www.fincaraiz.com.co/arriendo/apartamentos/medellin/1-habitacion"
      },
      {
        "label": "MinVivienda • Law 820, Articles 15 and 16",
        "url": "https://www.minvivienda.gov.co/sites/default/files/normativa/0820%20-%202003.pdf"
      },
      {
        "label": "Pension route • practitioner guidance",
        "url": "https://www.colombianvisaservices.com/retirement-visa"
      },
      {
        "label": "Remote route • practitioner guidance",
        "url": "https://www.colombianvisaservices.com/colombian-digital-nomad-visa"
      },
      {
        "label": "Rentista • practitioner guidance",
        "url": "https://www.colombianvisaservices.com/blog/rentista-visa"
      },
      {
        "label": "SafetyWing • cover and exclusions",
        "url": "https://safetywing.com/nomad-insurance"
      },
      {
        "label": "Cigna Global • age bands and benefit limits",
        "url": "https://www.cignaglobal.com/international-health-insurance-plans"
      }
    ],
    "fx": 3386.6,
    "sha256": "0663fc3809ae6d52e901090b4ecbcdc2cd0e34cc800a0ab2bd440ce2c49cdaa8"
  },
  "malaysia": {
    "healthShare": "37.1%", "homicideRate": "0.73",
    "credit": "Kuala Lumpur at dusk · Zukiman Mohamad",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "licenseName": "CC0 1.0",
    "image": "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Skyline_at_dusk.jpg",
    "plan": "Monthly MYR plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 2,300 + 950 + 380 + 850 + 300 + 620 = 5,400. Two: 3,150 + 1,662.5 + 500 + 1,700 + 540 + 930 = 8,482.5.",
    "visa": "By tier",
    "note": "Silver requires a USD 150,000 fixed deposit and a home costing at least MYR 600,000 after approval. This is capital, not a monthly income test. Sarawak has a separate programme.",
    "groceries": 228,
    "checks": [
      "Rent check · 26 December 2026. Kuala Lumpur · Three one-bedroom listings of 350–400 sq ft advertised MYR 1,500, 2,500 and 2,800 per month. At the middle ask, replace the MYR 2,300 rent allowance with MYR 2,500. The solo plan becomes MYR 5,600. Check whether a listing covers a private unit and which bills are extra. These are three advertised amounts, not a market average or completed leases.",
      "Sarawak is separate from federal MM2H. Its brochure lists age 30+, a MYR 500,000 principal deposit and 30 days a year in the state. The FAQ restricts applicants under 50 to specific property, medical or schooling cases. Get written confirmation of age and evidence requirements before paying.",
      "PwC reports conditional relief through 31 December 2036 for certain foreign income received by residents. Check pension source, tax paid abroad, partnership exclusions and treaty rules. Work performed in Malaysia may be taxable even when paid abroad.",
      "Ask for a quote at your age and again at renewal. SafetyWing lists exclusions for pre-existing conditions. Cigna lists different limits by age band and plan. Ask about deductibles, waiting periods, direct billing and evacuation. A travel policy may not meet residence requirements."
    ],
    "refs": [
      {"label": "MM2H agency · state exceptions", "url": "https://www.mm2h.com/sarawak-mm2h/"},
      {"label": "WHO via World Bank \u00b7 health spending", "url": "https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=MYS"},
      {"label": "UNODC via World Bank \u00b7 homicide rate", "url": "https://data.worldbank.org/indicator/VC.IHR.PSRC.P5?locations=MYS"},
      {
        "label": "Federal MM2H Silver",
        "url": "https://www.mm2h.gov.my/category/silver"
      },
      {
        "label": "Household expenditure by state",
        "url": "https://data.gov.my/data-catalogue/hies_state"
      },
      {
        "label": "Health and treatment (UK guidance)",
        "url": "https://www.gov.uk/foreign-travel-advice/malaysia/health"
      },
      {
        "label": "MDEC DE Rantau FAQ v11, 1 November 2026",
        "url": "https://www.mdec.my/api/media/file/DE-Rantau_Pass_FAQ_Version-11_%2029102026.pdf"
      },
      {
        "label": "Travel safety and local laws for UK visitors",
        "url": "https://www.gov.uk/foreign-travel-advice/malaysia/safety-and-security"
      },
      {
        "label": "World Bank WDI, 2024 female share converted to ratio",
        "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=MY"
      },
      {
        "label": "Kuala Lumpur asking rents",
        "url": "https://www.speedhome.com/rent/kuala-lumpur"
      },
      {
        "label": "Sarawak Tourism Board • programme guidance",
        "url": "https://smm2h.sarawaktourism.com/wp-content/uploads/2025/05/SMM2H-Application-Guidelines_English-Mandarin-2.pdf"
      },
      {
        "label": "Sarawak Tourism Board • eligibility FAQ",
        "url": "https://smm2h.sarawaktourism.com/faqs/"
      },
      {
        "label": "PwC Malaysia • foreign income conditions",
        "url": "https://taxsummaries.pwc.com/malaysia/individual/income-determination"
      },
      {
        "label": "SafetyWing • cover and exclusions",
        "url": "https://safetywing.com/nomad-insurance"
      },
      {
        "label": "Cigna Global • age bands and benefit limits",
        "url": "https://www.cignaglobal.com/international-health-insurance-plans"
      }
    ],
    "fx": 4.159046283309959,
    "sha256": "d22c0422e3ced04d4e64781f644f39c1d12d12c4c6e0bc2fca379044260dbb30"
  },
  "greece": {
    "healthShare": "34.3%", "homicideRate": "0.84",
    "credit": "Oia Sunset 4 · karol m",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "licenseName": "CC BY 2.0",
    "image": "https://commons.wikimedia.org/wiki/File:Oia_Sunset_4.jpg",
    "plan": "Monthly EUR plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 850 + 310 + 170 + 200 + 160 + 210 = 1,900. Two: 1,150 + 542.5 + 220 + 400 + 288 + 300 = 2,900.5.",
    "visa": "Confirm I.8 means",
    "note": "Use EUR 3,500 a month as a planning test only. Ask the consulate to confirm current FIP resources, family increments and evidence. Remote work and property investment are separate routes.",
    "groceries": 332,
    "checks": [
      "Rent check · 26 December 2026. Athens · One-bedroom asking rents started at EUR 720 in Exarcheia, EUR 800 in Pagkrati and EUR 900 in Agios Pavlos. With EUR 800 instead of the EUR 850 allowance, the solo plan becomes EUR 1,850. Check the actual dates, utilities, platform fees and deposit before comparing totals. These are three advertised amounts, not a market average or completed leases.",
      "I.8 is a passive-resources route. Specialist guidance gives EUR 3,500 monthly for one applicant, plus 20% for a spouse and 15% per dependent child. Plan for a three-year permit and renewed proof of resources and residence. Confirm absence limits and health insurance with the consulate. Do not assume employment rights.",
      "For digital nomads, the EUR 3,500 monthly test concerns net resources. The original code adds 20% for a spouse or partner and 15% per child. For one partner and one child, the illustration is EUR 4,725. Do not use this calculation for I.8. Article 5B pension taxation requires a separate application.",
      "Ask for a quote at your age and again at renewal. SafetyWing lists exclusions for pre-existing conditions. Cigna lists different limits by age band and plan. Ask about deductibles, waiting periods, direct billing and evacuation. A travel policy may not meet residence requirements."
    ],
    "refs": [
      {"label": "Global Citizen Solutions · FIP renewal", "url": "https://www.globalcitizensolutions.com/greece-financially-independent-person-visa/"},
      {"label": "WHO via World Bank \u00b7 health spending", "url": "https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS?locations=GRC"},
      {"label": "UNODC via World Bank \u00b7 homicide rate", "url": "https://data.worldbank.org/indicator/VC.IHR.PSRC.P5?locations=GRC"},
      {
        "label": "Pensions and Article 5B",
        "url": "https://www.aade.gr/en/greeks-abroad-non-residents/income-taxation/tax-incentives-order-attract-new-tax-residents"
      },
      {
        "label": "Food expenditure per person",
        "url": "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_co3_p3?geo=EL&coicop=CP01&unit=CP_EUR_HAB"
      },
      {
        "label": "Digital nomad route",
        "url": "https://workfromgreece.gr/"
      },
      {
        "label": "AADE tax residence guide, Article 5B",
        "url": "https://www.aade.gr/sites/default/files/2026-12/Enallaktiki-manual-EN.pdf"
      },
      {
        "label": "Greek Migration Code, Law 5038/2023, I.8",
        "url": "https://migration.gov.gr/nomothesia-1-2/kodikas-metanasteysis/"
      },
      {
        "label": "Travel safety and local laws for UK visitors",
        "url": "https://www.gov.uk/foreign-travel-advice/greece/safety-and-security"
      },
      {
        "label": "World Bank WDI, 2024 female share converted to ratio",
        "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=GR"
      },
      {
        "label": "Athens one-bedroom asking rents",
        "url": "https://www.spotahome.com/s/athens/for-rent:apartments"
      },
      {
        "label": "Greek Ministry of Foreign Affairs • national visas",
        "url": "https://www.mfa.gr/en/visas/visa-types/national-visas.html"
      },
      {
        "label": "SafetyWing • cover and exclusions",
        "url": "https://safetywing.com/nomad-insurance"
      },
      {
        "label": "Cigna Global • age bands and benefit limits",
        "url": "https://www.cignaglobal.com/international-health-insurance-plans"
      }
    ],
    "fx": 0.9350163627863488,
    "sha256": "191800204046bb0fd772ef59b8c68332388bbb1d422acbea467c32599b6d3812"
  }
};
export const reviewSources=(id:string)=>reviewPlans[id]!.refs.map(({label,url},i)=>({num:i+1,domain:['Guidance','Planning','Further reading'][i] ?? 'Local resources',title:label,url,accessed:'2026-12-26'}));
