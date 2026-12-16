import { Country } from '../types';

export type ReceptionSentiment =
  | 'Warm & Hospitable'
  | 'Cosmopolitan & Pragmatic'
  | 'Polite & Reserved'
  | 'Mixed (Housing / Tourism Friction)'
  | 'Selective & Tight-Knit';

export type UrbanRuralGap =
  | 'Low (Broadly Similar)'
  | 'Moderate (Cities More Cosmopolitan)'
  | 'High (Stark Contrast Outside Hubs)';

export type CorridorAffinityLevel =
  | 'High Warmth & Diaspora Ties'
  | 'Generally Positive'
  | 'Mixed / Context-Dependent'
  | 'Needs Extra Cultural Navigation';

export interface CorridorReceptionNote {
  corridorLabel: string;
  viewerCountry: string;
  affinityLevel: CorridorAffinityLevel;
  overview: string;
  practicalWatchouts: string[];
  isDomesticMatch?: boolean;
}

export interface CountryExpatReceptionProfile {
  countryId: string;
  countryName: string;
  sentiment: ReceptionSentiment;
  warmthScore: number; // 1-100 social openness index
  urbanRuralGap: UrbanRuralGap;
  headline: string;
  generalAttitude: string;
  whereLocalsAreWelcoming: string[];
  currentFrictionAndSensitivities: string[];
  goodwillTips: string[];
  hasCuratedData: boolean;
}

interface CuratedCorridorSeed {
  affinityLevel: CorridorAffinityLevel;
  overview: string;
  practicalWatchouts: string[];
}

interface CuratedCountryReceptionSeed {
  sentiment: ReceptionSentiment;
  warmthScore: number;
  urbanRuralGap: UrbanRuralGap;
  headline: string;
  generalAttitude: string;
  whereLocalsAreWelcoming: string[];
  currentFrictionAndSensitivities: string[];
  goodwillTips: string[];
  corridors?: Record<string, CuratedCorridorSeed>;
}

type SenderBucket =
  | 'india'
  | 'us_canada'
  | 'uk_ireland'
  | 'australia_nz'
  | 'western_europe'
  | 'east_asia'
  | 'southeast_asia'
  | 'middle_east'
  | 'africa'
  | 'latin_america'
  | 'south_asia_other'
  | 'general';

function detectSenderBucket(countryName: string): SenderBucket {
  const c = countryName.trim().toLowerCase();
  if (!c) return 'general';

  if (c === 'india') return 'india';
  if (
    ['pakistan', 'bangladesh', 'sri lanka', 'nepal', 'bhutan', 'maldives'].some(k =>
      c.includes(k)
    )
  ) {
    return 'south_asia_other';
  }
  if (
    ['united states', 'usa', 'u.s.', 'america', 'canada'].some(k => c.includes(k))
  ) {
    return 'us_canada';
  }
  if (
    ['united kingdom', 'uk', 'britain', 'england', 'scotland', 'wales', 'ireland'].some(
      k => c.includes(k)
    )
  ) {
    return 'uk_ireland';
  }
  if (['australia', 'new zealand'].some(k => c.includes(k))) {
    return 'australia_nz';
  }
  if (
    [
      'germany',
      'france',
      'netherlands',
      'belgium',
      'switzerland',
      'austria',
      'sweden',
      'norway',
      'denmark',
      'finland',
      'portugal',
      'spain',
      'italy',
      'greece',
      'luxembourg',
      'poland',
    ].some(k => c.includes(k))
  ) {
    return 'western_europe';
  }
  if (
    ['japan', 'south korea', 'korea', 'taiwan', 'hong kong', 'china', 'macau'].some(
      k => c.includes(k)
    )
  ) {
    return 'east_asia';
  }
  if (
    [
      'singapore',
      'malaysia',
      'thailand',
      'vietnam',
      'philippines',
      'indonesia',
      'cambodia',
    ].some(k => c.includes(k))
  ) {
    return 'southeast_asia';
  }
  if (
    [
      'united arab emirates',
      'uae',
      'dubai',
      'saudi arabia',
      'qatar',
      'oman',
      'bahrain',
      'kuwait',
      'israel',
      'jordan',
      'turkey',
      'egypt',
      'morocco',
    ].some(k => c.includes(k))
  ) {
    return 'middle_east';
  }
  if (
    [
      'south africa',
      'nigeria',
      'kenya',
      'ghana',
      'ethiopia',
      'tanzania',
      'uganda',
      'mauritius',
      'rwanda',
      'senegal',
    ].some(k => c.includes(k))
  ) {
    return 'africa';
  }
  if (
    [
      'mexico',
      'brazil',
      'argentina',
      'colombia',
      'chile',
      'peru',
      'costa rica',
      'panama',
      'ecuador',
      'uruguay',
    ].some(k => c.includes(k))
  ) {
    return 'latin_america';
  }

  return 'general';
}

