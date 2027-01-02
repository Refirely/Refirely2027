import type { EarnedBadge } from './badges';
export * from './badges';

export type Region =
  | 'Europe'
  | 'Southeast Asia'
  | 'Americas'
  | 'North & Central America'
  | 'South America'
  | 'Asia & Middle East'
  | 'Africa'
  | 'Oceania';

export type ViewState =
  | 'guide-article'
  | 'landing'
  | 'explore'
  | 'pricing' | 'dossiers'
  | 'country-detail'
  | 'dossier-pdf'
  | 'compare'
  | 'fire-calculator'
  | 'scout'
  | 'visa-check'
  | 'digital-passport'
  | 'community'
  | 'public-profile'
  | 'meetups'
  | 'messages'
  | 'dashboard'
  | 'become-a-mentor'
  | 'iq-quiz'
  | 'terms'
  | 'privacy'
  | 'refund-policy'
  | 'delivery-policy'
  | 'about'
  | 'contact'
  | 'disclaimer'
  | 'cookie-policy'
  | 'methodology'
  | 'admin';

export type ClimateCategory = 'Mediterranean' | 'Tropical' | 'Subtropical' | 'Temperate' | 'Highlands / Mild';

export type Persona = 'retiree' | 'nomad';

export type SortByType =
  | 'recommended'
  | 'alpha-asc'
  | 'alpha-desc'
  | 'budget-asc'
  | 'healthcare-desc'
  | 'travel-leisure-desc'
  | 'sunny-desc'
  | 'safety-desc'
  | 'visa-difficulty-asc'
  | 'visa-income-asc'
  | 'female-ratio-desc'
  | 'dating-nightlife-desc'
  | 'dnv-friendly'
  | 'internet-speed-desc'
  | 'coworking-friendly'
  | 'nomad-burn-asc';

export interface TopCity {
  name: string;
  vibe: string;
  monthlyCostUSD: number;
  highlight: string;
}

export interface ShortTermVisaOption {
  id: string;
  name: string;
  category: 'Tourist & Scouting Stay' | 'Digital Nomad & Remote Work' | 'Temporary Visitor (VLS)' | 'Extended Trial Entry' | 'Visitor (V)';
  duration: string;
  financialRequirement: string;
  incomeThresholdUSD: number;
  allowedActivities: string;
  processingMethod: string;
  processingTime: string;
  estimatedCost: string;
  idealFor: string;
  keyConditions: string[];
}

export type FaqCategoryType = 'banking' | 'taxes' | 'language' | 'healthcare' | 'housing';

export interface PreRetirementFaqItem {
  id: string;
  question: string;
  category: FaqCategoryType;
  categoryLabel: string;
  hurdleSeverity: 'Low' | 'Moderate' | 'High';
  shortSummary: string;
  detailedAnswer: string;
  actionableChecklist: string[];
  keyAgenciesOrForms: string[];
  estimatedResolutionTime: string;
}

export interface Country {
  id: string;
  name: string;
  code: string;
  flag: string;
  region: Region;
  capital: string;
  currency: string;
  currencySymbol: string;
  language: string;
  tagline: string;
  overview: string;
  imageUrl?: string;
  
  // Cost of Living (USD)
  costOfLiving: {
    monthlyBudgetSingleUSD: number;
    monthlyBudgetCoupleUSD: number;
    rent1BedCenterUSD: number;
    rent1BedOutsideUSD: number;
    mealInexpensiveUSD: number;
    utilitiesMonthlyUSD: number;
    groceriesIndex: number; // baseline 100 = NYC
    healthcareMonthlyUSD: number;
  };

  // Visa & Legal Rules
  visa: {
    retirementVisaName: string;
    minimumIncomeUSD: number;
    processingMonths: number;
    pathwayToPR: string;
    difficultyRating: number; // 1 (Easiest) to 5 (Strictest)
    keyRequirements: string[];
    taxStatus: string;
    allowedToWork: boolean;
    shortTermOptions?: ShortTermVisaOption[];
  };

  // Climate & Geography
  climate: {
    category: ClimateCategory;
    averageTempC: number;
    annualSunnyDays: number;
    humidityPercent: number;
    rainyMonths: string;
    bestMonths: string;
  };

