import fiveEditions from '../data/fiveEditions.json'
import { Country } from '../types';
import { getCountryTravelMobility } from './countryTravelMobility';

export interface VettedSafeNeighborhood {
  city: string;
  neighborhood: string;
  safetyTier: 'Check the address' | 'Top Solo-Female Pick' | 'Very Safe & Walkable' | 'Calm Expat Enclave';
  whyVetted: string;
  transitAndLighting: string;
  eveningCaution: string;
}

export interface RideshareAppGuide {
  appName: string;
  reliability: 'Primary Recommended' | 'Solid Backup' | 'Official Dispatch Only';
  guidance: string;
}

export interface SoloFemaleCountryProfile {
  countryId: string;
  countryName: string;
  soloFemaleSafetyScore: number; // 0-100 calibrated specifically for solo women
  nightWalkabilityScore: number; // 0-100
  nightWalkabilityVerdict:
    | 'Assess each route after dark'
    | 'High Comfort After Dark'
    | 'Safe in Illuminated Central Zones'
    | 'Use App Rides After Dark'
    | 'Daylight & Vetted Hubs Only';
  rideshareReliabilityVerdict:
    | 'Confirm pickup before leaving'
    | 'Excellent (GPS-Tracked Apps Standard)'
    | 'Reliable in Major Hubs'
    | 'Use Hotel / Official Radio Dispatch';
  streetHarassmentLevel: string;
  realityHeadline: string;
  whyGenericScoresMissTheMark: string;
  nightWalkabilityDetail: string;
  rideshareDetail: string;
  rideshareApps: RideshareAppGuide[];
  rideshareSafetyHabits: string[];
  vettedNeighborhoods: VettedSafeNeighborhood[];
  whatToDoAndConscious: string[];
  whatToAvoid: string[];
  culturalDressAndEtiquette: string;
  femaleExpatCommunities: string;
}

interface CuratedSoloFemaleSeed {
  soloFemaleSafetyScore: number;
  nightWalkabilityScore: number;
  nightWalkabilityVerdict: SoloFemaleCountryProfile['nightWalkabilityVerdict'];
  rideshareReliabilityVerdict: SoloFemaleCountryProfile['rideshareReliabilityVerdict'];
  streetHarassmentLevel: string;
  realityHeadline: string;
  whyGenericScoresMissTheMark: string;
  nightWalkabilityDetail: string;
  rideshareDetail: string;
  rideshareApps: RideshareAppGuide[];
  rideshareSafetyHabits: string[];
  vettedNeighborhoods: VettedSafeNeighborhood[];
  whatToDoAndConscious: string[];
  whatToAvoid: string[];
  culturalDressAndEtiquette: string;
  femaleExpatCommunities: string;
}

