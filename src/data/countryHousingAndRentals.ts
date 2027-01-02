import ch from '../data/switzerland.json'
import fiveEditions from '../data/fiveEditions.json'
import {six,scenario} from './sixReviews'
import { spainRent } from './spainCosts';
import { Country } from '../types';

export interface NeighborhoodRentalProfile {
  name: string;
  city: string;
  districtType:
    | 'Expat Favorite & Walkable'
    | 'Diplomatic & Luxury'
    | 'Hip & Bohemian'
    | 'Peaceful Residential & Green'
    | 'Coastal & Beachfront'
    | 'Budget Friendly & Authentic';
  avgRent1BedUSD: number;
  avgRent2BedUSD: number;
  safetyRating: number; // 0 - 100
  walkabilityScore: number; // 0 - 100
  transitAccess: string;
  vibeAndHighlights: string;
  bestFor: string;
  cautionNotes?: string;
}

export interface DistrictToAvoidCaution {
  districtName: string;
  city: string;
  riskCategory:
    | 'Petty Crime & Pickpocketing'
    | 'Violent Crime / Gang Activity'
    | 'Night-time Vulnerability / Poor Lighting'
    | 'Industrial / Noise & Infrastructure'
    | 'Scams & Street Aggression';
  severity: 'Exercise Caution at Night' | 'Avoid Unaccompanied' | 'Strictly Avoid';
  reason: string;
  actionableSafetyAdvice: string;
}

export interface RentalMarketTrends {
  marketVelocity:
    | 'Compare similar properties by district'
    | 'Hot Demand / Rapid Turnaround'
    | 'Balanced & Stable'
    | 'Tenant-Favorable (Oversupply)'
    | 'Seasonal Tourism Driven';
  yearOverYearRentChange: string;
  inventoryAvailability: 'Check current listings' | 'Very Tight (< 14 days)' | 'Moderate (30-45 days)' | 'Abundant (> 60 days)';
  keyNomadOrTourismPressure: string;
  outlookSummary: string;
}

export interface ListingPortal {
  name: string;
  domainUrl: string;
  description: string;
  expatFriendly: boolean;
}

export interface BrokerAndFeeStructure {
  whoPaysBrokerFee:
    | 'Confirm before signing'
    | 'Landlord Strictly (0% for Tenant)'
    | 'Typically Landlord (confirm in writing)'
    | 'Tenant Pays (1 Month Rent)'
    | 'Split 50/50 Between Parties'
    | 'Tenant Pays Statutory Capped Fee'
    | 'Direct Landlord Portals (No Agent)';
  typicalBrokerCommission: string;
  securityDepositRequirement: string;
  guarantorRequirements: string;
  utilityRegistrationProcess: string;
  keyListingPortals: ListingPortal[];
}

export interface RentalContractLegalRules {
  standardLeaseDuration: string;
  earlyTerminationNotice: string;
  tenantProtectionsAndRentCaps: string;
  evictionRegulations: string;
  registrationRequirement: string;
  inventoryAndDepositReturn: string;
}

export interface CountryHousingProfile {
  countryId: string;
  countryName: string;
  capitalCity: string;
  currency: string;
  currencySymbol: string;
  avgNationalRent1BedCenterUSD: number;
  avgNationalRent1BedOutsideUSD: number;
  avgNationalRent2BedCenterUSD: number;
  avgMonthlyUtilitiesUSD: number;
  highSpeedInternetUSD: number;
  marketTrends: RentalMarketTrends;
  brokerAndFees: BrokerAndFeeStructure;
  legalRules: RentalContractLegalRules;
  safeExpatNeighborhoods: NeighborhoodRentalProfile[];
  areasToAvoidOrCaution: DistrictToAvoidCaution[];
  mustCheckClausesChecklist: string[];
  expatRentingGoldenRules: string[];
}