  // Healthcare & Living
  lifestyle: {
    healthcareScore: number; // 0 - 100
    healthcareSummary: string;
    publicHealthcareAccess: string;
    safetyScore: number; // 0 - 100
    englishProficiency: 'Very High' | 'High' | 'Moderate' | 'Low';
    expatCommunitySize: string;
    walkabilityScore: number; // 0 - 100
  };

  // Demographics & Dating Culture
  demographics: {
    medianAge: number;
    youngPopulationPercent: number; // age under 30
    femalesPer100Males: number; // number of females per 100 males
    datingRating: number; // 1 to 5
    datingCultureSummary: string;
    socialAtmosphere: string;
  };

  // Nightlife & Adult Entertainment
  adultEntertainment: {
    nightlifeScore: number; // 1 to 5
    nightlifeVibrancy:
      | 'Quiet & Wine Lounges'
      | 'Balanced Coastal Social'
      | 'Vibrant & Diverse'
      | 'World-Famous Nightlife'
      | 'Social & Lounge Scene'
      | 'Vibrant & Cosmopolitan';
    adultEntertainmentScore: number; // 1 to 5
    legalStatus: string;
    overview: string;
    topVenuesOrDistricts: string[];
    safetyGuidance: string;
  };

  // Towns & Hubs
  topCities: TopCity[];
  pros: string[];
  cons: string[];

  // Verification, Official Sources & Compliance Notices
  lastVerified?: string;
  sources?: Array<{ label: string; url: string }>;
  safetyAdvisory?: {
    level: string;
    summary: string;
    links: Array<{ label: string; url: string }>;
  };
  visaSectionTitle?: string;
  localLaws?: Array<{ title: string; summary: string; sourceUrl?: string }>;
  plugTypes?: string;
  transportApps?: string[];
  exchangeRateNote?: string;
}

export interface VisitedCountry {
  id: string;
  countryName: string;
  countryCode?: string;
  flag: string;
  yearVisited: number;
  purpose: 'Scouting Trip' | 'Vacation & Tourism' | 'Expat Residency' | 'Digital Nomad Stay' | 'Work / Relocation';
  duration?: string;
  favoriteSpotOrMemory?: string;
  notes?: string;
  rating: number; // 1 to 5
  wouldRetireHere?: 'Definitely' | 'Maybe' | 'Unlikely';
}

export interface KnownLanguage {
  id: string;
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Conversational' | 'Intermediate' | 'Beginner / Learning';
}

export type InterestLevel =
  | 'Top Contender'
  | 'Strong Interest'
  | 'Moderate Interest'
  | 'Casual Exploration'
  | 'Ruled Out';

export interface CountryJournalEntry {
  id: string;
  userId: string;
  countryId: string;
  countryName: string;
  countryFlag: string;
  interestLevel: InterestLevel;
  privateNotes: string;
  tags: string[];
  scoutingTimeline?: string;
  personalBudgetEstimateUSD?: number;
  visitedBefore: boolean;
  isFavorited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  username?: string;
  email: string;
  password?: string;
  name: string;
  createdAt: string;
  signupNumber?: number;
  profile: UserProfile;
  checklist?: RelocationChecklistTask[];
  journalEntries?: Record<string, CountryJournalEntry>;
  cloudSynced?: boolean;
  lastSyncedAt?: string;
}

export interface InvestmentSchemes {
  savingsUSD: number; // High-yield cash, emergency funds, certificates of deposit
  stocksMutualFundsUSD: number; // Equities, index funds, ETFs, 401k/IRA/brokerage portfolios
  realEstateUSD: number; // Primary residence equity, rental units, land value
  goldUSD: number; // Physical bullion, Sovereign Gold Bonds (SGB), precious metals
  othersUSD: number; // Crypto, bonds, private business equity, alternative assets
}

export interface UserLoanItem {
  id: string;
  name: string;
  category: 'Home / Mortgage' | 'Car / Vehicle' | 'Personal / Credit' | 'Education' | 'Business / Investment' | 'Other';
  outstandingPrincipalUSD: number;
  interestRatePercent: number;
  monthlyEmiUSD: number;
  remainingYears: number;
}

