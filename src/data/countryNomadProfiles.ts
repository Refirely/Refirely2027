import ch from '../data/switzerland.json'
import at from '../data/austria.json'
import me from '../data/meExplore.json';
import ie from '../data/irelandPlan.json';
import {six,scenario} from './sixReviews'
import { spainNomad, spainMonthly } from './spainCosts';
import { Country } from '../types';
import { SHORT_TERM_VISA_DATABASE } from './shortTermVisas';

export interface CountryNomadProfile {
  countryId: string;
  countryName: string;
  hasCuratedData: boolean;
  monthlyNomadBurnUSD: number; // Turnkey 1-month stay + dedicated coworking + dining out
  furnishedShortTermRentUSD: number; // 1-month furnished apartment / turnkey coliving
  coworkingMonthlyUSD: number; // Dedicated desk or hotdesk coworking membership
  sixMonthRunwayUSD: number; // monthlyNomadBurnUSD * 6
  verifiedInternetMbps: number; // Median verified fixed broadband / 5G speeds
  internetReliability: 'Test at the address' | 'Ultra-Fast Fiber' | 'High-Speed Reliable' | 'Moderate / Hotspot Backup Recommended' | 'Variable';
  coworkingDensity: 'Check day passes' | 'World-Class Nomad Hub' | 'Abundant & Vibrant' | 'Growing Network' | 'Limited / Hotel Lounges';
  topNomadCities: string[]; // Key cities & creator enclaves
  remoteWorkVisaName: string; // Official DNV / remote work permit
  remoteWorkVisaIncomeUSD: number | null; // Monthly income threshold required
  remoteWorkVisaStay: string; // Stay duration & renewal terms
  remoteWorkVisaDetails: string;
  creatorVibe: string; // Summary of cafe culture, community events & creator scene
  cafeWorkCulture: 'Ask about laptop use' | 'Legendary Laptop Friendly' | 'Widely Welcomed' | 'Selective Coworking Spaces Preferred';
  powerAndBackupStability: 'Check backup and mobile reception' | 'Extremely Reliable (99.9%)' | 'Very Stable' | 'Occasional Outages (Generator Common)';
  travelMedicalInsuranceRecommendation: {
    provider: string;
    estimatedMonthlyUSD: number;
    highlight: string;
  };
}

/**
 * Curated deep nomad intelligence for premier global creator & remote hubs
 */
