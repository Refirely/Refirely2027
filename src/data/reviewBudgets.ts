import {sixPlans} from './sixReviews'
// Explicit local-currency scenarios. Prices represent spending choices, not national averages.
export type ReviewPlan={credit:string;license:string;licenseName:string;image:string;plan:string;visa:string;note:string;groceries:number;refs:{label:string;url:string}[];fx:number;sha256:string};
export const reviewPlans:Record<string,ReviewPlan|undefined>={
  ...sixPlans,
  "colombia": {
    "credit": "El Peñol · Sebastian Reategui",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "licenseName": "CC0 1.0",
    "image": "https://commons.wikimedia.org/wiki/File:El_Pe%C3%B1ol_de_Guatap%C3%A9_%28The_Rock_of_Guatape%29_2017-04-10.jpg",
    "plan": "Monthly COP plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 2,100,000 + 850,000 + 370,000 + 650,000 + 350,000 + 430,000 = 4,750,000. Two: 2,750,000 + 1,487,500 + 480,000 + 1,300,000 + 630,000 + 640,000 = 7,287,500.",
    "visa": "3 x SMLMV",
    "note": "Budget in pesos. Three times a COP 1,750,905 wage is COP 5,252,715 per month. Confirm the wage in force, pension evidence and health cover with Cancillería before applying.",
    "groceries": 251,
    "refs": [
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
      {"label": "World Bank WDI, 2024 female share converted to ratio", "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=CO"}
    ],
    "fx": 3386.6,
    "sha256": "0663fc3809ae6d52e901090b4ecbcdc2cd0e34cc800a0ab2bd440ce2c49cdaa8"
  },
  "malaysia": {
    "credit": "Kuala Lumpur at dusk · Zukiman Mohamad",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "licenseName": "CC0 1.0",
    "image": "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Skyline_at_dusk.jpg",
    "plan": "Monthly MYR plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 2,300 + 950 + 380 + 850 + 300 + 620 = 5,400. Two: 3,150 + 1,662.5 + 500 + 1,700 + 540 + 930 = 8,482.5.",
    "visa": "By tier",
    "note": "Silver requires a USD 150,000 fixed deposit and a home costing at least MYR 600,000 after approval. This is capital, not a monthly income test. Sarawak has a separate programme.",
    "groceries": 228,
    "refs": [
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
      {"label": "World Bank WDI, 2024 female share converted to ratio", "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=MY"}
    ],
    "fx": 4.159046283309959,
    "sha256": "d22c0422e3ced04d4e64781f644f39c1d12d12c4c6e0bc2fca379044260dbb30"
  },
  "greece": {
    "credit": "Oia Sunset 4 · karol m",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "licenseName": "CC BY 2.0",
    "image": "https://commons.wikimedia.org/wiki/File:Oia_Sunset_4.jpg",
    "plan": "Monthly EUR plan. Rent, groceries, services, health reserve, meals out and other costs, in order. One adult: 850 + 310 + 170 + 200 + 160 + 210 = 1,900. Two: 1,150 + 542.5 + 220 + 400 + 288 + 300 = 2,900.5.",
    "visa": "EUR 3,500*",
    "note": "Use EUR 3,500 a month as a planning test only. Ask the consulate to confirm current FIP resources, family increments and evidence. Remote work and property investment are separate routes.",
    "groceries": 332,
    "refs": [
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
      {"label": "World Bank WDI, 2024 female share converted to ratio", "url": "https://data.worldbank.org/indicator/SP.POP.TOTL.FE.ZS?locations=GR"}
    ],
    "fx": 0.9350163627863488,
    "sha256": "191800204046bb0fd772ef59b8c68332388bbb1d422acbea467c32599b6d3812"
  }
};
export const reviewSources=(id:string)=>reviewPlans[id]!.refs.map(({label,url},i)=>({num:i+1,domain:['Guidance','Planning','Further reading'][i] ?? 'Local resources',title:label,url,accessed:'2026-12-26'}));