export interface SideIncomeStream {
  id: string;
  name: string;
  category: 'Dividends & Interest' | 'Rental Property' | 'Side Business / Consulting' | 'Pension / Annuity' | 'Royalties / Other';
  monthlyAmountUSD: number;
  continuesInRetirement: boolean;
}

export interface FutureMilestoneExpense {
  id: string;
  title: string;
  category:
    | 'Children Education'
    | 'Children Marriage'
    | 'Self Education'
    | 'Self Marriage / Family'
    | 'World Travel / Sabbatical'
    | 'Insurance & Medical Corpus'
    | 'Major Purchase / Property'
    | 'Other Goal';
  estimatedCostTodayUSD: number;
  targetYear: number;
  priority: 'Essential' | 'Aspirational';
}

export interface UserFinancialPortfolio {
  currentSalaryUSD: number; // Annual salary amount
  salaryFrequency: 'annual' | 'monthly';
  monthlySalaryUSD: number; // Calculated or explicit monthly take-home/gross
  additionalMonthlyPassiveUSD?: number; // Pensions, dividends, annuities, social security
  investments: InvestmentSchemes;
  totalLiabilitiesUSD?: number; // Mortgages, loans, personal debt
  safeWithdrawalRatePercent?: number; // Default 4.0%
  preferredCurrency?: string; // Default 'USD'
  currentAge?: number; // Default 42
  targetFireAge?: number; // Default 52
  monthlyCurrentExpensesUSD?: number; // Current monthly household & living expenses (excluding loan EMIs & SIP)
  monthlyRetirementExpensesUSD?: number; // Custom post-retirement / work-free monthly living expense (independent of current expenses)
  monthlySipUSD?: number; // Monthly Systematic Investment Plan (SIP) contribution
  annualSipStepUpPercent?: number; // Annual % increase in SIP (e.g. 5% - 10%)
  sipContinuityMode?: 'until-fire' | 'custom-years' | 'paused'; // SIP continuation strategy while earning
  sipDurationYears?: number; // How many years user can commit to continuing this SIP (e.g. 5)
  stopSipAtFire?: boolean; // Automatically stop salary SIP once FIRE target is achieved (since active earning ceases)
  expectedReturnRatePercent?: number; // Expected annual portfolio return %
  inflationRatePercent?: number; // Residing country annual inflation %
  includePrimaryHomeInFire?: boolean; // Whether real estate equity is counted toward liquid FIRE
  includeGoldInFire?: boolean; // Whether gold & bullion is counted toward FIRE corpus (can be excluded for family/heirloom gold)
  plannerPersonaMode?: 'retiree' | 'digital-nomad'; // Active FIRE & Runway planner lens (Retiree vs Digital Nomad)
  expectedNomadMonthlyIncomeUSD?: number; // Expected monthly remote/freelance/digital nomad income while living abroad or in slow-work phase
  nomadIncomeActiveYears?: number; // How many years the user plans to earn expected nomad/remote income
  plannedSabbaticalYears?: number; // Planned work-free break / mini-retirement sabbatical duration in years
  loans?: UserLoanItem[]; // Multiple itemized loans
  sideIncomes?: SideIncomeStream[]; // Itemized side/passive income streams
  futureExpenses?: FutureMilestoneExpense[]; // Itemized future life milestones & insurance goals
  notes?: string;
  updatedAt?: string;
}

export interface UserFreedomMapPreferences {
  nestEggUSD: number;
  monthlyBudgetUSD: number;
  household: 'solo' | 'couple';
  escapePlan: 'full_fire' | 'coast_fire' | 'mini_retirement';
  priorities: string[];
  completedReveal: boolean;
  updatedAt: string;
}

export type CommunityMemberRole = 'explorer' | 'mentor' | 'agency';