const CURATED_RECEPTION_PROFILES: Record<string, CuratedCountryReceptionSeed> = {
  thailand: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 84,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'High everyday politeness, balanced with growing sensitivity to visa misuse and loud enclaves',
    generalAttitude:
      'Thais are widely known for non-confrontational courtesy, warm hospitality toward retirees, and ease around long-term foreign residents in Bangkok, Chiang Mai, Hua Hin, and Phuket. At the same time, polite smiles can mask private frustration when foreigners ignore cultural hierarchy, bargain aggressively, or operate unlicensed businesses.',
    whereLocalsAreWelcoming: [
      'Retirees and polite long-term residents who learn basic Thai greetings and respect Buddhist and family norms are treated very kindly.',
      'Strong everyday physical safety and low street-level confrontation compared with many major Western or Latin American cities.',
    ],
    currentFrictionAndSensitivities: [
      'Localized fatigue in Phuket, Koh Samui, and Chiang Mai toward unruly tourists, "visa-runner" abuse, and foreign nominee businesses competing with Thai SMEs.',
      'Subtle nationality and skin-tone biases exist in hospitality, policing, and apartment rentals—South Asian, African, and Middle Eastern visitors sometimes face stricter document scrutiny than Western or East Asian retirees.',
    ],
    goodwillTips: [
      'Speak softly in disagreements—raising your voice in public causes immediate loss of face (*kreng jai*) and shuts down cooperation.',
      'Support neighborhood Thai shops and street stalls rather than living strictly inside foreign-owned compounds.',
      'Learn polite particles (*khrap* / *kha*) and remove shoes wherever locals leave footwear outside.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Thailand hosts a large, well-established Thai-Indian community in Bangkok and sees massive Indian tourism, creating warm hospitality in upscale resorts and family hubs. However, budget nightlife zones (parts of Pattaya/Phuket) have generated unfair stereotypes around loud group behavior or aggressive bargaining.',
        practicalWatchouts: [
          'Some bars or condo landlords stereotype solo young male travelers; retirees, couples, and families are received far more warmly.',
          'Carry clear return-ticket, hotel/lease, and financial proof at immigration—occasionally inspected more closely on regional flights.',
        ],
      },
      us_canada: {
        affinityLevel: 'Generally Positive',
        overview:
          'North American retirees and remote workers are long-familiar in Chiang Mai, Hua Hin, and Bangkok and generally face very easy landlord and visa reception.',
        practicalWatchouts: [
          'Avoid "white savior" or loud entitlement attitudes in cafes and immigration offices—humility unlocks genuine Thai warmth.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'Generally Positive',
        overview:
          'British and Irish retirees form one of Thailand’s oldest expat cohorts, especially in Hua Hin, Pattaya, and Chiang Mai, with high familiarity among local businesses.',
        practicalWatchouts: [
          'Loutish bar-street behavior by a small minority of tourists draws disdain from middle-class Thais; quiet civic conduct stands out positively.',
        ],
      },
      east_asia: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Japanese, Korean, Taiwanese, and Chinese residents enjoy strong cultural affinity (shared Buddhist/Confucian politeness) and huge infrastructure in Bangkok’s Thonglor/Phrom Phong and Chiang Mai.',
        practicalWatchouts: [
          'Recent backlash in Northern Thailand and Bangkok has targeted illegal foreign-owned nominee businesses rather than ordinary retirees.',
        ],
      },
    },
  },

  portugal: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 76,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Gentle person-to-person kindness, paired with real urban anger over rent inflation',
    generalAttitude:
      'Portuguese people are famously polite, patient with English speakers, and rarely confrontational in daily interactions. However, rapid gentrification, Golden Visa/NHR tax resentment, and record Lisbon/Porto rents have sparked visible political pushback against affluent foreign newcomers.',
    whereLocalsAreWelcoming: [
      'Everyday shopkeepers, neighbors, and clinic staff in mid-sized towns (Coimbra, Braga, Aveiro, Setúbal, Silver Coast) remain genuinely helpful and hospitable.',
      'High social tolerance and legal protections for LGBTQ+ residents, retirees, and multi-generational families.',
    ],
    currentFrictionAndSensitivities: [
      'Active housing-affordability protests ("Casa Para Viver") in Lisbon and Porto express frustration toward short-term rentals and high-earning foreign buyers pricing out local youth.',
      'Documented xenophobia and landlord discrimination occasionally affect Brazilian, South Asian, and African immigrants competing for lower- and mid-tier rentals.',
    ],
    goodwillTips: [
      'Always greet with "Bom dia" before asking questions in English, and make a genuine effort to learn European Portuguese.',
      'Avoid bidding wars above asking rent or exclusively frequenting English-only digital nomad spaces.',
      'Engage in local neighborhood *pastelarias* and civic associations outside tourist districts.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Portugal’s historic Goa connection and growing Indian tech/hospitality presence make Lisbon and Porto fairly familiar with Indian professionals, and everyday interactions are polite. At the same time, recent far-right anti-immigration rhetoric and rental competition have created sporadic prejudice toward South Asian migrants.',
        practicalWatchouts: [
          'Secure longer-term references or work/pension income proof before house-hunting; some private landlords screen out non-EU applicants without local guarantors.',
          'Police and AIMA (immigration) backlogs require patience; keep all NIF, lease, and residency receipts meticulously organized.',
        ],
      },
      us_canada: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Americans and Canadians are individually welcomed as polite neighbors, yet face rising urban pushback as symbols of dollar-driven housing inflation in Lisbon, Cascais, and the Algarve.',
        practicalWatchouts: [
          'Avoid boasting about "how cheap Portugal is" in front of locals—median Portuguese wages are far lower than North American pensions.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Backed by centuries of Anglo-Portuguese alliance and decades of Algarve integration, UK and Irish retirees enjoy deep familiarity, though post-Brexit residency rules require stricter planning.',
        practicalWatchouts: [
          'Venturing beyond expat-heavy Algarve resorts and speaking Portuguese earns immediate appreciation from locals.',
        ],
      },
      latin_america: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Shared language makes Brazilians Portugal’s largest foreign community, offering huge cultural networks, though accent bias and occasional anti-immigrant rhetoric in schools/workplaces have surfaced.',
        practicalWatchouts: [
          'Official credential recognition and rental paperwork can move slowly; connect with established local cultural associations.',
        ],
      },
    },
  },

  spain: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 78,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Warm neighborhood life alongside prominent anti-overtourism protests in hotspot cities',
    generalAttitude:
      'Spanish society is expressive, family-centric, and socially welcoming in neighborhood plazas and tapas bars—especially once you speak conversational Spanish. Yet high-profile protests in Barcelona, Málaga, Mallorca, and the Canary Islands show growing anger at overtourism and Airbnb-driven housing shortages.',
    whereLocalsAreWelcoming: [
      'Long-term residents who learn Spanish, participate in local festivals, and rent standard long-stay apartments integrate easily into neighborhood life.',
      'Secondary cities like Valencia, Seville, Alicante, Zaragoza, and Asturias offer warm daily interaction with less tourist fatigue.',
    ],
    currentFrictionAndSensitivities: [
      'Anti-mass-tourism demonstrations target short-term holiday flats, cruise crowds, and foreign investor speculation—not individual respectful retirees.',
      'Minorities—particularly African, Maghrebi, Roma, and occasionally South Asian residents—report intermittent bias in apartment viewings and late-night club entry.',
    ],
    goodwillTips: [
      'Rent from long-term residential buildings rather than unlicensed tourist apartments, and respect afternoon quiet hours and late dinner culture.',
      'In Catalonia or the Basque Country, learning a couple of local words (Catalan *Bon dia* / Basque *Egun on*) is warmly respected.',
      'Keep evening voice levels conversational in residential courtyards.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Barcelona, Madrid, and coastal hubs host friendly Indian business, tech, and student communities. Direct hostility toward Indians is uncommon, though limited cultural familiarity outside big cities can bring occasional curious staring or rental questioning.',
        practicalWatchouts: [
          'Landlords frequently ask for Spanish bank accounts, NIE numbers, or rental default insurance (*seguro de impago*) from non-EU newcomers.',
        ],
      },
      us_canada: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Locals are sociable toward North Americans in person, though anti-gentrification sentiment in Barcelona, Madrid, and Málaga specifically criticizes remote workers earning US salaries.',
        practicalWatchouts: [
          'Taking Spanish classes early removes the "transient tourist" stigma faster than anything else.',
        ],
      },
      latin_america: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Strong cultural/linguistic ties and fast-track 2-year citizenship eligibility create deep Latin American integration in Madrid and Barcelona, though class/accent micro-biases occasionally appear.',
        practicalWatchouts: [
          'Renting in Madrid requires substantial income multiples or deposits; peer referrals help bypass rigid agencies.',
        ],
      },
    },
  },

  japan: {
    sentiment: 'Polite & Reserved',
    warmthScore: 68,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Extraordinary public courtesy paired with overtourism fatigue and structural barriers',
    generalAttitude:
      'Japan offers unmatched civic safety, cleanliness, and formal politeness (*omotenashi*) toward visitors and law-abiding residents. However, social integration is famously guarded: even decades-long foreigners remain *gaijin* (outsiders), and record tourism since 2024 has led to selective frustration in Kyoto and Tokyo.',
    whereLocalsAreWelcoming: [
      'Service staff, local train commuters, and rural *izakaya* owners are extraordinarily honest, helpful, and protective of lost or polite visitors.',
      'Expats who master Japanese etiquette, trash-sorting schedules, and quiet transit manners earn deep quiet respect.',
    ],
    currentFrictionAndSensitivities: [
      'Rising overtourism backlash in Kyoto (Gion alley bans) and Tokyo (occasional "Japanese-only" or dual-pricing menus) driven by crowding and rule-breaking tourists.',
      'Structural discrimination remains legal in private housing—many landlords still decline foreign tenants without a Japanese guarantor company, and non-East Asian residents report occasional awkwardness or police ID checks.',
    ],
    goodwillTips: [
      'Never talk on trains, eat while walking on crowded sidewalks, or tip at restaurants.',
      'Strictly master your ward’s burnable/plastic/PET garbage sorting schedule—nothing alienates neighbors faster than wrong trash bags.',
      'Use a bilingual relocation agency (*gaijin-friendly* guarantor services) for apartment leases.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Indian IT engineers, traders, and families in Tokyo (especially Edogawa-ku / Nishi-Kasai) enjoy safe, respectful neighborhood integration. Curiosity is usually polite, though occasional ignorance about dietary needs (strict vegetarian/halal labeling) and apartment rejection affects all non-Japanese tenants.',
        practicalWatchouts: [
          'Cooking aromas in small wooden apartments can trigger neighbor complaints unless ventilation fans are used carefully.',
        ],
      },
      us_canada: {
        affinityLevel: 'Generally Positive',
        overview:
          'North Americans are socially familiar and often warmly received in Tokyo, Osaka, and Fukuoka, though deep personal friendships require Japanese language effort.',
        practicalWatchouts: [
          'Loud conversation in quiet cafes or tipping habits are politely frowned upon.',
        ],
      },
      east_asia: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Shared kanji familiarity and etiquette make day-to-day adaptation smoother for Taiwanese, Korean, and Chinese residents, though regional political tensions occasionally surface in online discourse or conservative circles.',
        practicalWatchouts: [
          'Maintaining quiet public etiquette helps avoid being grouped with noisy tour groups.',
        ],
      },
    },
  },

  'south-korea': {
    sentiment: 'Polite & Reserved',
    warmthScore: 66,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Ultra-safe, fast-paced hospitality with noticeable cultural homogeneity and selective entry norms',
    generalAttitude:
      'Seoul and Busan offer high personal safety, fast transit, and genuine generosity once you enter a social or workplace circle. At the same time, South Korea remains largely homogeneous without broad national anti-discrimination legislation, leading to mixed social treatment based on nationality, language, and skin tone.',
    whereLocalsAreWelcoming: [
      'Younger urban Koreans, university neighborhoods (Hongdae/Itaewon/Seongsu), and Jeju residents are curious and friendly toward respectful international residents.',
      'Violent crime against foreigners is rare, and locals routinely go out of their way to return lost wallets or assist with directions.',
    ],
    currentFrictionAndSensitivities: [
      'Certain nightlife venues and restaurants enforce "Koreans only" or age/dress restrictions, particularly impacting South Asian, African, and Southeast Asian visitors.',
      'Strong unspoken social hierarchy (age, language fluency, appearance) can make long-term integration lonely for non-Korean-speaking retirees.',
    ],
    goodwillTips: [
      'Learn Hangul (it takes a weekend) and use basic polite endings (*-yo* / *kamsahamnida*)—locals appreciate the effort.',
      'Use two hands when handing over cards, gifts, or pouring drinks for elders.',
      'Base yourself in international districts (Yongsan, Mapo, Haeundae) while building Korean language skills.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Indian tech professionals, researchers, and students are respected in academic and corporate spheres, yet everyday social experiences can feel mixed—some nightlife spots enforce door bias, and South Asian residents occasionally encounter staring or assumptions outside international hubs.',
        practicalWatchouts: [
          'Rental *jeonse* / *wolse* deposits are large and contracts are strictly in Korean; use an expat-experienced realtor.',
        ],
      },
      us_canada: {
        affinityLevel: 'Generally Positive',
        overview:
          'North Americans and Western expats often receive warm social curiosity and easy hospitality in Seoul and Busan, though long-term friendship circles remain tightly Korean-language centered.',
        practicalWatchouts: [
          'Avoid speaking loudly on subways or ignoring elder seating etiquette.',
        ],
      },
    },
  },

  mexico: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 81,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Deeply generous everyday hospitality alongside vocal anti-gentrification tension in nomad hotspots',
    generalAttitude:
      'Mexicans are famously warm, expressive, and community-oriented—strangers quickly become helpful neighbors if you greet them warmly and speak Spanish. However, rapid USD-priced gentrification in Mexico City (Roma/Condesa), Oaxaca, and coastal resorts has fueled real frustration toward remote workers living in English-only bubbles.',
    whereLocalsAreWelcoming: [
      'Neighborhood markets, family *fondas*, and smaller cities (Mérida, Querétaro, Guanajuato, San Miguel outside peak zones) offer extraordinary interpersonal warmth.',
      'Retirees who respect local traditions and pay fair local wages to domestic helpers are deeply valued.',
    ],
    currentFrictionAndSensitivities: [
      'Growing protests and signage in Mexico City and Oaxaca criticizing remote workers who stay on 180-day tourist permits without paying local taxes while driving up apartment rents.',
      'Unspoken class and colorism dynamics exist across society; overt anti-foreign hostility is usually economic/gentrification-driven rather than personal.',
    ],
    goodwillTips: [
      'Get proper temporary residency (*Residente Temporal*) instead of cycling tourist entries, and learn Spanish genuinely.',
      'Shop at local *tianguis* markets and tip local workers fairly without turning neighborhoods into short-term Airbnbs.',
      'Greet every neighbor with "Buenos días" and respect local family noise/celebration norms.',
    ],
    corridors: {
      us_canada: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Over 1.5 million Americans and Canadians live smoothly in Mexico with massive warmth in Lake Chapala, Mérida, and Baja—yet urban neighborhoods in CDMX and Oaxaca increasingly push back against "gringo pricing" and English-only menus.',
        practicalWatchouts: [
          'Speaking Spanish and negotiating calmly without flexing USD wealth immediately shifts local perception from "gentrifier" to "neighbor".',
        ],
      },
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Indian tech specialists (TCS/Infosys hubs in Guadalajara/CDMX/Querétaro) and travelers are typically greeted with warm curiosity and friendliness; overt racism is rare, though occasional playful nicknames (*paisa* / *amigo*) or unfamiliarity with Indian culture occur.',
        practicalWatchouts: [
          'Strict visa screening can happen at Mexican airports for Indian passports unless holding a valid US/Schengen/UK/Japan/Canada multi-entry visa or Mexican residency.',
        ],
      },
    },
  },

  'costa-rica': {
    sentiment: 'Warm & Hospitable',
    warmthScore: 85,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Genuine "Pura Vida" neighborliness tempered by concern over coastal luxury pricing',
    generalAttitude:
      'Ticos are famously peaceful, courteous, and welcoming toward retirees and eco-minded families. Still, rapid foreign-led real estate escalation in Guanacaste (Tamarindo, Nosara, Santa Teresa) and parts of the Southern Zone has created quiet resentment among locals priced out of their hometowns.',
    whereLocalsAreWelcoming: [
      'The Central Valley (Atenas, Grecia, Escazú, San Ramón) offers relaxed integration where retirees mingle naturally at weekly *ferias* (farmers’ markets).',
      'Stable democracy and peaceful civic culture make day-to-day confrontation rare.',
    ],
    currentFrictionAndSensitivities: [
      'Coastal housing, water-allocation disputes, and dual "gringo pricing" in Guanacaste tourist enclaves.',
      'Bureaucratic patience is tested—rushing officials or complaining loudly about *hora tica* (island/relaxed pace) creates instant social friction.',
    ],
    goodwillTips: [
      'Embrace polite patience (*con mucho gusto*, *pura vida*) and avoid visible displays of frustration in banks or municipal offices.',
      'Hire local tradespeople fairly, learn Spanish, and avoid gated enclaves if you want real community.',
      'Respect wildlife conservation and water-saving norms in dry coastal seasons.',
    ],
    corridors: {
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'North American retirees have settled in Costa Rica for 50+ years and enjoy familiar services and warm neighborly relations—especially in Central Valley towns where lifestyles blend more naturally.',
        practicalWatchouts: [
          'Be transparent and humble when buying land or negotiating repairs; aggressive mainland litigation tactics clash badly with local culture.',
        ],
      },
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Small, well-regarded Indian professional and business community in San José/Heredia; locals are friendly and curious, with very low overt hostility.',
        practicalWatchouts: [
          'Visa requirements can be strict for Indian passports unless holding a valid US/Canadian/Schengen visa; Central Valley cities offer easier vegetarian dining than small beaches.',
        ],
      },
    },
  },

  panama: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 79,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'International crossroads welcoming retirees, though local politics guard protected professions',
    generalAttitude:
      'Because of the Canal and global trade, Panama City feels deeply international and accustomed to foreign capital, retirees (*Jubilado* visa), and multinational residents. Outside Panama City and Boquete/Coronado, rural provinces are traditional and courteous when visitors speak Spanish.',
    whereLocalsAreWelcoming: [
      'Retiree hubs like Boquete, Volcán, and Coronado have long-standing collaborative relationships between Panamanian neighbors and expat volunteers.',
      'Panama City’s banking and medical districts operate smoothly in both English and Spanish.',
    ],
    currentFrictionAndSensitivities: [
      'Strict labor laws reserve dozens of professions (law, medicine, architecture, retail) exclusively for Panamanian citizens to protect local jobs.',
      'Protests over mining, cost of living, or immigration surges (particularly from neighboring Latin American countries) occasionally sharpen anti-migrant rhetoric in local media.',
    ],
    goodwillTips: [
      'Always greet politely ("Buenos días") before launching into transactional requests.',
      'Respect local labor rules—never work locally without proper authorization.',
      'Avoid driving aggressively or talking down to service staff.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Panama hosts one of Central America’s largest and oldest Indian merchant and tech communities (over 15,000+ strong, centered around Colón & Panama City), meaning locals are very accustomed to Indian families, temples, and businesses.',
        practicalWatchouts: [
          'Indian nationals require an authorized tourist visa unless holding a valid used US/UK/Canada/Australia/EU visa—verify consular rules early.',
        ],
      },
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Decades of Canal-zone ties make North Americans feel right at home with USD currency and strong *Pensionado* retiree discounts.',
        practicalWatchouts: [
          'Don’t expect small-town Panamanians outside Boquete/El Cangrejo to speak English; basic Spanish opens doors immediately.',
        ],
      },
    },
  },

  malaysia: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 86,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Multi-ethnic Asian crossroads with easy English warmth and respectful cultural pluralism',
    generalAttitude:
      'Malaysia’s blend of Malay, Chinese, and Indian heritage creates an extraordinarily tolerant, food-loving, English-accessible society. Penang, Kuala Lumpur, and Melaka welcome foreign retirees smoothly under MM2H without the acute "nomad backlash" seen in Southern Europe.',
    whereLocalsAreWelcoming: [
      'Wide English proficiency across all generations allows genuine day-to-day conversations with neighbors, doctors, and hawker-stall owners.',
      'Multi-religious holidays, diverse cuisines, and family-oriented neighborhood warmth make adjustment effortless.',
    ],
    currentFrictionAndSensitivities: [
      'Complex domestic ethnic/bumiputera policies and conservative moral rules in northern states (outside KL/Penang) require cultural awareness around dress and alcohol.',
      'Landlord selectivity can occasionally surface in KL rental listings—some private owners express preferences by nationality or race, even though high-end expat condos are open to all.',
    ],
    goodwillTips: [
      'Respect religious modesty in Malay-majority areas and remove shoes before entering homes and mosques/temples.',
      'Use your right hand (or both hands) for paying, eating with hands, or giving items.',
      'Learn a few friendly Malay words (*Terima kasih*, *Apa khabar*)—it warms every room.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'With Malaysian-Indians comprising nearly 7% of the population (Brickfields in KL, Little India in Penang), Indian culture, vegetarian/South & North Indian cuisine, temples, and festivals feel deeply woven into daily life.',
        practicalWatchouts: [
          'Note that some private low/mid-budget KL landlords unfairly stereotype South Asian/African renters—sticking to established expat condos in Mont Kiara, Bangsar, or Penang avoids friction completely.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Commonwealth heritage, driving on the left, familiar legal roots, and strong Penang/KL retiree networks make UK and Irish arrivals feel effortlessly settled.',
        practicalWatchouts: [
          'Respect polite, indirect Asian communication—blunt criticism embarrasses service staff.',
        ],
      },
      australia_nz: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Very popular with Australians for short flights back to Perth/Melbourne and warm, easy-going Penang & KL communities.',
        practicalWatchouts: [
          'Dress modestly away from beaches; Malaysia enforces strict drug laws with zero tolerance.',
        ],
      },
    },
  },

  indonesia: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 82,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Gracious Balinese and Javanese hospitality, tested by unruly visa-abusers in South Bali',
    generalAttitude:
      'Indonesians and Balinese locals are among the warmest, most soft-spoken people in Asia, greeting families and respectful elders with genuine smiles. In Bali (Canggu, Uluwatu, Ubud), however, frustration has surged toward disrespectful tourists, dangerous scooter driving, and foreigners working illegally on tourist visas.',
    whereLocalsAreWelcoming: [
      'Sanur, Ubud outskirts, Yogyakarta, and Lombok retain deeply gracious village warmth toward retirees who respect temple ceremonies and community elders (*banjar*).',
      'Children and older adults receive special affection in Indonesian society.',
    ],
    currentFrictionAndSensitivities: [
      'Active Bali deportation drives and local protests against rude tourists disrespecting sacred temples, reckless traffic behavior, and foreign-run illegal businesses.',
      'Strict modesty, alcohol, and cohabitation sensibilities in non-Bali provinces like Java or Sumatra require careful awareness.',
    ],
    goodwillTips: [
      'Never ride a scooter shirtless, without a helmet, or without an international driving permit—traffic disrespect is Bali’s #1 local irritant.',
      'Dress modestly with a sarong and sash at temples and respect *Nyepi* (Day of Silence) completely.',
      'Hold proper KITAS/Retirement or Golden visas rather than cycling short tourist entries.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Deep historical cultural/Ramayana heritage in Bali and a thriving Indian community in Jakarta (Sunter/Kelapa Gading) and Bali create warm familiarity for Indian retirees and families.',
        practicalWatchouts: [
          'Choose quiet long-term neighborhoods like Sanur or Ubud hills rather than chaotic party lanes in Canggu.',
        ],
      },
      australia_nz: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Australians are Bali’s longest-standing visitors with deep personal ties to Balinese families, though boisterous party behavior in Kuta/Canggu has tired some locals.',
        practicalWatchouts: [
          'Polite, sober, culturally respectful engagement in Sanur or Ubud earns genuine Balinese loyalty.',
        ],
      },
    },
  },

  vietnam: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 83,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Energetic, curious, entrepreneurial warmth with fast-growing expat hubs in Da Nang & HCMC',
    generalAttitude:
      'Vietnamese locals—especially younger urbanites in Ho Chi Minh City, Hanoi, and Da Nang—are industrious, curious, and warmly welcoming toward respectful guests. There is virtually no organized anti-expat hostility; daily friction mostly stems from language barriers, traffic intensity, or rigid visa/landlord paperwork.',
    whereLocalsAreWelcoming: [
      'Da Nang and Hoi An offer an unusually relaxed beach-town welcome where local cafe owners quickly remember your daily order.',
      'Multi-generational Vietnamese respect for elders makes older retirees feel genuinely looked after.',
    ],
    currentFrictionAndSensitivities: [
      'Police residence registration (*tam tru*) is mandatory and must be filed by landlords—some small landlords hesitate to host foreigners simply to avoid extra police paperwork.',
      'Occasional dual pricing at unmarked street markets and strict sensitivity around political commentary or war history.',
    ],
    goodwillTips: [
      'Confirm before signing any lease that the landlord will legally register your passport with local ward police.',
      'Smile, accept polite curiosity about your family/job gracefully, and avoid loud political criticism.',
      'Learn tonal courtesy basics (*Xin chào*, *Cảm ơn*).',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Direct flights from India have sparked vibrant tourism and a growing Indian tech/restaurant community in HCMC, Hanoi, and Da Nang; locals generally perceive Indians positively as peaceful, polite, family-oriented guests.',
        practicalWatchouts: [
          'Check dietary ingredients carefully—fish sauce (*nước mắm*) and pork broth are common in street dishes even when labeled plain.',
        ],
      },
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Despite history, modern Vietnam is remarkably forward-looking and welcoming toward Americans and Canadians, with warm entrepreneurial camaraderie.',
        practicalWatchouts: [
          'Focus on the present; avoid patronizing lecturing about development or politics.',
        ],
      },
    },
  },

  philippines: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 91,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Exceptional English-speaking hospitality and seamless social inclusion across the islands',
    generalAttitude:
      'The Philippines consistently ranks among the friendliest countries in Asia for foreign retirees (*SRRV* holders) due to widespread English fluency, strong hospitality traditions (*malasakit*), and genuine openness to blending expats into local neighborhoods and family circles.',
    whereLocalsAreWelcoming: [
      'High English fluency from Cebu to Dumaguete, Subic Bay, and Makati prevents the isolation common in non-English destinations.',
      'Neighbors naturally invite polite newcomers to local fiestas, church gatherings, and neighborhood meals.',
    ],
    currentFrictionAndSensitivities: [
      'Because foreigners are often assumed wealthy, "foreigner pricing" and occasional transactional relationship expectations require grounded boundaries.',
      'Recent immigration scrutiny has targeted illegal offshore gaming/scam syndicates—ordinary law-abiding retirees are unaffected, though maintaining clean visa extensions matters.',
    ],
    goodwillTips: [
      'Keep interactions humble, warm, and generous without showing off cash or criticizing slow tropical timelines.',
      'Respect elders (*po* / *opo* politeness norms) and keep your word calmly.',
      'Keep modest, clear financial boundaries with extended acquaintances.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Manila, Cebu, and Davao host a well-integrated Indian business and medical-student diaspora (historically called "5-6" lenders in old stereotypes, though modern BPO/tech Indians are respected in Makati/BGC). Everyday life is safe and conversational thanks to shared English.',
        practicalWatchouts: [
          'Note that Indian nationals require prior visa/AJACSSUK eligibility checks—verify Bureau of Immigration entry rules well before flights.',
        ],
      },
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Deep family, diaspora, and historical ties make Americans and Canadians instantly familiar and warmly received in Cebu, Dumaguete, Clark, and Manila.',
        practicalWatchouts: [
          'Avoid "colonial savior" attitudes or condescending tones with service staff (*hiya* / shame culture makes public scolding deeply offensive).',
        ],
      },
    },
  },

  italy: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 77,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Heartfelt village warmth once known, alongside overtourism strain and patchy minority reception',
    generalAttitude:
      'In smaller towns, southern villages (*Mezzogiorno*), and local neighborhood trattorias, Italians can show extraordinary, family-like generosity to foreigners who embrace local food, slower rhythms, and Italian language. Conversely, Venice, Florence, and Rome face acute tourist fatigue, and parts of Italy exhibit blunt social bias toward non-European migrants.',
    whereLocalsAreWelcoming: [
      'Rural regions like Abruzzo, Puglia, Umbria, Calabria, and Sicily actively welcome retirees under the 7% flat-tax regime to revitalize depopulating towns.',
      'Showing sincere curiosity about regional recipes, wine, and dialects melts reserve fast.',
    ],
    currentFrictionAndSensitivities: [
      'Major historic centers impose tourist day-taxes and restrictions against short-term rentals.',
      'Rightward political shifts around irregular migration have coincided with more visible skepticism or racial stereotyping toward Black, Arab, and South Asian residents in larger urban peripheries and housing searches.',
    ],
    goodwillTips: [
      'Always learn basic Italian—outside Rome/Milan/Florence tourism corridors, English fluency drops sharply.',
      'Dress neatly in towns and observe strict dining customs (no cappuccino after noon, slow sit-down meals).',
      'Use trusted local *geometra* and bilingual realtors so bureaucratic contracts don’t catch you off-guard.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Northern Italy (Lombardy, Emilia-Romagna) has a large, respected Indian agricultural and industrial workforce, while Milan/Rome host students and tech professionals. Daily street warmth is good in affluent areas, though non-EU renters face occasional landlord skepticism and sporadic staring in rural towns.',
        practicalWatchouts: [
          'Non-EU residents often need stronger bank guarantees (*fideiussione bancaria*) to secure long-term residential leases.',
        ],
      },
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'North Americans—especially those exploring Italian heritage or 7% small-town tax incentives—enjoy huge romantic goodwill outside overcrowded Venice/Florence selfie spots.',
        practicalWatchouts: [
          'Embrace *piano piano* bureaucratic patience; complaining loudly about Italian pace alienates local clerks.',
        ],
      },
    },
  },

  greece: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 85,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Ancient "Philoxenia" (friend to the stranger) balanced with Golden Visa rent pressures in Athens',
    generalAttitude:
      'Greeks take genuine cultural pride in *philoxenia*—warm, generous hospitality toward guests—and English is widely spoken across Athens, Crete, Rhodes, and Corfu. Only recently has rapid Golden Visa property demand in central Athens (Koukaki/Exarchia) and Santorini/Mykonos sparked local frustration over housing costs.',
    whereLocalsAreWelcoming: [
      'Crete, the Peloponnese, and Thessaloniki offer rich, unhurried neighborly warmth where cafe owners treat regulars like extended family.',
      'Retirees benefit from genuine reverence for older adults and multi-generational family life.',
    ],
    currentFrictionAndSensitivities: [
      'Greece sharply raised Golden Visa thresholds (€400k–€800k) precisely to cool urban rent anger in Athens and Thessaloniki.',
      'Island overtourism in Santorini/Mykonos causes summer crowding stress; political polarization around migration exists mostly near border islands.',
    ],
    goodwillTips: [
      'Learn basic Greek greetings (*Kalimera*, *Efcharisto*)—effort in the Greek alphabet earns big smiles.',
      'Rent in lived-in Athens neighborhoods (Pangrati, Palaio Faliro, Glyfada) or year-round Crete towns rather than seasonal party islands.',
      'Remember never to rush a coffee conversation—Greek social life runs on connection.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Warm shared appreciation for ancient civilizations, plus new India–Greece business/shipping links and direct air routes, foster polite curiosity and friendly tourism reception.',
        practicalWatchouts: [
          'Schengen visa appointments and Greek residency bureaucracy move slowly—start documentation months ahead.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Decades of British presence in Crete, Corfu, and Rhodes mean locals are deeply familiar and affectionate toward UK retirees.',
        practicalWatchouts: [
          'Stay year-round rather than purely seasonal if building deep local friendships.',
        ],
      },
    },
  },

  france: {
    sentiment: 'Polite & Reserved',
    warmthScore: 67,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Warm once formal French etiquette is respected; sharp social debates on integration and secularism',
    generalAttitude:
      'French social etiquette is structured rather than instantly bubbly: saying "Bonjour" before every interaction transforms cold-seeming encounters into gracious ones. Provincial towns (Dordogne, Occitanie, Brittany, Lyon) are far warmer than rushed central Paris, though national debates over immigration, *laïcité*, and housing keep social sensitivities elevated.',
    whereLocalsAreWelcoming: [
      'Countryside communes in southwest France, Provence villages, and mid-sized cities like Toulouse, Bordeaux, and Lyon warmly welcome retirees who join local markets and learn French.',
      'Strong rule-of-law protections and universal healthcare access once enrolled.',
    ],
    currentFrictionAndSensitivities: [
      'Pronounced cultural expectation of linguistic assimilation—expecting locals in small towns to speak English is viewed as discourteous.',
      'Ongoing polarization around immigration, visible religious symbols (*laïcité*), and documented racial/name bias in private apartment rentals and job applications.',
    ],
    goodwillTips: [
      'ALWAYS start every store entry, bus boarding, or question with "Bonjour, Madame/Monsieur"—skipping this is treated as rudeness.',
      'Invest seriously in A2/B1 French lessons before applying for multi-year residency cards.',
      'Provide a thorough *dossier locatif* (income tax returns, bank statements, Visale/garant) to reassure cautious landlords.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'France’s strategic ties with India, Pondicherry heritage, and elite Grande École student/tech corridor create genuine admiration in educated urban circles, yet limited French fluency and strict landlord dossiers can make everyday renting frustrating.',
        practicalWatchouts: [
          'Public adherence to *laïcité* and strong conversational French dramatically elevate day-to-day warmth outside Paris.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Huge historic British retiree presence across Brittany, Normandy, and Nouvelle-Aquitaine makes local *mairies* and villages very familiar with UK residents.',
        practicalWatchouts: [
          'Avoid British-only village bubbles; inviting French neighbors for an *apéro* goes a long way.',
        ],
      },
      us_canada: {
        affinityLevel: 'Generally Positive',
        overview:
          'Americans and Canadians are warmly received in Paris, Nice, Lyon, and the Loire—provided voice volume stays moderate and "Bonjour" etiquette is honored.',
        practicalWatchouts: [
          'French landlords almost always demand 3x rent net income and a French guarantor or bank escrow.',
        ],
      },
    },
  },

  'united-arab-emirates': {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 84,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Hyper-diverse global city-state with strict anti-hate laws and passport-tier social bubbles',
    generalAttitude:
      'With ~88% of residents being expatriates, Dubai and Abu Dhabi make newcomers feel normal from day one—no one stares at foreigners, safety is exceptional, and strict UAE laws penalize racial or religious abuse. Yet daily social life often self-segregates by nationality and income tier.',
    whereLocalsAreWelcoming: [
      'Instant familiarity for nearly every nationality on earth: schools, cuisines, worship spaces, and clinics cater smoothly to diverse communities.',
      'Strong personal safety, reliable infrastructure, and Golden Visa stability for retirees and investors.',
    ],
    currentFrictionAndSensitivities: [
      'Informal salary, dating, and social hierarchies persist along passport and wealth lines, even when legally prohibited.',
      'High transience—many expats stay 2–5 years, making deep lifelong local integration with Emirati families uncommon.',
    ],
    goodwillTips: [
      'Observe local modesty rules in government offices, malls, and Sharjah; never display public intoxication or middle-finger gestures.',
      'Be mindful of strict cybercrime & defamation laws—never vent online about businesses or individuals by name.',
      'Engage across communities via sports clubs, Chamber mixers, and cultural Majlis visits.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Indians are the single largest expatriate community in the UAE (over 3.5 million), deeply integrated across healthcare, real estate, finance, and hospitality—Dubai often feels like a safe, ultra-modern second home.',
        practicalWatchouts: [
          'While lifestyle comfort is massive, blue-collar vs. Golden-Visa white-collar circles differ sharply; housing in Dubai Marina, Downtown, or JVC feels seamless.',
        ],
      },
      uk_ireland: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Deep UK-UAE ties and huge British expat neighborhoods in Dubai (Arabian Ranches, Marina, Palm) make settlement effortless.',
        practicalWatchouts: [
          'Respect zero-tolerance alcohol/public-conduct rules regardless of resort habits.',
        ],
      },
    },
  },

  singapore: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 80,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Orderly, law-protected multicultural meritocracy with unspoken rental/housing sensitivities',
    generalAttitude:
      'Singapore runs on civic harmony, strict anti-racism statutes, and English-language pragmatism across Chinese, Malay, and Indian communities. While daily public life is safe and polite, tight housing costs and white-collar visa quotas have sparked debate around foreign talent (*PMET* competition), and some private landlords quietly screen tenants by race or nationality.',
    whereLocalsAreWelcoming: [
      'English is the common working language; rule-following newcomers integrate effortlessly into hawker centers, parks, and expat clubs.',
      'Strict zero-tolerance enforcement against public harassment or hate speech.',
    ],
    currentFrictionAndSensitivities: [
      'Unregulated private rental ads sometimes subtly discriminate ("no heavy cooking" or nationality preferences), particularly affecting South Asian and PRC tenants.',
      'Periodic public debate over high-earning foreign Employment Pass holders competing for condos and corporate jobs.',
    ],
    goodwillTips: [
      'Embrace Singaporean civic norms—queue cleanly, return trays at hawker centers, and never litter.',
      'Respect multi-ethnic cultural spaces during Deepavali, Hari Raya, and Chinese New Year.',
      'Work with a licensed CEA property agent familiar with international tenant placements.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Tamil is an official national language and Little India / East Coast host vibrant, long-standing Indian-Singaporean heritage. Senior Indian professionals and retirees are respected, yet private condo rentals sometimes show quiet prejudice over cooking smells or CECA white-collar debates.',
        practicalWatchouts: [
          'Offering a clear professional profile, quiet-household references, and a licensed CEA realtor removes nearly all rental friction.',
        ],
      },
      us_canada: {
        affinityLevel: 'Generally Positive',
        overview:
          'American and Canadian executives and retirees settle smoothly into River Valley, Holland Village, and Sentosa with universal English access.',
        practicalWatchouts: [
          'Respect strict local drug, chewing-gum, and public-order statutes without exception.',
        ],
      },
    },
  },

  'united-kingdom': {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 76,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Deeply multicultural urban fabric balanced with renewed political debate over migration levels',
    generalAttitude:
      'London, Manchester, Edinburgh, and Bristol are among Europe’s most culturally integrated, polite, and tolerant cities, where diverse accents and backgrounds are thoroughly everyday. However, housing shortages, NHS waiting-list strain, and polarized post-Brexit politics have sharpened anti-immigration rhetoric in some provincial towns.',
    whereLocalsAreWelcoming: [
      'Everyday British politeness, neighborhood pubs, community volunteering, and strong Equality Act anti-discrimination protections.',
      'Deep, multi-generational diaspora institutions across South Asian, Caribbean, African, East Asian, and European communities.',
    ],
    currentFrictionAndSensitivities: [
      'Cost-of-living and housing debates frequently politicize legal migration; isolated anti-migrant protests have targeted asylum accommodation and occasionally spilled into street hostility.',
      'Understated British communication style ("polite reserve") can feel socially distant until you join local clubs or sports.',
    ],
    goodwillTips: [
      'Master polite British understatement ("sorry", queuing strictly, thanking bus drivers).',
      'Join local walking groups, allotment societies, or pub quizzes to break initial reserve.',
      'Build UK credit history early—landlords routinely require 6–12 months upfront rent if you lack UK payslips.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'With nearly 2 million British Indians across finance, NHS healthcare, and politics, Indian food, festivals, and heritage are mainstream British life. Still, occasional online xenophobia or post-visa policy tightening requires sensible awareness outside multicultural hubs.',
        practicalWatchouts: [
          'Renting without UK credit requires either a UK guarantor or paying 6 months upfront; affluent suburban towns (Surrey, Midlands, North London) offer seamless integration.',
        ],
      },
    },
  },

  'united-states': {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 79,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'High conversational warmth and strong upward integration, alongside stark regional polarization',
    generalAttitude:
      'Everyday Americans are unusually chatty, optimistic, and fast to welcome newcomers in coastal cities, university towns, and multicultural suburbs. At the same time, sharp political polarization, regional debates over immigration/H-1B/border policy, and pockets of overt racial prejudice mean neighborhood selection makes a massive difference.',
    whereLocalsAreWelcoming: [
      'Suburban neighborhoods, university towns (Austin, Raleigh, Ann Arbor, Boston, Seattle, Bay Area), and immigrant-built metros foster rapid friendships.',
      'Cultural curiosity toward international backgrounds and entrepreneurial ambition.',
    ],
    currentFrictionAndSensitivities: [
      'Visible political division around immigration and nationality tropes in social media and select rural/non-metro counties.',
      'Healthcare costs, tipping fatigue, and car-dependent sprawl can isolate retirees who don’t drive or have strong local social networks.',
    ],
    goodwillTips: [
      'Pick walkable, diverse metros or vibrant university towns if social openness and global food matter most.',
      'Reciprocate casual American friendliness ("How are you?") warmly without mistaking small talk for instant deep intimacy.',
      'Understand regional norms around tipping (18–20%), HOA rules, and polite personal space.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Indian Americans are the highest-earning, deeply respected diaspora across tech, medicine, academia, and executive leadership in the US (Bay Area, Dallas, NJ, Seattle, Atlanta). Day-to-day neighborhood respect is high, though recent online anti-H-1B rhetoric and isolated South Asian stereotyping have grown louder online.',
        practicalWatchouts: [
          'Metro suburbs in NJ, Texas, California, and the Research Triangle offer extraordinary Indian grocery, temple, and community support.',
        ],
      },
    },
  },

  canada: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 81,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Traditionally polite multiculturalism now encountering housing-driven immigration backlash',
    generalAttitude:
      'Canada’s multicultural mosaic remains welcoming in civic life, with strong human-rights protections and courteous daily etiquette in Toronto, Vancouver, Montreal, and Ottawa. However, a severe housing affordability crisis since 2023 has noticeably cooled public enthusiasm for high immigration numbers—generating unprecedented online and street-level frustration toward newcomers, especially international students and South Asian cohorts.',
    whereLocalsAreWelcoming: [
      'Strong civic politeness, winter neighborhood solidarity, and deeply established multicultural institutions.',
      'Montreal adds distinct European cafe vibrancy for those willing to learn French.',
    ],
    currentFrictionAndSensitivities: [
      'Noticeable spike in housing- and job-scarcity resentment directed unfairly at recent South Asian immigrants and temporary workers—a real departure from pre-2020 norms.',
      'Harsh winters and high rent/grocery costs can strain newcomer morale in Toronto and Vancouver.',
    ],
    goodwillTips: [
      'In Quebec, making an active effort in French transforms local reception immediately.',
      'Show civic mindfulness—shoveling shared walks, respecting quiet hours, and engaging beyond one’s own diaspora circle helps counter unfair stereotypes.',
      'Establish Canadian credit history and landlord references quickly.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Indians form one of Canada’s largest, most established communities (Brampton, Surrey, Calgary, Ottawa), meaning unmatched cultural familiarity, temples, and food. Yet recent 2024–2026 housing/diplomatic tensions have sparked unusually visible online racism and scapegoating toward Indian newcomers.',
        practicalWatchouts: [
          'Established suburbs and mid-sized cities (Ottawa, Halifax, Calgary) often feel calmer and friendlier day-to-day than strained student-hub rental markets.',
        ],
      },
    },
  },

  australia: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 80,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Laid-back egalitarian mateship in coastal cities, alongside housing-linked migration debate',
    generalAttitude:
      'Melbourne, Sydney, Brisbane, and Perth are relaxed, outdoor-focused, and broadly welcoming, valuing informality and egalitarian humility ("no tall poppies"). Still, acute urban housing shortages have fueled sharper political skepticism toward migration targets, and casual racial banter or rural insularity occasionally surfaces outside inner cities.',
    whereLocalsAreWelcoming: [
      'Sporting clubs, surf-lifesaving groups, neighborhood cafes, and multicultural suburbs integrate newcomers fast.',
      'Strong anti-discrimination workplace protections and high daily safety.',
    ],
    currentFrictionAndSensitivities: [
      'Tight rental competition (<1% vacancy rates in major cities) causes stress and occasional landlord preference for established local rental ledgers.',
      'Occasional "casual racism" or anti-migrant sentiment tied to housing costs—most visible online or in lower-diversity regional towns.',
    ],
    goodwillTips: [
      'Avoid flashing wealth or bragging—Australian "tall poppy syndrome" rewards down-to-earth warmth and self-deprecating humor.',
      'Join weekend community sport, parkrun, or volunteer clubs to turn polite neighbors into lifelong mates.',
      'Bring thorough rental ledger history and proof of funds when applying for flats.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Indian Australians (nearly 1 million strong) share cricket passion, healthcare/IT presence, and massive culinary visibility across Melbourne, Sydney, Perth, and Brisbane. Everyday warmth is strong in major cities, though rental tightness and occasional anti-immigration headlines warrant grounded suburb selection.',
        practicalWatchouts: [
          'Harris Park (Sydney), Glen Waverley / Tarneit (Melbourne), and Canning Vale (Perth) offer immediate community warmth alongside integrated suburban schools.',
        ],
      },
    },
  },

  germany: {
    sentiment: 'Polite & Reserved',
    warmthScore: 69,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Rule-driven fairness and respect in daily life, balanced by bureaucratic distance and regional divides',
    generalAttitude:
      'Germany values reliability, punctuality, privacy, and rule-based fairness over casual small talk—which can initially feel blunt to visitors from warmer cultures. Berlin, Munich, Hamburg, and Frankfurt are cosmopolitan and English-capable, though polarizing debates over immigration and asylum have boosted right-wing sentiment in some eastern and rural areas.',
    whereLocalsAreWelcoming: [
      'Genuine, fiercely loyal friendships once built through neighborhood *Vereine* (sports/hobby clubs).',
      'Strong tenant-rights laws, public transit order, and quiet, clean residential communities.',
    ],
    currentFrictionAndSensitivities: [
      'Rigid German bureaucracy (*Ausländerbehörde* delays) and expectation of German fluency for medical, tax, and municipal offices.',
      'Documented surname/background bias in tight urban apartment searches and heightened anti-immigrant political rhetoric in certain regions.',
    ],
    goodwillTips: [
      'Respect Sunday *Ruhezeit* (strict quiet hours—no vacuuming, drilling, or loud parties on Sundays) and recycling separation.',
      'Be punctual and direct without taking blunt tone personally.',
      'Prepare a clean *SCHUFA* credit file and cover letter for apartment viewings.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Generally Positive',
        overview:
          'Indian engineers, researchers, and medical professionals enjoy strong institutional welcome under Germany’s Opportunity Card & Blue Card talent push; everyday life in Munich, Berlin, Stuttgart, and Frankfurt is safe and respectful.',
        practicalWatchouts: [
          'Learning German to B1 level transforms bureaucratic and landlord trust dramatically.',
        ],
      },
    },
  },

  netherlands: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 78,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Ultra-high English fluency and Dutch directness, tested by housing scarcity and shifting politics',
    generalAttitude:
      'Dutch cities (Amsterdam, Rotterdam, Utrecht, The Hague, Eindhoven) offer nearly universal English fluency, cycling civility, and cosmopolitan tolerance. However, a chronic housing shortage and recent political shifts toward stricter migration rules have created mild public grumbling about English-only expats in Amsterdam and crowded university towns.',
    whereLocalsAreWelcoming: [
      'Direct, honest, agenda-free communication and effortless English accessibility even at hospitals and city halls.',
      'International hubs like Eindhoven and The Hague genuinely appreciate skilled international residents.',
    ],
    currentFrictionAndSensitivities: [
      'Scarcity of affordable housing triggers resentment toward tax breaks (30% ruling scale-backs) and expats buying up city-center apartments.',
      'Dutch directness can initially feel sharp, and long-term Dutch friend circles form slowly without Dutch language effort.',
    ],
    goodwillTips: [
      'Learn Dutch greetings and basic cycling rules (never walk in red bike lanes!).',
      'Respect scheduling—Dutch friends book coffee weeks in advance via calendar rather than spontaneous drop-ins.',
      'Consider vibrant secondary cities (Haarlem, Delft, Eindhoven, Maastricht) outside touristy central Amsterdam.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Large Indian tech and expat presence in Amstelveen, Eindhoven (ASML/High Tech Campus), and Rotterdam, alongside historic Surinamese-Indian (*Hindustani*) cultural roots in The Hague, means warm familiarity with Indian festivals and food.',
        practicalWatchouts: [
          'Private landlords demand 3.5x–4x gross income multiples—relocation agents speed up Amsterdam/Utrecht house-hunting substantially.',
        ],
      },
    },
  },

  colombia: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 84,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Extraordinary interpersonal warmth in neighborhood life alongside El Poblado "expat bubble" pushback',
    generalAttitude:
      'Colombians are remarkably warm, courteous (*a la orden*), and socially open—quick to welcome polite foreigners into coffee conversations and family dinners. Still, parts of Medellín (El Poblado/Laureles) and Cartagena have experienced growing frustration toward "passport bro" dating tourism, USD-priced Airbnbs, and rising local rents.',
    whereLocalsAreWelcoming: [
      'Coffee Axis cities (Pereira, Manizales, Armenia), Bucaramanga, and residential Bogotá offer authentic warmth free from tourist-bubble backlash.',
      'Respectful, well-dressed retirees who speak Spanish are welcomed warmly across generational lines.',
    ],
    currentFrictionAndSensitivities: [
      'Vocal local backlash in Medellín against sex-tourism optics, short-term party Airbnbs, and rising cost of living.',
      'Heightened vigilance required against street theft ("no dar papaya") and dating-app scams.',
    ],
    goodwillTips: [
      'Greet everyone warmly (*Buenos días*, *con permiso*) and speak Spanish respectfully.',
      'Dress neatly—Colombians value tidy, well-groomed presentation even casually.',
      'Avoid exploitative nightlife scenes and support local neighborhood businesses.',
    ],
    corridors: {
      us_canada: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'While most Colombians greet respectful Americans and Canadians kindly, El Poblado has developed real skepticism toward loud remote workers and dating tourists.',
        practicalWatchouts: [
          'Settling in Laureles, Envigado, Bogotá (Chapinero/Usaquén), or the Coffee Axis while learning Spanish completely transforms reception.',
        ],
      },
    },
  },

  georgia: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 82,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Legendary Caucasian hospitality ("Guests are a gift from God") alongside post-2022 rent sensitivity',
    generalAttitude:
      'Georgian culture treats hospitality as sacred—expect wine, homemade dishes, and warm generosity in Tbilisi, Kakheti, and Batumi. At the same time, rapid post-2022 inflows of Russian, Ukrainian, and Middle Eastern/South Asian newcomers inflated Tbilisi/Batumi rents and created occasional airport-entry scrutiny and political sensitivity.',
    whereLocalsAreWelcoming: [
      'Neighborhood *supra* hospitality, low violent crime, and genuine pride when visitors show appreciation for Georgian wine, polyphonic music, and history.',
      'Extremely business- and freelancer-friendly tax environment (1% Small Business status).',
    ],
    currentFrictionAndSensitivities: [
      'Border officers have increasingly scrutinized or denied entry at Tbilisi/Kutaisi airports to certain South Asian, African, and Middle Eastern passport holders despite valid tourist e-visas.',
      'Visible local sensitivity around sudden Russian-language dominance in central Tbilisi cafes and rising apartment rents.',
    ],
    goodwillTips: [
      'Address Georgians in English or Georgian (*Gamarjoba*, *Madloba*)—NEVER assume locals prefer Russian.',
      'If traveling on a visa-restricted passport, carry printed hotel bookings, return flights, insurance, and bank balances for border inspection.',
      'Keep neighborhood relationships warm and personal.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Thousands of Indian medical students study peacefully in Tbilisi and locals enjoy Indian culture, yet Georgia’s border police have become notoriously strict at Tbilisi airport—occasionally turning back genuine Indian tourists/visitors lacking airtight documentation.',
        practicalWatchouts: [
          'Hold a valid US/UK/Schengen visa if possible or carry complete notarized residence/financial/insurance packets; once inside Georgia, day-to-day safety and hospitality are high.',
        ],
      },
    },
  },

  turkey: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 73,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Generous tea-and-neighbor warmth paired with acute local inflation & migration fatigue',
    generalAttitude:
      'Turkish hospitality (*misafirperverlik*) remains warm and family-centered in daily street life, markets, and coastal towns like Antalya, Fethiye, and İzmir. However, severe domestic inflation and massive refugee/expat inflows caused a sharp political shift—restricting residence permits across 1,100+ neighborhoods and hardening attitudes toward certain foreign groups.',
    whereLocalsAreWelcoming: [
      'Aegean cities (İzmir, Bodrum, Çeşme, Fethiye) and Kadıköy in Istanbul remain lively, cosmopolitan, and personally warm to polite retirees.',
      'Shopkeepers and neighbors regularly offer tea (*çay*) and genuine neighborly help.',
    ],
    currentFrictionAndSensitivities: [
      'Strict 20% neighborhood foreign-resident caps ("closed districts") block new ikamet residence permits in popular Istanbul and Antalya quarters.',
      'Elevated anti-migrant sentiment politically—directed mainly toward undocumented Middle Eastern/South Asian entrants, alongside inflation frustration over foreign cash property buyers.',
    ],
    goodwillTips: [
      'Verify a neighborhood is OPEN for foreign *ikamet* residency registration BEFORE signing any lease or buying property.',
      'Learn polite Turkish phrases (*Merhaba*, *Teşekkürler*)—it wins instant goodwill.',
      'Steer clear of sensitive domestic political commentary.',
    ],
    corridors: {
      india: {
        affinityLevel: 'Mixed / Context-Dependent',
        overview:
          'Istanbul and Antalya welcome Indian destination weddings and travelers warmly in hospitality circles, though occasional geopolitical headlines and strict *ikamet* residency rejections require realistic planning.',
        practicalWatchouts: [
          'Always verify open-district maps and e-visa/embassy visa requirements ahead of relocation.',
        ],
      },
    },
  },

  india: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 86,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Deep "Atithi Devo Bhava" hospitality and curiosity, with stark differences by metro vs. rural hub',
    generalAttitude:
      'In tier-1 metros (Bengaluru, Mumbai, Delhi NCR, Hyderabad), Goa, Pondicherry, and Kerala, foreign retirees, OCI holders, and remote workers encounter tremendous English accessibility, intellectual curiosity, and warm personal generosity. Outside major expat pockets, visitors should prepare for intense social curiosity, regional conservatism, and occasional foreigner-pricing.',
    whereLocalsAreWelcoming: [
      'Goa, South Mumbai, Indiranagar (Bengaluru), Fort Kochi, and Rishikesh/Dharamshala offer vibrant global-meets-local communities.',
      'High English fluency across urban professionals, doctors, and service apps.',
    ],
    currentFrictionAndSensitivities: [
      'Regional and neighborhood biases exist: African students/expats sometimes report landlord refusals or stereotyping, while solo female travelers need sharper street-safety awareness outside cosmopolitan districts.',
      'Aggressive tout pricing in heavy tourist zones (Agra/Jaipur/Paharganj) vs. genuine neighborhood warmth in residential colonies.',
    ],
    goodwillTips: [
      'Choose reputable gated residential societies or established expat hubs (Goa, South Delhi, Bandra, Indiranagar, Kochi).',
      'Respect shoe-off rules at homes/temples, modest attire away from beaches, and dietary norms.',
      'Use metered/app transport (Uber/Ola) and trusted local recommendations for services.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'As a domestic or returning NRI/OCI resident in India, cultural fluency is effortless—though settling in a new Indian state still carries familiar inter-state language, housing society, and dietary nuances.',
        practicalWatchouts: [
          'Returning after years abroad? Coastal/tier-1 cities (Goa, Bengaluru, Pune, Kochi) offer the easiest infrastructure transition.',
        ],
      },
      us_canada: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'Americans and Canadians—both diaspora returnees and global nomads—receive warm curiosity and easy English communication in Goa, Bengaluru, Mumbai, and Kerala.',
        practicalWatchouts: [
          'Give your digestive system and pace of adaptation a gentle 2-week buffer when first arriving.',
        ],
      },
    },
  },

  malta: {
    sentiment: 'Cosmopolitan & Pragmatic',
    warmthScore: 79,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'English-speaking Mediterranean island warmth strained mildly by rapid population density',
    generalAttitude:
      'Malta’s dual official status of English makes everyday integration easy for international retirees, particularly in Sliema, St. Julian’s, and Gozo. Still, rapid foreign workforce growth has created mild local grumbling about construction noise, traffic congestion, and rising rents.',
    whereLocalsAreWelcoming: [
      'Gozo and traditional villages offer genuine neighborly warmth and vibrant village *festas*.',
      'Effortless English access across courts, clinics, and supermarkets.',
    ],
    currentFrictionAndSensitivities: [
      'Growing political noise over third-country (non-EU) labor migration and crowded buses/streets.',
      'Tight island rental market with steep summer premiums.',
    ],
    goodwillTips: [
      'Embrace slower island rhythms and visit village *festas* respectfully.',
      'Rent in quieter residential quarters or Gozo rather than party strips in Paceville.',
    ],
  },

  cyprus: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 86,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Easygoing Greek-Cypriot warmth and high English familiarity in Limassol & Paphos',
    generalAttitude:
      'Cyprus offers one of the friendliest, lowest-friction Mediterranean welcomes in Europe, with widespread English, strong family values, and long-established expat communities in Paphos and Limassol. Only Limassol’s ultra-high rents from foreign tech inflows cause mild local affordability concern.',
    whereLocalsAreWelcoming: [
      'Paphos, Larnaca, and Troodos mountain villages remain relaxed, unhurried, and genuinely welcoming to retirees.',
      'Left-hand driving and familiar British-derived legal/banking customs simplify life for Commonwealth arrivals.',
    ],
    currentFrictionAndSensitivities: [
      'Housing price spikes in Limassol tied to wealthy non-EU arrivals.',
      'Observe clear awareness of the UN Buffer Zone / divided Nicosia crossing rules.',
    ],
    goodwillTips: [
      'Learn polite Greek phrases (*Kalimera*, *Efcharisto*) and enjoy slow local meze dining.',
      'Never cross or photograph restricted military buffer zones.',
    ],
  },

  mauritius: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 89,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Peaceful multicultural harmony across Indo-, Franco-, Sino-, and Afro-Mauritian communities',
    generalAttitude:
      'Mauritius stands out globally for genuine multi-ethnic and multi-religious harmony, wide bilingual fluency in English and French, and warm island courtesy toward retirees and digital nomads in Grand Baie, Tamarin, and Moka.',
    whereLocalsAreWelcoming: [
      'Exceptional everyday intercultural ease—Hindus, Christians, Muslims, and Chinese Mauritians coexist seamlessly with mutual public holidays.',
      'Strong rule of law and welcoming Premium Visa / Retired Non-Citizen schemes.',
    ],
    currentFrictionAndSensitivities: [
      'Minor local frustration over coastal beach-access villas priced beyond Mauritian salaries.',
      'Car-reliant coastal roads outside main towns require defensive driving.',
    ],
    goodwillTips: [
      'Greet warmly in French or English (*Bonjour*) and respect sacred temple/mosque/church spaces along the coast.',
      'Support local *marchés* and village artisans beyond luxury resort developments.',
    ],
    corridors: {
      india: {
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview:
          'With nearly 70% of Mauritians tracing Indian heritage, Indian retirees experience extraordinary cultural comfort—familiar festivals, vegetarian dining, languages, and deep bilateral warmth—combined with crisp island tranquility.',
        practicalWatchouts: [
          'Verify whether your budget aligns better with local-market rentals vs. PDS luxury villas required for property ownership.',
        ],
      },
    },
  },

  'sri-lanka': {
    sentiment: 'Warm & Hospitable',
    warmthScore: 88,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Heartfelt island smiles and hospitality, tempered slightly by foreign-run coastal cafe tensions',
    generalAttitude:
      'Sri Lankans in Colombo, Kandy, Galle, and southern surf towns are deeply generous, curious, and hospitable, with strong English fluency in cities. Recently, rapid growth of foreign-owned cafes/villas in Weligama and Ahangama sparked targeted immigration crackdowns on tourists running unregistered businesses.',
    whereLocalsAreWelcoming: [
      'Colombo (Cinnamon Gardens), Galle Fort, and Kandy offer rich tea culture, warm neighborliness, and attentive elder care.',
      'Low interpersonal aggression outside occasional tourist touting.',
    ],
    currentFrictionAndSensitivities: [
      'Resentment in southern surf towns toward select foreign groups operating "locals-excluded" venues or working illegally on tourist visas.',
      'Modest cultural expectations around Buddhist imagery (never pose disrespectfully with Buddha statues or display Buddha tattoos visibly).',
    ],
    goodwillTips: [
      'Dress modestly away from surf beaches and cover Buddha tattoos completely.',
      'Support Sri Lankan-owned guesthouses, tuk-tuks, and restaurants.',
      'Keep valid residence/My Dream Home visa paperwork strictly updated.',
    ],
  },

  uruguay: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 85,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Calm, egalitarian, secular democracy with zero anti-expat backlash and high civic trust',
    generalAttitude:
      'Uruguay offers South America’s calmest, most welcoming civic climate: friendly, unpretentious locals (*mate* in hand), strong LGBTQ+ and legal equality, and straightforward residency without anti-foreigner scapegoating.',
    whereLocalsAreWelcoming: [
      'Montevideo (Pocitos/Punta Carretas), Colonia del Sacramento, and Punta del Este welcome newcomers smoothly.',
      'High institutional stability and quiet neighborhood politeness.',
    ],
    currentFrictionAndSensitivities: [
      'High cost of imported goods and winter heating—not anti-expat hostility—is the main adjustment shock.',
      'Spanish fluency is essential for banks, clinics, and daily life outside Punta del Este.',
    ],
    goodwillTips: [
      'Embrace slower *tranquilo* service pace and invest in Rioplatense Spanish.',
      'Share polite greetings and respect understated egalitarian manners (ostentatious wealth is frowned upon).',
    ],
  },

  ecuador: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 83,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Courteous highland warmth in Cuenca & Vilcabamba, alongside heightened urban security vigilance',
    generalAttitude:
      'In Andean cities like Cuenca, Quito’s north valleys, and Loja, Ecuadorians are notably polite, formal, and warmly welcoming toward retirees (*Jubilado* visa). Recent anti-migrant sentiment has focused narrowly on regional crime waves rather than respectful retirees, though safety vigilance in coastal Guayaquil is critical.',
    whereLocalsAreWelcoming: [
      'Cuenca’s historic center and river valleys boast over a decade of peaceful, integrated retiree-local community life.',
      'Traditional politeness ("Buenos días", formal *usted* greetings) makes neighbors gracious.',
    ],
    currentFrictionAndSensitivities: [
      'Coastal security deterioration (Guayaquil/Esmeraldas) has made locals more protective and cautious around strangers at night.',
      'Occasional dual pricing in markets for non-Spanish speakers.',
    ],
    goodwillTips: [
      'Always greet politely with *Buenos días/tardes* and use formal *usted* with elders.',
      'Stick to calmer highland hubs like Cuenca or Cumbayá and follow local neighborhood safety advice.',
    ],
  },

  ireland: {
    sentiment: 'Mixed (Housing / Tourism Friction)',
    warmthScore: 82,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Legendary Irish warmth ("Céad Míle Fáilte") tested by severe urban housing shortages',
    generalAttitude:
      'Everyday Irish hospitality remains famously witty, conversational, and welcoming in pubs, cafés, and coastal towns across Galway, Cork, and Dublin. At the same time, Europe’s sharpest housing crisis has fueled genuine public stress and occasional anti-migrant protests around accommodation shortages.',
    whereLocalsAreWelcoming: [
      'Easy English conversation, warm humor ("the craic"), and strong community volunteering in towns like Cork, Galway, and Kilkenny.',
      'Strong employment protections and large international tech/pharma workforce in Dublin & Cork.',
    ],
    currentFrictionAndSensitivities: [
      'Severe rental scarcity makes securing an initial lease fiercely competitive for all newcomers without Irish references.',
      'Isolated anti-immigration protests have emerged in working-class areas over housing allocation.',
    ],
    goodwillTips: [
      'Participate warmly in local pub/music culture without bragging or taking gentle Irish teasing seriously.',
      'Explore regional cities (Galway, Limerick, Waterford) where community warmth runs deep.',
    ],
  },

  switzerland: {
    sentiment: 'Polite & Reserved',
    warmthScore: 68,
    urbanRuralGap: 'High (Stark Contrast Outside Hubs)',
    headline: 'Ultra-polite, rule-bound Swiss precision where integration takes patience and local language mastery',
    generalAttitude:
      'Switzerland provides unmatched safety, cleanliness, and predictable institutions across Zurich, Geneva, Basel, and Zug, with ~26% foreign population. Socially, however, Swiss locals value privacy and strict neighborhood etiquette—making friendships slower to form, and naturalization or rural acceptance demanding genuine local integration.',
    whereLocalsAreWelcoming: [
      'International hubs (Geneva, Basel, Zurich, Zug) function seamlessly in English for finance/pharma/UN professionals.',
      'Respectful, law-abiding neighbors are protected by rock-solid privacy and civic fairness.',
    ],
    currentFrictionAndSensitivities: [
      'Strict cultural norms around noise (no flushing/showering late or Sunday lawn mowing in strict buildings) and Swiss German/French fluency expectations.',
      'Occasional subtle skepticism toward non-EU newcomers or "expats who never integrate" in smaller cantons.',
    ],
    goodwillTips: [
      'Introduce yourself politely to immediate neighbors upon moving in and strictly honor building *Hausordnung* quiet rules.',
      'Join local hiking clubs or municipal associations and learn the cantonal language.',
    ],
  },

  croatia: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 80,
    urbanRuralGap: 'Moderate (Cities More Cosmopolitan)',
    headline: 'Safe, relaxed Adriatic hospitality with summer crowding and mild new-labor adjustment',
    generalAttitude:
      'Croatia (Zagreb, Split, Zadar, Istria) is exceptionally safe, clean, and hospitable toward European/Western retirees and digital nomads, with high English fluency among younger generations. Growing reliance on South/Southeast Asian hospitality workers has occasionally revealed minor growing pains in a historically homogeneous society.',
    whereLocalsAreWelcoming: [
      'Istria (Rovinj/Pula) and Zagreb offer calm cafe culture, friendly neighbors, and very low street crime.',
      'Strong welcoming framework for Digital Nomad Residence Permits.',
    ],
    currentFrictionAndSensitivities: [
      'Peak-July/August overtourism in Dubrovnik and Split strains coastal transport and rents.',
      'Occasional stares or isolated prejudice toward visible non-European minorities outside cosmopolitan hubs.',
    ],
    goodwillTips: [
      'Visit or live in shoulder seasons and choose Istria or Zagreb for authentic local friendships.',
      'Learn polite Croatian greetings (*Dobar dan*, *Hvala*).',
    ],
  },

  brazil: {
    sentiment: 'Warm & Hospitable',
    warmthScore: 90,
    urbanRuralGap: 'Low (Broadly Similar)',
    headline: 'Infectious social warmth and multicultural openness where foreigners integrate rapidly',
    generalAttitude:
      'Brazil is one of the world’s most socially open, physically affectionate, and inclusive cultures—foreigners who try even imperfect Portuguese are embraced warmly at beaches, churrascarias, and neighborhood bars in Florianópolis, Rio, Curitiba, and São Paulo.',
    whereLocalsAreWelcoming: [
      'Practically zero anti-foreigner hostility; diverse racial heritage makes visitors of almost any background blend effortlessly.',
      'Florianópolis, Curitiba, and João Pessoa offer strong lifestyle quality with warm neighborhood ties.',
    ],
    currentFrictionAndSensitivities: [
      'English fluency is surprisingly low outside elite business circles—Portuguese is essential.',
      'Property/street theft vigilance and CPF tax-ID bureaucracy are the main practical hurdles rather than social hostility.',
    ],
    goodwillTips: [
      'Obtain a Brazilian CPF early (needed for virtually every purchase/SIM/app) and learn conversational Portuguese.',
      'Follow local street-smart routines regarding phones and jewelry at night.',
    ],
  },
};