const CURATED_SOLO_FEMALE_PROFILES: Record<string, CuratedSoloFemaleSeed> = {
  thailand: {
    soloFemaleSafetyScore: 86,
    nightWalkabilityScore: 82,
    nightWalkabilityVerdict: 'Safe in Illuminated Central Zones',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Low in Main Hubs (Higher vigilance near bar strips)',
    realityHeadline: 'Strong daily safety and 24/7 app rides, provided you choose residential BTS/MRT corridors over bar districts',
    whyGenericScoresMissTheMark:
      'Thailand has very low violent street crime, yet solo women experience night life, motorbike taxis, and soi (alley) lighting very differently than couples. Staying along well-lit BTS Skytrain corridors like Thonglor or Ari transforms late-night comfort completely.',
    nightWalkabilityDetail:
      'Main avenues in Bangkok (Sukhumvit, Silom, Ari), Chiang Mai (Nimman), and Hua Hin remain lively and brightly lit past midnight with 7-Eleven stores on almost every block. Deep residential sub-sois can be dark or have stray soi dogs—swap walking for a 2-minute Grab or BTS exit near your building.',
    rideshareDetail:
      'Grab and Bolt work reliably 24/7 across Bangkok, Chiang Mai, Phuket, and Pattaya with GPS tracking and upfront pricing, eliminating taxi meter disputes and solo late-night bargaining.',
    rideshareApps: [
      {
        appName: 'Grab (GrabCar / GrabCar Lady)',
        reliability: 'Primary Recommended',
        guidance: 'Gold standard for solo women: verified driver registration, in-app SOS button, and live trip-share links.',
      },
      {
        appName: 'Bolt',
        reliability: 'Solid Backup',
        guidance: 'Compare the full fare before booking. Check the license plate and keep trip-sharing enabled.',
      },
      {
        appName: 'Street Tuk-Tuks / Unmetered Taxis',
        reliability: 'Official Dispatch Only',
        guidance: 'Avoid hailing unmetered tuk-tuks or parked tourist taxis alone late at night due to fare gouging and unlogged routes.',
      },
    ],
    rideshareSafetyHabits: [
      'Always match the license plate characters and driver photo before entering; sit in the rear passenger seat.',
      'Prefer GrabCar (enclosed 4-door vehicle) over GrabBike late at night or in heavy Bangkok traffic.',
      'Share your live Grab trip link with a trusted friend when returning after 10 PM.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Bangkok',
        neighborhood: 'Thonglor & Phrom Phong (Sukhumvit 39–55)',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Affluent Japanese-expat & residential hub with 24/7 security guards, upscale condos, boutique pilates studios, and lit cafes.',
        transitAndLighting: 'Direct BTS Skytrain stations, bright sidewalks, abundant late-night supermarkets and Grab pickups in under 3 minutes.',
        eveningCaution: 'Very high comfort; choose a condo within 400m of the BTS or inside a staffed soi.',
      },
      {
        city: 'Bangkok',
        neighborhood: 'Ari (Phahonyothin 7)',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Calm, leafy neighborhood beloved by solo female nomads and creatives, completely detached from red-light nightlife corridors.',
        transitAndLighting: 'BTS Ari walkability, specialty coffee shops open till evening, respectful local office crowd.',
        eveningCaution: 'Minor side-lanes quiet down after 10 PM—stick to Soi Ari 1–5.',
      },
      {
        city: 'Chiang Mai',
        neighborhood: 'Nimmanhaemin (Nimman) & Santitham Edge',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Dense solo female nomad and retiree presence, bright pedestrian streets, Maya Mall hub, and active women’s wellness circles.',
        transitAndLighting: 'Well-lit cafes and coworking hubs; Grab cars arrive quickly at almost any hour.',
        eveningCaution: 'Watch out for uneven sidewalks and quiet Old City moat corners after midnight.',
      },
      {
        city: 'Phuket / Islands',
        neighborhood: 'Bang Tao (Cherngtalay) & Rawai Family Zones',
        safetyTier: 'Calm Expat Enclave',
        whyVetted: 'Villa & residential family hubs with strong resort-style security—far calmer than Patong’s party strip.',
        transitAndLighting: 'Requires Grab/Bolt or personal car after dark as beach roads lack continuous streetlamps.',
        eveningCaution: 'Avoid dark beachfront stretches alone after midnight.',
      },
    ],
    whatToDoAndConscious: [
      'Book condos with 24-hour keycard elevator access and staffed lobby security.',
      'Be conscious of temple modesty (cover shoulders and knees) and keep a light scarf handy in your tote.',
      'Keep Baht cash separated between a small day wallet and your accommodation safe; carry a copy of your passport.',
      'Join "Bangkok Expats Women" or "Chiang Mai Nomad Girls" groups for vetted female doctors and apartment leads.',
    ],
    whatToAvoid: [
      'Avoid walking alone down unlit sub-sois late at night (both for personal safety and territorial street dogs).',
      'Avoid leaving drinks unattended in Khao San Road, Nana, Bangla Road (Phuket), or Walking Street party venues.',
      'Avoid riding pillion on unfamiliar motorbike taxis late at night when enclosed GrabCar rides cost $2–$5.',
      'Avoid letting unfamiliar street touts lead you into unlicensed gem shops or "closed temple" detours.',
    ],
    culturalDressAndEtiquette: 'Casual resort wear at beaches; neat smart-casual in Bangkok malls and offices. Cover shoulders/knees at temples and remain calm and soft-spoken.',
    femaleExpatCommunities: 'Bangkok Expat Women, Chiang Mai Ladies Network, Girl Gone International (GGI) Bangkok & Phuket.',
  },

  portugal: {
    soloFemaleSafetyScore: 93,
    nightWalkabilityScore: 90,
    nightWalkabilityVerdict: 'Assess each route after dark',
    rideshareReliabilityVerdict: 'Confirm pickup before leaving',
    streetHarassmentLevel: 'No comparable local rate verified',
    realityHeadline: 'Plan the last part of your journey before a night out',
    whyGenericScoresMissTheMark:
      'Scores reflect editorial judgement. UK FCDO highlights street crime at busy bus and tram stops and the risk of drink spiking. Neighbourhood scores do not predict individual safety.',
    nightWalkabilityDetail:
      'Walk unfamiliar routes in daylight first. Check lighting, steep streets and the last train. Arrange a return ride when stops are isolated.',
    rideshareDetail:
      'Check the live fare, match the driver and registration and share the trip with someone you trust.',
    rideshareApps: [
      {
        appName: 'Bolt',
        reliability: 'Primary Recommended',
        guidance: 'Compare pickup times and fares in the app. Match the vehicle, plate and driver before getting in.',
      },
      {
        appName: 'Uber',
        reliability: 'Primary Recommended',
        guidance: 'Consistent GPS trip sharing and English support across major cities and coastal towns.',
      },
      {
        appName: 'Official White/Cream Radio Taxis',
        reliability: 'Solid Backup',
        guidance: 'Safe from airport official queues; insist on the meter running rather than flat quotes.',
      },
    ],
    rideshareSafetyHabits: [
      'Check the TVDE dashboard license sticker and app plate before getting in.',
      'Wait inside bright restaurants or hotel lobbies in Bairro Alto/Pink Street while your Bolt pulls up.',
      'Pack flat rubber-soled shoes—wet Portuguese limestone cobblestones cause far more injuries than crime.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Lisbon',
        neighborhood: 'Príncipe Real & Estrela',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Leafy, dignified residential quarters filled with boutique cafes, gardens, embassies, and strong evening foot-traffic comfort.',
        transitAndLighting: 'Well-lit avenues, quick access to Rato Metro and safe late-night Bolt pickups.',
        eveningCaution: 'Steep climbs back from Baixa—take Bolt uphill late at night.',
      },
      {
        city: 'Lisbon Coast',
        neighborhood: 'Cascais Historic Center',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Resort-safe coastal walkability, mature solo retiree community, bright oceanfront promenade until late evening.',
        transitAndLighting: '40-min Cascais train to Cais do Sodré; quiet residential streets feel exceptionally serene.',
        eveningCaution: 'Watch belongings on crowded beach trains on summer weekends.',
      },
      {
        city: 'Porto',
        neighborhood: 'Foz do Douro & Cedofeita',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Oceanfront calm in Foz or creative artsy walkability in Cedofeita with minimal aggressive street touting.',
        transitAndLighting: 'Well-lit waterfront paths and dependable Bolt availability.',
        eveningCaution: 'Side alleys around São Bento station quiet down sharply late on weekdays.',
      },
      {
        city: 'Algarve',
        neighborhood: 'Tavira Old Quarter & Lagos Historic Center',
        safetyTier: 'Calm Expat Enclave',
        whyVetted: 'Friendly neighborly towns with lively plaza dining and large established female retiree groups.',
        transitAndLighting: 'Compact walkable cores; minimal nightlife aggression outside summer Albufeira Strip.',
        eveningCaution: 'Skip Albufeira party strips if seeking quiet residential serenity.',
      },
    ],
    whatToDoAndConscious: [
      'Choose residential districts like Príncipe Real, Estrela, or Cascais over loud party streets in Bairro Alto.',
      'Keep crossbody bags zipped forward on Lisbon Tram 28, Santa Justa, and Rossio/Martim Moniz transit hubs.',
      'Call 112 for immediate danger. State your location and ask for your preferred language.',
      'Treat community recommendations as leads. Verify clinicians and landlords independently.',
    ],
    whatToAvoid: [
      'Avoid poorly lit back alleys around Martim Moniz / Intendente late at night when alone.',
      'Avoid leaving phones or handbags hanging off outdoor café chairs in central tourist squares.',
      'Avoid walking in heels or smooth-soled shoes on damp *calçada* cobblestones.',
    ],
    culturalDressAndEtiquette: 'Relaxed European smart-casual; coastal resort wear on beaches only. Greet shopkeepers with "Bom dia" / "Boa tarde".',
    femaleExpatCommunities: 'Girl Gone International (GGI) Lisbon & Porto, Portugal Expat Women, Algarve Ladies Network.',
  },

  spain: {
    soloFemaleSafetyScore: 89,
    nightWalkabilityScore: 88,
    nightWalkabilityVerdict: 'High Comfort After Dark',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Low to Occasional (Mainly late-night bar zones)',
    realityHeadline: 'Late-evening Spanish plaza life keeps streets lively until midnight, making solo walking feel natural',
    whyGenericScoresMissTheMark:
      'Spain’s 9 PM–midnight dinner culture means families and women of all ages fill brightly lit streets late into the night—though tourist pickpocketing in Barcelona and occasional verbal *piropos* vary noticeably by neighborhood.',
    nightWalkabilityDetail:
      'Eixample, Gràcia, Chamberí, Retiro, and Valencia’s Ruzafa buzz with families dining outdoors at 10–11 PM, creating natural "eyes on the street" safety for solo women.',
    rideshareDetail:
      'Cabify, Uber, and FreeNow official licensed taxis are widespread, regulated, and very dependable in all major Spanish cities.',
    rideshareApps: [
      {
        appName: 'Cabify',
        reliability: 'Primary Recommended',
        guidance: 'Spanish-born app with strict driver vetting, water/quiet-ride preferences, and crisp city coverage.',
      },
      {
        appName: 'FreeNow / Official Radio Taxi',
        reliability: 'Primary Recommended',
        guidance: 'Connects directly to regulated city white taxis with upfront estimate and metered protection.',
      },
      {
        appName: 'Uber',
        reliability: 'Solid Backup',
        guidance: 'Great coverage in Madrid, Málaga, Valencia, and Barcelona VTC zones.',
      },
    ],
    rideshareSafetyHabits: [
      'Use Cabify or FreeNow when returning past 1 AM from flamenco venues or El Raval/Chueca edges.',
      'Keep bags tucked securely against you—bag snatching on Barcelona terraces is far more common than physical assault.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Madrid',
        neighborhood: 'Chamberí & Retiro (Ibiza)',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Refined local residential neighborhoods with tree-lined plazas, tapas bars full of families, and zero rowdy hostel tourism.',
        transitAndLighting: 'Excellent Metro coverage and bright wide avenues well past midnight.',
        eveningCaution: 'Minimal; just watch purses near Sol/Gran Vía metro crowds.',
      },
      {
        city: 'Barcelona',
        neighborhood: 'Eixample (Dreta/Esquerra) & Vila de Gràcia',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Wide illuminated grid streets (Eixample) and village-like bohemian squares (Gràcia) with far fewer pickpockets than El Raval.',
        transitAndLighting: 'Continuous cafes, 24h pharmacies, and swift Cabify access.',
        eveningCaution: 'Avoid cutting through narrow El Raval or lower Gothic lanes alone after 11 PM.',
      },
      {
        city: 'Valencia',
        neighborhood: 'Ruzafa & El Carmen North / Ensanche',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Flat bikeable avenues, sunny café terraces, and warm international women’s community.',
        transitAndLighting: 'Very comfortable evening walkability around Turia park edges.',
        eveningCaution: 'Stick to lit main paths along the dry Turia riverbed park late at night.',
      },
    ],
    whatToDoAndConscious: [
      'Embrace solo tapas-bar counter dining (*en la barra*)—it is brisk, safe, and natural in Spain.',
      'Store a backup ATM card separately in your apartment if visiting crowded Las Ramblas or Madrid Metro hubs.',
      'Know the SATE (Tourist Attention Service) police desks in Madrid/Barcelona where English officers take reports.',
    ],
    whatToAvoid: [
      'Avoid setting your phone on outdoor cafe table edges or hanging purses on chair backs in Barcelona.',
      'Avoid unlit side streets of El Raval (Barcelona) or Lavapiés corners alone very late at night.',
      'Avoid unregulated street club promoters offering "free shots".',
    ],
    culturalDressAndEtiquette: 'Polished casual Mediterranean style; modest shoulder cover only in historic cathedrals.',
    femaleExpatCommunities: 'Barcelona Expat Women, Madrid International Women, Valencia Ladies Meetup.',
  },

  japan: {
    soloFemaleSafetyScore: 96,
    nightWalkabilityScore: 96,
    nightWalkabilityVerdict: 'High Comfort After Dark',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Very Rare (Rush-hour train groper vigilance advised)',
    realityHeadline: 'World-leading late-night street safety for solo women, with dedicated women-only train cars at rush hour',
    whyGenericScoresMissTheMark:
      'Japan is unmatched for walking alone at midnight without fear of mugging or street harassment—yet solo women still need clear awareness around crowded commuter *chikan* (groping) on peak trains and late-night bar strips like Kabukicho/Roppongi.',
    nightWalkabilityDetail:
      'Tokyo, Kyoto, Osaka, and Fukuoka boast bright streetlighting, 24-hour *konbini* convenience stores on every corner, and safe pedestrian culture even after the last midnight trains.',
    rideshareDetail:
      'GO Taxi and Uber summon immaculate, white-gloved licensed taxis directly to your pin; street-hailed cabs are equally regulated and honest.',
    rideshareApps: [
      {
        appName: 'GO (Taxi App)',
        reliability: 'Primary Recommended',
        guidance: 'Japan’s top taxi app supporting foreign cards, English interface, and exact pin pickups.',
      },
      {
        appName: 'Uber (Taxi Dispatch)',
        reliability: 'Primary Recommended',
        guidance: 'Dispatches regulated local taxis in Tokyo, Kyoto, Osaka, and Sapporo smoothly.',
      },
    ],
    rideshareSafetyHabits: [
      'Note that trains stop around midnight—use GO or Uber rather than negotiating unfamiliar late-night areas.',
      'Use designated pink "Women Only" (*Josei Senyo*) train cars during weekday morning/evening rush hours.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Tokyo',
        neighborhood: 'Daikanyama, Nakameguro & Kagurazaka',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Boutique, calm, upscale residential quarters with artisan bakeries, peaceful riverside paths, and safe evening ambiance.',
        transitAndLighting: 'Bright streetlamps, convenience stores, and quiet residential respect.',
        eveningCaution: 'Virtually none; watch bicycle lanes when stepping out of shops.',
      },
      {
        city: 'Kyoto',
        neighborhood: 'Nakagyo-ku & Karasuma Oike',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Central, tranquil grid streets near Nishiki and cafes without dark rural isolation.',
        transitAndLighting: 'Easy subway access and reliable late-night GO taxis.',
        eveningCaution: 'Follow strict photography bans in Gion private alleys.',
      },
      {
        city: 'Fukuoka',
        neighborhood: 'Yakuin & Ohori Park Quarter',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Laid-back port city favored by solo female retirees and nomads for warmth, affordability, and calm evenings.',
        transitAndLighting: 'Compact flat layout, bright streets, friendly local cafes.',
        eveningCaution: 'Standard awareness around late-night Nakasu river *yatai* bars.',
      },
    ],
    whatToDoAndConscious: [
      'Board pink "Women-Only" train cars during 7:30–9:30 AM rush hours in Tokyo/Osaka.',
      'If anyone behaves inappropriately on a train, clearly say "Chikan!" and step toward train staff or fellow female passengers.',
      'Keep emergency 110 (Police) and 119 (Ambulance/Fire) handy; police *koban* neighborhood boxes sit on nearly every station corner.',
    ],
    whatToAvoid: [
      'Avoid following aggressive bar touts in Kabukicho (Shinjuku) or Roppongi who promise cheap all-you-can-drink deals.',
      'Avoid leaving drinks unattended in late-night expat pubs.',
      'Avoid missing the last ~12:00 AM train without a GO Taxi app ready, as walking far from bars can be exhausting.',
    ],
    culturalDressAndEtiquette: 'Modest, tidy layering (cover shoulders/cleavage in business districts; slip-on shoes for temples/tatami rooms).',
    femaleExpatCommunities: 'Tokyo Expat Women, Foreign Women in Japan Support Network, FEW Japan.',
  },

  mexico: {
    soloFemaleSafetyScore: 76,
    nightWalkabilityScore: 74,
    nightWalkabilityVerdict: 'Use App Rides After Dark',
    rideshareReliabilityVerdict: 'Reliable in Major Hubs',
    streetHarassmentLevel: 'Occasional Catcalling (Low in vetted expat hubs)',
    realityHeadline: 'Enormous contrast by neighborhood: serene in Mérida & Roma Norte, strict Uber-at-night rules elsewhere',
    whyGenericScoresMissTheMark:
      'National Mexico crime headlines scare many women away from genuinely peaceful cities like Mérida or Querétaro—while treating the whole country casually without Uber discipline in CDMX or coastal towns creates real risk.',
    nightWalkabilityDetail:
      'Well-lit promenades in Mérida (Paseo de Montejo), CDMX (Roma Norte / Condesa / Polanco), and San Miguel de Allende Centro stay bustling till 11 PM, whereas quieter streets 3 blocks off main plazas darken quickly and require Uber door-to-door.',
    rideshareDetail:
      'Uber and DiDi are indispensable for solo women across Mexican cities, providing tracked routes and avoiding street-taxi safety risks.',
    rideshareApps: [
      {
        appName: 'Uber',
        reliability: 'Primary Recommended',
        guidance: 'Top choice in CDMX, Guadalajara, Mérida, and Oaxaca; enable 4-digit PIN ride verification in app settings.',
      },
      {
        appName: 'DiDi',
        reliability: 'Solid Backup',
        guidance: 'Popular and affordable across Mexico; verify license plate and driver match rigorously.',
      },
      {
        appName: 'Authorized Airport "Sitio" Taxis',
        reliability: 'Official Dispatch Only',
        guidance: 'Note Uber cannot pick up directly inside some airport terminals (e.g. Cancún); buy prepaid Sitio booth tickets.',
      },
    ],
    rideshareSafetyHabits: [
      'Turn on Uber PIN verification so drivers cannot start a trip without confirming your 4-digit code.',
      'Always order rides door-to-door after 9 PM instead of walking multiple quiet blocks alone.',
      'Avoid unmarked street pink/white cabs hailed randomly off curbs at night.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Mexico City (CDMX)',
        neighborhood: 'Roma Norte, Condesa & Polanco',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Leafy boulevards, bustling sidewalk cafes, strong private security presence, and thousands of solo female locals & expats.',
        transitAndLighting: 'Bright streets around Parque México and Álvaro Obregón; instant Uber arrivals.',
        eveningCaution: 'Watch phone snatching on crowded avenues; take Uber after midnight rather than walking across empty parks.',
      },
      {
        city: 'Mérida',
        neighborhood: 'Centro Histórico (Santa Ana / Santiago) & García Ginerés',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Consistently ranked one of the safest cities in the Americas; calm family plazas and gracious Yucatecan warmth.',
        transitAndLighting: 'High comfort strolling illuminated Paseo de Montejo and Santa Lucía plaza in the evening.',
        eveningCaution: 'Carry water for heat and choose houses with strong courtyard locks.',
      },
      {
        city: 'San Miguel de Allende',
        neighborhood: 'Centro & Colonia San Antonio',
        safetyTier: 'Calm Expat Enclave',
        whyVetted: 'Walkable arts hub with large mature solo-female retiree community and friendly neighborhood cafes.',
        transitAndLighting: 'Bright central streets; take licensed radio cabs if staying up on steeper outer hills.',
        eveningCaution: 'Uneven cobblestones at night—carry a small phone flashlight.',
      },
    ],
    whatToDoAndConscious: [
      'Enable Uber’s 4-digit PIN and live location sharing to a trusted contact every evening.',
      'Choose 2nd-floor or higher apartments with gated entry or concierge in big cities.',
      'Use ATMs strictly inside bank lobbies or supermarkets (Soriana/Chedraui) during daylight.',
      'Trust Mérida, Querétaro, CDMX Roma/Condesa, and Ajijic for calmer solo lifestyles.',
    ],
    whatToAvoid: [
      'Avoid walking alone through unlit parks, empty beach stretches, or unfamiliar colonias after dark.',
      'Avoid flashing luxury jewelry, designer watches, or carrying your phone openly at curb edges.',
      'Avoid intercity night buses on non-toll roads—take daytime ETN/Primera Plus/ADO Platino luxury buses instead.',
    ],
    culturalDressAndEtiquette: 'Smart-casual highland dress (stylish modesty in churches/Oaxaca); beach casual in coastal resorts.',
    femaleExpatCommunities: 'Women of Lake Chapala, Expats Women in Mérida, Host a Sister / Girl Gone International CDMX.',
  },

  'united-arab-emirates': {
    soloFemaleSafetyScore: 97,
    nightWalkabilityScore: 96,
    nightWalkabilityVerdict: 'High Comfort After Dark',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Very Low (Strict zero-tolerance laws)',
    realityHeadline: 'One of the safest solo female environments on earth, backed by Pink Ladies Taxis and women-only metro cabins',
    whyGenericScoresMissTheMark:
      'Western travelers sometimes misjudge Middle Eastern safety, yet Dubai and Abu Dhabi maintain some of the lowest rates of physical harassment globally, with dedicated women-only metro cars and pink-roofed female-driven taxis.',
    nightWalkabilityDetail:
      'Dubai Marina, Downtown, JBR Walk, and Abu Dhabi Corniche are brilliantly lit, heavily CCTV-monitored, and busy with jogging women and families past midnight.',
    rideshareDetail:
      'Careem (Hala Taxi) and Uber operate flawlessly 24/7—and Dubai’s RTA runs "Ladies & Families" pink-roof cabs driven exclusively by female drivers.',
    rideshareApps: [
      {
        appName: 'Careem (Hala Taxi / Pink Ladies Option)',
        reliability: 'Primary Recommended',
        guidance: 'Regulated RTA meter/upfront dispatch; select pink-roof RTA taxis at malls/airports for female drivers.',
      },
      {
        appName: 'Uber',
        reliability: 'Primary Recommended',
        guidance: 'Immaculate executive fleet with strict driver background tracking across Dubai & Abu Dhabi.',
      },
    ],
    rideshareSafetyHabits: [
      'Take the pink-marked "Women & Children Only" front Metro cabin during peak evening hours for total personal space.',
      'Order Careem/Uber seamlessly from any hotel, mall, or clinic door.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Dubai',
        neighborhood: 'Dubai Marina, JLT & Downtown Boulevard',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: '24/7 concierge towers, bright pedestrian promenades, direct Metro stations, and global female professional community.',
        transitAndLighting: 'Brightly lit till 2 AM, CCTV coverage everywhere, easy Careem access.',
        eveningCaution: 'Watch summer humidity/heat when walking outdoors.',
      },
      {
        city: 'Abu Dhabi',
        neighborhood: 'Al Reem Island & Corniche / Saadiyat',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Calm, ultra-clean cultural capital with waterfront paths and zero street aggression.',
        transitAndLighting: 'Broad lit sidewalks and regulated silver taxis.',
        eveningCaution: 'Car or taxi helpful in summer daytime heat.',
      },
    ],
    whatToDoAndConscious: [
      'Dress modestly in public malls, older heritage quarters (Deira/Bur Dubai), and government offices (shoulders and knees covered).',
      'Respect strict cybercrime/social-media rules—avoid photographing strangers or arguing publicly online.',
      'Use Women & Children metro cars when commuting at busy times.',
    ],
    whatToAvoid: [
      'Avoid public intoxication, loud arguments, or disrespectful gestures—police enforce public decency statutes strictly.',
      'Avoid unlicensed "lift-share" cars offered by strangers near outer metro stops.',
    ],
    culturalDressAndEtiquette: 'Beachwear strictly at pools/beaches; smart modest fashion in malls and residential quarters.',
    femaleExpatCommunities: 'Dubai Expats Women, British Mums / Ladies UAE, Abu Dhabi Women’s Network.',
  },

  singapore: {
    soloFemaleSafetyScore: 98,
    nightWalkabilityScore: 97,
    nightWalkabilityVerdict: 'High Comfort After Dark',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Very Low',
    realityHeadline: 'Global gold standard for 3 AM solo walkability, bright MRT transit, and strict legal protection',
    whyGenericScoresMissTheMark:
      'Unlike many global financial cities where central districts turn sketchy after 11 PM, Singapore’s housing estates, parks, and MRT links remain extraordinarily safe around the clock.',
    nightWalkabilityDetail:
      'Tiong Bahru, Orchard, Marina Bay, East Coast, and suburban HDB walkways remain brightly lit and walkable at any hour with virtually zero street confrontation.',
    rideshareDetail:
      'Grab, Gojek, TADA, and ComfortDelGro (CDG Zig) provide instantaneous, strictly regulated rides across the island.',
    rideshareApps: [
      {
        appName: 'Grab & CDG Zig (ComfortDelGro)',
        reliability: 'Primary Recommended',
        guidance: 'Ultra-reliable islandwide coverage with strict Land Transport Authority licensing.',
      },
      {
        appName: 'Gojek / TADA',
        reliability: 'Solid Backup',
        guidance: 'Great zero-commission alternatives during evening peak demand.',
      },
    ],
    rideshareSafetyHabits: [
      'Zero special hurdles—just verify plate numbers cleanly at crowded mall taxi stands.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Singapore',
        neighborhood: 'Tiong Bahru & River Valley',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Walkable Art Deco heritage lanes, boutique bakeries, leafy residential safety, and quick MRT access.',
        transitAndLighting: 'Spotless sidewalks, strong lighting, high solo-woman café crowd.',
        eveningCaution: 'Virtually none.',
      },
      {
        city: 'Singapore',
        neighborhood: 'Katong / Joo Chiat & East Coast',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Breezy coastal cycling/jogging paths, Peranakan shophouses, relaxed expat community.',
        transitAndLighting: 'Well-lit park connectors and fast Thomson-East Coast MRT.',
        eveningCaution: 'Watch fast cyclists along East Coast Park paths at night.',
      },
    ],
    whatToDoAndConscious: [
      'Enjoy midnight solo hawker-center dinners or coastal walks freely.',
      'Observe civic rules strictly (no eating/drinking on MRT, queue cleanly, zero drug tolerance).',
    ],
    whatToAvoid: [
      'Avoid walking in marked bicycle lanes along shared park connectors at dusk.',
      'Avoid ignoring unlicensed housing ad red flags—always rent through a CEA-registered property agent.',
    ],
    culturalDressAndEtiquette: 'Light breathable summer casual due to tropical humidity; modest cover at temples/mosques.',
    femaleExpatCommunities: 'PrimeTime Business & Professional Women Singapore, American Women’s Association (AWA), GGI Singapore.',
  },

  vietnam: {
    soloFemaleSafetyScore: 87,
    nightWalkabilityScore: 84,
    nightWalkabilityVerdict: 'Safe in Illuminated Central Zones',
    rideshareReliabilityVerdict: 'Excellent (GPS-Tracked Apps Standard)',
    streetHarassmentLevel: 'Low (Watch phone/bag snatching from scooters)',
    realityHeadline: 'Low violent crime and affordable Grab rides; main solo risk is scooter bag-snatching along curbs',
    whyGenericScoresMissTheMark:
      'Vietnam feels warm and respectful toward solo female expats in Da Nang, Hanoi, and Saigon—yet holding a phone carelessly near traffic or walking with a loose shoulder strap risks drive-by scooter snatches in HCMC.',
    nightWalkabilityDetail:
      'Da Nang’s An Thuong / My An beach district, Hoi An Old Town, and Hanoi’s West Lake / Hoan Kiem stay friendly and bright at night. Sidewalks can be blocked by parked motorbikes, forcing walkers onto lit street edges.',
    rideshareDetail:
      'Check the fare in the ride app and compare the vehicle plate and driver name with the booking before boarding.',
    rideshareApps: [
      {
        appName: 'Grab (GrabCar)',
        reliability: 'Primary Recommended',
        guidance: 'Works nationwide with cash or card, transparent fixed fares, and route GPS.',
      },
      {
        appName: 'Xanh SM (Electric Taxi App)',
        reliability: 'Primary Recommended',
        guidance: 'Spacious teal electric VinFast cars with uniformed drivers and polite service.',
      },
      {
        appName: 'Mai Linh / Vinasun Official Taxis',
        reliability: 'Solid Backup',
        guidance: 'Only reputable traditional metered taxis—watch out for lookalike knockoff cabs at airports.',
      },
    ],
    rideshareSafetyHabits: [
      'Stand back from the road curb when holding your phone to check Grab pickup arrivals.',
      'Wear crossbody bags on the building side (away from traffic) rather than road side.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Da Nang',
        neighborhood: 'An Thuong & My An Beach Quarter',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'Tight-knit beach-nomad grid packed with female yoga studios, bright cafés, and low traffic aggression.',
        transitAndLighting: 'Easy walking, smooth Grab access, friendly local shopkeepers.',
        eveningCaution: 'Stick to lit main beach promenade rather than unlit dune edges late.',
      },
      {
        city: 'Ho Chi Minh City',
        neighborhood: 'Thao Dien (Thu Duc / District 2)',
        safetyTier: 'Calm Expat Enclave',
        whyVetted: 'Leafy riverside international neighborhood with modern gated apartments and calm café culture.',
        transitAndLighting: 'Less chaotic traffic than District 1; swift GrabCar connections.',
        eveningCaution: 'Keep phones tucked inside bags when waiting curb-side for rides.',
      },
    ],
    whatToDoAndConscious: [
      'Choose 4-wheel GrabCar or Xanh SM over GrabBike in rain or heavy evening traffic.',
      'Hold your phone with two hands away from passing scooter lanes.',
      'Confirm landlord police registration (*tam tru*) and secure deadbolt locks.',
    ],
    whatToAvoid: [
      'Avoid hanging handbags on the street-facing shoulder in Ho Chi Minh City.',
      'Avoid unmarked white airport taxis—use Grab pickup zones or official Vinasun/Mai Linh queues.',
    ],
    culturalDressAndEtiquette: 'Casual tropical light clothing; cover shoulders and knees at pagodas and mausoleums.',
    femaleExpatCommunities: 'Da Nang Ladies & Nomad Women, Saigon Expat Women, Hanoi International Women’s Club.',
  },

  india: {
    soloFemaleSafetyScore: 68,
    nightWalkabilityScore: 66,
    nightWalkabilityVerdict: 'Use App Rides After Dark',
    rideshareReliabilityVerdict: 'Reliable in Major Hubs',
    streetHarassmentLevel: 'Regional Contrast (High in crowded north; calm in South/Goa/Mumbai)',
    realityHeadline: 'Drastically different by city: high late-night ease in Mumbai/Goa/Bengaluru vs. strict transit rules elsewhere',
    whyGenericScoresMissTheMark:
      'India cannot be summarized by one national safety score. Solo women walk calmly along Mumbai’s Bandra/Marine Drive, Indiranagar (Bengaluru), or Fort Kochi late in the evening, while northern tourist circuits or dark outskirts require strict app-cab planning.',
    nightWalkabilityDetail:
      'South Mumbai, Bandra West, Bengaluru’s Indiranagar/Koramangala, and Goa’s Assagao/Panjim feel active until 11 PM+. Elsewhere, avoid solo walking on deserted roads after dusk and switch directly to Uber, BluSmart, or hotel cabs.',
    rideshareDetail:
      'Uber, BluSmart (EV cabs in Delhi NCR & Bengaluru), and Ola work widely across metros—always enable live trip sharing and PIN verification.',
    rideshareApps: [
      {
        appName: 'Uber (with PIN & Share Trip)',
        reliability: 'Primary Recommended',
        guidance: 'Strongest pan-India GPS logging and 24/7 Safety Toolkit in metro hubs.',
      },
      {
        appName: 'BluSmart (Delhi NCR & Bengaluru)',
        reliability: 'Primary Recommended',
        guidance: 'All-electric fleet with salaried, vetted drivers and zero ride cancellations.',
      },
      {
        appName: 'Namma Yatri / Official Prepaid Booths',
        reliability: 'Solid Backup',
        guidance: 'Helpful in Bengaluru/Kochi; prefer enclosed 4-door cabs over open autos late at night.',
      },
    ],
    rideshareSafetyHabits: [
      'Share live trip links with a friend whenever taking cabs after 9 PM.',
      'Keep offline location pins and dial **112** or **1091** (Women Helpline) immediately if uncomfortable.',
    ],
    vettedNeighborhoods: [
      {
        city: 'Mumbai',
        neighborhood: 'Bandra West (Pali Hill) & South Mumbai (Colaba/Cuffe Parade)',
        safetyTier: 'Top Solo-Female Pick',
        whyVetted: 'India’s most late-night-friendly metro neighborhoods, bustling till midnight with working women, cafes, and strong civic alertness.',
        transitAndLighting: 'Bright streets, metered black-and-yellow cabs and Ubers everywhere.',
        eveningCaution: 'Prefer gated society flats and watch monsoon flooding in low lanes.',
      },
      {
        city: 'Bengaluru',
        neighborhood: 'Indiranagar & Sadashivanagar',
        safetyTier: 'Very Safe & Walkable',
        whyVetted: 'Tree-lined avenues, vibrant café/brewery culture, active women’s running/book clubs, and Metro access.',
        transitAndLighting: 'Well-lit 100 Feet Road & 12th Main; easy BluSmart/Uber pickups.',
        eveningCaution: 'Uneven sidewalks—take Uber for longer late-night hops.',
      },
      {
        city: 'Goa & Kerala',
        neighborhood: 'Panjim / Assagao (Goa) & Fort Kochi (Kerala)',
        safetyTier: 'Calm Expat Enclave',
        whyVetted: 'Laid-back coastal pace, mature solo female wellness/retiree community, respectful local culture.',
        transitAndLighting: 'Use GoaMiles or vetted private local drivers after sunset.',
        eveningCaution: 'Avoid isolated beach stretches after dark.',
      },
    ],
    whatToDoAndConscious: [
      'Select gated apartment societies with 24/7 security guards or top-rated boutique hotels.',
      'Use Women-Only metro coaches (first coach) on Delhi, Bengaluru, and Mumbai Metro lines.',
      'Dress modestly outside beaches and urban nightlife enclaves to minimize unwanted staring.',
      'Save **112** (National Emergency) and **1091** (Women Helpline).',
    ],
    whatToAvoid: [
      'Avoid unlit, deserted streets or boarding empty local buses/autos after dark.',
      'Avoid sharing live hotel/apartment details with newly met drivers or street guides.',
      'Avoid cheap overnight intercity trains unless booked in 1AC / 2AC reserved cabins.',
    ],
    culturalDressAndEtiquette: 'Modern smart-casual works in Bandra, South Delhi, and Bengaluru; loose breathable linen covering shoulders/knees feels easiest across historic towns.',
    femaleExpatCommunities: 'Mumbai Expats Women, Overseas Women’s Club Bengaluru, Delhi Network.',
  },
};