export interface UserSocialToggles {
  inTownThisWeek?: boolean;
  openToCoffeeCoworking?: boolean;
  openToDatingPartner?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  passportCountry?: string;
  originCountry: string;
  residingCountry?: string;
  originCity?: string;
  targetCountry: string;
  retirementTimelineYear: number;
  monthlyBudgetUSD: number;
  preferredClimate: ClimateCategory | 'Any';
  savedCountryIds: string[];
  ignoredCountryIds?: string[];
  rsvpMeetupIds: string[];
  appliedVisas: { countryId: string; visaName: string; status: 'In Review' | 'Submitted' | 'Approved' }[];
  bio: string;
  aboutMe?: string;
  occupationOrBackground?: string;
  relocationStatus?: 'Exploring Options' | 'Scouting In-Person' | 'Visa In-Progress' | 'Relocated & Settled' | 'Early Retired (FIRE)';
  communityRole?: CommunityMemberRole;
  memberRole?: 'expat_mentor' | 'explorer' | 'service_agency';
  corridor?: string;
  isVerifiedMentor?: boolean;
  awardedBadgeIds?: string[];
  thailandInsiderProfile?: PublicThailandInsiderProfile;
  socialToggles?: UserSocialToggles;
  languagesKnown?: KnownLanguage[];
  interests?: string[];
  travelHistory?: VisitedCountry[];
  digitalPassport?: DigitalPassportData;
  finances?: UserFinancialPortfolio;
  freedomMapQuiz?: UserFreedomMapPreferences;
  role: 'member' | 'admin';
  signupNumber?: number;
  iqQuizHighScore?: number;
  badges?: (EarnedBadge | string)[];
}

export type PassportTypeClassification =
  | 'regular'
  | 'diplomatic'
  | 'official'
  | 'special-green'
  | 'world-citizen';

export type PassportCoverColorTheme =
  | 'burgundy'
  | 'navy'
  | 'emerald'
  | 'crimson'
  | 'obsidian'
  | 'cerulean'
  | 'white';

export interface PassportVisaItem {
  id: string;
  countryName: string;
  countryFlag: string;
  visaType: string;
  visaCategory: 'Retirement / Passive Income' | 'Digital Nomad / Remote Work' | 'Golden Visa / Investor' | 'Tourist / Multi-Entry' | 'Permanent Residency' | 'Work / Business';
  validFrom: string;
  validUntil: string;
  entries: 'MULT' | 'SINGLE' | 'DOUBLE';
  controlNumber: string;
  issuingPost: string;
  remarks?: string;
}

export type StampShapeStyle = 'circular' | 'hexagonal' | 'oval' | 'rectangular' | 'shield';
export type StampInkColor = 'crimson' | 'indigo' | 'emerald' | 'violet' | 'amber' | 'teal';

export interface PassportStampItem {
  id: string;
  countryName: string;
  countryFlag: string;
  countryCode3: string;
  entryDate: string;
  exitDate?: string;
  portOfEntry: string;
  transportMode: 'air' | 'land' | 'sea';
  shape: StampShapeStyle;
  inkColor: StampInkColor;
  rotationDeg: number;
  purpose?: string;
  isPreloadedFromHistory?: boolean;
}

export interface DigitalPassportData {
  nationality: string;
  passportType: PassportTypeClassification;
  coverThemeOverride?: PassportCoverColorTheme;
  passportNumber: string;
  holderSurname: string;
  holderGivenNames: string;
  dateOfBirth: string;
  placeOfBirth: string;
  issueDate: string;
  expiryDate: string;
  issuingAuthority: string;
  visas: PassportVisaItem[];
  stamps: PassportStampItem[];
  updatedAt: string;
}