// Tailored, empirical profiles for premier retirement and expat hubs
const COUNTRY_HOUSING_OVERLAYS: Record<string, Partial<CountryHousingProfile>> = {
  portugal: {
    marketTrends: {
      marketVelocity: "Compare similar properties by district",
      yearOverYearRentChange: "No verified annual series",
      inventoryAvailability: "Check current listings",
      keyNomadOrTourismPressure:
        "In Lisbon and Porto, compare full-year tenancies with short seasonal contracts. Check winter heating, condominium fees, furnishings and access to transport before comparing advertised rents.",
      outlookSummary:
      'For a 50 or 70 square metre home, use these figures as spending limits. Compare at least three similar long-term rentals, record utilities and heating separately and confirm seasonal restrictions. Walkability and safety ratings are editorial.',
    },
    brokerAndFees: {
      whoPaysBrokerFee: 'Typically Landlord (confirm in writing)',
      typicalBrokerCommission: "Ask which party instructed the agent, who pays the fee and whether VAT is included. Get a written quote before signing.",
      securityDepositRequirement: 'Civil Code Article 1076 permits up to two months of advance rent by written agreement and separately caps security at two rents. At EUR 1,000 per month these limits are EUR 2,000 each. They are not mandatory charges. Identify the covered months to avoid double payment.',
      guarantorRequirements:
        "A landlord may ask for a local guarantor. Discuss income records or a bank guarantee and have unusual prepayment terms reviewed.",
      utilityRegistrationProcess:
        'ERSE 2026 table 5-16 models EUR 446 a year on the regulated electricity tariff for 1,900 kWh and 3.45 kVA. That is about EUR 37 per month for electricity alone. Check water, internet, heating and taxes separately. Record meter readings and ask suppliers for contract documents.',
      keyListingPortals: [
        { name: 'Idealista.pt', domainUrl: 'idealista.pt', description: 'Widely used property portal in Portugal; independently verify ownership and lease registration.', expatFriendly: true },
        { name: 'Imovirtual.com', domainUrl: 'imovirtual.com', description: 'Major agency listings with filter by energy rating and elevator access.', expatFriendly: true },
        { name: 'Casa Sapo', domainUrl: 'casa.sapo.pt', description: 'Traditional portal with direct private landlord listings and regional bargains.', expatFriendly: false },
        { name: 'Uniplaces & Flatio', domainUrl: 'flatio.com', description: 'Mid-term 1 to 6-month furnished rentals ideal for your initial scout trip.', expatFriendly: true },
      ],
    },
    legalRules: {
      standardLeaseDuration: 'Residential leases (Contrato de Arrendamento) are typically 1 to 3 years, automatically renewable.',
      earlyTerminationNotice: 'Under Civil Code Art. 1098, after completing 1/3 of the contract or renewal term, a tenant may terminate early with written registered notice (carta registada com aviso de receção): 120 days for leases of 1 year or longer, or 60 days for leases shorter than 1 year.',
      tenantProtectionsAndRentCaps: 'Read the rent review clause and check the applicable legal coefficient and notice period before accepting an increase.',
      evictionRegulations: "Notice requirements depend on the contract, duration and grounds for termination. Seek advice before responding to a notice.",
      registrationRequirement: 'Ask for a registered lease and rent receipts. Confirm the latest address declaration and evidence checklist with AIMA for your appointment.',
      inventoryAndDepositReturn: "Sign a dated inventory, photograph damage and agree in writing how deductions and the return of the deposit will be handled.",
    },
    safeExpatNeighborhoods: [
      {
        name: 'Príncipe Real & Chiado',
        city: 'Lisbon',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: Math.round(20*50*1.0695),
        avgRent2BedUSD: Math.round(20*70*1.0695),
        safetyRating: 94,
        walkabilityScore: 98,
        transitAccess: 'Baixa-Chiado & Rato Metro stations, historic Tram 28, easily walkable.',
        vibeAndHighlights: 'Historic 19th-century mansions, tranquil botanical gardens, chic designer boutiques, and Lisbon’s finest organic markets and wine bars.',
        bestFor: 'Active urban retirees desiring culture, architecture, and top culinary choices on foot.',
      },
      {
        name: 'Campo de Ourique',
        city: 'Lisbon',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: Math.round(20*50*1.0695),
        avgRent2BedUSD: Math.round(20*70*1.0695),
        safetyRating: 97,
        walkabilityScore: 95,
        transitAccess: 'Terminal for Tram 28, numerous bus lines, easy flat walking grid.',
        vibeAndHighlights: 'Often called Lisbon’s best neighborhood for daily life; flat tree-lined streets, traditional Mercado de Campo de Ourique gourmet market, and Jardim da Parada park.',
        bestFor: 'Retirees seeking peaceful village atmosphere without hills, surrounded by local grocers and cafes.',
      },
      {
        name: 'Parque das Nações (Expo)',
        city: 'Lisbon',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: Math.round(20*50*1.0695),
        avgRent2BedUSD: Math.round(20*70*1.0695),
        safetyRating: 98,
        walkabilityScore: 92,
        transitAccess: 'Oriente Station (Red line metro, high-speed regional trains, buses).',
        vibeAndHighlights: 'Ultra-modern riverfront district built for Expo 98. Modern high-rises with elevators and underground parking, 5km waterfront boardwalk, Oceanarium, and private CUF Descobertas hospital.',
        bestFor: 'Retirees prioritizing step-free modern elevator buildings, river views, and hospital proximity.',
      },
      {
        name: 'Cascais & Estoril',
        city: 'Greater Lisbon Riviera',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: Math.round(20*50*1.0695),
        avgRent2BedUSD: Math.round(20*70*1.0695),
        safetyRating: 98,
        walkabilityScore: 90,
        transitAccess: 'Cascais-Cais do Sodré coastal train line (32 min scenic ride into central Lisbon).',
        vibeAndHighlights: 'Popular coastal resort town with sheltered sandy beaches, scenic seaside promenade (Paredão), golf courses, marina, and varied dining.',
        bestFor: 'Seaside lovers seeking clean Atlantic breezes, affluent expat community, and outdoor wellness.',
      },
      {
        name: 'Foz do Douro & Cedofeita',
        city: 'Porto',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: Math.round(14*50*1.0695),
        avgRent2BedUSD: Math.round(14*70*1.0695),
        safetyRating: 95,
        walkabilityScore: 91,
        transitAccess: 'Porto Metro, historical coastal tram line 1.',
        vibeAndHighlights: 'Foz offers Atlantic beach promenades and lighthouses; Cedofeita offers the trendy arts district with galleries, quaint gardens, and craft cafes.',
        bestFor: 'Retirees wanting a vibrant northern Portuguese city with lower living costs than Lisbon.',
      },
      {
        name: 'Caldas da Rainha & Silver Coast',
        city: 'Silver Coast (Oeste)',
        districtType: 'Budget Friendly & Authentic',
        avgRent1BedUSD: Math.round(12*50*1.0695),
        avgRent2BedUSD: Math.round(12*70*1.0695),
        safetyRating: 98,
        walkabilityScore: 88,
        transitAccess: 'Direct express buses (Rede Expressos) to Lisbon in 65 minutes.',
        vibeAndHighlights: 'Historic spa town known for daily open-air fruit and flower market (Praça da Fruta), thermal hospital, low humidity, and 15-minute drive to Foz do Arelho beach lagoon.',
        bestFor: 'Budget-conscious retirees seeking 40% lower rents, fresh local food, and genuine Portuguese hospitality.',
      },
    ],
    areasToAvoidOrCaution: [
      {
        districtName: 'Martim Moniz & Intendente (Late Night)',
        city: 'Lisbon',
        riskCategory: 'Night-time Vulnerability / Poor Lighting',
        severity: 'Exercise Caution at Night',
        reason: 'While heavily revitalized by day with diverse ethnic restaurants, streets behind Intendente and Martim Moniz can experience open drug peddling and petty theft past midnight.',
        actionableSafetyAdvice: 'Fine to visit during daylight; take registered taxis or Bolt rideshare when returning late at night rather than walking through dimly lit back alleys.',
      },
      {
        districtName: 'Chelas & Bairro do Padre Cruz (Peripheral Suburbs)',
        city: 'Lisbon Outskirts',
        riskCategory: 'Industrial / Noise & Infrastructure',
        severity: 'Avoid Unaccompanied',
        reason: 'Post-war public housing projects located far from amenities and tourist services; lack medical clinics and English services.',
        actionableSafetyAdvice: 'Stick to residential municipalities like Cascais, Oeiras, Alfragide, or Lisbon central parish zones when choosing rental housing.',
      },
      {
        districtName: 'Cais do Sodré Strip (Rua Cor-de-Rosa at 3 AM)',
        city: 'Lisbon',
        riskCategory: 'Petty Crime & Pickpocketing',
        severity: 'Exercise Caution at Night',
        reason: 'Heavy nightlife crowd and drunkenness make visitors vulnerable to pickpockets and aggressive street scammers selling fake oregano/substances.',
        actionableSafetyAdvice: 'Keep phones and wallets in front zipper pockets; firmly ignore street hawkers offering counterfeit items.',
      },
    ],
  },

  spain: {
    marketTrends: {
      marketVelocity: 'Compare similar properties by district',
      yearOverYearRentChange: 'Spain +3.5% in 2024 (INE)',
      inventoryAvailability: 'Check current listings',
      keyNomadOrTourismPressure:
        'INE (11 May 2026) recorded 2024 rent increases of 5.9% in Valencia, 5.2% in Málaga and 5.1% in Alicante. Source: INE website: www.ine.es. Historical city figures do not predict a new lease.',
      outlookSummary:
        'The one- and two-bedroom examples use 50 and 70 m² at chosen spending limits, not local averages. Ask for a year-round offer with an itemised list of charges before committing.',
    },
    brokerAndFees: {
      whoPaysBrokerFee: 'Landlord Strictly (0% for Tenant)',
      typicalBrokerCommission: 'For a standard main-home tenancy under the LAU, the tenant should not be charged agency management or contract preparation fees. Check the lease type before paying.',
      securityDepositRequirement: 'Main home under LAU article 36: one month of rent as a deposit. For leases up to five years (seven for corporate landlords), an additional guarantee is limited to two months. At €1,100 rent, allow €2,200 for month one and deposit, plus any agreed guarantee.',
      guarantorRequirements:
        'Ask which income documents the landlord accepts. Agree how pension statements and foreign savings will be assessed before paying a reservation fee.',
      utilityRegistrationProcess:
        'Record meter readings at handover. Check which bills are included and ask each provider for its identification and direct-debit requirements.',
      keyListingPortals: [
        { name: 'Idealista.com', domainUrl: 'idealista.com', description: 'Spain’s undisputed #1 property portal with map drawing tools and English filters.', expatFriendly: true },
        { name: 'Fotocasa.es', domainUrl: 'fotocasa.es', description: 'Comprehensive secondary portal with virtual tours and neighborhood safety stats.', expatFriendly: true },
        { name: 'Habitaclia', domainUrl: 'habitaclia.com', description: 'Exceptional coverage in Catalonia, Valencia, and the Balearic Islands.', expatFriendly: true },
        { name: 'Milanuncios', domainUrl: 'milanuncios.com', description: 'Direct owner classifieds; great prices but requires verification against rental scams.', expatFriendly: false },
      ],
    },
    legalRules: {
      standardLeaseDuration: 'Agree the term in writing. For shorter main-home leases, annual extensions generally protect the tenant up to five years, or seven with a corporate landlord. Check exceptions under LAU article 9.',
      earlyTerminationNotice: 'For a main home, LAU article 11 generally permits withdrawal after six months with at least 30 days of notice. Check the law applicable on the contract date and keep proof of receipt.',
      tenantProtectionsAndRentCaps: 'Check the annual review clause and applicable index before signing. LAU article 18 requires an explicit agreement for annual rent adjustments. A national rent trend is not a legal increase limit.',
      evictionRegulations: 'Seek local legal advice promptly if a dispute arises. Keep payment records and respond to court documents within the stated deadline.',
      registrationRequirement: 'Regional rules vary. Ask for proof of deposit lodgement where required. Keep the signed lease and evidence of payment separately.',
      inventoryAndDepositReturn: 'Photograph the inventory and get a dated key receipt. Under LAU article 36, the outstanding refundable balance attracts legal interest after one month from key handover.',
    },
    safeExpatNeighborhoods: [
      {
        name: 'Chamberí & Salamanca',
        city: 'Madrid',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: spainRent(32, 1),
        avgRent2BedUSD: spainRent(32, 2),
        safetyRating: 97,
        walkabilityScore: 98,
        transitAccess: 'Rubén Darío, Alonso Martínez, Serrano Metro lines.',
        vibeAndHighlights: 'Chamberí offers authentic Madrid life with traditional tapas squares (Plaza de Olavide); Salamanca offers stately 19th-century architecture, tree-lined boulevards, and elite shopping.',
        bestFor: 'Retirees who love refined European city living, opera, museums, and safe evening strolls.',
      },
      {
        name: 'Retiro & Ibiza',
        city: 'Madrid',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: spainRent(28, 1),
        avgRent2BedUSD: spainRent(28, 2),
        safetyRating: 98,
        walkabilityScore: 96,
        transitAccess: 'Retiro & Ibiza Metro stations, 5 min to Atocha high-speed train hub.',
        vibeAndHighlights: 'Steps from UNESCO-listed El Retiro Park, crystal palaces, and Calle Ibiza’s famous gastronomy mile with world-class medical facilities nearby (Hospital Gregorio Marañón).',
        bestFor: 'Retirees seeking healthy parkside walking routines and exceptional food culture.',
      },
      {
        name: 'Ruzafa & Gran Vía',
        city: 'Valencia',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: spainRent(22, 1),
        avgRent2BedUSD: spainRent(22, 2),
        safetyRating: 94,
        walkabilityScore: 97,
        transitAccess: 'Xàtiva & Colón Metro stations, flat bike paths everywhere.',
        vibeAndHighlights: 'Valencia is Spain’s sunshine gem; Ruzafa boasts art galleries, flower-filled balconies, craft bakeries, and proximity to the 9km-long Turia Gardens park riverbed.',
        bestFor: 'A trial stay near the Turia Gardens and neighbourhood cafés.',
      },
      {
        name: 'Playa de San Juan & Cabo de las Huertas',
        city: 'Alicante',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: spainRent(18, 1),
        avgRent2BedUSD: spainRent(18, 2),
        safetyRating: 96,
        walkabilityScore: 89,
        transitAccess: 'Alicante modern coastal Tram (lines L1, L3, L4 direct to city center).',
        vibeAndHighlights: 'Golden sand beaches stretching 7km, palm-fringed promenades, year-round microclimate, golf club, and a large welcoming English and Northern European retiree community.',
        bestFor: 'Comparing a beach neighbourhood with a more central flat.',
      },
    ],
    areasToAvoidOrCaution: [
      {
        districtName: 'El Raval (Southern Alleys near Drassanes) & La Mina',
        city: 'Barcelona',
        riskCategory: 'Petty Crime & Pickpocketing',
        severity: 'Exercise Caution at Night',
        reason: 'Narrow dimly lit alleys in lower Raval have persistent pickpocketing, bag snatching, and drug sales. La Mina has high social deprivation.',
        actionableSafetyAdvice: 'Retirees looking at Barcelona should prioritize Eixample, Gràcia, Les Corts, or Sarrià-Sant Gervasi.',
      },
      {
        districtName: 'San Cristóbal & Cañada Real (Outer Margins)',
        city: 'Madrid Outskirts',
        riskCategory: 'Violent Crime / Gang Activity',
        severity: 'Strictly Avoid',
        reason: 'Marginalized informal settlements located far along the M-50 highway; center of illicit trade.',
        actionableSafetyAdvice: 'Stick to central Madrid districts inside the M-30 ring or affluent suburbs like Pozuelo, Majadahonda, and Las Rozas.',
      },
    ],
  },

  thailand: {
    marketTrends: {
      marketVelocity: "Compare similar properties by district",
      yearOverYearRentChange: "No national estimate",
      inventoryAvailability: "Check current listings",
      keyNomadOrTourismPressure: "Check lease length, renewal date and high-season exclusions before comparing quotes.",
      outlookSummary: "ReFIREly search ceilings, not market averages. One bedroom: THB 12,000 Chiang Mai, 18,000 Bangkok, 20,000 Hua Hin and 24,000 Phuket. Two bedrooms assume a third more. Confirm with current listings.",
    },
    brokerAndFees: {
      whoPaysBrokerFee: "Typically Landlord (confirm in writing)",
      typicalBrokerCommission: "Check fees before viewings.",
      securityDepositRequirement: "Document the deposit, advance rent, lawful deductions and return date.",
      guarantorRequirements: "Ask for the written identification and guarantor checklist.",
      utilityRegistrationProcess: "Request sample bills and meter readings. Check the supplier and tariff.",
      keyListingPortals: [
        { name: 'DDproperty.com', domainUrl: 'ddproperty.com', description: 'Thailand’s largest property directory with BTS/MRT station distance filters.', expatFriendly: true },
        { name: 'Hipflat.com', domainUrl: 'hipflat.com', description: 'Shows historical price-per-sqm trends and condominium building reviews.', expatFriendly: true },
        { name: 'FazWaz.com', domainUrl: 'fazwaz.com', description: '360 virtual tours and verified agent listings across Bangkok, Phuket, and Chiang Mai.', expatFriendly: true },
        { name: 'RentHub.in.th', domainUrl: 'renthub.in.th', description: 'Direct budget apartments and mid-range serviced studios.', expatFriendly: false },
      ],
    },
    legalRules: {
      standardLeaseDuration: '1-year fixed lease is standard (6-month leases often carry a 10–15% premium). Most condos come furnished. Note: OCPB Notification B.E. 2568 (effective Sept 4, 2025) lowered the controlled-contract landlord threshold from 5 units down to 3 residential units.',
      earlyTerminationNotice: 'Regulated landlords (3+ units): tenants have a statutory right to terminate early after completing 50% of the lease term with 30 days’ written notice. Private landlords (1–2 units): breaking early typically risks forfeiting the deposit unless an early-break clause is written in.',
      tenantProtectionsAndRentCaps: 'For landlords renting 3+ units (OCPB B.E. 2568): combined security deposit + advance rent is capped at 3 months’ rent; no mid-term rent increases; utilities must be billed at official government/authority rates (no markup); violations carry fines/penalties (OCPB hotline 1166). Private landlords (1–2 units) fall under the Civil and Commercial Code.',
      evictionRegulations: 'Formal written notice and contract/judicial procedures govern non-payment disputes; avoid informal self-help lockouts and keep rent receipts and signed agreements.',
      registrationRequirement: 'CRITICAL: The landlord MUST file the TM.30 Foreigner Notification form with Thai Immigration within 24 hours of your move-in. Ensure this is explicitly stated in your contract so your 90-day reporting and annual retirement visa extensions proceed smoothly.',
      inventoryAndDepositReturn: 'Attach a signed, photographed move-in condition sheet. Regulated landlords (3+ units) must refund the security deposit within 7 days after handover (deducting only documented damage beyond normal wear and final utilities). Private landlords (1–2 units) commonly agree on 14–30 days in writing.',
    },
    safeExpatNeighborhoods: [
      {
        name: 'Ari & Phahonyothin',
        city: 'Bangkok',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 531,
        avgRent2BedUSD: 708,
        safetyRating: 96,
        walkabilityScore: 92,
        transitAccess: 'BTS Ari station (Sukhumvit Line), direct access to Chatuchak and Siam.',
        vibeAndHighlights: 'Charming, leafy, low-stress residential neighborhood filled with craft cafes, boutique bakeries, open-air food courts, and tree-shaded villas. Highly popular with European professionals and long-term expats.',
        bestFor: 'Retirees who want Bangkok convenience without the frenetic sensory overload of Sukhumvit nightlife.',
      },
      {
        name: 'Phrom Phong & Thong Lo (Sukhumvit)',
        city: 'Bangkok',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 531,
        avgRent2BedUSD: 708,
        safetyRating: 95,
        walkabilityScore: 94,
        transitAccess: 'BTS Phrom Phong & Thong Lo stations.',
        vibeAndHighlights: 'Residential expat district near Benjasiri Park, EmQuartier and EmSphere malls, Samitivej Sukhumvit Hospital, and diverse dining.',
        bestFor: 'Retirees demanding maximum luxury, premier international hospitals, and vibrant urban energy.',
      },
      {
        name: 'Nimmanhaemin & Santitham',
        city: 'Chiang Mai',
        districtType: 'Hip & Bohemian',
        avgRent1BedUSD: 354,
        avgRent2BedUSD: 472,
        safetyRating: 97,
        walkabilityScore: 91,
        transitAccess: 'Songthaew red trucks, Grab taxis, easily walkable or scooter-friendly.',
        vibeAndHighlights: 'Mountain backdrop (Doi Suthep), art galleries, specialty coffee culture, Maya Lifestyle shopping mall, and Chiang Mai Ram private hospital.',
        bestFor: 'Retirees on a modest budget seeking cultural serenity, lush nature, and unmatched cost-of-living value.',
      },
      {
        name: 'Khao Takiab & Hua Hin Center',
        city: 'Hua Hin',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 590,
        avgRent2BedUSD: 786,
        safetyRating: 98,
        walkabilityScore: 86,
        transitAccess: 'Green songthaew coastal line, Bangkok express train, easily walkable beach.',
        vibeAndHighlights: 'Royal resort town famed for serene wide beaches, championship golf courses, Bangkok Hospital Hua Hin, and relaxed seaside seafood dining.',
        bestFor: 'Peaceful coastal retirement favored by Scandinavian and British retirees.',
      },
    ],
    areasToAvoidOrCaution: [
      {
        districtName: 'Nana (Sukhumvit Soi 4) & Patpong Late Night',
        city: 'Bangkok',
        riskCategory: 'Scams & Street Aggression',
        severity: 'Exercise Caution at Night',
        reason: 'Dense adult nightlife zones with late-night touts, overpriced drink scams, and pushy street hawkers.',
        actionableSafetyAdvice: 'If seeking a Sukhumvit home, choose quieter residential sois (e.g. Soi 31, 39, 49, 53) rather than nightlife entertainment alleys.',
      },
      {
        districtName: 'Khlong Toei Slum Margins',
        city: 'Bangkok',
        riskCategory: 'Night-time Vulnerability / Poor Lighting',
        severity: 'Avoid Unaccompanied',
        reason: 'Large informal settlement area with maze-like alleys, stray dogs, and poor sanitation.',
        actionableSafetyAdvice: 'Stay north of Rama IV road in verified condominium developments.',
      },
    ],
  },

  vietnam: {
    safeExpatNeighborhoods: [
      {
        name: 'My An / An Thuong',
        city: 'Da Nang',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 360,
        avgRent2BedUSD: 580,
        safetyRating: 88,
        walkabilityScore: 86,
        transitAccess: 'Walkable coastal grid, Grab cars and motorbikes.',
        vibeAndHighlights: 'Beachside neighborhood near My Khe Beach with cafes, supermarkets, and a steady mix of long-stay remote workers and retirees.',
        bestFor: 'Value-focused coastal living with easy airport access.',
      },
      {
        name: 'Thao Dien',
        city: 'Ho Chi Minh City',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 520,
        avgRent2BedUSD: 880,
        safetyRating: 84,
        walkabilityScore: 80,
        transitAccess: 'Metro Line 1 (Thao Dien station), Grab, and river bus access.',
        vibeAndHighlights: 'Riverside residential pocket in Thu Duc City with international schools, clinics, bakeries, and imported groceries.',
        bestFor: 'Expats seeking international services and English-speaking clinics.',
      },
      {
        name: 'Tay Ho (West Lake)',
        city: 'Hanoi',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 440,
        avgRent2BedUSD: 740,
        safetyRating: 86,
        walkabilityScore: 78,
        transitAccess: 'Local buses, Grab, and short ride to the Old Quarter.',
        vibeAndHighlights: 'Lakeside peninsula popular with diplomatic staff and long-term foreign residents, with cafes and walking paths along the shore.',
        bestFor: 'Retirees wanting cooler winters and quieter streets in northern Vietnam.',
      },
    ],
  },

  malaysia: {
    safeExpatNeighborhoods: [
      {
        name: 'Tanjung Tokong & Gurney',
        city: 'George Town',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 525,
        avgRent2BedUSD: 761,
        safetyRating: 88,
        walkabilityScore: 82,
        transitAccess: 'Rapid Penang buses, Grab, and short drive to the UNESCO World Heritage historic core.',
        vibeAndHighlights: 'Seafront high-rises near malls, hawker centers, and private hospitals such as Gleneagles and Island Hospital.',
        bestFor: 'Long-stay residents balancing island amenities and private healthcare.',
      },
      {
        name: 'Mont Kiara',
        city: 'Kuala Lumpur',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 730,
        avgRent2BedUSD: 1058,
        safetyRating: 89,
        walkabilityScore: 76,
        transitAccess: 'Ride-hailing (Grab) and highway links to central Kuala Lumpur.',
        vibeAndHighlights: 'Established international enclave with serviced condos, English-speaking clinics, and international supermarkets.',
        bestFor: 'Families and retirees prioritizing English-speaking services and modern condos.',
      },
      {
        name: 'Bangsar & KL Sentral',
        city: 'Kuala Lumpur',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 597,
        avgRent2BedUSD: 866,
        safetyRating: 85,
        walkabilityScore: 84,
        transitAccess: 'Direct LRT, MRT, and KLIA Ekspres rail link from KL Sentral.',
        vibeAndHighlights: 'Central transit hub and leafy neighboring district with cafes, grocery markets, and straightforward airport rail access.',
        bestFor: 'Transit-oriented residents who travel regionally.',
      },
    ],
  },

  philippines: {
    safeExpatNeighborhoods: [
      {
        name: 'Bonifacio Global City (BGC)',
        city: 'Metro Manila',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 680,
        avgRent2BedUSD: 1120,
        safetyRating: 86,
        walkabilityScore: 90,
        transitAccess: 'Walkable sidewalks, BGC buses, and Grab.',
        vibeAndHighlights: 'Master-planned district with wide sidewalks, parks, restaurants, and St. Luke’s Medical Center Global City.',
        bestFor: 'New arrivals prioritizing walkability and major private hospitals.',
      },
      {
        name: 'Cebu IT Park & Lahug',
        city: 'Cebu City',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 420,
        avgRent2BedUSD: 690,
        safetyRating: 80,
        walkabilityScore: 78,
        transitAccess: 'Jeepneys, modern minibuses, and Grab.',
        vibeAndHighlights: 'Commercial mixed-use district with 24-hour dining, condos, and access to Cebu hospitals and Mactan airport.',
        bestFor: 'Urban residents seeking lower rent than Metro Manila with English fluency.',
      },
      {
        name: 'Rizal Boulevard & Daro',
        city: 'Dumaguete',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 260,
        avgRent2BedUSD: 430,
        safetyRating: 84,
        walkabilityScore: 80,
        transitAccess: 'Tricycles, pedicabs, and walkable waterfront promenade.',
        vibeAndHighlights: 'University town on Negros Oriental with a seaside promenade, local markets, and a longtime retiree community.',
        bestFor: 'Budget-conscious retirees preferring a smaller coastal city.',
      },
    ],
  },

  indonesia: {
    safeExpatNeighborhoods: [
      {
        name: 'Sanur Beachside',
        city: 'Sanur (Bali)',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 520,
        avgRent2BedUSD: 860,
        safetyRating: 85,
        walkabilityScore: 82,
        transitAccess: 'Paved beachfront path, Grab, Gojek, and local taxis.',
        vibeAndHighlights: 'Calm reef-protected coastline with a paved promenade, clinics, supermarkets, and a strong long-stay retiree presence. Note: long-term furnished 1-bedroom leases typically run US$420–$650/month; total monthly budgets are around US$1,350–$1,450 including utilities, transport, food, and healthcare.',
        bestFor: 'Retirees wanting flatter walking paths and a quieter pace than Canggu.',
      },
      {
        name: 'Ubud (Penestanan & Sayan)',
        city: 'Ubud (Bali)',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 460,
        avgRent2BedUSD: 780,
        safetyRating: 86,
        walkabilityScore: 70,
        transitAccess: 'Scooters, private drivers, and Grab/Gojek in town zones.',
        vibeAndHighlights: 'Inland cultural center surrounded by rice terraces, yoga studios, art galleries, and independent cafes.',
        bestFor: 'Retirees and remote workers drawn to arts, nature, and cooler upland evenings.',
      },
      {
        name: 'Menteng & Kuningan',
        city: 'Jakarta',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 620,
        avgRent2BedUSD: 1050,
        safetyRating: 82,
        walkabilityScore: 68,
        transitAccess: 'MRT Jakarta, TransJakarta buses, Grab, and Gojek.',
        vibeAndHighlights: 'Central Java capital districts (separate from Bali) hosting embassies, business towers, malls, and major private hospitals.',
        bestFor: 'Long-stay residents needing embassy access, corporate networks, or specialist hospitals.',
      },
    ],
  },

  cambodia: {
    safeExpatNeighborhoods: [
      {
        name: 'BKK1 (Boeung Keng Kang 1)',
        city: 'Phnom Penh',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 420,
        avgRent2BedUSD: 700,
        safetyRating: 78,
        walkabilityScore: 80,
        transitAccess: 'PassApp / Grab tuk-tuks and cars.',
        vibeAndHighlights: 'Central Phnom Penh district with apartments, cafes, international clinics, and supermarkets.',
        bestFor: 'Retirees and nomads wanting urban services and English-speaking businesses.',
      },
      {
        name: 'Wat Bo & Sala Kamreuk',
        city: 'Siem Reap',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 280,
        avgRent2BedUSD: 470,
        safetyRating: 82,
        walkabilityScore: 78,
        transitAccess: 'Bicycles, PassApp tuk-tuks, and short rides to Siem Reap River.',
        vibeAndHighlights: 'Inland residential quarters east of the Siem Reap River with tree-lined streets, boutique cafes, and access to Angkor Archaeological Park.',
        bestFor: 'Retirees seeking a calm, lower-cost inland town.',
      },
      {
        name: 'Riverside (Sisowath Quay)',
        city: 'Phnom Penh',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 360,
        avgRent2BedUSD: 600,
        safetyRating: 74,
        walkabilityScore: 82,
        transitAccess: 'Tuk-tuks, local buses, and walkable Tonle Sap riverfront promenade.',
        vibeAndHighlights: 'Lively riverfront corridor near the Royal Palace, markets, and dining; choose quieter side streets above ground level.',
        bestFor: 'Residents who prioritize riverfront walks and central city energy.',
      },
    ],
  },

  laos: {
    safeExpatNeighborhoods: [
      {
        name: 'Chanthabouly & Riverfront',
        city: 'Vientiane',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 350,
        avgRent2BedUSD: 580,
        safetyRating: 82,
        walkabilityScore: 76,
        transitAccess: 'LOCA ride-hailing app, tuk-tuks, and bicycles along the Mekong promenade.',
        vibeAndHighlights: 'Capital-city core beside the Mekong River (landlocked — no coastline) with cafes, bakeries, and embassies.',
        bestFor: 'Long-stay residents needing embassy access and capital services.',
      },
      {
        name: 'Historic Peninsula & Wat Xieng Thong',
        city: 'Luang Prabang',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 320,
        avgRent2BedUSD: 530,
        safetyRating: 86,
        walkabilityScore: 88,
        transitAccess: 'Walkable UNESCO historic core, bicycles, and Laos-China Railway station (approx. 1 hr 45 min to 2 hr 15 min from Vientiane).',
        vibeAndHighlights: 'Inland heritage town at the confluence of the Mekong and Nam Khan rivers with temples, markets, and mountain views.',
        bestFor: 'Retirees seeking a quiet, walkable river town.',
      },
    ],
  },

  singapore: {
    safeExpatNeighborhoods: [
      {
        name: 'East Coast (Katong / Joo Chiat)',
        city: 'Singapore',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 2150,
        avgRent2BedUSD: 3350,
        safetyRating: 96,
        walkabilityScore: 88,
        transitAccess: 'Thomson-East Coast Line MRT stations and frequent SBS buses.',
        vibeAndHighlights: 'Heritage shophouse district near East Coast Park and hawker centers. Note: 1-bedroom HDB/older private leases outside core central average around US$1,950–$2,350/month; total solo living costs typically start around US$3,750–$4,100/month.',
        bestFor: 'Expats seeking neighborhood charm, food culture, and park access.',
      },
      {
        name: 'Tiong Bahru & Queenstown',
        city: 'Singapore',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 2650,
        avgRent2BedUSD: 4050,
        safetyRating: 96,
        walkabilityScore: 92,
        transitAccess: 'East-West Line MRT with fast access to the Central Business District.',
        vibeAndHighlights: 'City-fringe residential area mixing Art Deco flats, wet markets, cafes, and public healthcare polyclinics.',
        bestFor: 'Professionals and long-stay pass holders wanting quick CBD transit.',
      },
      {
        name: 'Holland Village & Bukit Timah',
        city: 'Singapore',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 2750,
        avgRent2BedUSD: 4400,
        safetyRating: 96,
        walkabilityScore: 84,
        transitAccess: 'Circle Line and Downtown Line MRT.',
        vibeAndHighlights: 'Leafy enclave near nature reserves, supermarkets, and international schools.',
        bestFor: 'Families and retirees prioritizing green space and residential quiet.',
      },
    ],
  },

  brunei: {
    safeExpatNeighborhoods: [
      {
        name: 'Gadong & Kiulap',
        city: 'Bandar Seri Begawan',
        districtType: 'Expat Favorite & Walkable',
        avgRent1BedUSD: 580,
        avgRent2BedUSD: 940,
        safetyRating: 90,
        walkabilityScore: 68,
        transitAccess: 'Private car recommended; Dart ride-hailing app and limited public buses.',
        vibeAndHighlights: 'Commercial hubs with supermarkets, halal dining, clinics, and modern apartment blocks in the capital.',
        bestFor: 'Long-stay workers and dependents stationed in Bandar Seri Begawan.',
      },
      {
        name: 'Kuala Belait / Seria',
        city: 'Kuala Belait',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 480,
        avgRent2BedUSD: 780,
        safetyRating: 90,
        walkabilityScore: 62,
        transitAccess: 'Private car essential; highway connects east toward the capital.',
        vibeAndHighlights: 'Quiet energy-sector coastal town with expatriate housing compounds and Suri Seri Begawan Hospital.',
        bestFor: 'Corporate expatriates and oil-and-gas personnel.',
      },
    ],
  },

  'timor-leste': {
    safeExpatNeighborhoods: [
      {
        name: 'Farol & Lecidere',
        city: 'Dili',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 620,
        avgRent2BedUSD: 1050,
        safetyRating: 72,
        walkabilityScore: 72,
        transitAccess: 'Yellow taxis, mikrolet minibuses, and walking along the waterfront.',
        vibeAndHighlights: 'Central coastal district housing embassies, cafes, and offices with proximity to Hospital Nacional Guido Valadares.',
        bestFor: 'Diplomatic, NGO, and development-sector residents.',
      },
      {
        name: 'Areia Branca & Metiaut',
        city: 'Dili',
        districtType: 'Coastal & Beachfront',
        avgRent1BedUSD: 495,
        avgRent2BedUSD: 820,
        safetyRating: 70,
        walkabilityScore: 60,
        transitAccess: 'Taxis, private transport, or coastal road east from central Dili.',
        vibeAndHighlights: 'Beachfront strip toward Cristo Rei with guesthouses and simple local restaurants; infrastructure is limited compared to central Dili.',
        bestFor: 'Long-stay visitors who prefer quieter seaside housing east of downtown.',
      },
    ],
  },

  myanmar: {
    safeExpatNeighborhoods: [
      {
        name: 'Bahan & Golden Valley',
        city: 'Yangon',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 460,
        avgRent2BedUSD: 780,
        safetyRating: 52,
        walkabilityScore: 68,
        transitAccess: 'Grab taxis; power outages and security advisories remain major factors.',
        vibeAndHighlights: 'Residential district in Yangon near Shwedagon Pagoda and embassies. Active government Do Not Travel advisories apply nationwide.',
        bestFor: 'Reference only — check active government Do Not Travel advisories before any trip.',
      },
      {
        name: 'Dekkhinathiri (Hotel & Diplomatic Zone)',
        city: 'Naypyidaw',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 380,
        avgRent2BedUSD: 640,
        safetyRating: 54,
        walkabilityScore: 42,
        transitAccess: 'Private car required across wide, low-density administrative boulevards (distinct from Yangon).',
        vibeAndHighlights: 'Purpose-built administrative capital with wide highways, government ministries, and low population density; very limited expat services.',
        bestFor: 'Reference only — check active government Do Not Travel advisories before any trip.',
      },
    ],
  },

  mexico: {
    marketTrends: {
      marketVelocity: 'Hot Demand / Rapid Turnaround',
      yearOverYearRentChange: '+4.8% YoY',
      inventoryAvailability: 'Moderate (30-45 days)',
      keyNomadOrTourismPressure:
        'Mexico City (Roma/Condesa) and Riviera Maya have seen significant rental appreciation, but colonial highland hubs (Merida, Querétaro, Oaxaca, Puebla) offer stable, affordable pricing.',
      outlookSummary:
        'Retirees love Mexico’s colonial courtyard homes, spacious garden villas, and warm climates, with rents running 50% to 70% cheaper than the US or Canada.',
    },
    brokerAndFees: {
      whoPaysBrokerFee: 'Landlord Strictly (0% for Tenant)',
      typicalBrokerCommission: 'Landlord pays the broker commission (usually 1 month rent). Tenants pay $0 in real estate agency fees.',
      securityDepositRequirement: 'Standard is 1 month rent security deposit (depósito en garantía) plus the first month’s rent.',
      guarantorRequirements:
        'Mexican landlords often ask for an Aval or Fiador (a local property owner who co-signs). Expats without an Aval use a Póliza Jurídica (legal rental insurance policy costing $150–$300, usually split or paid by tenant), which conducts a background check on foreign income.',
      utilityRegistrationProcess:
        'Utilities (CFE electricity, Telmex Infinitum fiber) usually remain in the landlord’s name; you simply pay the bimonthly CFE receipt at any OXXO convenience store or via the CFE Contigo mobile app.',
      keyListingPortals: [
        { name: 'Inmuebles24.com', domainUrl: 'inmuebles24.com', description: 'Mexico’s premier real estate portal with verified landlord contacts.', expatFriendly: true },
        { name: 'Vivanuncios', domainUrl: 'vivanuncios.com.mx', description: 'Wide national coverage including small retirement beach towns.', expatFriendly: false },
        { name: 'Propiedades.com', domainUrl: 'propiedades.com', description: 'Clean interface with neighborhood safety and amenity metrics.', expatFriendly: true },
        { name: 'Local Expat Facebook Groups', domainUrl: 'facebook.com', description: 'In towns like Lake Chapala, San Miguel, and Merida, private landlords list directly in expat community groups.', expatFriendly: true },
      ],
    },
    legalRules: {
      standardLeaseDuration: '1-year contracts (Contrato de Arrendamiento) are standard.',
      earlyTerminationNotice: 'Notice period is typically 30 to 60 days, with forfeiture of deposit or 1 month penalty if breaking early without mutual agreement.',
      tenantProtectionsAndRentCaps: 'Civil codes vary by state (e.g. CDMX caps rent increases to 10% maximum per year), protecting against runaway spikes.',
      evictionRegulations: 'Formal judicial process; landlords cannot shut off utilities or enter property without court order.',
      registrationRequirement: 'Landlords are legally supposed to provide official tax receipts (CFDI / Factura). If you need to prove local address for bank accounts, ask for a CFE electric bill (*Comprobante de Domicilio*).',
      inventoryAndDepositReturn: 'Detailed photographic inventory (*Inventario de Entrega*). Deposit must be returned within 30 to 45 days after verifying final CFE electricity bill.',
    },
    safeExpatNeighborhoods: [
      {
        name: 'Polanco & Lomas de Chapultepec',
        city: 'Mexico City',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 1600,
        avgRent2BedUSD: 2500,
        safetyRating: 97,
        walkabilityScore: 95,
        transitAccess: 'Polanco & Auditorio Metro, ecobici bike stations.',
        vibeAndHighlights: 'The premier diplomatic and residential district of Latin America. Tree-shaded avenues, Chapultepec Forest park access, top private hospitals (ABC Medical Center), world-class dining on Avenida Presidente Masaryk.',
        bestFor: 'Retirees seeking premier international hospital access, top safety, and luxury surroundings.',
      },
      {
        name: 'Condesa & Roma Norte',
        city: 'Mexico City',
        districtType: 'Hip & Bohemian',
        avgRent1BedUSD: 1100,
        avgRent2BedUSD: 1750,
        safetyRating: 92,
        walkabilityScore: 98,
        transitAccess: 'Chilpancingo, Insurgentes, Metrobus lines, ecobici bike lanes.',
        vibeAndHighlights: 'Art Deco architecture, leafy parks (Parque México & Parque España), vibrant pet-friendly sidewalk cafes, bookstores, and artisan bakeries.',
        bestFor: 'Culturally active retirees who love walking everywhere, cafe culture, and tree-lined parks.',
      },
      {
        name: 'Ajijic & San Antonio Tlayacapan',
        city: 'Lake Chapala (Jalisco)',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 650,
        avgRent2BedUSD: 1050,
        safetyRating: 96,
        walkabilityScore: 88,
        transitAccess: 'Local lakeside buses, easily walkable cobblestone village.',
        vibeAndHighlights: 'Largest North American retirement community in the world. Year-round spring-like climate (75°F / 24°C), majestic lake views, English-language theater, Lake Chapala Society, and dedicated expat clinics.',
        bestFor: 'Retirees wanting effortless English communication, active social clubs, and spring weather.',
      },
      {
        name: 'Centro Histórico & Garcia Gineres',
        city: 'Mérida (Yucatán)',
        districtType: 'Budget Friendly & Authentic',
        avgRent1BedUSD: 580,
        avgRent2BedUSD: 920,
        safetyRating: 98,
        walkabilityScore: 90,
        transitAccess: 'Va-y-Ven modern AC transit buses, Uber/Didi rideshare.',
        vibeAndHighlights: 'Ranked the safest city in Latin America. Restored colonial pastel homes with high ceilings and private courtyard swimming pools, rich Mayan culture, and modern Star Médica private hospital.',
        bestFor: 'Retirees prioritizing peace, safety, warm tropical weather, and spacious colonial architecture.',
      },
    ],
    areasToAvoidOrCaution: [
      {
        districtName: 'Tepito, Doctores (Eastern side), & Iztapalapa',
        city: 'Mexico City',
        riskCategory: 'Violent Crime / Gang Activity',
        severity: 'Avoid Unaccompanied',
        reason: 'Historic black-market trading enclaves with active illicit commerce and armed robbery risks.',
        actionableSafetyAdvice: 'Stick to western and central municipalities like Miguel Hidalgo, Benito Juárez, Coyoacán, and Cuauhtémoc (Roma/Condesa).',
      },
      {
        districtName: 'Peripheral Colonias of Border / Transit Cities',
        city: 'Regional Border Cities',
        riskCategory: 'Violent Crime / Gang Activity',
        severity: 'Strictly Avoid',
        reason: 'Cartel transit routes and industrial outskirts lack municipal security infrastructure.',
        actionableSafetyAdvice: 'Retirees should choose established expat havens (Mérida, Lake Chapala, San Miguel de Allende, Puerto Vallarta, Querétaro, Huatulco).',
      },
    ],
  },

  costa_rica: {
    marketTrends: {
      marketVelocity: 'Balanced & Stable',
      yearOverYearRentChange: '+3.2% YoY',
      inventoryAvailability: 'Moderate (30-45 days)',
      keyNomadOrTourismPressure:
        'Coastal towns (Tamarindo, Santa Teresa, Nosara) have high seasonal holiday pricing; Central Valley towns (Escazú, Santa Ana, Atenas, Grecia) offer stable year-round expat rentals.',
      outlookSummary:
        'Central Valley offers spring-like temperatures without needing air conditioning, saving hundreds per month on electricity bills.',
    },
    brokerAndFees: {
      whoPaysBrokerFee: 'Landlord Strictly (0% for Tenant)',
      typicalBrokerCommission: 'Paid by the landlord (typically 1 month rent). Renter pays no commission.',
      securityDepositRequirement: '1 month rent security deposit (depósito de garantía) plus first month in advance.',
      guarantorRequirements: 'No local guarantor needed; proof of retirement income, pension letter, or bank statements is sufficient.',
      utilityRegistrationProcess: 'Utilities (ICE electricity, AyA water, Kolbi/Liberty fiber) are maintained by the owner. Tenants pay monthly at local banks or Super Compro supermarkets.',
      keyListingPortals: [
        { name: 'Encuentra24 Costa Rica', domainUrl: 'encuentra24.com/costa-rica', description: 'Most popular portal for long-term furnished and unfurnished rentals.', expatFriendly: true },
        { name: 'Craigslist Costa Rica', domainUrl: 'costarica.craigslist.org', description: 'Direct expat-to-expat home rentals in Central Valley and Guanacaste.', expatFriendly: true },
        { name: 'Century 21 & RE/MAX Costa Rica', domainUrl: 'c21costarica.com', description: 'Bilingual agents handling legal lease vetting.', expatFriendly: true },
      ],
    },
    legalRules: {
      standardLeaseDuration: 'By statutory law (Ley de Arrendamientos Urbanos), minimum residential lease is 3 years, but tenant can vacate earlier with proper notice.',
      earlyTerminationNotice: 'Tenant can terminate with 90 days written notice to the landlord without statutory penalty.',
      tenantProtectionsAndRentCaps: 'If rent is in USD, landlord CANNOT raise rent during the 3-year contract term! If in colones, increases are capped to the central bank inflation index.',
      evictionRegulations: 'Eviction requires judicial resolution; landlords cannot unlawfully disconnect electricity or change door locks.',
      registrationRequirement: 'Contracts can be signed before a Public Notary (Notario Público) for extra legal security.',
      inventoryAndDepositReturn: 'Security deposit must be returned within 30 days after deducting confirmed utility arrears or repairs.',
    },
    safeExpatNeighborhoods: [
      {
        name: 'Escazú & Santa Ana',
        city: 'San José (Central Valley)',
        districtType: 'Diplomatic & Luxury',
        avgRent1BedUSD: 850,
        avgRent2BedUSD: 1400,
        safetyRating: 95,
        walkabilityScore: 87,
        transitAccess: 'Highway 27 direct to Pacific coast, local buses, Uber.',
        vibeAndHighlights: 'The premier expat hub known as "The Beverly Hills of Costa Rica." Gated communities with swimming pools, CIMA Hospital (JCI-accredited), Multiplaza mall, and international gourmet grocery stores (Automercado).',
        bestFor: 'Retirees wanting JCI hospital proximity, top medical specialists, and modern gated conveniences.',
      },
      {
        name: 'Atenas & Grecia',
        city: 'Alajuela (Central Valley)',
        districtType: 'Peaceful Residential & Green',
        avgRent1BedUSD: 700,
        avgRent2BedUSD: 1100,
        safetyRating: 97,
        walkabilityScore: 84,
        transitAccess: 'Direct highway buses to San José, 30 min to SJO International Airport.',
        vibeAndHighlights: 'Famous for having "the best climate in the world" (75°F / 24°C year-round). Lush mountain views, coffee plantation breezes, community farmers markets (feria del agricultor), and tight-knit expat community.',
        bestFor: 'Nature lovers wanting mountain views, fresh organic produce, and zero AC/heating bills.',
      },
    ],
    areasToAvoidOrCaution: [
      {
        districtName: 'Los Guido, La Carpio, & Southern San José Center (Night)',
        city: 'San José',
        riskCategory: 'Violent Crime / Gang Activity',
        severity: 'Avoid Unaccompanied',
        reason: 'Marginalized settlements with high poverty and limited policing.',
        actionableSafetyAdvice: 'Live in western suburbs (Escazú, Santa Ana, Rohrmoser, Belén) or highland towns (Atenas, Grecia, San Ramón).',
      },
    ],
  },
};