export function getSoloFemaleCountryProfile(country: Country): SoloFemaleCountryProfile {
  const curated = CURATED_SOLO_FEMALE_PROFILES[country.id.toLowerCase()];
  if (curated) {
    return {
      countryId: country.id,
      countryName: country.name,
      ...curated,
    };
  }

  // Fallback calibrated strictly from existing soloFemale & regional mobility telemetry
  const mobility = getCountryTravelMobility(country);
  const sf = mobility.soloFemale;
  const transit = mobility.domesticTransit;
  const primaryCity = country.topCities[0]?.name || country.capital;
  const secondaryCity = country.topCities[1]?.name || country.capital;
  const primaryApp = transit.rideHailingAndTaxis[0] || 'Uber / Official App';
  const secondaryApp = transit.rideHailingAndTaxis[1] || 'Official Radio Taxi';

  const addressCheck = ['colombia','malaysia','greece','mexico','costa-rica','panama','italy','ecuador','france','indonesia','vietnam','philippines',...Object.keys(fiveEditions)].includes(country.id);
  const nightScore = Math.min(96, Math.max(48, Math.round((sf.femaleSafetyScore + country.lifestyle.walkabilityScore) / 2)));
  let nightVerdict: SoloFemaleCountryProfile['nightWalkabilityVerdict'] = 'Safe in Illuminated Central Zones';
  if (nightScore >= 88) nightVerdict = 'High Comfort After Dark';
  else if (nightScore >= 74) nightVerdict = 'Safe in Illuminated Central Zones';
  else if (nightScore >= 60) nightVerdict = 'Use App Rides After Dark';
  else nightVerdict = 'Daylight & Vetted Hubs Only';

  const rideshareVerdict: SoloFemaleCountryProfile['rideshareReliabilityVerdict'] =
    transit.rideHailingAndTaxis.some(r => /uber|bolt|grab|cabify|free/i.test(r))
      ? 'Reliable in Major Hubs'
      : 'Use Hotel / Official Radio Dispatch';

  return {
    countryId: country.id,
    countryName: country.name,
    soloFemaleSafetyScore: sf.femaleSafetyScore,
    nightWalkabilityScore: nightScore,
    nightWalkabilityVerdict: nightVerdict,
    rideshareReliabilityVerdict: rideshareVerdict,
    streetHarassmentLevel: sf.streetHarassmentLevel,
    realityHeadline: `${sf.safetyVerdict} for solo women in ${primaryCity}, with ${nightVerdict.toLowerCase()}`,
    whyGenericScoresMissTheMark: addressCheck ? "These planning scores derive from general safety and walkability inputs. They do not measure reported incidents or establish the safety of any street. Check current local advice before choosing a stay." : `Headline national peace scores overlook neighborhood lighting, evening transport reliability, and street-level verbal attention. In ${country.name}, solo female experience is sharpest inside central ${primaryCity} and ${secondaryCity} hubs.`,
    nightWalkabilityDetail: `${sf.nighttimeTransitAdvice} Central avenues around ${primaryCity} are noticeably easier to navigate than quiet outer residential roads after 10 PM.`,
    rideshareDetail: `Prefer tracked ride apps (${transit.rideHailingAndTaxis.slice(0, 2).join(', ')}) or hotel-arranged licensed radio cabs over flagging down unmarked cars after dark.`,
    rideshareApps: [
      {
        appName: primaryApp,
        reliability: 'Primary Recommended',
        guidance: country.id==='austria'?'Check coverage at your pickup address. Match the registration and driver before boarding and share the trip with a trusted contact.': `Best GPS route-sharing and verified driver logging around ${primaryCity} and ${country.capital}.`,
      },
      {
        appName: secondaryApp,
        reliability: 'Solid Backup',
        guidance: 'Reliable secondary dispatch option; confirm license plate and upfront estimate before boarding.',
      },
    ],
    rideshareSafetyHabits: [
      'Confirm license plate, vehicle model, and driver identity before stepping inside.',
      'Share live ride tracking with a trusted contact when traveling solo late at night.',
      'Wait indoors at cafes or hotel lobbies until your driver pulls directly up to the entrance.',
    ],
    vettedNeighborhoods: country.topCities.slice(0, 3).map((city, idx) => addressCheck ? ({
      city: city.name,
      neighborhood: 'Check the route to your accommodation',
      safetyTier: 'Check the address' as const,
      whyVetted: 'Ask your host for the exact entrance and a staffed arrival point. Compare recent reviews from solo travellers.',
      transitAndLighting: 'Walk the route in daylight. Check the last service and arrange a backup ride before going out.',
      eveningCaution: 'Confirm after-hours access and choose a well-lit pickup point.',
    }) : ({
      city: city.name,
      neighborhood: idx === 0 ? `${city.name} Central Walkable Core` : `${city.name} Residential Hub`,
      safetyTier: idx === 0 ? 'Top Solo-Female Pick' : 'Very Safe & Walkable',
      whyVetted: `${city.vibe}. ${city.highlight}`,
      transitAndLighting: `Primary transit access, cafe foot traffic, and faster ${primaryApp} dispatch than outer suburbs.`,
      eveningCaution: 'Stick to well-lit main avenues and verify locks on ground-floor stays.',
    })),
    whatToDoAndConscious: [
      ...sf.recommendedPrecautions,
      `Book accommodations in central, brightly lit corridors of ${primaryCity} with positive solo-female reviews.`,
      `Keep cloud backups of your passport and save local emergency numbers from the Emergency Help tab.`,
    ],
    whatToAvoid: [
      ...sf.safetyAdvice,
      'Avoid walking alone through unlit side alleys, parks, or industrial transit shortcuts late at night.',
      'Avoid sharing personal building/room details with newly met acquaintances or street touts.',
    ],
    culturalDressAndEtiquette: sf.culturalDressAndEtiquette,
    femaleExpatCommunities: sf.femaleExpatCommunities,
  };
}