export interface Comment {
  id: string;
  authorName: string;
  authorLocation: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface CommunityThread {
  id: string;
  countryId: string;
  countryName: string;
  category: 'Visas & Paperwork' | 'Cost of Living' | 'Housing & Real Estate' | 'Healthcare' | 'Dating & Nightlife' | 'General Expat Life';
  title: string;
  content: string;
  authorName: string;
  authorLocation: string;
  authorAvatar: string;
  createdAt: string;
  upvotes: number;
  hasUpvoted?: boolean;
  comments: Comment[];
  isPinned?: boolean;
  countryTag?: string;
}

export interface ExpatMeetup {
  id: string;
  countryId: string;
  countryName: string;
  city: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  hostName: string;
  hostRole: string;
  attendeesCount: number;
  isRsvped: boolean;
  category: 'Coffee & Chat' | 'Sunset Drinks & Tapas' | 'Relocation Workshop' | 'Outdoor Hike / Excursion';
}

export interface DirectMessage {
  id: string;
  sender: 'user' | 'peer';
  senderUserId?: string;
  senderName?: string;
  recipientUserId?: string;
  recipientName?: string;
  text: string;
  timestamp: string;
  createdAt?: string;
  read?: boolean;
}

export interface DirectMessageThread {
  id: string;
  peerUserId?: string;
  peerName: string;
  peerAvatar: string;
  peerCountry: string;
  peerCity: string;
  peerStatus: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: DirectMessage[];
  participants?: string[];
  lastActivityAt?: string;
}

export interface InAppMessageNotification {
  id: string;
  threadId: string;
  peerName: string;
  peerAvatar: string;
  peerCountry: string;
  peerCity: string;
  text: string;
  timestamp: string;
}

export interface RelocationChecklistTask {
  id: string;
  category: 'Financial' | 'Legal & Visas' | 'Healthcare' | 'Logistics & Housing';
  title: string;
  description: string;
  completed: boolean;
}

// ==========================================
// Travel, Activities & Domestic Mobility
// ==========================================

export interface RetireeActivity {
  id: string;
  title: string;
  category: 'Outdoor & Nature' | 'Culture & Arts' | 'Social & Clubs' | 'Food, Wine & Culinary' | 'Wellness & Fitness' | 'Volunteering & Learning';
  description: string;
  popularLocations: string;
  intensity: 'Gentle & Relaxed' | 'Moderate Activity' | 'Active Exploration';
  whyRetireesLoveIt: string;
}

export interface TravelMobilityProfile {
  safetyRating: number; // 0 - 100
  safetyVerdict: 'Exceptionally Safe' | 'Very Safe' | 'Moderately Safe - Standard Awareness' | 'Caution Required';
  easeOfMovement: 'Effortless / Excellent Transit' | 'Convenient & Accessible' | 'Moderate / Regional Nuances' | 'Adventurous / Requires Planning';
  excitementLevel: 'World-Class Scenic Variety' | 'High Cultural Immersion' | 'Charming & Scenic' | 'Peaceful & Low-Key';
  summary: string;
  recommendedDestinations: string[];
  transportOptions: string[];
  safetyAdvice: string[];
}

export interface CoupleTravelProfile extends TravelMobilityProfile {
  romanticEscapes: string[];
  scenicRoadTrips: string[];
  coupleFriendlyVibe: string;
}

export interface SoloTravelerProfile extends TravelMobilityProfile {
  socialEaseRating: number; // 0 - 100
  solitaryDiningAndCafeCulture: string;
  meetingOtherRetirees: string;
  solitaryNavigationTips: string[];
}

export interface SoloFemaleTravelerProfile extends TravelMobilityProfile {
  femaleSafetyScore: number; // 0 - 100
  streetHarassmentLevel: 'Very Low' | 'Very Rare / Respectful Culture' | 'Occasional Catcalling in Tourist Hubs' | 'Moderate / Heightened Vigilance Needed';
  culturalDressAndEtiquette: string;
  nighttimeTransitAdvice: string;
  recommendedPrecautions: string[];
  femaleExpatCommunities: string;
}

export interface DomesticTransitSystem {
  publicTransitScore: number; // 0 - 100
  trainNetwork: string;
  intercityBuses: string;
  carRentalAndRoads: string;
  rideHailingAndTaxis: string[];
  domesticAirAndFerries: string;
}

export interface CountryTravelMobility {
  countryId: string;
  countryName: string;
  activitiesHeadline: string;
  retireeActivities: RetireeActivity[];
  domesticTransit: DomesticTransitSystem;
  couples: CoupleTravelProfile;
  solo: SoloTravelerProfile;
  soloFemale: SoloFemaleTravelerProfile;
}

// ==========================================
// Feedback & Bug Reports
// ==========================================

export type FeedbackType = 'feedback' | 'bug';
export type FeedbackStatus = 'new' | 'under_review' | 'in_progress' | 'resolved' | 'closed';
export type FeedbackPriority = 'low' | 'medium' | 'high' | 'critical';
export type FireNumbersRating =
  | 'realistic'
  | 'somewhat_realistic'
  | 'too_optimistic'
  | 'too_conservative'
  | 'not_sure';

export interface FeedbackReport {
  id: string;
  type: FeedbackType;
  status: FeedbackStatus;
  priority?: FeedbackPriority;