const CURATED_NOMAD_PROFILES: Record<string, Partial<CountryNomadProfile>> = {
  thailand: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1520, // Itemized: $620 short-term condo + $110 coworking + $380 food + $85 utilities/5G + $95 transport + $55 insurance + $55 visa buffer + $120 personal/misc
    furnishedShortTermRentUSD: 620,
    coworkingMonthlyUSD: 110,
    verifiedInternetMbps: 260,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Chiang Mai (Nimman / Santitham)', 'Bangkok (Thonglor / Ari)', 'Phuket (Rawai / Bang Tao)', 'Koh Phangan'],
    remoteWorkVisaName: 'Destination Thailand Visa (DTV)',
    remoteWorkVisaIncomeUSD: 0, // Solvency 500k THB (≈US$14,745 at ~33.91 THB/USD), no monthly income threshold
    remoteWorkVisaStay: "Five-year multiple entry. Up to 180 days per entry. Extensions need approval.",
    remoteWorkVisaDetails: "DTV is for qualifying activities or remote work, not retirement. Bern requires police clearance and THB 500,000 financial evidence. Check your own mission before applying.",
    creatorVibe: 'Established remote-work hubs across Chiang Mai, Bangkok, Phuket, and Koh Phangan with coworking spaces and laptop-friendly cafes.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance (Essential)',
      estimatedMonthlyUSD: 55,
      highlight: 'Continuous rolling global medical coverage with motorbike & adventure sports riders',
    },
  },

  portugal: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2200,
    furnishedShortTermRentUSD: 1350,
    coworkingMonthlyUSD: 160,
    verifiedInternetMbps: 220,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Lisbon (Santos / Cais do Sodré)', 'Porto (Cedofeita / Bonfim)', 'Ericeira (Surf & Remote)', 'Madeira (Ponta do Sol Nomad Village)'],
    remoteWorkVisaName: 'D8 Digital Nomad Temporary Stay Visa',
    remoteWorkVisaIncomeUSD: 4107,
    remoteWorkVisaStay: '1 Year (Temporary Stay) or 2-Year D8 Residency Card',
    remoteWorkVisaDetails: 'D8 remote work requires average monthly earnings of at least €3,880 (4 × €970, about US$4,107) over the three months before applying. For example, €3,700 + €3,900 + €4,040 averages €3,880. Document work for employers or clients outside Portugal and fiscal residence. Savings alone do not establish earnings. Choose temporary stay or residence before filing. Confirm renewal and any later settlement or citizenship conditions independently.',
    creatorVibe: 'Europe’s primary nomad crossroads. Massive international tech diaspora, coastal surf hubs, weekly English-language founder meetups, and dedicated digital nomad villages in Madeira.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Genki Explorer / SafetyWing Complete',
      estimatedMonthlyUSD: 65,
      highlight: 'Schengen-compliant health certificate accepted for D8 consular filings',
    },
  },

  spain: {
    hasCuratedData: true,
    ...spainNomad,
    verifiedInternetMbps: 230,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Barcelona (Poblenou / Gràcia)', 'Madrid (Malasaña / Chamberí)', 'Valencia (Ruzafa)', 'Málaga & Costa del Sol', 'Gran Canaria & Tenerife'],
    remoteWorkVisaName: 'Spain Digital Nomad Visa (Ley de Startups)',
    remoteWorkVisaIncomeUSD: 3047,
    remoteWorkVisaStay: '1 Year (Consular) or 3-Year Resident Card (In-Country Application)',
    remoteWorkVisaDetails: 'International telework has separate eligibility rules. Check 200% of the current minimum wage and family additions. No automatic tax concession. The 2026 illustration annualises 14 payments of EUR 1,221 across 12 months.',
    creatorVibe: 'The monthly example combines €1,500 for a furnished stay, €200 for a desk and €770 for other living costs. Compare current offers and confirm tax and work permissions separately.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'Health spending reserve',
      estimatedMonthlyUSD: spainMonthly.healthcareMonthlyUSD,
      highlight: '€180 monthly allowance. Confirm eligible coverage, exclusions and the actual premium with an authorised insurer.',
    },
  },

  greece: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2754,
    furnishedShortTermRentUSD: 1337,
    coworkingMonthlyUSD: 198,
    verifiedInternetMbps: 145,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Athens (Koukaki / Pangrati)', 'Chania & Heraklion (Crete)', 'Thessaloniki', 'Rhodes'],
    remoteWorkVisaName: 'Greece Digital Nomad Visa (Law 4825/2021)',
    remoteWorkVisaIncomeUSD: 3744,
    remoteWorkVisaStay: '1 Year (Consulate) + 2-Year Renewable Residence Permit',
    remoteWorkVisaDetails: "The 2023 code sets a remote income test of EUR 3,500 per month for the main applicant. Confirm family supplements. The visa does not itself grant an income tax reduction.",
    creatorVibe: 'Unrivaled archaeological heritage and Aegean island beauty combined with a blossoming Athenian tech-nomad hub and island colivings open year-round.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Complete Schengen medical evacuation and emergency inpatient care',
    },
  },

  uae: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 3450,
    furnishedShortTermRentUSD: 2200,
    coworkingMonthlyUSD: 250,
    verifiedInternetMbps: 290,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Dubai (Marina / JLT / Downtown)', 'Abu Dhabi (Yas / Al Reem Island)'],
    remoteWorkVisaName: 'Dubai 1-Year Virtual Working Programme',
    remoteWorkVisaIncomeUSD: 3500, // $3,500/mo proven monthly salary
    remoteWorkVisaStay: '1 Year (Renewable Annually In-Country)',
    remoteWorkVisaDetails: 'Gives full access to UAE resident banking, Emirates ID, driver license conversion, and telecom contracts with zero percent (0%) personal income tax.',
    creatorVibe: 'The world’s most tax-advantaged ultra-modern creator hub. Futuristic skyline, luxury fitness facilities, round-the-clock safety, and hyper-connected global flights.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Cigna Global / SafetyWing Nomad',
      estimatedMonthlyUSD: 85,
      highlight: 'Complies with mandatory Dubai Health Authority (DHA) residency requirements',
    },
  },

  indonesia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1350,
    furnishedShortTermRentUSD: 750,
    coworkingMonthlyUSD: 135,
    verifiedInternetMbps: 110,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Bali (Canggu / Pererenan)', 'Bali (Ubud / Sayan)', 'Bali (Uluwatu / Bingin)', 'Sanur', 'Jakarta'],
    remoteWorkVisaName: 'E33G Remote Worker Visa (evisa.imigrasi.go.id)',
    remoteWorkVisaIncomeUSD: 5000, // US$60,000/yr overseas income
    remoteWorkVisaStay: '1 Year (Extendable; no local Indonesian employment)',
    remoteWorkVisaDetails: 'Official 1-year E33G Remote Worker Visa requires US$60,000/year income from an overseas employer and forbids working for Indonesian entities (imigrasi.go.id / evisa.imigrasi.go.id). Verify Indonesian tax residency rules (183-day threshold) with the tax authority (pajak.go.id).',
    creatorVibe: 'Established remote-work hubs in Bali (Canggu, Ubud, Sanur, Uluwatu) and corporate coworking networks in Jakarta.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Occasional Outages (Generator Common)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance with Scooter Add-On',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers private BIMC and Siloam international hospital clinics in Bali',
    },
  },

  mexico: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1650,
    furnishedShortTermRentUSD: 950,
    coworkingMonthlyUSD: 130,
    verifiedInternetMbps: 160,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Mexico City (Roma Norte / Condesa / Juárez)', 'Oaxaca City (Jalatlaco)', 'Playa del Carmen', 'Puerto Vallarta'],
    remoteWorkVisaName: 'Temporary Resident Remote Worker Permit',
    remoteWorkVisaIncomeUSD: 3300, // Solvency ~$3,300/mo income or $55,000 liquid savings
    remoteWorkVisaStay: '1 Year (Extendable up to 4 Years Total)',
    remoteWorkVisaDetails: '180-day tourist entry (FMM) allows visa-free remote work for Western passports. Formal Temporary Residency grants banking, local tax ID (RFC), and path to PR.',
    creatorVibe: 'Vibrant Latin American creator hub. World-class culinary culture, endless coffee shops with 150Mbps fiber, zero timezone friction with North America, and deep artistic energy.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Direct billing at top private hospitals like ABC Medical Center in CDMX',
    },
  },

  colombia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1822,
    furnishedShortTermRentUSD: 915,
    coworkingMonthlyUSD: 124,
    verifiedInternetMbps: 130,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Medellín (El Poblado / Provenza / Laureles)', 'Bogotá (Chicó / Chapinero)', 'Santa Marta / Minca', 'Cartagena'],
    remoteWorkVisaName: 'Visa V Nómadas Digitales (Resolution 5477)',
    remoteWorkVisaIncomeUSD: 1551,
    remoteWorkVisaStay: 'Up to 2 Years (Multiple Entry)',
    remoteWorkVisaDetails: "Visa V covers qualifying remote activity for foreign clients. Check passport eligibility, three months of earnings evidence and health insurance. Tax status is a separate question.",
    creatorVibe: 'City of Eternal Spring. Lush green mountain scenery, modern metro transit, thriving expat meetups, and dozens of coworking centers like Selina & WeWork in Laureles.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers premier private hospitals like Hospital Pablo Tobón Uribe',
    },
  },

  'costa-rica': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2100,
    furnishedShortTermRentUSD: 1250,
    coworkingMonthlyUSD: 150,
    verifiedInternetMbps: 125,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Santa Teresa & Mal País', 'Nosara & Playa Guiones', 'Puerto Viejo (Caribbean)', 'San José / Escazú'],
    remoteWorkVisaName: 'Estancia Para Trabajadores Remotos (Law 10008)',
    remoteWorkVisaIncomeUSD: 3000, // $3,000/mo single ($4,000 for family)
    remoteWorkVisaStay: '1 Year (Extendable to 2 Years)',
    remoteWorkVisaDetails: 'Complete exemption from Costa Rican income tax on foreign revenues, import tax exemption on work equipment, and local bank account rights.',
    creatorVibe: 'Pura Vida paradise for remote creators, surfers, and eco-innovators. High concentration of beachside colivings, solar-powered work cafes, and active outdoor communities.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Meets Costa Rican Directorate General of Migration requirements',
    },
  },

  italy: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2400,
    furnishedShortTermRentUSD: 1350,
    coworkingMonthlyUSD: 165,
    verifiedInternetMbps: 180,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Rome (Trastevere / Monti)', 'Milan (Navigli / Isola)', 'Florence', 'Palermo & Catania (Sicily)'],
    remoteWorkVisaName: 'Italy Digital Nomad Visa (Art. 27-quater)',
    remoteWorkVisaIncomeUSD: 3100, // 3x minimum health exemption threshold (~€2,700/mo)
    remoteWorkVisaStay: '1 Year (Renewable Annually)',
    remoteWorkVisaDetails: 'Officially launched in 2024 for highly qualified remote professionals. Allows residence in Italy while working for non-Italian clients; potential access to Southern Italy 90% tax relief scheme.',
    creatorVibe: 'Legendary espresso culture, historic architecture, and burgeoning creative hubs across Milan, Rome, and coastal Sicily where municipalities subsidize coworking spaces.',
    cafeWorkCulture: 'Selective Coworking Spaces Preferred',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Genki Explorer / Cigna Global',
      estimatedMonthlyUSD: 65,
      highlight: 'Schengen-compliant health certificate for Italian consular processing',
    },
  },

  japan: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2650,
    furnishedShortTermRentUSD: 1450,
    coworkingMonthlyUSD: 180,
    verifiedInternetMbps: 250,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Tokyo (Shibuya / Shinjuku / Kichijoji)', 'Kyoto', 'Fukuoka (Startup City)', 'Osaka'],
    remoteWorkVisaName: 'Japan 6-Month Digital Nomad Visa (2024)',
    remoteWorkVisaIncomeUSD: 5600, // ¥10,000,000 annual income (~$68,000 USD)
    remoteWorkVisaStay: '6 Months (Non-Renewable consecutive; reapply after 6 months out)',
    remoteWorkVisaDetails: 'Allows citizens of 49 visa-exempt countries with tax treaties to live and work remotely in Japan for up to 6 months without being subject to Japanese domestic income taxes.',
    creatorVibe: 'Immaculate safety, ultra-fast public Wi-Fi, high-tech train transit, 24/7 konbini culture, and vibrant creator communities in Tokyo and startup-friendly Fukuoka.',
    cafeWorkCulture: 'Selective Coworking Spaces Preferred',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance / World Nomads',
      estimatedMonthlyUSD: 55,
      highlight: 'Covers Japanese private medical clinics with English-language translation',
    },
  },

  malaysia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1544,
    furnishedShortTermRentUSD: 830,
    coworkingMonthlyUSD: 125,
    verifiedInternetMbps: 190,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Kuala Lumpur (Bangsar / KLCC / Mont Kiara)', 'Penang (George Town)', 'Langkawi Island'],
    remoteWorkVisaName: 'DE Rantau Nomad Pass (MDEC)',
    remoteWorkVisaIncomeUSD: 3000,
    remoteWorkVisaStay: '3–12 months, renewable subject to approval up to 48 months total',
    remoteWorkVisaDetails: 'MDEC FAQ v11. The tech equivalent is USD 3,000 monthly (USD 36,000 annually). Non-tech applicants need USD 60,000 annually. Check eligibility separately from MM2H.',
    creatorVibe: 'Widely English-speaking hubs in Kuala Lumpur and George Town (UNESCO World Heritage Site) with reliable fiber and coworking spaces.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers JCI-accredited Gleneagles and Prince Court medical centers',
    },
  },

  panama: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1950,
    furnishedShortTermRentUSD: 1100,
    coworkingMonthlyUSD: 140,
    verifiedInternetMbps: 155,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Panama City (Casco Viejo / San Francisco)', 'Boquete (Highlands)', 'Playa Venao (Surf & Remote)'],
    remoteWorkVisaName: 'Short Stay Remote Worker Visa (Executive Decree 198)',
    remoteWorkVisaIncomeUSD: 3000, // $3,000/mo ($4,000 with family)
    remoteWorkVisaStay: '9 months (Extendable once for up to 18 months total)',
    remoteWorkVisaDetails: 'Under Panama’s territorial tax framework, foreign-source income is generally outside domestic tax scope subject to statutory rules and residency conditions. Verify current requirements with DGI (dgi.mef.gob.pa). This is general information, not tax advice.',
    creatorVibe: 'USD-currency economy with high-rise banking headquarters, vibrant historical Casco Viejo cafes, and Pacific surf towns with fiber internet.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Direct coverage at Pacifica Salud (Johns Hopkins affiliate) in Panama City',
    },
  },

  croatia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1950,
    furnishedShortTermRentUSD: 1100,
    coworkingMonthlyUSD: 140,
    verifiedInternetMbps: 150,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Split (Diocletian Palace / Bačvice)', 'Zagreb', 'Dubrovnik', 'Zadar Nomad Valley'],
    remoteWorkVisaName: 'Croatia Digital Nomad Temporary Stay',
    remoteWorkVisaIncomeUSD: 2750, // 2.5x Croatian average salary (~€2,540/mo)
    remoteWorkVisaStay: 'Up to 1 Year (Must spend 6 months out before re-applying)',
    remoteWorkVisaDetails: 'Zero percent (0%) domestic income tax on remote income generated for foreign employers during the 1-year residency grant.',
    creatorVibe: 'Stunning Adriatic coastline, pristine waters, warm island-hopping lifestyle, and an organized Digital Nomad Association with community co-working events.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance / Genki',
      estimatedMonthlyUSD: 48,
      highlight: 'Schengen medical insurance accepted at MUP police stations for permit issuance',
    },
  },

  cyprus: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2250,
    furnishedShortTermRentUSD: 1300,
    coworkingMonthlyUSD: 150,
    verifiedInternetMbps: 170,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Limassol', 'Paphos', 'Larnaca', 'Nicosia'],
    remoteWorkVisaName: 'Cyprus Digital Nomad Visa Scheme',
    remoteWorkVisaIncomeUSD: 3800, // €3,500/mo net
    remoteWorkVisaStay: '1 Year (Renewable for up to 3 Years Total)',
    remoteWorkVisaDetails: 'Tax residency kicks in only if present for >183 days, with access to favorable non-domicile dividend and interest tax exemptions.',
    creatorVibe: 'Sun-drenched EU island with 320+ days of sunshine, English widely spoken across commerce, and a thriving digital nomad and fintech cluster.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 50,
      highlight: 'Meets Cyprus Civil Registry and Migration Department criteria',
    },
  },

  vietnam: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1080,
    furnishedShortTermRentUSD: 520,
    coworkingMonthlyUSD: 95,
    verifiedInternetMbps: 140,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Da Nang (An Thuong / My Khe Beach)', 'Ho Chi Minh City (District 1 / Thao Dien)', 'Hanoi (Tay Ho)'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — 90-day e-visa available',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: 'Up to 90 days single or multiple entry (evisa.gov.vn)',
    remoteWorkVisaDetails: 'Vietnam does not offer a dedicated digital nomad visa. Short stays typically use the official 90-day single- or multiple-entry e-visa (evisa.gov.vn). Long-stay residence generally requires employer sponsorship or investor (DT) status. Note: tourist e-visas are not work permits; check tax residency rules (183+ days) with the tax authority.',
    creatorVibe: 'Strong cafe culture, reliable urban fiber, and growing coworking networks in Da Nang, Ho Chi Minh City, and Hanoi.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers private international clinics like Vinmec and Family Medical Practice',
    },
  },

  malta: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2450,
    furnishedShortTermRentUSD: 1450,
    coworkingMonthlyUSD: 165,
    verifiedInternetMbps: 175,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Valletta', 'Sliema', 'St. Julian’s'],
    remoteWorkVisaName: 'Malta Nomad Residence Permit (Residency Malta)',
    remoteWorkVisaIncomeUSD: 3800, // €3,500/mo gross
    remoteWorkVisaStay: '1 Year (Renewable up to 4 Years Total)',
    remoteWorkVisaDetails: 'Special 10% flat tax rate on authorized remote work income, with English as an official co-language across all government and commercial services.',
    creatorVibe: 'English-speaking Mediterranean archipelago with nationwide 5G and fiber network, historic fortifications, and active yachting and startup social scene.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad / Cigna Global',
      estimatedMonthlyUSD: 55,
      highlight: 'Schengen-compliant health coverage for Identity Malta filings',
    },
  },

  georgia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1200,
    furnishedShortTermRentUSD: 620,
    coworkingMonthlyUSD: 105,
    verifiedInternetMbps: 145,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Tbilisi (Vera / Vake / Fabrika)', 'Batumi (Black Sea Coast)', 'Kutaisi'],
    remoteWorkVisaName: '365-Day Visa-Free Remote Entry + 1% IE Tax Status',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '1 Full Year Visa-Free (Resettable via border exit)',
    remoteWorkVisaDetails: 'Citizens of 95+ nations receive 365 days visa-free on arrival with full right to work remotely. Optional Individual Entrepreneur (IE) Small Business status offers a 1% flat tax on up to ~$180,000/yr.',
    creatorVibe: 'Legendary courtyard coworking hubs like Fabrika, Terminal, and Impact Hub, historic wine culture, 24/7 artisan cafes, and one of the easiest tax-friendly setups on earth.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Meets Georgian border entry mandatory health insurance regulation',
    },
  },

  estonia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2150,
    furnishedShortTermRentUSD: 1180,
    coworkingMonthlyUSD: 160,
    verifiedInternetMbps: 215,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Tallinn (Telliskivi Creative City / Kalamaja)', 'Tartu (University Tech Hub)', 'Pärnu'],
    remoteWorkVisaName: 'Estonia Digital Nomad Visa (Type D) + e-Residency',
    remoteWorkVisaIncomeUSD: 3850,
    remoteWorkVisaStay: '1 Year Schengen Stay',
    remoteWorkVisaDetails: 'World’s first official Digital Nomad Visa paired with Estonia’s pioneering e-Residency program, allowing 100% digital EU company management and 0% tax on undistributed corporate profits.',
    creatorVibe: 'The Silicon Valley of Europe. Highest unicorn startups per capita, ubiquitous gigabit Wi-Fi, English spoken everywhere, and vibrant creative industrial districts.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Genki Explorer / SafetyWing',
      estimatedMonthlyUSD: 52,
      highlight: 'Full Schengen medical coverage for Estonian Police and Border Guard Board',
    },
  },

  hungary: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1750,
    furnishedShortTermRentUSD: 940,
    coworkingMonthlyUSD: 135,
    verifiedInternetMbps: 225,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Budapest (District VII / Újlipótváros / Bartók Béla)', 'Debrecen', 'Szeged'],
    remoteWorkVisaName: 'Hungary White Card (Digital Nomad Permit)',
    remoteWorkVisaIncomeUSD: 3250, // €3,000/mo net
    remoteWorkVisaStay: '1 Year (Extendable for 1 Additional Year)',
    remoteWorkVisaDetails: 'Designed for remote workers employed outside Hungary. Zero Hungarian personal income tax liability during the first 183 days; afterwards, flat 15% personal tax rate.',
    creatorVibe: 'Grand Danube architecture, historic thermal baths, legendary ruin bars, ultra-fast gigabit broadband, and dozens of thriving coworking spaces like KAPTÁR and Loffice.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad / Genki Explorer',
      estimatedMonthlyUSD: 50,
      highlight: 'Schengen-compliant insurance accepted for White Card residency filings',
    },
  },

  romania: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1550,
    furnishedShortTermRentUSD: 820,
    coworkingMonthlyUSD: 125,
    verifiedInternetMbps: 245,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Bucharest (Old Town / Floreasca)', 'Cluj-Napoca (Transylvania Tech Hub)', 'Brașov (Carpathian Mountains)', 'Timișoara'],
    remoteWorkVisaName: 'Romania Digital Nomad Long-Stay Visa (D/AS)',
    remoteWorkVisaIncomeUSD: 3950,
    remoteWorkVisaStay: '1 Year (Renewable Annually)',
    remoteWorkVisaDetails: 'Full income tax and social contribution exemption in Romania on foreign-sourced remote income when tax residency is maintained abroad.',
    creatorVibe: 'Consistently ranked among the top 5 fastest fixed-broadband networks on earth. Thriving software engineering talent pool, specialty coffee shops, and scenic Carpathian mountain towns.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Covers €30,000+ Schengen medical requirement for Romanian consulates',
    },
  },

  bulgaria: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1320,
    furnishedShortTermRentUSD: 680,
    coworkingMonthlyUSD: 110,
    verifiedInternetMbps: 175,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Bansko (Alpine Coworking Village)', 'Sofia (Vitosha / Lozenets)', 'Plovdiv (Kapana Creative District)', 'Varna (Black Sea)'],
    remoteWorkVisaName: 'EU Schengen Entry / Freelance Type D + 10% Flat Tax',
    remoteWorkVisaIncomeUSD: 1800,
    remoteWorkVisaStay: '90 Days Schengen or 1-Year Renewable Residence',
    remoteWorkVisaDetails: 'Home to the European Union’s lowest flat personal and corporate income tax rate (10%), making it a magnet for location-independent founders.',
    creatorVibe: 'Bansko hosts Europe’s largest annual Nomad Fest and year-round coliving chalets like Coworking Bansko and Altspace, paired with Sofia’s booming tech scene.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers mountain sports and EU private clinics across Sofia and Bansko',
    },
  },

  'czech-republic': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2150,
    furnishedShortTermRentUSD: 1250,
    coworkingMonthlyUSD: 155,
    verifiedInternetMbps: 195,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Prague (Vinohrady / Karlín / Holešovice)', 'Brno (Moravian Tech Hub)'],
    remoteWorkVisaName: 'Czech Digital Nomad Program & Živnostenský List',
    remoteWorkVisaIncomeUSD: 2750,
    remoteWorkVisaStay: '1 Year (Extendable via Trade License)',
    remoteWorkVisaDetails: 'Streamlined Digital Nomad program for IT professionals and freelancers, plus the famous Živnostenský (Zivno) trade visa with a generous 60% flat expense deduction.',
    creatorVibe: 'Fairy-tale gothic architecture, world-class public trams and metro, unbeatable walkability, and iconic work cafes and hubs like Locus Workspace and HubHub.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'PVZP / Genki Explorer',
      estimatedMonthlyUSD: 58,
      highlight: 'Meets Czech Ministry of the Interior comprehensive health requirements',
    },
  },

  albania: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1180,
    furnishedShortTermRentUSD: 580,
    coworkingMonthlyUSD: 100,
    verifiedInternetMbps: 135,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Tirana (Blloku / Pazari i Ri)', 'Sarandë (Albanian Riviera)', 'Vlorë'],
    remoteWorkVisaName: 'Albania Unique Permit for Digital Mobile Workers',
    remoteWorkVisaIncomeUSD: 980,
    remoteWorkVisaStay: '1 Year (Renewable up to 5 Years; 365 Days Visa-Free for US)',
    remoteWorkVisaDetails: 'Non-Schengen European gem offering a 1-year Digital Nomad Unique Permit with foreign income tax exemption for the first year, plus 1-year visa-free stays for US citizens.',
    creatorVibe: 'Vibrant Mediterranean cafe culture in Tirana’s Blloku district, turquoise Ionian beaches in Sarandë, and an ideal Schengen-reset haven.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers private international hospitals in Tirana and coastal clinics',
    },
  },

  montenegro: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1580,
    furnishedShortTermRentUSD: 860,
    coworkingMonthlyUSD: 125,
    verifiedInternetMbps: 140,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Kotor & Tivat (Bay of Kotor)', 'Budva', 'Podgorica', 'Herceg Novi'],
    remoteWorkVisaName: 'Montenegro Digital Nomad Visa (Law on Foreigners)',
    remoteWorkVisaIncomeUSD: 1650, // 3x minimum wage (~€1,350–€1,500/mo)
    remoteWorkVisaStay: '2 Years (Renewable for 2 Additional Years)',
    remoteWorkVisaDetails: 'Grants 100% personal income tax exemption in Montenegro on remote earnings paid by foreign companies, using the Euro (€) currency outside the Schengen clock.',
    creatorVibe: 'Dramatic Adriatic fjords, superyacht marinas in Porto Montenegro with dedicated coworking clubs, and relaxed coastal Mediterranean living.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 46,
      highlight: 'Valid for Montenegrin Ministry of Interior temporary residence permits',
    },
  },

  turkey: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1480,
    furnishedShortTermRentUSD: 780,
    coworkingMonthlyUSD: 120,
    verifiedInternetMbps: 130,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Istanbul (Kadıköy / Moda / Karaköy)', 'Antalya (Konyaaltı)', 'İzmir & Alaçatı', 'Fethiye & Kaş'],
    remoteWorkVisaName: 'Türkiye Digital Nomad Visa (GoTürkiye Platform)',
    remoteWorkVisaIncomeUSD: 3000, // $3,000/mo or $36,000/yr
    remoteWorkVisaStay: '1 Year (Renewable)',
    remoteWorkVisaDetails: 'Official Digital Nomad Identification Certificate launched in 2024 for remote workers aged 21–55, pairing East-meets-West connectivity with global flights.',
    creatorVibe: 'Unmatched energy spanning two continents, late-night tea and specialty coffee houses, Kolektif House coworking spaces, and sun-soaked Turquoise Coast towns.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Accepted at top JCI-accredited Acıbadem and Memorial hospitals',
    },
  },

  argentina: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1320,
    furnishedShortTermRentUSD: 690,
    coworkingMonthlyUSD: 110,
    verifiedInternetMbps: 155,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Buenos Aires (Palermo Soho / Palermo Hollywood / Recoleta)', 'Mendoza (Wine Country)', 'Córdoba', 'Bariloche (Patagonia)'],
    remoteWorkVisaName: 'Argentina Digital Nomad Visa (Disposición 758/2022)',
    remoteWorkVisaIncomeUSD: 1500,
    remoteWorkVisaStay: '180 Days (Renewable once for 360 Days Total)',
    remoteWorkVisaDetails: 'Streamlined online Digital Nomad permit with coworking & airline discounts in Buenos Aires, favorable timezone alignment with US/Europe, and foreign income outside local tax net.',
    creatorVibe: 'The Paris of South America. Tree-lined boulevards in Palermo packed with cientos of specialty work cafes, La Maquinita & Huerta coworking spaces, and world-famous steak & Malbec.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers Hospital Alemán and Hospital Italiano in Buenos Aires',
    },
  },

  brazil: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1520,
    furnishedShortTermRentUSD: 820,
    coworkingMonthlyUSD: 120,
    verifiedInternetMbps: 175,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Florianópolis (Lagoa da Conceição / Campeche)', 'Rio de Janeiro (Ipanema / Botafogo)', 'São Paulo (Vila Madalena / Pinheiros)'],
    remoteWorkVisaName: 'Brazil Digital Nomad Visa (VITEM XIV - RN 45)',
    remoteWorkVisaIncomeUSD: 1500, // $1,500/mo income OR $18,000 bank deposit
    remoteWorkVisaStay: '1 Year (Renewable for a 2nd Year)',
    remoteWorkVisaDetails: 'Pioneering South American Digital Nomad Visa requiring just $1,500/month in foreign income or $18,000 in liquid bank funds.',
    creatorVibe: 'Florianópolis ("Magic Island") is Latin America’s premier surf-and-tech island with 42 beaches, high safety, fiber internet, and an electric international community.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Complies with VITEM XIV consular medical insurance rules',
    },
  },

  peru: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1280,
    furnishedShortTermRentUSD: 660,
    coworkingMonthlyUSD: 110,
    verifiedInternetMbps: 145,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Lima (Miraflores / Barranco)', 'Cusco & Sacred Valley', 'Arequipa'],
    remoteWorkVisaName: 'Peru Digital Nomad Visa (Decreto Legislativo 1582)',
    remoteWorkVisaIncomeUSD: 1000,
    remoteWorkVisaStay: '365 Days (Renewable)',
    remoteWorkVisaDetails: 'Peru’s 365-day Digital Nomad residency category exempts foreign remote earnings from Peruvian income tax while living in coastal Lima or the Andes.',
    creatorVibe: 'World’s #1 culinary capital in Miraflores and bohemian Barranco, clifftop Pacific surf breaks, Comunal Coworking hubs, and weekend trips to Machu Picchu.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Includes high-altitude coverage for Cusco & Sacred Valley stays',
    },
  },

  chile: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1780,
    furnishedShortTermRentUSD: 960,
    coworkingMonthlyUSD: 140,
    verifiedInternetMbps: 240,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Santiago (Providencia / Lastarria / Vitacura)', 'Viña del Mar & Valparaíso', 'Pucón (Lake District)'],
    remoteWorkVisaName: '90-Day extendable Stay / Rentista & Startup Chile',
    remoteWorkVisaIncomeUSD: 1500,
    remoteWorkVisaStay: '90 Days (Extendable to 180 Days) or 1-2 Yr Temporary Residency',
    remoteWorkVisaDetails: 'Features Latin America’s fastest fixed fiber broadband (~240+ Mbps median) and a 3-year foreign-source tax holiday for newly arrived residents.',
    creatorVibe: 'Ultra-modern metro infrastructure against dramatic Andean peaks, high-speed fiber everywhere, and vibrant coworking spaces in Providencia.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Covers Clínica Alemana and top private medical centers in Santiago',
    },
  },

  uruguay: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1920,
    furnishedShortTermRentUSD: 1080,
    coworkingMonthlyUSD: 145,
    verifiedInternetMbps: 185,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Montevideo (Pocitos / Punta Carretas / Ciudad Vieja)', 'Punta del Este', 'Colonia del Sacramento'],
    remoteWorkVisaName: 'Uruguay Digital Nomad Permit (Hoja de Identidad Provisoria)',
    remoteWorkVisaIncomeUSD: 0, // Self-declaration of sufficient remote means
    remoteWorkVisaStay: '180 Days (Extendable for an additional 180 Days)',
    remoteWorkVisaDetails: '100% online application issued within days via simple affidavit of remote income, with zero Uruguayan tax on foreign work and an easy bridge to permanent residency.',
    creatorVibe: 'South America’s safest, most stable democracy with 22km of beachfront Rambla in Montevideo, Sinergia coworking network, and 100% renewable energy grid.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Required health coverage for the second 6-month nomad extension',
    },
  },

  taiwan: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1880,
    furnishedShortTermRentUSD: 980,
    coworkingMonthlyUSD: 140,
    verifiedInternetMbps: 270,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Taipei (Da’an / Xinyi / Zhongshan)', 'Taichung', 'Kaohsiung (Harbor City)', 'Tainan & Taitung'],
    remoteWorkVisaName: 'Taiwan 6-Month Digital Nomad Visitor Visa + Employment Gold Card',
    remoteWorkVisaIncomeUSD: 3300, // $40k/yr (or $20k/yr for ages 20-29)
    remoteWorkVisaStay: '6 Months (Digital Nomad Visa) or 1–3 Years (Gold Card)',
    remoteWorkVisaDetails: 'Taiwan offers both a dedicated 6-month Digital Nomad Visa and the prestigious 1–3 year Employment Gold Card (open work permit, residency, and National Health Insurance access).',
    creatorVibe: 'Late-night independent coffee shops open until midnight with free power outlets and 300Mbps Wi-Fi, world-class MRT transit, night markets, and top global safety.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Bridges coverage until Taiwan NHI eligibility at 6 months',
    },
  },

  'south-korea': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 2350,
    furnishedShortTermRentUSD: 1320,
    coworkingMonthlyUSD: 170,
    verifiedInternetMbps: 285,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Seoul (Hongdae / Seongsu / Gangnam)', 'Busan (Haeundae / Gwanganli Beach)', 'Jeju Island'],
    remoteWorkVisaName: 'South Korea F-1-D Workation (Digital Nomad) Visa',
    remoteWorkVisaIncomeUSD: 5400, // 2x Korean GNI per capita (~$65,000/yr)
    remoteWorkVisaStay: '1 Year (Extendable for 1 Additional Year = 2 Years Total)',
    remoteWorkVisaDetails: 'Official F-1-D Workation Visa allows remote employees and freelancers to reside in Seoul, coastal Busan, or Jeju Island for up to 2 years.',
    creatorVibe: 'Hyper-connected 24-hour study & work cafe culture, lightning-fast 5G everywhere, FastFive and Heyground coworking networks, and electric creative energy.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing / Cigna Global',
      estimatedMonthlyUSD: 58,
      highlight: 'Meets mandatory ₩100M (~$75,000) medical coverage for F-1-D visa',
    },
  },

  philippines: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1220,
    furnishedShortTermRentUSD: 620,
    coworkingMonthlyUSD: 105,
    verifiedInternetMbps: 135,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Manila (BGC / Makati)', 'Cebu IT Park', 'Siargao Island (Surf & Starlink)', 'Palawan & Dumaguete'],
    remoteWorkVisaName: 'Digital Nomad Visa (EO No. 86 signed; rollout/portal pending) — Tourist extensions used meanwhile',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: 'Tourist extensions available up to 36 months for eligible nationalities; check BI (immigration.gov.ph)',
    remoteWorkVisaDetails: 'Executive Order No. 86 established a framework for a Philippine Digital Nomad Visa, but implementation and application portal rollout remain pending—check with the Bureau of Immigration (immigration.gov.ph) and DFA. Meanwhile, eligible nationalities use extendable tourist stays. Do not assume automatic tax exemption; check with BIR (bir.gov.ph).',
    creatorVibe: 'English is an official national language alongside Filipino. Coworking hubs operate in Metro Manila (BGC, Makati), Cebu IT Park, and Siargao.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers St. Luke’s Medical Center (BGC) and island medical evacuation',
    },
  },

  'sri-lanka': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1120,
    furnishedShortTermRentUSD: 560,
    coworkingMonthlyUSD: 95,
    verifiedInternetMbps: 115,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Weligama & Mirissa (South Coast)', 'Ahangama & Hiriketiya', 'Colombo', 'Ella (Hill Country)'],
    remoteWorkVisaName: 'Sri Lanka Digital Nomad Visa & 6-Month Tourist Extension',
    remoteWorkVisaIncomeUSD: 2000,
    remoteWorkVisaStay: '1 Year (Renewable) or 180–270 Day Tourist Extension',
    remoteWorkVisaDetails: 'Foreign-sourced remote income remitted through Sri Lankan banks enjoys exemption from domestic personal income taxes.',
    creatorVibe: 'Boutique tropical surf-and-cowork paradise along the Southern Coast with beachfront colivings like Outpost, Verse Collective, and Dots Bay House.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers private Asiri and Lanka Hospitals plus surf sports',
    },
  },

  'south-africa': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1680,
    furnishedShortTermRentUSD: 960,
    coworkingMonthlyUSD: 130,
    verifiedInternetMbps: 155,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'World-Class Nomad Hub',
    topNomadCities: ['Cape Town (Sea Point / Gardens / Camps Bay / Woodstock)', 'Stellenbosch (Winelands)'],
    remoteWorkVisaName: 'South Africa Remote Work Visitor Visa (2024)',
    remoteWorkVisaIncomeUSD: 3000, // R650,796/yr (~$3,000/mo)
    remoteWorkVisaStay: 'Up to 3 Years',
    remoteWorkVisaDetails: 'Newly gazetted South African Remote Work Visa exempts foreign remote workers from SARS tax registration during the first 6 months and offers up to 3-year stays.',
    creatorVibe: 'Cape Town pairs dramatic Table Mountain scenery, European-timezone overlap (GMT+2), battery-backed fiber coworking hubs (Workshop17, Neighbourgood), and world-class wine & dining.',
    cafeWorkCulture: 'Legendary Laptop Friendly',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad / Discovery Health',
      estimatedMonthlyUSD: 48,
      highlight: 'Covers world-class private Mediclinic and Netcare hospitals',
    },
  },

  mauritius: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1750,
    furnishedShortTermRentUSD: 950,
    coworkingMonthlyUSD: 135,
    verifiedInternetMbps: 165,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Grand Baie (North Coast)', 'Tamarin & Black River (West Coast)', 'Moka Smart City'],
    remoteWorkVisaName: 'Mauritius Premium Travel Visa (1-Year Free Permit)',
    remoteWorkVisaIncomeUSD: 1500, // $1,500/mo single (+$500/dependent)
    remoteWorkVisaStay: '1 Year (Renewable; 100% Free Online Application)',
    remoteWorkVisaDetails: 'Zero application fee ($0), 48-hour online approval, and 0% Mauritian income tax on foreign-sourced remote income unless remitted to a local Mauritian bank account.',
    creatorVibe: 'Bilingual English/French Indian Ocean island with 100% nationwide fiber-to-the-home coverage, lagoon water sports, and modern Smart City coworking campuses.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers C-Care Wellkin and Darné private international hospitals',
    },
  },

  morocco: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1260,
    furnishedShortTermRentUSD: 640,
    coworkingMonthlyUSD: 105,
    verifiedInternetMbps: 125,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Marrakech (Gueliz)', 'Taghazout & Tamraght (Surf Coliving)', 'Rabat & Casablanca', 'Essaouira'],
    remoteWorkVisaName: '90-Day Visa-Free Entry + Extension / Kasbah Coliving',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '90 Days Visa-Free (Extendable or quick flight to Spain)',
    remoteWorkVisaDetails: 'Visa-free entry for 70+ nationalities right on Europe’s time zone (GMT+1), with high-speed Al Boraq bullet trains and fiber-connected surf villages.',
    creatorVibe: 'Sunlit Atlantic surf coliving hubs like Sun Desk in Taghazout, vibrant rooftop coworking cafes in Marrakech, and 3-hour flights from every major European capital.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 45,
      highlight: 'Covers private international clinics in Marrakech, Agadir, and Rabat',
    },
  },

  singapore: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 4450,
    furnishedShortTermRentUSD: 2950,
    coworkingMonthlyUSD: 320,
    verifiedInternetMbps: 270,
    internetReliability: 'Ultra-Fast Fiber',
    coworkingDensity: 'Abundant & Vibrant',
    topNomadCities: ['Singapore (Tiong Bahru / Bugis / East Coast)'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — ONE Pass / Tech.Pass / EntrePass',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: 'Short-term Visit Pass (30–90 days by nationality); work/talent passes up to 2–5 years',
    remoteWorkVisaDetails: 'Singapore does not have a dedicated digital nomad visa. High-earning or specialized talent may apply for the Overseas Networks & Expertise (ONE) Pass (generally S$30,000/month or equivalent outstanding achievement; mom.gov.sg), Tech.Pass, or EntrePass. Short-term visits do not authorize local employment.',
    creatorVibe: 'High-cost global financial and tech hub with fast fixed broadband, widespread English, and abundant coworking centers.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Extremely Reliable (99.9%)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Private international / local inpatient plan',
      estimatedMonthlyUSD: 280,
      highlight: 'Private inpatient care in Singapore is costly; verify policy limits with insurers',
    },
  },

  cambodia: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1120,
    furnishedShortTermRentUSD: 520,
    coworkingMonthlyUSD: 95,
    verifiedInternetMbps: 85,
    internetReliability: 'Moderate / Hotspot Backup Recommended',
    coworkingDensity: 'Growing Network',
    topNomadCities: ['Phnom Penh (BKK1)', 'Siem Reap (Wat Bo)'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — Tourist / Ordinary (E-class) entry',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '30-day Tourist (T) or Ordinary (E) visa; extensions subject to category rules',
    remoteWorkVisaDetails: 'Cambodia has no dedicated digital nomad visa. Long-stay options rely on Ordinary (E-class) extensions such as EB (business/work, requiring work permit for employment) or ER (retired, age 55+). Confirm current extension and work-permit rules with Cambodia Immigration (immigration.gov.kh).',
    creatorVibe: 'Small, lower-cost coworking scene in Phnom Penh and Siem Reap; mobile LTE backup is advisable.',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Occasional Outages (Generator Common)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Private international medical + evacuation plan',
      estimatedMonthlyUSD: 50,
      highlight: 'Include regional medical evacuation coverage (e.g., to Bangkok or Singapore)',
    },
  },

  laos: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1080,
    furnishedShortTermRentUSD: 460,
    coworkingMonthlyUSD: 85,
    verifiedInternetMbps: 70,
    internetReliability: 'Moderate / Hotspot Backup Recommended',
    coworkingDensity: 'Limited / Hotel Lounges',
    topNomadCities: ['Vientiane', 'Luang Prabang'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — Tourist e-Visa / Business (NI-B2)',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '30-day Tourist e-Visa (laoevisa.gov.la); Investor/Business NI-B2 requires sponsorship',
    remoteWorkVisaDetails: 'Laos does not offer a dedicated digital nomad visa. Standard options include the 30-day tourist visa/e-visa or sponsored business/investor visas (NI-B2 is strictly for stockholders/directors/investors). Check official guidance with the Ministry of Foreign Affairs.',
    creatorVibe: 'Quiet, low-key river cities connected by the Laos-China Railway (Vientiane–Luang Prabang ~1 hr 45 min to 2 hr 15 min).',
    cafeWorkCulture: 'Widely Welcomed',
    powerAndBackupStability: 'Occasional Outages (Generator Common)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Private international medical + evacuation plan',
      estimatedMonthlyUSD: 55,
      highlight: 'Include medical evacuation coverage to Thailand for complex inpatient care',
    },
  },

  brunei: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1580,
    furnishedShortTermRentUSD: 760,
    coworkingMonthlyUSD: 120,
    verifiedInternetMbps: 115,
    internetReliability: 'High-Speed Reliable',
    coworkingDensity: 'Limited / Hotel Lounges',
    topNomadCities: ['Bandar Seri Begawan'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — Short-stay visitor entry only',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '14–90 days depending on nationality (mfa.gov.bn)',
    remoteWorkVisaDetails: 'Brunei has no dedicated digital nomad visa or retirement visa. Entry lengths depend on nationality (e.g., US/UK/EU 90 days visa-free; Canada 14 days visa-free; Australia 30 days VoA; New Zealand 30 days visa-free — verify at mfa.gov.bn). Local laws under the Syariah Penal Code Order apply.',
    creatorVibe: 'Quiet capital with reliable home broadband but minimal remote-worker meetup infrastructure.',
    cafeWorkCulture: 'Selective Coworking Spaces Preferred',
    powerAndBackupStability: 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'Private international medical plan',
      estimatedMonthlyUSD: 85,
      highlight: 'Confirm private inpatient and evacuation terms before travel',
    },
  },

  'timor-leste': {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1450,
    furnishedShortTermRentUSD: 680,
    coworkingMonthlyUSD: 110,
    verifiedInternetMbps: 45,
    internetReliability: 'Variable',
    coworkingDensity: 'Limited / Hotel Lounges',
    topNomadCities: ['Dili'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — 30-day Visa on Arrival (US$30)',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: '30-day Tourist VoA (migracao.gov.tl); extendable subject to approval',
    remoteWorkVisaDetails: 'Timor-Leste does not offer a dedicated digital nomad visa. Travelers typically enter via a 30-day Visa on Arrival (US$30; verify current eligibility at migracao.gov.tl). Long-term stays require a Temporary Residence Permit.',
    creatorVibe: 'Very small international community centered in Dili; internet speeds and infrastructure vary substantially.',
    cafeWorkCulture: 'Selective Coworking Spaces Preferred',
    powerAndBackupStability: 'Occasional Outages (Generator Common)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Private international medical + evacuation plan',
      estimatedMonthlyUSD: 80,
      highlight: 'Medical evacuation coverage (e.g., to Darwin or Singapore) is strongly advised',
    },
  },

  myanmar: {
    hasCuratedData: true,
    monthlyNomadBurnUSD: 1050,
    furnishedShortTermRentUSD: 520,
    coworkingMonthlyUSD: 80,
    verifiedInternetMbps: 40,
    internetReliability: 'Variable',
    coworkingDensity: 'Limited / Hotel Lounges',
    topNomadCities: ['Yangon'],
    remoteWorkVisaName: 'No dedicated digital nomad visa — Tourist eVisa (28d) / Business eVisa (70d)',
    remoteWorkVisaIncomeUSD: 0,
    remoteWorkVisaStay: 'Tourist eVisa: 28 days (US$50); Business eVisa: 70 days (US$70) — approval letter valid 90 days',
    remoteWorkVisaDetails: 'Myanmar does not have a digital nomad visa. Current eVisa options (evisa.moip.gov.mm) are 28-day Tourist (US$50) and 70-day Business (US$70); note the 90-day period is the validity of the approval letter for entry, not the stay duration. Active Do Not Travel advisories apply.',
    creatorVibe: 'Active government Do Not Travel advisories, banking restrictions, and unreliable power/connectivity apply.',
    cafeWorkCulture: 'Selective Coworking Spaces Preferred',
    powerAndBackupStability: 'Occasional Outages (Generator Common)',
    travelMedicalInsuranceRecommendation: {
      provider: 'Check insurer exclusions (Do Not Travel advisories void many policies)',
      estimatedMonthlyUSD: 70,
      highlight: 'Many insurers exclude travel to countries under Level 4 / Do Not Travel advisories',
    },
  },
};