function buildRegionalFallbackProfile(country: Country): CountryExpatReceptionProfile {
  const region = country.region.toLowerCase();
  const communitySize = country.lifestyle.expatCommunitySize;
  const english = country.lifestyle.englishProficiency;
  const safety = country.lifestyle.safetyScore;

  let sentiment: ReceptionSentiment = 'Warm & Hospitable';
  let warmthScore = 76;
  let urbanRuralGap: UrbanRuralGap = 'Moderate (Cities More Cosmopolitan)';
  let headline = `Generally welcoming in ${country.topCities[0]?.name || country.capital}, with deeper warmth once local customs are respected`;
  let everydayHospitality: string[] = [];
  let frictionNotes: string[] = [];
  let tips: string[] = [];

  if (region.includes('europe')) {
    if (region.includes('northern') || region.includes('western')) {
      sentiment = 'Polite & Reserved';
      warmthScore = english === 'High' ? 76 : 71;
      headline = `Structured civic politeness in ${country.name}; friendships deepen through clubs and local language`;
      everydayHospitality = [
        `High civic order, reliable rule-of-law protections, and polite everyday courtesy in ${country.topCities[0]?.name || country.capital}.`,
        'Expat and hobby associations provide reliable entry points into local social circles.',
      ];
      frictionNotes = [
        'Tight urban housing supply in major European centers has heightened public sensitivity around foreign remote-worker competition.',
        'Non-European newcomers occasionally encounter stricter private landlord vetting or subtle social reserve until local language proficiency builds.',
      ];
      tips = [
        'Prepare thorough income and bank reference packets before flat-hunting.',
        'Respect neighborhood quiet hours and invest steadily in the local language.',
        'Join local sports, cultural, or volunteer groups to bridge initial social reserve.',
      ];
    } else if (region.includes('southern') || region.includes('mediterranean')) {
      sentiment =
        communitySize === 'Large' ? 'Mixed (Housing / Tourism Friction)' : 'Warm & Hospitable';
      warmthScore = 81;
      headline = `Expressive neighborhood hospitality in ${country.name}, mindful of urban tourism & rent pressures`;
      everydayHospitality = [
        'Warm family-oriented street life, café culture, and genuine appreciation for respectful retirees.',
        `Active international pockets in ${country.topCities[0]?.name || country.capital} ease initial landing.`,
      ];
      frictionNotes = [
        'Popular coastal or historic districts experience periodic frustration over short-term tourist rentals lifting local housing costs.',
        'Bureaucracy moves unhurriedly; visible impatience or ignoring local etiquette creates unnecessary friction.',
      ];
      tips = [
        'Greet neighbors politely in the local language and favor long-term residential leases over tourist flats.',
        'Match the unhurried pace in municipal offices and medical clinics.',
        'Support neighborhood markets and local artisans.',
      ];
    } else {
      sentiment = 'Cosmopolitan & Pragmatic';
      warmthScore = 74;
      urbanRuralGap = 'High (Stark Contrast Outside Hubs)';
      headline = `Growing international openness in ${country.capital}, paired with traditional norms outside cities`;
      everydayHospitality = [
        `Younger urban professionals in ${country.topCities[0]?.name || country.capital} are curious, hospitable, and increasingly English-capable.`,
        'Genuine pride in local cuisine and history creates natural conversation bridges.',
      ];
      frictionNotes = [
        'Historically homogeneous societies outside capital cities may show curious staring or limited familiarity with visible minorities.',
        'Residence permit renewals and banking compliance require clean documentation.',
      ];
      tips = [
        'Base initially in established urban districts with active expat networks.',
        'Learn basic local greetings and avoid controversial regional political debates.',
        'Keep visa, lease registration, and bank documents neatly translated.',
      ];
    }
  } else if (region.includes('asia')) {
    sentiment = 'Warm & Hospitable';
    warmthScore = 81;
    urbanRuralGap = 'Moderate (Cities More Cosmopolitan)';
    headline = `Courteous, elder-respecting hospitality in ${country.name} with clear cultural etiquette expectations`;
    everydayHospitality = [
      'Deep cultural respect for elders and peaceful, family-centered neighborhood life.',
      `${english === 'High' ? 'Strong urban English accessibility' : 'Helpful day-to-day patience'} around international hubs like ${country.topCities[0]?.name || country.capital}.`,
    ];
    frictionNotes = [
      'Social harmony relies on indirect, soft-spoken communication—public confrontation or loud anger alienates locals immediately.',
      'Visa-compliance rules and occasional informal nationality/appearance assumptions exist in rentals or hospitality.',
    ];
    tips = [
      'Speak calmly during disagreements and protect local "face" in public settings.',
      'Dress respectfully at religious sites and follow shoe-removal customs.',
      'Maintain strictly compliant long-stay visas rather than relying on grey-zone border runs.',
    ];
  } else if (region.includes('latin america') || region.includes('south america') || region.includes('central america') || region.includes('caribbean')) {
    sentiment = 'Warm & Hospitable';
    warmthScore = 84;
    headline = `Expressive warmth and family openness in ${country.name}, strongest when Spanish/local manners lead`;
    everydayHospitality = [
      'Generous personal warmth, lively plazas, and sincere friendliness toward polite long-term residents.',
      'Retirees who engage locally rather than staying in closed enclaves build rich community ties.',
    ];
    frictionNotes = [
      'Rapid USD/EUR-priced gentrification in select resort or capital neighborhoods can trigger quiet cost-of-living resentment.',
      `Safety awareness (${safety}/100 index) and avoiding ostentatious wealth displays remain important.`,
    ];
    tips = [
      'Greet every room warmly and build functional local language fluency.',
      'Pay fair local wages, avoid haggling harshly over small amounts, and live modestly.',
      'Take local neighbors’ advice seriously on safe hours and transport.',
    ];
  } else if (region.includes('middle east') || region.includes('north africa')) {
    sentiment = 'Cosmopolitan & Pragmatic';
    warmthScore = 78;
    urbanRuralGap = 'High (Stark Contrast Outside Hubs)';
    headline = `Generous host traditions in ${country.name} alongside clear cultural and modest-conduct norms`;
    everydayHospitality = [
      'Deep traditional respect for hospitality toward guests and strong multi-generational family warmth.',
      `Established international business/retiree hubs around ${country.topCities[0]?.name || country.capital}.`,
    ];
    frictionNotes = [
      'Social and legal expectations around modest dress, alcohol, and public conduct differ substantially from Western nightlife norms.',
      'Informal social/passport hierarchies or strict residency sponsorship rules can shape workplace and rental life.',
    ];
    tips = [
      'Respect local religious customs, dress modestly in residential areas, and learn polite Arabic/local greetings.',
      'Verify long-term residency sponsorship and healthcare rules carefully before committing.',
      'Keep public conduct respectful and understated.',
    ];
  } else if (region.includes('africa')) {
    sentiment = 'Warm & Hospitable';
    warmthScore = 82;
    urbanRuralGap = 'High (Stark Contrast Outside Hubs)';
    headline = `Warm, community-centered welcome in ${country.name}, anchored by expat hubs in ${country.topCities[0]?.name || country.capital}`;
    everydayHospitality = [
      'Strong communal hospitality, conversational warmth, and vibrant cultural expression.',
      `${english === 'High' ? 'Accessible English across urban centers' : 'Patient neighborhood support'} for respectful newcomers.`,
    ];
    frictionNotes = [
      'Foreigners are frequently assumed affluent, leading to occasional "visitor pricing" in informal markets.',
      'Infrastructure reliability and neighborhood security vary sharply—location choice matters deeply.',
    ];
    tips = [
      'Choose reputable, well-serviced residential neighborhoods recommended by long-term residents.',
      'Greet elders warmly before jumping into business or price negotiations.',
      'Build trusted local referrals for drivers, clinics, and property leases.',
    ];
  } else {
    sentiment = 'Cosmopolitan & Pragmatic';
    warmthScore = 80;
    everydayHospitality = [
      `Courteous civic life and active multicultural communities in ${country.topCities[0]?.name || country.capital}.`,
      'Clear statutory protections and straightforward daily etiquette.',
    ];
    frictionNotes = [
      'Urban housing supply pressures and rising cost of living can create lively public debate around newcomer inflows.',
      'Building deep local friendships takes steady participation in clubs or neighborhood volunteering.',
    ];
    tips = [
      'Bring verified financial and rental references when securing housing.',
      'Participate in local community groups rather than staying purely online.',
      'Respect local civic, environmental, and quiet-hour norms.',
    ];
  }

  return {
    countryId: country.id,
    countryName: country.name,
    sentiment,
    warmthScore,
    urbanRuralGap,
    headline,
    generalAttitude: `${country.demographics.socialAtmosphere} Overall, locals in ${country.name} maintain a ${communitySize.toLowerCase()}-scale international presence with ${english.toLowerCase()} English accessibility.`,
    whereLocalsAreWelcoming: everydayHospitality,
    currentFrictionAndSensitivities: frictionNotes,
    goodwillTips: tips,
    hasCuratedData: false,
  };
}