  // Provider details
  isRegisteredUser: boolean;
  userId?: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;

  // Feedback content
  title?: string;
  message: string;

  // Specific questions:
  countryName?: string;
  fireNumbersRating?: FireNumbersRating;
  fireNumbersComment?: string;
  missingDataPoint?: string;

  // Bug specific:
  bugStepsToReproduce?: string;
  bugSeverity?: 'Low' | 'Medium' | 'High' | 'Critical';

  // Environmental context
  currentUrlOrView?: string;
  deviceInfo?: string;

  // Admin resolution
  adminNotes?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// ==========================================
// Dossier Downloads & Analytics Tracking
// ==========================================

export interface DossierDownloadRecord {
  id: string;
  countryId: string;
  countryName: string;
  countryCode?: string;
  flag?: string;
  isRegisteredUser: boolean;
  userId?: string;
  userName: string;
  userEmail?: string;
  exportFormat: 'Comprehensive 35-Page PDF Dossier' | 'Quick Country Card Dossier' | string;
  downloadedAt: string;
  deviceInfo?: string;
}

export interface CountryDownloadAggregate {
  countryId: string;
  countryName: string;
  flag?: string;
  totalDownloads: number;
  registeredUserDownloads: number;
  guestDownloads: number;
  latestDownloadDate: string;
  latestUser: string;
  downloadsLast7Days: number;
}

// ==========================================
// Food & Gastronomy Profile
// ==========================================

export interface NationalDish {
  menuUrl?: string;
  name: string;
  localName?: string;
  category: 'Signature Main' | 'Street Food / Snack' | 'Soup / Stew' | 'Dessert / Pastry' | 'Seafood Delicacy' | 'Poultry' | 'Vegetarian';
  description: string;
  traditionOrHistory: string;
  flavorProfile: string;
  vegetarianFriendly: boolean;
  vegetarianAlternative?: string;
  typicalCostUSD: number;
  typicalCostLocalCurrency: string;
  bestAuthenticPlaces: string[];
}

export interface MealRoutine {
  mealName: 'Breakfast' | 'Mid-Morning Coffee & Snack' | 'Lunch' | 'Afternoon Snack / Merienda' | 'Dinner';
  timing: string;
  typicalFoods: string[];
  culturalImportance: string;
}

export interface ExpatDiningHurdle {
  title: string;
  category: 'Meal Timings & Schedules' | 'Ordering & Etiquette' | 'Hidden Ingredients / Allergens' | 'Payment & Tipping' | 'Spice & Palate Adaptation';
  description: string;
  workaroundTip: string;
}

export interface DietaryRestrictionGuide {
  vegetarianRating: 'Effortless & Abundant' | 'Very Easy' | 'Moderate / Some Planning' | 'Challenging / Meat-Centric';
  veganRating: 'Effortless & Abundant' | 'Very Easy' | 'Moderate / Focus on Specialty Spots' | 'Challenging / Custom Ordering';
  glutenFreeRating: 'Effortless & Abundant' | 'Very High Awareness' | 'Moderate / Common Substitutes' | 'Limited Outside Major Cities';
  summary: string;
  hiddenNonVegIngredients: string[];
  helpfulLocalPhrases: {
    phrase: string;
    english: string;
    phonetic?: string;
  }[];
  stapleVegDishes: string[];
}

export interface FoodCostsAndHygiene {
  streetFoodOrMarketMealUSD: number;
  casualRestaurantMealUSD: number;
  midRangeDinnerForTwoUSD: number;
  highEndFineDiningUSD: number;
  localBeerOrWineGlassUSD: number;
  specialtyCoffeeUSD: number;
  groceriesVsDiningOutVerdict: string;
  waterSafety: 'Generally Safe from Tap' | 'Safe in Major Cities / Filter Preferred' | 'Bottled or Filtered Only';
  waterDetails: string;
  eatingOutHygieneScore: number; // 0 - 100
  hygieneGuidance: string;
  streetFoodSafetyTips: string[];
  produceWashingAdvice: string;
}

export interface CountryGastronomyProfile {
  countryId: string;
  countryName: string;
  cuisineHeadline: string;
  culinaryTraditionsOverview: string;
  routines: MealRoutine[];
  nationalDishes: NationalDish[];
  dietaryRestrictions: DietaryRestrictionGuide;
  expatHurdles: ExpatDiningHurdle[];
  costsAndHygiene: FoodCostsAndHygiene;
  marketAndGroceryCulture: {
    freshMarketsOverview: string;
    supermarketChains: string[];
    importedWesternGoodsAvailability: 'Widely Available in Supermarkets' | 'Available in Specialty Expat Delis' | 'Limited / Expensive Imports';
  };
}

// ==========================================
// Scout Trip & Visa Hopper Planner
// ==========================================

export type ScoutVisaStatusTag =
  | '90-Day Tourist'
  | 'Digital Nomad Visa'
  | 'Visa-Free'
  | 'Schengen 90/180'
  | 'Retirement / Passive Visa'
  | 'e-Visa / VoA';

export interface ScoutTripStop {
  id: string;
  countryId: string;
  countryName: string;
  countryFlag: string;
  cityFocus?: string;
  arrivalDate: string; // YYYY-MM-DD
  departureDate: string; // YYYY-MM-DD
  visaStatusTag: ScoutVisaStatusTag;
  isSchengen: boolean;
  monthlyBurnRateUSD: number;
  notes?: string;
}

export interface ScoutTaskItem {
  id: string;
  category: 'relocation' | 'bucket-list';
  title: string;
  countryTag?: string;
  completed: boolean;
}

export interface ScoutAccommodation {
  propertyName: string;
  checkInDate: string;
  checkOutDate: string;
  hostContactOrDoorCode: string;
  bookingLink: string;
  cityOrNeighborhood?: string;
  notes?: string;
}

export interface ScoutPackingItem {
  id: string;
  category: 'essentials' | 'documents';
  title: string;
  completed: boolean;
}

export interface ScoutScheduledItineraryItem {
  id: string;
  recommendationId?: string;
  stopId: string;
  countryId: string;
  countryName: string;
  countryFlag: string;
  cityName: string;
  weekNumber: number;
  daySlot: string;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Full Day';
  title: string;
  categoryLabel: string;
  interestId?: string;
  neighborhood: string;
  description: string;
  insiderTip?: string;
  rating: number;
  reviewCount: number;
  priceRange: string;
  photoUrl: string;
  fallbackGradient: string;
  googleMapsUrl: string;
  completed: boolean;
  notes?: string;
}

export interface ScoutTrip {
  id: string;
  userId: string;
  title: string;
  stops: ScoutTripStop[];
  tasks: ScoutTaskItem[];
  accommodation: ScoutAccommodation;
  packingList: ScoutPackingItem[];
  selectedItineraryItems?: ScoutScheduledItineraryItem[];
  selectedInterests?: string[];
  customHobbies?: string[];
  totalDays: number;
  schengenDays: number;
  estimatedTotalBurnUSD: number;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// Founding Thailand Insider (India -> Thailand Corridor)
// ==========================================

export type ThailandVisaType =
  | 'Destination Thailand Visa (DTV)'
  | 'Thailand Privilege (Elite)'
  | 'Long-Term Resident (LTR)'
  | 'Non-Immigrant O / O-A Retirement'
  | 'BOI / Work Permit'
  | 'Other';

export type MentorApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface MentorApplication {
  id: string;
  applicantUserId?: string;
  corridor: 'india-thailand';
  fullLegalName: string;
  displayName: string;
  email: string;
  /** Verified Thailand (+66) E.164 mobile number confirmed via Firebase SMS OTP (strictly private) */
  verifiedThailandPhone?: string;
  /** Whether verifiedThailandPhone passed Firebase SMS OTP verification */
  phoneVerified?: boolean;
  /** ISO timestamp when Firebase SMS OTP was confirmed */
  phoneVerifiedAt?: string;
  /** Whether privateWhatsApp is the same as verifiedThailandPhone */
  whatsappSameAsMobile?: boolean;
  privateWhatsApp: string;
  headshotUrl: string;
  thailandCity: string;
  thailandNeighborhood: string;
  originCityIndia: string;
  relocatedMonth: number; // 1 - 12
  relocatedYear: number;
  monthsInThailand: number;
  visaType: ThailandVisaType | string;
  linkedinUrl: string;
  socialUrl?: string;
  introVideoUrl: string;
  residencyProofUrl: string;
  expertiseTopics: string[];
  languagesSpoken: string[];
  payoutPreference: string;
  /** Public "About Me" text displayed on profile & mentor card ONLY after Admin approval */
  bio?: string;
  /** Applicant's FIRE (Financial Independence, Retire Early) journey & milestones */
  fireJourney?: string;
  /** What inspired the applicant to pursue FIRE and relocate to Thailand */
  inspiration?: string;
  /** Applicant's self-reported current net worth (only published if keepNetWorthPrivate === false) */
  currentNetWorth?: string;
  /** When true (default), currentNetWorth stays strictly private for Admin review only */
  keepNetWorthPrivate?: boolean;
  /** Strictly private message for Refirely Admin reviewers (never shown publicly) */
  adminMessage?: string;
  status: MentorApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Strictly public-safe mentor card model for /country/thailand and /expats.
 * NEVER includes privateWhatsApp, email, payoutPreference, residencyProofUrl, or fullLegalName.
 * NEVER includes currentNetWorth unless keepNetWorthPrivate === false.
 */
export interface PublicThailandMentor {
  id: string;
  userId?: string;
  applicationId?: string;
  displayName: string;
  headshotUrl: string;
  thailandCity: string;
  thailandNeighborhood: string;
  originCityIndia: string;
  relocatedMonth: number;
  relocatedYear: number;
  monthsInThailand: number;
  visaType: string;
  expertiseTopics: string[];
  languagesSpoken: string[];
  corridor: 'india-thailand';
  isVerifiedMentor: boolean;
  linkedinVerified: boolean;
  residencyVerified: boolean;
  badges: string[];
  shortBio?: string;
  fireJourney?: string;
  inspiration?: string;
  /** Strictly omitted unless mentor explicitly disabled privacy (keepNetWorthPrivate === false) */
  currentNetWorth?: string;
  keepNetWorthPrivate?: boolean;
  callPriceINR: number;
  callDurationMinutes: number;
  publishedAt: string;
  updatedAt: string;
}

/**
 * Strictly non-sensitive public Thailand Insider profile details synced onto UserProfile
 * upon mentor application submission & admin approval.
 * NEVER stores fullLegalName, email, privateWhatsApp, residencyProofUrl, or payoutPreference.
 * NEVER stores currentNetWorth unless keepNetWorthPrivate === false.
 */
export interface PublicThailandInsiderProfile {
  applicationId?: string;
  corridor: 'india-thailand';
  displayName: string;
  headshotUrl?: string;
  thailandCity: string;
  thailandNeighborhood: string;
  originCityIndia: string;
  relocatedMonth: number;
  relocatedYear: number;
  monthsInThailand: number;
  visaType: string;
  expertiseTopics: string[];
  languagesSpoken: string[];
  shortBio?: string;
  fireJourney?: string;
  inspiration?: string;
  /** Strictly omitted unless applicant explicitly chose public display (keepNetWorthPrivate === false) */
  currentNetWorth?: string;
  keepNetWorthPrivate?: boolean;
  socialUrl?: string;
  verificationStatus: 'pending' | 'approved';
  submittedAt: string;
  verifiedAt?: string;
}

export type MentorBookingStatus = 'new' | 'scheduled' | 'completed' | 'cancelled';

export interface MentorBooking {
  id: string;
  mentorId: string;
  mentorDisplayName: string;
  mentorCity: string;
  requesterUserId?: string;
  requesterName: string;
  requesterEmail: string;
  requesterWhatsApp: string;
  targetMoveTimeline: string;
  topQuestions: string[];
  corridor: 'india-thailand';
  priceINR: number;
  status: MentorBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CloudOrphanRecord {
  path: string;
  collectionType: 'savedAccounts' | 'users' | 'legacySubcollection';
  docId: string;
  accountId?: string;
  name: string;
  email: string;
  reason: string;
  updatedAt?: string;
}