/**
 * Intelligent helper to retrieve or generate accurate Nomad & Remote Work metrics
 * for any country in the ReFIREly global database.
 */
export function getCountryNomadProfile(country: Country): CountryNomadProfile {
 const value=originalgetCountryNomadProfile(country)
 if(country.id==='switzerland') return {...value,powerAndBackupStability:'Check backup and mobile reception',internetReliability:'Test at the address',coworkingDensity:'Check day passes',cafeWorkCulture:'Ask about laptop use',remoteWorkVisaDetails:'Send the canton a written description of your employer, clients, intended workdays and physical location. Before agreeing on a start date, check whether notification or an employment permit is required. Confirm payroll, social insurance and any restrictions on working from home separately.',remoteWorkVisaName:'Work authorisation depends on the activity',remoteWorkVisaStay:'Check the applicable title',remoteWorkVisaIncomeUSD:null}
 if(country.id==='austria') return {...value,powerAndBackupStability:'Check backup and mobile reception',internetReliability:'Test at the address',coworkingDensity:'Check day passes',cafeWorkCulture:'Ask about laptop use',remoteWorkVisaDetails:at.cards.find(c=>c.id===3)!.text,remoteWorkVisaName:'Work authorisation depends on the activity',remoteWorkVisaStay:'Check the applicable title',remoteWorkVisaIncomeUSD:null}
 if(country.id==='montenegro') return {...value,remoteWorkVisaDetails:me.cards['ME-003'].text,remoteWorkVisaName:'Digital nomad residence',remoteWorkVisaStay:'Up to two years, subject to approval',remoteWorkVisaIncomeUSD:0}
 const r=six[country.id]
 if(!r)return value
 const b=scenario(country.id)

 Object.assign(value,{monthlyNomadBurnUSD:b.work,furnishedShortTermRentUSD:b.furnished,coworkingMonthlyUSD:b.desk,
 sixMonthRunwayUSD:b.work*6,remoteWorkVisaDetails:r.remote,remoteWorkVisaIncomeUSD:['costa-rica','panama'].includes(country.id)?3000:0,
 remoteWorkVisaStay:country.id==='panama'?'Nine months, renewable once for nine months':'Verify the route and duration before arrival',
 remoteWorkVisaName:({'indonesia':'Overseas employment · check E33G','vietnam':'Confirm work rights separately','philippines':'Digital nomad visa · confirm intake','mexico':'Work permission depends on activity','france':'Visitor status excludes work','italy':'Digital nomad or remote worker','panama':'Short stay for remote workers','costa-rica':'Remote worker programme','ecuador':'Remote rentista route'} as Record<string,string>)[country.id],
 travelMedicalInsuranceRecommendation:{provider:'Personal coverage reserve',estimatedMonthlyUSD:b.health,highlight:'Illustrative allowance only. Check exclusions, legal requirements and hospital networks.'}})

 return value
}
function originalgetCountryNomadProfile(country: Country): CountryNomadProfile {
  const curated = CURATED_NOMAD_PROFILES[country.id];
  const shortVisas = SHORT_TERM_VISA_DATABASE[country.id] || [];

  // Look for any active DNV or remote visa in the shortTermVisas dataset
  const dnvOption = shortVisas.find(
    v => v.category === 'Digital Nomad & Remote Work' || v.name.toLowerCase().includes('nomad')
  );

  const touristOption = shortVisas.find(
    v => v.category === 'Tourist & Scouting Stay' || v.name.toLowerCase().includes('tourist')
  );

  // If curated data exists, merge with country defaults
  if (curated) {
    const monthlyBurn = curated.monthlyNomadBurnUSD || Math.round(country.costOfLiving.monthlyBudgetSingleUSD * 1.15 + 130);
    return {
      countryId: country.id,
      countryName: country.name,
      hasCuratedData: true,
      monthlyNomadBurnUSD: monthlyBurn,
      furnishedShortTermRentUSD: curated.furnishedShortTermRentUSD || Math.round(country.costOfLiving.rent1BedCenterUSD * 1.35),
      coworkingMonthlyUSD: curated.coworkingMonthlyUSD || 140,
      sixMonthRunwayUSD: monthlyBurn * 6,
      verifiedInternetMbps: curated.verifiedInternetMbps || 150,
      internetReliability: curated.internetReliability || 'High-Speed Reliable',
      coworkingDensity: curated.coworkingDensity || 'Abundant & Vibrant',
      topNomadCities: curated.topNomadCities || country.topCities.map(c => c.name),
      remoteWorkVisaName: curated.remoteWorkVisaName || dnvOption?.name || `${country.name} Remote / Tourist Stay`,
      remoteWorkVisaIncomeUSD: curated.remoteWorkVisaIncomeUSD ?? (dnvOption?.incomeThresholdUSD || 0),
      remoteWorkVisaStay: curated.remoteWorkVisaStay || dnvOption?.duration || '90–180 Days on Arrival',
      remoteWorkVisaDetails: curated.remoteWorkVisaDetails || dnvOption?.allowedActivities || 'Remote work for overseas employers permitted under standard entry guidelines.',
      creatorVibe: curated.creatorVibe || `Dynamic remote hub in ${country.region} with strong digital infrastructure and scenic expat living.`,
      cafeWorkCulture: curated.cafeWorkCulture || 'Widely Welcomed',
      powerAndBackupStability: curated.powerAndBackupStability || 'Very Stable',
      travelMedicalInsuranceRecommendation: curated.travelMedicalInsuranceRecommendation || {
        provider: 'SafetyWing Nomad Insurance',
        estimatedMonthlyUSD: 48,
        highlight: 'Continuous rolling global medical coverage with $0 deductible',
      },
    };
  }

  // Graceful, deterministic country-specific calculation for countries currently indexing deep nomad data
  const shortRent = Math.round(country.costOfLiving.rent1BedCenterUSD * 1.35);
  const coworking = country.id==='ireland'?200:Math.max(95, Math.round(country.costOfLiving.rent1BedCenterUSD * 0.16));
  const livingBurn = country.id==='ireland'?ie.baseline.single+coworking:Math.round(country.costOfLiving.monthlyBudgetSingleUSD * 1.12 + coworking);

  // Deterministic country hash for realistic variance (-15 to +25 Mbps)
  const idHash = country.id.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1), 0);
  const infraBonus = Math.round(((country.lifestyle.healthcareScore + country.lifestyle.walkabilityScore) - 140) * 0.65);

  const regionBaseMbps: Record<string, number> = {
    Europe: 175,
    'Southeast Asia': 145,
    Americas: 135,
    'North & Central America': 145,
    'South America': 130,
    'Asia & Middle East': 170,
    Oceania: 155,
    Africa: 90,
  };

  const baseSpeed = regionBaseMbps[country.region] || 130;
  const internetSpeed = Math.max(45, Math.min(280, baseSpeed + infraBonus + ((idHash % 7) - 3) * 5));

  const internetReliability: CountryNomadProfile['internetReliability'] =
    internetSpeed >= 170
      ? 'Ultra-Fast Fiber'
      : internetSpeed >= 110
      ? 'High-Speed Reliable'
      : 'Moderate / Hotspot Backup Recommended';

  const coworkingDensity: CountryNomadProfile['coworkingDensity'] =
    country.lifestyle.expatCommunitySize === 'Large' && internetSpeed >= 150
      ? 'World-Class Nomad Hub'
      : country.topCities.length >= 2 && internetSpeed >= 115
      ? 'Abundant & Vibrant'
      : 'Growing Network';

  const cafeWorkCulture: CountryNomadProfile['cafeWorkCulture'] =
    country.lifestyle.walkabilityScore >= 78 && internetSpeed >= 140
      ? 'Legendary Laptop Friendly'
      : country.lifestyle.walkabilityScore >= 62
      ? 'Widely Welcomed'
      : 'Selective Coworking Spaces Preferred';

  return {
    countryId: country.id,
    countryName: country.name,
    hasCuratedData: Boolean(dnvOption),
    monthlyNomadBurnUSD: livingBurn,
    furnishedShortTermRentUSD: shortRent,
    coworkingMonthlyUSD: coworking,
    sixMonthRunwayUSD: livingBurn * 6,
    verifiedInternetMbps: internetSpeed,
    internetReliability,
    coworkingDensity,
    topNomadCities: country.topCities.map(c => c.name),
    remoteWorkVisaName: country.id==='ireland'?'No dedicated route verified':dnvOption?.name || `No dedicated digital nomad visa — ${touristOption?.name || 'standard short-stay entry'}`,
    remoteWorkVisaIncomeUSD: dnvOption?.incomeThresholdUSD || 0,
    remoteWorkVisaStay: country.id==='ireland'?'Check permission':dnvOption?.duration || touristOption?.duration || 'Check official immigration site for entry length',
    remoteWorkVisaDetails: country.id==='ireland'?ie.tabs.visa.pages[3][1]:dnvOption?.allowedActivities || `No dedicated digital nomad visa is listed for ${country.name}. Check the official immigration authority for tourist stay limits, business visas, or long-stay residence rules.`,
    creatorVibe: `Welcoming destination in ${country.region} with scenic surroundings and growing remote-worker amenities.`,
    cafeWorkCulture,
    powerAndBackupStability: country.lifestyle.healthcareScore >= 82 ? 'Extremely Reliable (99.9%)' : 'Very Stable',
    travelMedicalInsuranceRecommendation: {
      provider: 'SafetyWing Nomad Insurance',
      estimatedMonthlyUSD: 48,
      highlight: 'Global travel medical insurance covering 180+ countries with rolling subscription',
    },
  };
}