export function getCountryExpatReceptionProfile(
  country: Country
): CountryExpatReceptionProfile {
  const curated = CURATED_RECEPTION_PROFILES[country.id.toLowerCase()];
  if (curated) {
    return {
      countryId: country.id,
      countryName: country.name,
      sentiment: curated.sentiment,
      warmthScore: curated.warmthScore,
      urbanRuralGap: curated.urbanRuralGap,
      headline: curated.headline,
      generalAttitude: curated.generalAttitude,
      whereLocalsAreWelcoming: curated.whereLocalsAreWelcoming,
      currentFrictionAndSensitivities: curated.currentFrictionAndSensitivities,
      goodwillTips: curated.goodwillTips,
      hasCuratedData: true,
    };
  }
  return buildRegionalFallbackProfile(country);
}

export function getCorridorReceptionNote(
  country: Country,
  viewerResidenceCountry: string
): CorridorReceptionNote | null {
  const cleanViewerCountry = viewerResidenceCountry.trim();
  if (!cleanViewerCountry) return null;

  const isSameCountry =
    cleanViewerCountry.toLowerCase() === country.name.toLowerCase() ||
    (cleanViewerCountry.toLowerCase() === 'usa' && country.id === 'united-states') ||
    (cleanViewerCountry.toLowerCase() === 'uk' && country.id === 'united-kingdom') ||
    (cleanViewerCountry.toLowerCase() === 'uae' && country.id === 'united-arab-emirates');

  if (isSameCountry) {
    return {
      corridorLabel: `Your Residence (${cleanViewerCountry})`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'High Warmth & Diaspora Ties',
      isDomesticMatch: true,
      overview: `Your profile currently lists ${cleanViewerCountry} as your country of residence. Viewing this dossier helps you benchmark how international expats, retirees, and foreign nationals experience day-to-day reception and integration here compared with other hubs.`,
      practicalWatchouts: [
        `If you are evaluating a domestic move between cities in ${country.name}, remember regional attitudes often differ noticeably between international metros and rural towns.`,
        `Update your Country of Residence in your Profile anytime if you relocate abroad and want tailored cross-border reception notes.`,
      ],
    };
  }

  const bucket = detectSenderBucket(cleanViewerCountry);
  const curated = CURATED_RECEPTION_PROFILES[country.id.toLowerCase()];
  const curatedMatch = curated?.corridors?.[bucket];

  if (curatedMatch) {
    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: curatedMatch.affinityLevel,
      overview: curatedMatch.overview,
      practicalWatchouts: curatedMatch.practicalWatchouts,
    };
  }

  const region = country.region.toLowerCase();
  const hub = country.topCities[0]?.name || country.capital;

  if (bucket === 'india' || bucket === 'south_asia_other') {
    const isGulfOrSea =
      region.includes('middle east') ||
      region.includes('southeast asia') ||
      ['singapore', 'malaysia', 'mauritius', 'fiji', 'trinidad-and-tobago'].includes(
        country.id
      );

    if (isGulfOrSea) {
      return {
        corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
        viewerCountry: cleanViewerCountry,
        affinityLevel: 'High Warmth & Diaspora Ties',
        overview: `Across ${country.name}, South Asian heritage, commerce, and hospitality are well recognized—making it relatively easy to find familiar groceries, family-friendly neighborhoods, and community connections near ${hub}.`,
        practicalWatchouts: [
          `Some mid-market private landlords can still apply nationality stereotypes; choosing established residential buildings or professional referrals avoids friction.`,
          `Verify visa/entry financial proof carefully when arriving from ${cleanViewerCountry}, as regional immigration officers routinely inspect return tickets and proof of funds.`,
        ],
      };
    }

    if (region.includes('europe') || region.includes('oceania') || region.includes('north america')) {
      return {
        corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
        viewerCountry: cleanViewerCountry,
        affinityLevel: 'Mixed / Context-Dependent',
        overview: `Residents arriving from ${cleanViewerCountry} are generally respected in ${country.name}'s cosmopolitan hubs (${hub}) for professional work ethic, family values, and low crime rates. At the same time, tightened housing markets and broader immigration debates in several Western economies mean visible minorities occasionally run into landlord screening or subtle cultural distance outside diverse metros.`,
        practicalWatchouts: [
          `Prepare strong financial proof, reference letters, and a clean rental cover dossier—non-local credit histories make landlords cautious.`,
          `Multicultural neighborhoods around ${hub} provide warmer day-to-day social ease and reliable vegetarian/specialty food access.`,
        ],
      };
    }

    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'Generally Positive',
      overview: `Visitors and long-stay residents from ${cleanViewerCountry} typically encounter polite curiosity and friendly hospitality in ${country.name}, especially in ${hub}. Direct hostility is uncommon, though unfamiliarity with regional dietary or cultural customs can occur outside major hubs.`,
      practicalWatchouts: [
        `Double-check visa-on-arrival vs. embassy pre-approval requirements for ${cleanViewerCountry} passport/residence holders before booking non-refundable leases.`,
        `Explain strict vegetarian or dietary preferences clearly when dining away from international districts.`,
      ],
    };
  }

  if (bucket === 'us_canada' || bucket === 'uk_ireland' || bucket === 'australia_nz') {
    const highTourismStress =
      region.includes('latin america') ||
      region.includes('southern europe') ||
      ['thailand', 'indonesia', 'mexico', 'portugal', 'spain', 'costa-rica'].includes(
        country.id
      );

    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: highTourismStress ? 'Mixed / Context-Dependent' : 'Generally Positive',
      overview: highTourismStress
        ? `Locals in ${country.name} are warmly accustomed to retirees and remote workers from ${cleanViewerCountry} in ${hub}, with familiar services available. However, rising local rents and "overtourism fatigue" mean locals respect newcomers who learn the local language, live modestly, and avoid acting like temporary tourists.`
        : `Residents from ${cleanViewerCountry} typically enjoy smooth cultural familiarity and straightforward personal hospitality in ${country.name}, particularly in ${hub}'s international districts.`,
      practicalWatchouts: [
        `Avoid comparing local prices aloud in USD/GBP/AUD terms—what feels inexpensive to an overseas pension can represent months of local wages.`,
        `Investing early in basic local phrases quickly separates respectful long-term neighbors from transient visitors.`,
      ],
    };
  }

  if (bucket === 'western_europe') {
    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'Generally Positive',
      overview: `Residents arriving from ${cleanViewerCountry} are generally perceived politely in ${country.name}, with strong institutional familiarity if relocating within Europe or smooth hospitality in global retirement hubs like ${hub}.`,
      practicalWatchouts: [
        `Expect noticeably more flexible timelines and informal communication outside Northern/Western Europe—patience wins cooperation faster than rigid insistence.`,
      ],
    };
  }

  if (bucket === 'africa' || bucket === 'middle_east') {
    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'Mixed / Context-Dependent',
      overview: `In international districts of ${hub}, residents from ${cleanViewerCountry} connect easily with business, student, and diaspora communities. However, honesty matters: outside cosmopolitan hubs, some societies still exhibit uneven immigration scrutiny, staring, or subtle landlord bias toward African or Middle Eastern visitors.`,
      practicalWatchouts: [
        `Carry clear income/sponsorship letters and work with established expat realtors to bypass uninformed private-landlord gatekeeping.`,
        `Connect with local international chambers or diaspora associations in ${hub} for grounded neighborhood recommendations before signing a long lease.`,
      ],
    };
  }

  if (bucket === 'east_asia' || bucket === 'southeast_asia') {
    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'Generally Positive',
      overview: `Residents from ${cleanViewerCountry} generally experience safe, polite reception in ${country.name}, especially in cosmopolitan cities like ${hub} where Asian business, food, and student communities are increasingly visible.`,
      practicalWatchouts: [
        `Outside major hubs, locals may occasionally conflate different East or Southeast Asian nationalities—patience and neighborhood rapport help quickly.`,
        `Verify banking and long-term lease documentation rules early if lacking local tax history.`,
      ],
    };
  }

  if (bucket === 'latin_america') {
    return {
      corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
      viewerCountry: cleanViewerCountry,
      affinityLevel: 'Generally Positive',
      overview: `Warm, expressive cultural style makes residents from ${cleanViewerCountry} adapt naturally in sociable hubs across ${country.name}, with extra affinity in Spanish- or Portuguese-speaking destinations.`,
      practicalWatchouts: [
        `Verify visa sponsorship and bank-account onboarding rules in advance, as compliance checks vary sharply by bilateral treaty.`,
      ],
    };
  }

  return {
    corridorLabel: `Residents from ${cleanViewerCountry} → ${country.name}`,
    viewerCountry: cleanViewerCountry,
    affinityLevel: 'Generally Positive',
    overview: `Residents relocating from ${cleanViewerCountry} to ${country.name} generally experience courteous everyday reception in ${hub}, with integration smoothing out noticeably once local greetings, housing norms, and legal residency requirements are in place.`,
    practicalWatchouts: [
      `Carry clean proof of income, health coverage, and local residence registration—standardized paperwork prevents most landlord and bureaucratic friction.`,
    ],
  };
}