/**
 * Generates an empirical, comprehensive CountryHousingProfile for any of the 209 countries.
 * If an explicit curated overlay exists, it uses those verified details; otherwise, it dynamically
 * synthesizes an accurate, region-tailored housing profile from the Country's core data metrics.
 */
export function getCountryHousingProfile(country: Country): CountryHousingProfile {
 const value=originalgetCountryHousingProfile(country)
 if(country.id==='switzerland'){

 Object.assign(value.marketTrends,{marketVelocity:'Check listings',yearOverYearRentChange:'Compare dated listings',inventoryAvailability:'Check locally',outlookSummary:'Compare similar floor area, condition, access and included charges.'})
 Object.assign(value.brokerAndFees,{whoPaysBrokerFee:'Check who commissioned the agent',typicalBrokerCommission:'Ask about fees in writing before accepting a service.',securityDepositRequirement:'Check the account holder, deposit terms and payment instructions independently. Photograph defects, record meter readings and keep the signed inventory with the payment receipt.',guarantorRequirements:'Confirm what documents the landlord accepts.'})
 Object.assign(value.legalRules,{standardLeaseDuration:'Check fixed or indefinite terms and the first possible notice date.',earlyTerminationNotice:'Confirm delivery and local notice dates. Check replacement tenant rules before leaving.',tenantProtectionsAndRentCaps:'Ask the tenancy advice office about rent increases and challenge deadlines.',registrationRequirement:'Check the documents the commune accepts as proof of address.'})

 return value
 }
 if(country.id==='austria'){
 Object.assign(value.marketTrends,{marketVelocity:'Check current listings',yearOverYearRentChange:'Compare equivalent leases',inventoryAvailability:'District dependent',outlookSummary:'Compare several listings with the same size, lease term and heating arrangement. Ask whether the quoted amount includes furniture or temporary accommodation charges.'})
 Object.assign(value.brokerAndFees,{whoPaysBrokerFee:'Check who appointed the agent',typicalBrokerCommission:'Ask who placed the first instruction, whether any exception applies and what service the fee covers. Obtain the legal basis and total including tax before signing.',securityDepositRequirement:'Request a written deposit amount, receipt, storage terms and return conditions. Separate advance rent and document existing damage before collecting keys.',guarantorRequirements:'Ask whether pension statements, savings or a guarantor are accepted. There is no verified universal salary multiple for this search.'})
 Object.assign(value.brokerAndFees.keyListingPortals[0],{name:'Compare independent listings',description:'Check the agent’s authority to let the property and confirm the address in person.'})
 Object.assign(value.legalRules,{standardLeaseDuration:'Ask whether the lease is fixed or open-ended. Confirm renewal rights and the earliest lawful exit date.',earlyTerminationNotice:'Confirm the earliest break point, written notice period and acceptable method of delivery.',tenantProtectionsAndRentCaps:'Confirm whether the tenancy law applies in full, in part or outside the relevant rent limits. Check the index and adjustment date.',registrationRequirement:'Obtain the accommodation provider’s signature on the Meldezettel and register your home address within three days of moving in. Residence permission is a separate process.'})
 return value
 }
 const r=six[country.id]
 if(!r)return value
 const b=scenario(country.id)

 value.safeExpatNeighborhoods=value.safeExpatNeighborhoods.map((n,i)=>({...n,avgRent1BedUSD:b.rent+(i%3-1)*100,avgRent2BedUSD:b.rent+200+(i%3-1)*100}))
 value.avgNationalRent2BedCenterUSD=b.rent+200

 return value
}
function originalgetCountryHousingProfile(country: Country): CountryHousingProfile {
  const overlay = COUNTRY_HOUSING_OVERLAYS[country.id] || {};

  const rent1BedCenter = country.costOfLiving.rent1BedCenterUSD || 800;
  const rent1BedOutside = country.costOfLiving.rent1BedOutsideUSD || Math.round(rent1BedCenter * 0.72);
  const rent2BedCenter = country.id==="portugal" ? Math.round(1400*1.0695) : Math.round(rent1BedCenter * 1.55);
  const utilitiesMonthly = country.costOfLiving.utilitiesMonthlyUSD || 120;
  const internetMonthly = Math.min(Math.round(utilitiesMonthly * 0.35), 65);

  // Determine standard regional broker customs
  let whoPaysBroker: BrokerAndFeeStructure['whoPaysBrokerFee'] = 'Landlord Strictly (0% for Tenant)';
  let brokerCommission = 'Typically covered entirely by the landlord (1 month rent or 5% of lease value). Tenants usually pay zero agency fees.';
  let defaultDeposit = '1 to 2 months rent refundable security deposit plus 1 month advance rent.';
  let leaseDuration = '1-year standard lease, automatically renewable.';
  let terminationNotice = '30 to 60 days formal written notice prior to contract renewal or break clause.';

  if (country.region === 'Europe') {
    whoPaysBroker = country.id === 'spain' ? 'Landlord Strictly (0% for Tenant)' : 'Tenant Pays Statutory Capped Fee';
    brokerCommission = 'In many European nations, agency fees are legally regulated or shared. In Southern Europe, landlords frequently pay.';
    leaseDuration = '1 to 3 years renewable residential tenancy agreement.';
    terminationNotice = '60 to 90 days registered written notice.';
  } else if (country.region === 'Southeast Asia' || country.region === 'Asia & Middle East') {
    whoPaysBroker = 'Landlord Strictly (0% for Tenant)';
    brokerCommission = '100% free for renters! Landlords pay agents 1 month rent on a 1-year contract.';
    leaseDuration = '1-year fixed furnished condominium lease.';
    terminationNotice = '30 days written notice before completion of the 12-month lease term.';
  } else if (country.region === 'Americas' || country.region === 'North & Central America' || country.region === 'South America') {
    whoPaysBroker = 'Landlord Strictly (0% for Tenant)';
    brokerCommission = 'Landlords pay real estate agency commissions; tenants pay $0 broker fee.';
    leaseDuration = '1-year residential lease agreement.';
    terminationNotice = '30 to 60 days written notice.';
  }

  // Generate safe expat neighborhoods if not provided in overlay
  const defaultSafeNeighborhoods: NeighborhoodRentalProfile[] = overlay.safeExpatNeighborhoods?.map(item=>({...item})) || [
    {
      name: `${country.capital} Diplomatic & Embassy Quarter`,
      city: country.capital,
      districtType: 'Diplomatic & Luxury',
      avgRent1BedUSD: Math.round(rent1BedCenter * 1.25),
      avgRent2BedUSD: Math.round(rent2BedCenter * 1.25),
      safetyRating: Math.min(country.lifestyle.safetyScore + 10, 98),
      walkabilityScore: 92,
      transitAccess: 'Central metro, rapid transit lines, and official rideshare stands.',
      vibeAndHighlights: `Stately embassies, high-security residential buildings with elevators, manicured public gardens, international groceries, and private expat medical clinics in ${country.capital}.`,
      bestFor: 'Retirees prioritizing 24-hour building security, concierge service, and walkability to embassies and clinics.',
    },
    {
      name: `${country.capital} Cultural & Old Town Core`,
      city: country.capital,
      districtType: 'Expat Favorite & Walkable',
      avgRent1BedUSD: rent1BedCenter,
      avgRent2BedUSD: rent2BedCenter,
      safetyRating: Math.min(country.lifestyle.safetyScore + 4, 95),
      walkabilityScore: 96,
      transitAccess: 'Historic tram lines, central pedestrian boulevards, regional bus hubs.',
      vibeAndHighlights: `Cobblestone plazas, artisan bakeries, open-air cafes, historic architecture, and vibrant daily neighborhood markets.`,
      bestFor: 'Culturally active retirees who enjoy daily morning walks, historic architecture, and cafe life.',
    },
    {
      name: country.topCities[0]?.name ? `${country.topCities[0].name} Residential District` : `${country.capital} Green Suburbs`,
      city: country.topCities[0]?.name || country.capital,
      districtType: (country.topCities[0]?.monthlyCostUSD || 1500) < 1200 ? 'Budget Friendly & Authentic' : 'Peaceful Residential & Green',
      avgRent1BedUSD: rent1BedOutside,
      avgRent2BedUSD: Math.round(rent1BedOutside * 1.5),
      safetyRating: Math.min(country.lifestyle.safetyScore + 8, 97),
      walkabilityScore: 86,
      transitAccess: 'Suburban commuter rail and dedicated regional buses.',
      vibeAndHighlights: `Quiet residential streets, larger living areas with balconies or garden courtyards, lower ambient noise, and clean air.`,
      bestFor: 'Retirees seeking larger living spaces, quiet evenings, and lower monthly rental costs.',
    },
    {
      name: country.topCities[1]?.name ? `${country.topCities[1].name} Expat Enclave` : `${country.capital} Modern Riverfront`,
      city: country.topCities[1]?.name || country.capital,
      districtType: 'Expat Favorite & Walkable',
      avgRent1BedUSD: Math.round(rent1BedCenter * 0.9),
      avgRent2BedUSD: Math.round(rent2BedCenter * 0.9),
      safetyRating: Math.min(country.lifestyle.safetyScore + 6, 96),
      walkabilityScore: 89,
      transitAccess: 'Direct highway access, local modern bus network.',
      vibeAndHighlights: `Established community of international retirees, English-speaking social clubs, international restaurants, and private healthcare centers.`,
      bestFor: 'Retirees who value community camaraderie, peer social meetups, and easy expat integration.',
    },
  ];

  // Generate areas to avoid or exercise caution
  const defaultAreasToAvoid: DistrictToAvoidCaution[] = overlay.areasToAvoidOrCaution?.map(item=>({...item})) || [
    {
      districtName: `${country.capital} Central Railway & Intercity Bus Terminal at Night`,
      city: country.capital,
      riskCategory: 'Petty Crime & Pickpocketing',
      severity: 'Exercise Caution at Night',
      reason: 'Dense transit hubs attract opportunistic pickpockets, luggage thieves, and unlicensed street solicitors after midnight.',
      actionableSafetyAdvice: country.id==='montenegro'?'Pre-book a licensed taxi through your host, agree on a fare and share your pickup details with a trusted contact.':'Use pre-booked licensed taxis or verified rideshare apps (Uber, Bolt, Grab) rather than hailing unmarked street cars late at night. Keep bags zipped in front of you.',
    },
    {
      districtName: `${country.capital} Outer Industrial & Unregulated Margins`,
      city: country.capital,
      riskCategory: 'Night-time Vulnerability / Poor Lighting',
      severity: 'Avoid Unaccompanied',
      reason: 'Peripheral industrial zones and informal settlements have minimal street lighting, poor pavement infrastructure, and delayed emergency response times.',
      actionableSafetyAdvice: 'Stick to established residential neighborhoods recommended by local expat associations and vetted real estate brokers.',
    },
  ];

  // Market trends
  const marketTrends: RentalMarketTrends = overlay.marketTrends || {
    marketVelocity: country.costOfLiving.rent1BedCenterUSD > 1200 ? 'Hot Demand / Rapid Turnaround' : 'Balanced & Stable',
    yearOverYearRentChange: country.id==='montenegro'?'Comparable annual series unavailable':country.costOfLiving.rent1BedCenterUSD > 1200 ? '+4.2% YoY' : '+1.9% YoY',
    inventoryAvailability: country.costOfLiving.rent1BedCenterUSD > 1200 ? 'Moderate (30-45 days)' : 'Abundant (> 60 days)',
    keyNomadOrTourismPressure: `Rental demand in ${country.capital} is concentrated in central walkable districts, with seasonal peaks during pleasant weather months (${country.climate.bestMonths}).`,
    outlookSummary: `Steady rental market for long-term expat retirees. Excellent inventory is accessible outside the hyper-central tourist core, saving up to 30–45% on monthly rent.`,
  };

  const reviewed=['greece','colombia','malaysia','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id);
  if(reviewed)Object.assign(marketTrends,{
   marketVelocity:'Compare similar properties by district',inventoryAvailability:'Check current listings',
   yearOverYearRentChange:'Obtain renewal terms in writing',
   keyNomadOrTourismPressure:'Compare annual leases with short stays over the same dates. Check furniture, building charges and utilities.',
   outlookSummary:'Amounts are ReFIREly planning scenarios. Obtain at least three comparable listings and confirm the lease type.'
  });
  // Broker and fees
  const brokerAndFees: BrokerAndFeeStructure = {
    whoPaysBrokerFee: overlay.brokerAndFees?.whoPaysBrokerFee || whoPaysBroker,
    typicalBrokerCommission: overlay.brokerAndFees?.typicalBrokerCommission || brokerCommission,
    securityDepositRequirement: overlay.brokerAndFees?.securityDepositRequirement || defaultDeposit,
    guarantorRequirements:
      overlay.brokerAndFees?.guarantorRequirements ||
      `Foreign retirees are typically asked for proof of pension/passive income (3x rent) and passport. If a local tax guarantor is traditionally requested, offering 2 to 3 months of rent in advance usually waives this requirement.`,
    utilityRegistrationProcess:
      overlay.brokerAndFees?.utilityRegistrationProcess ||
      `Utilities (electricity, water, high-speed fiber internet) are generally billed in local ${country.currency} (${country.currencySymbol}). In apartments/condos, water and building fees are often handled by building management, while electricity is paid monthly via bank app or convenience stores.`,
    keyListingPortals: country.id in fiveEditions ? [] : overlay.brokerAndFees?.keyListingPortals || [
      { name: 'Major National Property Portal', domainUrl: 'Local Real Estate Board', description: 'Primary verified residential rental website used by licensed realtors.', expatFriendly: true },
      { name: 'Expat Community Classifieds', domainUrl: 'Expat Forum & Groups', description: 'Direct landlord listings and lease-takeovers from fellow relocating retirees.', expatFriendly: true },
    ],
  };

  // Legal rules
  const legalRules: RentalContractLegalRules = overlay.legalRules ? {...overlay.legalRules} : {
    standardLeaseDuration: leaseDuration,
    earlyTerminationNotice: terminationNotice,
    tenantProtectionsAndRentCaps: `Tenancy laws protect against arbitrary rent hikes during the contract term. Rent updates are normally tied to official government cost-of-living indexation.`,
    evictionRegulations: `Landlords must follow statutory court or tenancy board procedures. Unilateral lockouts or turning off utilities without court order is illegal.`,
    registrationRequirement: `Important: Ensure your residential lease is formally written and registered or notarized if required by ${country.name} immigration authorities to prove your official address for retirement residency visas.`,
    inventoryAndDepositReturn: `Conduct a joint check-in walk-through with high-resolution photos and meter readings. Security deposit is typically refundable within 14 to 30 days after contract termination minus verified utility bills.`,
  };

  const mustCheckClausesChecklist = [
    `1. Land Registry / Proof of Ownership Check: Verify the person signing the contract is the registered property owner or a legally authorized licensed broker with power of attorney.`,
    `2. Exact Meter Readings at Handover: Document initial readings for electricity, water, and gas on the move-in day with photos attached to the contract addendum to avoid inheriting prior tenant debts.`,
    `3. Formal Move-In Condition Inventory: Take timestamped photos and video of all walls, air conditioning units, appliances, and fixtures before moving your personal belongings in.`,
    `4. Clear Deposit Return Timeline Clause: Ensure the contract explicitly specifies that your security deposit must be refunded within 14 to 30 days of vacating via bank wire.`,
    `5. Early Termination / Diplomatic Exit Clause: Request a clause allowing termination after 6 months with 30–60 days notice in case of medical emergency or visa changes.`,
    country.id==='austria'?'6. Repairs and maintenance. Record who arranges and pays for routine servicing, urgent heating faults, plumbing and structural work. Ask a tenant adviser to check any clause transferring major repairs before signing.':`6. Maintenance Responsibility Threshold: Specify that structural repairs, plumbing leaks, and major AC/heating maintenance are 100% landlord responsibility, with tenant only covering minor consumables (lightbulbs, filters).`,
  ];

  const expatRentingGoldenRules = [
    `• Never wire a deposit or first month’s rent from abroad without having someone physically walk through the apartment or booking a verified initial 2-week stay first.`,
    `• Confirm whether condominium / HOA fees (gastos comunes / condomínio) and building maintenance are included in the advertised rent.`,
    `• In warm climates, test the air conditioning efficiency and verify whether electricity is billed at the standard government municipal rate rather than private markups.`,
    `• Keep a digital PDF copy of your signed lease, landlord’s ID, and registered tax receipt on cloud storage—essential for opening local bank accounts and visa renewals.`,
  ];

  if (['colombia','malaysia','greece','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id)) {
    // The default generator invents district names and transport connections.
    // Retain the planning amounts without implying verified local listings.
    const locations = six[country.id] ? country.topCities.map(x=>x.name) : country.id === 'colombia'
      ? ['Bogotá','Bogotá','Medellín','Manizales and Pereira']
      : ['Athens','Athens','Chania and Rethymno','Glyfada'];
    defaultSafeNeighborhoods.forEach((item,index)=>{
      if(country.id !== 'malaysia') {
        if(six[country.id])item.districtType='Rental planning area' as typeof item.districtType;
        item.city=locations[index] || country.capital;
        item.name=item.city+' · housing scenario '+(index+1);
      }
      item.transitAccess='Check the route to work, medical care and shops from the actual address.';
      item.vibeAndHighlights='Planning allowance only. Compare at least three current offers with the same lease length and furnishing.';
      item.bestFor='Testing a budget before viewing homes. Verify the block and access in person.';
    });
    defaultAreasToAvoid.forEach((item,index)=>{
      item.districtName=index===0?'Arrivals after dark':'Unfamiliar routes';
      item.reason='General planning precaution, not a district crime assessment.';
      item.actionableSafetyAdvice='Check local alerts and return transport before leaving. Share your route with a trusted contact.';
    });
    Object.assign(legalRules,{
      standardLeaseDuration:'Confirm whether this is a residential tenancy or a short stay. Request start and end dates in writing.',
      earlyTerminationNotice:'Check the notice period, delivery method and any penalty with a local adviser.',
      tenantProtectionsAndRentCaps:'Ask which rent adjustment rules apply to the address and tenancy type.',
      evictionRegulations:'If given notice, keep the dated documents and seek local housing advice promptly.',
      registrationRequirement:'Confirm who must register the lease and what proof you should receive.',
      inventoryAndDepositReturn:'Document the inventory and meter readings together. Check whether security is lawful before paying anything.'
    });
    mustCheckClausesChecklist[3]='4. Confirm whether the owner may request security. For any lawful payment, document deductions, receipts and return deadlines.';
    mustCheckClausesChecklist[5]='6. Identify who pays for appliances, structural repairs and routine maintenance. Check that these clauses comply with local law.';
    expatRentingGoldenRules[expatRentingGoldenRules.length-1]='Keep your signed lease and receipts secure. Verify the owner without retaining unnecessary identity documents.';
  }

  return {
    countryId: country.id,
    countryName: country.name,
    capitalCity: country.capital,
    currency: country.currency,
    currencySymbol: country.currencySymbol,
    avgNationalRent1BedCenterUSD: rent1BedCenter,
    avgNationalRent1BedOutsideUSD: rent1BedOutside,
    avgNationalRent2BedCenterUSD: rent2BedCenter,
    avgMonthlyUtilitiesUSD: utilitiesMonthly,
    highSpeedInternetUSD: internetMonthly,
    marketTrends,
    brokerAndFees:reviewed?{...brokerAndFees,whoPaysBrokerFee:'Confirm before signing',
     typicalBrokerCommission:'Get an itemised quote and identify the paying party.',
     securityDepositRequirement:'Check local restrictions, permitted guarantees and return conditions.',
     guarantorRequirements:'Confirm which documents and guarantees the owner accepts.',
     utilityRegistrationProcess:'Record opening meter readings and who is liable for outstanding balances.'}:brokerAndFees,
    legalRules,
    safeExpatNeighborhoods: defaultSafeNeighborhoods,
    areasToAvoidOrCaution: defaultAreasToAvoid,
    mustCheckClausesChecklist,
    expatRentingGoldenRules,
  };
}
