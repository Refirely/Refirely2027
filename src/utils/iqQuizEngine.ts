import { Country, UserProfile, VisitedCountry } from '../types';
import { getCountryNomadProfile } from '../data/countryNomadProfiles';

export type IqQuestionCategory =
  | 'geoarbitrage'
  | 'visa'
  | 'tax'
  | 'healthcare-safety'
  | 'schengen-nomad'
  | 'personalized';

export type IqQuestionFormat = 'multiple-choice' | 'higher-lower';

export interface IqQuestionOption {
  id: string;
  label: string;
  subLabel?: string;
  flag?: string;
  countryCode?: string;
}

export interface IqQuizQuestion {
  id: string;
  category: IqQuestionCategory;
  categoryLabel: string;
  format: IqQuestionFormat;
  isPersonalized?: boolean;
  prompt: string;
  options: IqQuestionOption[];
  correctOptionId: string;
  didYouKnow: string;
  highlightCountries?: string[];
}

export interface IqAttemptAnswer {
  questionId: string;
  category: IqQuestionCategory;
  categoryLabel: string;
  prompt: string;
  selectedOptionId: string;
  selectedLabel: string;
  correctOptionId: string;
  correctLabel: string;
  isCorrect: boolean;
  didYouKnow: string;
  isPersonalized?: boolean;
}

export type IqArchetypeTitle =
  | 'Master Arbitrageur'
  | 'Passport Strategist'
  | 'Global Explorer'
  | 'Freedom Rookie';

export interface IqArchetypeInfo {
  title: IqArchetypeTitle;
  emoji: string;
  tagline: string;
  badgeClasses: string;
  gradientClasses: string;
}

export interface IqQuizResultSummary {
  score: number;
  correctCount: number;
  totalQuestions: number;
  streakBonus: number;
  maxStreak: number;
  elapsedSeconds: number;
  percentile: number;
  archetype: IqArchetypeInfo;
  badgeUnlocked: boolean;
}

export interface SavedScoutTripLite {
  id: string;
  title?: string;
  stops?: Array<{
    countryId?: string;
    countryName?: string;
    days?: number;
  }>;
}

export interface IqQuizPersonalizationContext {
  isAuthenticated: boolean;
  userProfile?: Partial<UserProfile> | null;
  savedCountryIds?: string[];
  scoutTrips?: SavedScoutTripLite[];
}

const SCHENGEN_IDS = new Set([
  'portugal',
  'spain',
  'france',
  'italy',
  'greece',
  'croatia',
  'germany',
  'netherlands',
  'austria',
  'belgium',
  'switzerland',
  'malta',
  'poland',
  'czech-republic',
  'hungary',
  'slovenia',
  'estonia',
  'latvia',
  'lithuania',
  'slovakia',
  'denmark',
  'sweden',
  'norway',
  'finland',
  'iceland',
  'luxembourg',
  'bulgaria',
  'romania',
]);

const NON_SCHENGEN_EUROPE_ADJACENT = [
  { id: 'cyprus', name: 'Cyprus', flag: '🇨🇾', code: 'CY' },
  { id: 'albania', name: 'Albania', flag: '🇦🇱', code: 'AL' },
  { id: 'montenegro', name: 'Montenegro', flag: '🇲🇪', code: 'ME' },
  { id: 'georgia', name: 'Georgia', flag: '🇬🇪', code: 'GE' },
  { id: 'united-kingdom', name: 'United Kingdom', flag: '🇬🇧', code: 'GB' },
  { id: 'ireland', name: 'Ireland', flag: '🇮🇪', code: 'IE' },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function findCountry(countries: Country[], idOrName?: string): Country | undefined {
  if (!idOrName) return undefined;
  const clean = idOrName.trim().toLowerCase();
  return countries.find(
    c =>
      c.id.toLowerCase() === clean ||
      c.name.toLowerCase() === clean ||
      c.code.toLowerCase() === clean
  );
}

function computeUserPortfolioUSD(profile?: Partial<UserProfile> | null): number {
  const inv = profile?.finances?.investments;
  if (inv) {
    const gross =
      (inv.savingsUSD || 0) +
      (inv.stocksMutualFundsUSD || 0) +
      (inv.realEstateUSD || 0) +
      (inv.goldUSD || 0) +
      (inv.othersUSD || 0);
    const liabilities = profile?.finances?.totalLiabilitiesUSD || 0;
    const net = Math.max(0, gross - liabilities);
    if (net >= 25000) return net;
  }
  if (profile?.freedomMapQuiz?.nestEggUSD && profile.freedomMapQuiz.nestEggUSD >= 25000) {
    return profile.freedomMapQuiz.nestEggUSD;
  }
  return 400000;
}

function formatUsdShort(amount: number): string {
  if (amount >= 1000000) {
    const m = amount / 1000000;
    return `$${m.toFixed(m % 1 === 0 ? 0 : 1)}M`;
  }
  if (amount >= 1000) {
    return `$${Math.round(amount / 1000)}k`;
  }
  return `$${Math.round(amount).toLocaleString()}`;
}

export function getArchetypeForScore(score: number): IqArchetypeInfo {
  if (score >= 90) {
    return {
      title: 'Master Arbitrageur',
      emoji: '👑',
      tagline: 'Elite command of global cost arbitrage, tax treaties & passport mobility.',
      badgeClasses: 'bg-amber-100 text-amber-950 border-amber-300',
      gradientClasses: 'from-amber-500 via-orange-500 to-rose-600',
    };
  }
  if (score >= 75) {
    return {
      title: 'Passport Strategist',
      emoji: '🧭',
      tagline: 'Sharp geopolitical & FIRE instincts—ready to optimize visas and runways.',
      badgeClasses: 'bg-indigo-100 text-indigo-950 border-indigo-300',
      gradientClasses: 'from-indigo-600 via-violet-600 to-teal-600',
    };
  }
  if (score >= 50) {
    return {
      title: 'Global Explorer',
      emoji: '🌍',
      tagline: 'Solid foundation across international havens with room to sharpen visa math.',
      badgeClasses: 'bg-teal-100 text-teal-950 border-teal-300',
      gradientClasses: 'from-teal-500 via-emerald-500 to-cyan-600',
    };
  }
  return {
    title: 'Freedom Rookie',
    emoji: '🌱',
    tagline: 'Just starting your geoarbitrage journey—huge runway savings await!',
    badgeClasses: 'bg-rose-100 text-rose-950 border-rose-300',
    gradientClasses: 'from-orange-500 via-rose-500 to-indigo-600',
  };
}

export function computeWeeklyPercentile(score: number): number {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  if (clamped >= 98) return 99;
  if (clamped >= 90) return Math.min(98, 90 + Math.round((clamped - 90) * 0.9));
  if (clamped >= 75) return Math.round(70 + ((clamped - 75) / 15) * 19);
  if (clamped >= 50) return Math.round(38 + ((clamped - 50) / 25) * 31);
  if (clamped >= 20) return Math.round(12 + ((clamped - 20) / 30) * 25);
  return Math.max(4, Math.round(clamped * 0.6));
}

export function computeIqResultSummary(
  answers: IqAttemptAnswer[],
  elapsedSeconds: number
): IqQuizResultSummary {
  const totalQuestions = answers.length || 10;
  const correctCount = answers.filter(a => a.isCorrect).length;

  let currentStreak = 0;
  let maxStreak = 0;
  for (const ans of answers) {
    if (ans.isCorrect) {
      currentStreak++;
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  // 10 pts per correct answer + modest speed/streak bonus (only if at least 1 correct, capped at 100)
  let rawBonus = 0;
  if (correctCount > 0 && correctCount < totalQuestions) {
    if (maxStreak >= 5) rawBonus += 4;
    else if (maxStreak >= 3) rawBonus += 2;
    if (elapsedSeconds <= 65 && correctCount >= 5) rawBonus += 3;
    else if (elapsedSeconds <= 95 && correctCount >= 3) rawBonus += 2;
    else if (elapsedSeconds <= 125 && correctCount >= 2) rawBonus += 1;
  }
  const basePoints = correctCount * 10;
  const score = correctCount === totalQuestions ? 100 : Math.min(100, basePoints + rawBonus);
  const streakBonus = Math.max(0, score - basePoints);

  return {
    score,
    correctCount,
    totalQuestions,
    streakBonus,
    maxStreak,
    elapsedSeconds: Math.max(1, Math.round(elapsedSeconds)),
    percentile: computeWeeklyPercentile(score),
    archetype: getArchetypeForScore(score),
    badgeUnlocked: score >= 80,
  };
}

/**
 * Generates personalized questions derived from logged-in user's saved finances,
 * target/saved countries, travel history, and Scout & Hop itineraries.
 */
function buildPersonalizedQuestions(
  countries: Country[],
  ctx: IqQuizPersonalizationContext
): IqQuizQuestion[] {
  const profile = ctx.userProfile;
  if (!ctx.isAuthenticated || !profile) return [];

  const questions: IqQuizQuestion[] = [];

  const targetCountry = findCountry(countries, profile.targetCountry);
  const residingCountry = findCountry(countries, profile.residingCountry || profile.originCountry);
  const savedCountries = (ctx.savedCountryIds || profile.savedCountryIds || [])
    .map(id => findCountry(countries, id))
    .filter((c): c is Country => Boolean(c));

  const tripCountries: Country[] = [];
  for (const trip of ctx.scoutTrips || []) {
    for (const stop of trip.stops || []) {
      const c = findCountry(countries, stop.countryId || stop.countryName);
      if (c && !tripCountries.some(x => x.id === c.id)) {
        tripCountries.push(c);
      }
    }
  }

  const visitedCountries = (profile.travelHistory || [])
    .map((v: VisitedCountry) => findCountry(countries, v.countryName))
    .filter((c): c is Country => Boolean(c));

  const userFocusCountries: Country[] = [];
  for (const c of [targetCountry, ...savedCountries, ...tripCountries, ...visitedCountries]) {
    if (c && !userFocusCountries.some(x => x.id === c.id)) {
      userFocusCountries.push(c);
    }
  }

  const savedBudgetUSD =
    profile.finances?.monthlyRetirementExpensesUSD ||
    profile.freedomMapQuiz?.monthlyBudgetUSD ||
    profile.monthlyBudgetUSD ||
    2200;
  const userCorpusUSD = computeUserPortfolioUSD(profile);

  // P1: Personalized runway gap comparing user's focus country vs a higher-cost or lower-cost comparison haven
  const anchorLow =
    userFocusCountries.find(c => c.costOfLiving.monthlyBudgetSingleUSD <= 1650) ||
    findCountry(countries, 'thailand') ||
    findCountry(countries, 'malaysia');
  const anchorHigh =
    userFocusCountries.find(
      c => c.id !== anchorLow?.id && c.costOfLiving.monthlyBudgetSingleUSD >= (anchorLow?.costOfLiving.monthlyBudgetSingleUSD || 1300) + 600
    ) ||
    findCountry(countries, 'spain') ||
    findCountry(countries, 'portugal') ||
    findCountry(countries, 'france');

  if (anchorLow && anchorHigh) {
    const lowCost = anchorLow.costOfLiving.monthlyBudgetSingleUSD;
    const highCost = anchorHigh.costOfLiving.monthlyBudgetSingleUSD;
    const referenceNestEgg = Math.min(Math.max(userCorpusUSD, 250000), 1200000);
    const monthsLow = referenceNestEgg / lowCost;
    const monthsHigh = referenceNestEgg / highCost;
    const diffYears = Math.max(2, Math.round((monthsLow - monthsHigh) / 12));

    const optValues = Array.from(
      new Set([
        diffYears,
        Math.max(1, Math.round(diffYears * 0.4)),
        Math.round(diffYears * 1.7 + 2),
        Math.round(diffYears * 2.4 + 4),
      ])
    ).slice(0, 4);

    while (optValues.length < 4) {
      optValues.push(optValues[optValues.length - 1] + 3);
    }

    const correctId = `p1-yr-${diffYears}`;
    const options: IqQuestionOption[] = shuffleArray(
      optValues.map(yrs => ({
        id: `p1-yr-${yrs}`,
        label: `~${yrs} years longer`,
        subLabel: yrs === diffYears ? `${anchorLow.name} geoarbitrage edge` : undefined,
      }))
    );

    const budgetContextText =
      savedBudgetUSD > 0
        ? `Factoring your saved ~$${Math.round(savedBudgetUSD).toLocaleString()}/mo profile baseline, roughly how many MORE years does a ${formatUsdShort(referenceNestEgg)} nest egg last in ${anchorLow.name} ($${lowCost.toLocaleString()}/mo) vs. ${anchorHigh.name} ($${highCost.toLocaleString()}/mo)?`
        : `Roughly how many more years does a ${formatUsdShort(referenceNestEgg)} portfolio last in ${anchorLow.name} vs. ${anchorHigh.name}?`;

    questions.push({
      id: 'personalized-runway-gap',
      category: 'personalized',
      categoryLabel: 'Your FIRE Runway',
      format: 'multiple-choice',
      isPersonalized: true,
      prompt: budgetContextText,
      options,
      correctOptionId: correctId,
      didYouKnow: `At $${lowCost.toLocaleString()}/mo single living costs vs. $${highCost.toLocaleString()}/mo in ${anchorHigh.name}, ${anchorLow.name} extends raw cash runway by roughly ${diffYears} years.`,
      highlightCountries: [anchorLow.name, anchorHigh.name],
    });
  }

  // P2: Personalized Target / Shortlist Visa Income Threshold
  const visaSubject =
    userFocusCountries.find(c => c.visa.minimumIncomeUSD > 0) || targetCountry;
  if (visaSubject) {
    const partnerPool = shuffleArray(
      countries.filter(
        c =>
          c.id !== visaSubject.id &&
          c.visa.minimumIncomeUSD > 0 &&
          Math.abs(c.visa.minimumIncomeUSD - visaSubject.visa.minimumIncomeUSD) >= 500
      )
    );
    const rival = partnerPool[0];
    if (rival) {
      const lower =
        visaSubject.visa.minimumIncomeUSD < rival.visa.minimumIncomeUSD ? visaSubject : rival;
      const higher = lower.id === visaSubject.id ? rival : visaSubject;
      questions.push({
        id: 'personalized-visa-income',
        category: 'personalized',
        categoryLabel: 'Your Watchlist Visas',
        format: 'higher-lower',
        isPersonalized: true,
        prompt: `For your saved haven ${visaSubject.name} (${visaSubject.visa.retirementVisaName}), is the minimum monthly passive income requirement LOWER or HIGHER than ${rival.name}'s ($${rival.visa.minimumIncomeUSD.toLocaleString()}/mo)?`,
        options: [
          {
            id: 'lower',
            label: `Lower in ${visaSubject.name}`,
            subLabel: 'Requires less monthly passive income',
            flag: visaSubject.flag,
            countryCode: visaSubject.code,
          },
          {
            id: 'higher',
            label: `Higher in ${visaSubject.name}`,
            subLabel: 'Requires more monthly passive income',
            flag: rival.flag,
            countryCode: rival.code,
          },
        ],
        correctOptionId: lower.id === visaSubject.id ? 'lower' : 'higher',
        didYouKnow: `${visaSubject.name}'s ${visaSubject.visa.retirementVisaName} sets its baseline around $${visaSubject.visa.minimumIncomeUSD.toLocaleString()}/mo compared to ~$${rival.visa.minimumIncomeUSD.toLocaleString()}/mo in ${rival.name} (saves $${Math.abs(higher.visa.minimumIncomeUSD - lower.visa.minimumIncomeUSD).toLocaleString()}/mo in proof).`,
        highlightCountries: [visaSubject.name, rival.name],
      });
    }
  }

  // P3: Personalized Healthcare / Safety / Fiber showdown featuring saved or target countries
  const focusPairA = userFocusCountries[0] || targetCountry || findCountry(countries, 'portugal');
  const focusPairB =
    userFocusCountries.find(
      c =>
        c.id !== focusPairA?.id &&
        Math.abs(c.lifestyle.healthcareScore - (focusPairA?.lifestyle.healthcareScore || 0)) >= 12
    ) ||
    countries.find(
      c =>
        c.id !== focusPairA?.id &&
        Math.abs(c.lifestyle.healthcareScore - (focusPairA?.lifestyle.healthcareScore || 0)) >= 14 &&
        ['portugal', 'spain', 'thailand', 'malaysia', 'costa-rica', 'panama', 'japan', 'mexico', 'greece'].includes(c.id)
    );

  if (focusPairA && focusPairB) {
    const winner =
      focusPairA.lifestyle.healthcareScore >= focusPairB.lifestyle.healthcareScore
        ? focusPairA
        : focusPairB;
    const loser = winner.id === focusPairA.id ? focusPairB : focusPairA;
    questions.push({
      id: 'personalized-healthcare-duel',
      category: 'personalized',
      categoryLabel: 'Your Shortlist Intel',
      format: 'higher-lower',
      isPersonalized: true,
      prompt: `Between ${focusPairA.name} (from your saved profile) and ${focusPairB.name}, which scores HIGHER on Refirely's Healthcare Quality Index?`,
      options: [
        {
          id: focusPairA.id,
          label: focusPairA.name,
          subLabel: `${focusPairA.capital} · ${focusPairA.region}`,
          flag: focusPairA.flag,
          countryCode: focusPairA.code,
        },
        {
          id: focusPairB.id,
          label: focusPairB.name,
          subLabel: `${focusPairB.capital} · ${focusPairB.region}`,
          flag: focusPairB.flag,
          countryCode: focusPairB.code,
        },
      ],
      correctOptionId: winner.id,
      didYouKnow: `${winner.name} scores ${winner.lifestyle.healthcareScore}/100 for healthcare quality vs. ${loser.lifestyle.healthcareScore}/100 in ${loser.name}, with private coverage averaging ~$${winner.costOfLiving.healthcareMonthlyUSD}/mo.`,
      highlightCountries: [focusPairA.name, focusPairB.name],
    });
  }

  // P4: Scout & Hop / Nomad Burn or Schengen check using user's trips/shortlist or origin
  const scoutOrSavedSchengen = userFocusCountries.find(c => SCHENGEN_IDS.has(c.id));
  if (scoutOrSavedSchengen) {
    const nonSchengenOption = shuffleArray(NON_SCHENGEN_EUROPE_ADJACENT)[0];
    const otherSchengen = shuffleArray(
      countries.filter(
        c => SCHENGEN_IDS.has(c.id) && c.id !== scoutOrSavedSchengen.id && c.id !== 'bulgaria' && c.id !== 'romania'
      )
    ).slice(0, 2);

    if (nonSchengenOption && otherSchengen.length === 2) {
      const options = shuffleArray([
        {
          id: nonSchengenOption.id,
          label: nonSchengenOption.name,
          subLabel: 'Non-Schengen European hub',
          flag: nonSchengenOption.flag,
          countryCode: nonSchengenOption.code,
        },
        {
          id: scoutOrSavedSchengen.id,
          label: scoutOrSavedSchengen.name,
          subLabel: 'In your saved shortlist/trips',
          flag: scoutOrSavedSchengen.flag,
          countryCode: scoutOrSavedSchengen.code,
        },
        ...otherSchengen.map(c => ({
          id: c.id,
          label: c.name,
          subLabel: 'European Union hub',
          flag: c.flag,
          countryCode: c.code,
        })),
      ]);

      questions.push({
        id: 'personalized-scout-schengen',
        category: 'personalized',
        categoryLabel: 'Your Scout & Hop Route',
        format: 'multiple-choice',
        isPersonalized: true,
        prompt: `You've shortlisted or mapped ${scoutOrSavedSchengen.name} (inside Schengen). Which nearby hub sits OUTSIDE the 90/180 Schengen clock so you can legally extend your European sabbatical?`,
        options,
        correctOptionId: nonSchengenOption.id,
        didYouKnow: `${nonSchengenOption.name} is outside the Schengen Area, making it a favorite legal "Schengen reset" stop after spending up to 90 days in ${scoutOrSavedSchengen.name}.`,
        highlightCountries: [scoutOrSavedSchengen.name, nonSchengenOption.name],
      });
    }
  } else if (residingCountry && targetCountry && residingCountry.id !== targetCountry.id) {
    // Compare monthly couple/nomad cost vs residing/origin benchmark
    const targetNomad = getCountryNomadProfile(targetCountry);
    const baseBurn = targetNomad.monthlyNomadBurnUSD;
    const wrongA = Math.round(baseBurn * 0.6 / 50) * 50;
    const wrongB = Math.round(baseBurn * 1.45 / 50) * 50;
    const wrongC = Math.round(baseBurn * 1.9 / 50) * 50;
    const options = shuffleArray([
      { id: 'exact', label: `~$${baseBurn.toLocaleString()}/mo` },
      { id: 'low', label: `~$${wrongA.toLocaleString()}/mo` },
      { id: 'high', label: `~$${wrongB.toLocaleString()}/mo` },
      { id: 'very-high', label: `~$${wrongC.toLocaleString()}/mo` },
    ]);
    questions.push({
      id: 'personalized-target-nomad-burn',
      category: 'personalized',
      categoryLabel: 'Your Target Haven',
      format: 'multiple-choice',
      isPersonalized: true,
      prompt: `For your target haven ${targetCountry.name}, what is the all-in monthly turnkey Digital Nomad burn (furnished short-term stay, coworking & dining)?`,
      options,
      correctOptionId: 'exact',
      didYouKnow: `Turnkey remote living in ${targetCountry.name} averages $${baseBurn.toLocaleString()}/mo ($${targetNomad.sixMonthRunwayUSD.toLocaleString()} for a 6-month scouting runway) with ${targetNomad.verifiedInternetMbps} Mbps fiber.`,
      highlightCountries: [targetCountry.name],
    });
  }

  return questions.slice(0, 4);
}

/**
 * Generates a curated, randomized bank of general Geoarbitrage, Visa, Tax, Healthcare & Schengen questions
 * derived live from the 209-country JSON dataset.
 */
function buildGeneralQuestionPool(
  countries: Country[],
  excludeQuestionIds: Set<string>
): IqQuizQuestion[] {
  const pool: IqQuizQuestion[] = [];

  const get = (id: string) => countries.find(c => c.id === id);

  // 1. Geoarbitrage $400k Portfolio Longevity Duel (Portugal vs Malaysia, or dynamic pair)
  const pt = get('portugal');
  const my = get('malaysia');
  const th = get('thailand');
  const es = get('spain');
  const vn = get('vietnam');
  const cr = get('costa-rica');
  const pa = get('panama');
  const mx = get('mexico');
  const gr = get('greece');
  const it = get('italy');
  const fr = get('france');
  const idn = get('indonesia');
  const hr = get('croatia');
  const ae = get('united-arab-emirates');
  const ge = get('georgia');
  const jp = get('japan');

  if (pt && my) {
    const ptYears = Math.round((400000 / (pt.costOfLiving.monthlyBudgetSingleUSD * 12)) * 10) / 10;
    const myYears = Math.round((400000 / (my.costOfLiving.monthlyBudgetSingleUSD * 12)) * 10) / 10;
    const diff = Math.round((myYears - ptYears) * 10) / 10;
    pool.push({
      id: 'gen-geo-400k-pt-my',
      category: 'geoarbitrage',
      categoryLabel: 'Geoarbitrage Math',
      format: 'higher-lower',
      prompt: `Which country stretches a $400k retirement portfolio ${Math.floor(diff)}+ years further for a single retiree: Portugal or Malaysia?`,
      options: [
        {
          id: 'malaysia',
          label: 'Malaysia',
          subLabel: 'Penang & Kuala Lumpur',
          flag: my.flag,
          countryCode: my.code,
        },
        {
          id: 'portugal',
          label: 'Portugal',
          subLabel: 'Lisbon, Porto & Algarve',
          flag: pt.flag,
          countryCode: pt.code,
        },
      ],
      correctOptionId: myYears > ptYears ? 'malaysia' : 'portugal',
      didYouKnow: `Malaysia's ~$${my.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo single cost stretches $400k to ~${myYears} years (raw runway) vs. ~${ptYears} years in Portugal ($${pt.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo).`,
      highlightCountries: ['Malaysia', 'Portugal'],
    });
  }

  // 2. Geoarbitrage: 4% SWR Under $500k Nest Egg
  if (th && pt && es && cr) {
    pool.push({
      id: 'gen-geo-4pct-under-500k',
      category: 'geoarbitrage',
      categoryLabel: 'Geoarbitrage Math',
      format: 'multiple-choice',
      prompt: `Using the classic 4% Safe Withdrawal Rate (25x annual expenses), which haven lets a single retiree reach 100% FIRE with under $450,000?`,
      options: shuffleArray([
        {
          id: 'thailand',
          label: 'Thailand',
          subLabel: 'Chiang Mai & Bangkok hubs',
          flag: th.flag,
          countryCode: th.code,
        },
        {
          id: 'spain',
          label: 'Spain',
          subLabel: 'Valencia & Costa del Sol',
          flag: es.flag,
          countryCode: es.code,
        },
        {
          id: 'portugal',
          label: 'Portugal',
          subLabel: 'Algarve & Lisbon',
          flag: pt.flag,
          countryCode: pt.code,
        },
        {
          id: 'costa-rica',
          label: 'Costa Rica',
          subLabel: 'Central Valley & Guanacaste',
          flag: cr.flag,
          countryCode: cr.code,
        },
      ]),
      correctOptionId: 'thailand',
      didYouKnow: `Thailand averages $${th.costOfLiving.monthlyBudgetSingleUSD.toLocaleString()}/mo for a single retiree—requiring a ~$${Math.round(th.costOfLiving.monthlyBudgetSingleUSD * 12 * 25 / 1000).toLocaleString()}k nest egg at 4% SWR vs. ~$${Math.round(es.costOfLiving.monthlyBudgetSingleUSD * 12 * 25 / 1000).toLocaleString()}k in Spain.`,
      highlightCountries: ['Thailand'],
    });
  }

  // 3. Geoarbitrage Dynamic Pair Comparison (Higher/Lower Nomad Burn)
  if (idn && pt) {
    const idnProfile = getCountryNomadProfile(idn);
    const ptProfile = getCountryNomadProfile(pt);
    pool.push({
      id: 'gen-geo-nomad-burn-idn-pt',
      category: 'geoarbitrage',
      categoryLabel: 'Nomad Cash Burn',
      format: 'higher-lower',
      prompt: `Higher or Lower: Turnkey digital nomad living in Portugal costs $${ptProfile.monthlyNomadBurnUSD.toLocaleString()}/mo. Is Bali (Indonesia) HIGHER or LOWER?`,
      options: [
        {
          id: 'lower',
          label: 'Lower in Indonesia',
          subLabel: 'Cheaper monthly nomad runway',
          flag: idn.flag,
          countryCode: idn.code,
        },
        {
          id: 'higher',
          label: 'Higher in Indonesia',
          subLabel: 'More expensive than Portugal',
          flag: pt.flag,
          countryCode: pt.code,
        },
      ],
      correctOptionId: idnProfile.monthlyNomadBurnUSD < ptProfile.monthlyNomadBurnUSD ? 'lower' : 'higher',
      didYouKnow: `Bali/Indonesia averages $${idnProfile.monthlyNomadBurnUSD.toLocaleString()}/mo for nomads ($${idnProfile.sixMonthRunwayUSD.toLocaleString()} for 6 months), roughly half of Portugal's $${ptProfile.monthlyNomadBurnUSD.toLocaleString()}/mo.`,
      highlightCountries: ['Indonesia', 'Portugal'],
    });
  }

  // 4. Geoarbitrage: Dynamic Affordable Luxury Center Rent Quiz from Dataset
  if (vn && es && it && jp) {
    const candidates = [vn, es, it, jp].sort(
      (a, b) => a.costOfLiving.rent1BedCenterUSD - b.costOfLiving.rent1BedCenterUSD
    );
    const cheapest = candidates[0];
    pool.push({
      id: 'gen-geo-rent-center',
      category: 'geoarbitrage',
      categoryLabel: 'Housing Arbitrage',
      format: 'multiple-choice',
      prompt: `Which country has the LOWEST average city-center 1-bedroom apartment rent on Refirely's index?`,
      options: shuffleArray(
        candidates.map(c => ({
          id: c.id,
          label: c.name,
          subLabel: c.capital,
          flag: c.flag,
          countryCode: c.code,
        }))
      ),
      correctOptionId: cheapest.id,
      didYouKnow: `A prime 1-bedroom city-center apartment in ${cheapest.name} averages just $${cheapest.costOfLiving.rent1BedCenterUSD.toLocaleString()}/mo, compared to $${candidates[candidates.length - 1].costOfLiving.rent1BedCenterUSD.toLocaleString()}/mo in ${candidates[candidates.length - 1].name}.`,
      highlightCountries: [cheapest.name],
    });
  }

  // 5. Visa Threshold: Thailand DTV
  if (th) {
    const thNomad = getCountryNomadProfile(th);
    pool.push({
      id: 'gen-visa-thailand-dtv',
      category: 'visa',
      categoryLabel: 'Visa Intelligence',
      format: 'multiple-choice',
      prompt: `Thailand's 5-year Destination Thailand Visa (DTV) unlocks 180-day stays per entry for remote workers. What financial proof is its main qualifier?`,
      options: shuffleArray([
        {
          id: 'savings-500k',
          label: '~500,000 THB (~$14k) in liquid bank savings',
          subLabel: 'Zero minimum monthly salary mandate',
        },
        {
          id: 'income-4500',
          label: 'At least $4,500/month in local Thai payroll',
        },
        {
          id: 'property-250k',
          label: '$250,000+ Bangkok condo purchase',
        },
        {
          id: 'age-50',
          label: 'Must be age 50+ with an annuity pension',
        },
      ]),
      correctOptionId: 'savings-500k',
      didYouKnow: `${thNomad.remoteWorkVisaDetails}`,
      highlightCountries: ['Thailand'],
    });
  }

  // 6. Visa Threshold: Portugal D7 vs Spain NLV vs Costa Rica Pensionado
  if (pt && es && cr && pa) {
    const ordered = [pt, es, cr, pa].sort((a, b) => a.visa.minimumIncomeUSD - b.visa.minimumIncomeUSD);
    const highest = ordered[ordered.length - 1];
    pool.push({
      id: 'gen-visa-highest-passive',
      category: 'visa',
      categoryLabel: 'Visa Thresholds',
      format: 'multiple-choice',
      prompt: `Among these four flagship retirement visas, which requires the HIGHEST monthly passive income threshold?`,
      options: shuffleArray(
        ordered.map(c => ({
          id: c.id,
          label: `${c.name}`,
          subLabel: c.visa.retirementVisaName.split('(')[0].trim(),
          flag: c.flag,
          countryCode: c.code,
        }))
      ),
      correctOptionId: highest.id,
      didYouKnow: `${highest.name}'s ${highest.visa.retirementVisaName} requires ~$${highest.visa.minimumIncomeUSD.toLocaleString()}/mo (400% of IPREM), more than double Portugal's D7 (~$${pt.visa.minimumIncomeUSD.toLocaleString()}/mo).`,
      highlightCountries: [highest.name, 'Portugal'],
    });
  }

  // 7. Visa Threshold: Golden Visa / Residency Pivot
  pool.push({
    id: 'gen-visa-portugal-2026',
    category: 'visa',
    categoryLabel: 'Visa Rules',
    format: 'multiple-choice',
    prompt: `Which European haven dropped residential real estate from its Golden Visa program, pushing most retirees to the €870–€920/mo D7 passive income track?`,
    options: shuffleArray([
      { id: 'portugal', label: 'Portugal', flag: '🇵🇹', countryCode: 'PT' },
      { id: 'greece', label: 'Greece', flag: '🇬🇷', countryCode: 'GR' },
      { id: 'malta', label: 'Malta', flag: '🇲🇹', countryCode: 'MT' },
      { id: 'cyprus', label: 'Cyprus', flag: '🇨🇾', countryCode: 'CY' },
    ]),
    correctOptionId: 'portugal',
    didYouKnow: `Portugal removed direct residential real estate purchases from Golden Visa eligibility, making the D7 (~$${pt?.visa.minimumIncomeUSD || 990}/mo passive income) and D8 Nomad tracks the top relocation pathways.`,
    highlightCountries: ['Portugal'],
  });

  // 8. Tax Regimes: Italy 7% Flat Tax vs Territorial Tax
  if (it && es && pt && fr) {
    pool.push({
      id: 'gen-tax-italy-7pct',
      category: 'tax',
      categoryLabel: 'Tax Regimes',
      format: 'multiple-choice',
      prompt: `Which EU country lets qualifying foreign pensioners pay a flat 7% tax on all foreign-sourced income when moving to small southern towns (under 20,000 residents)?`,
      options: shuffleArray([
        { id: 'italy', label: 'Italy', subLabel: '7% Mezzogiorno Retiree Regime', flag: it.flag, countryCode: it.code },
        { id: 'france', label: 'France', subLabel: 'Progressive residency tax', flag: fr.flag, countryCode: fr.code },
        { id: 'spain', label: 'Spain', subLabel: 'Worldwide progressive income tax', flag: es.flag, countryCode: es.code },
        { id: 'portugal', label: 'Portugal', subLabel: 'NHR 2.0 (IFICI+)', flag: pt.flag, countryCode: pt.code },
      ]),
      correctOptionId: 'italy',
      didYouKnow: `Italy's 7% Flat Tax Regime applies for up to 10 tax years for new residents receiving foreign pensions in qualifying municipalities in Sicily, Calabria, Puglia, Sardinia, and southern regions.`,
      highlightCountries: ['Italy'],
    });
  }

  // 9. Tax Regimes: Territorial Taxation
  if (pa && es && fr && pt) {
    pool.push({
      id: 'gen-tax-territorial-panama',
      category: 'tax',
      categoryLabel: 'Tax Regimes',
      format: 'multiple-choice',
      prompt: `Which country operates a strict TERRITORIAL tax regime—meaning 0% local income tax on foreign dividends, capital gains, and remote client earnings?`,
      options: shuffleArray([
        { id: 'panama', label: 'Panama', subLabel: 'Central America Pensionado Hub', flag: pa.flag, countryCode: pa.code },
        { id: 'spain', label: 'Spain', subLabel: 'EU Residency', flag: es.flag, countryCode: es.code },
        { id: 'france', label: 'France', subLabel: 'EU Residency', flag: fr.flag, countryCode: fr.code },
        { id: 'portugal', label: 'Portugal', subLabel: 'EU Residency', flag: pt.flag, countryCode: pt.code },
      ]),
      correctOptionId: 'panama',
      didYouKnow: `Panama's territorial tax system strictly taxes income generated inside Panama—leaving foreign pensions, overseas ETF dividends, and offshore remote income untaxed locally.`,
      highlightCountries: ['Panama'],
    });
  }

  // 10. Tax Regimes: 0% Personal Income Tax vs Flat Tax
  if (ae && gr && my && ge) {
    pool.push({
      id: 'gen-tax-zero-uae',
      category: 'tax',
      categoryLabel: 'Tax Strategy',
      format: 'multiple-choice',
      prompt: `Which global nomad & wealth hub charges 0% personal income tax and 0% capital gains tax on individuals regardless of where income is sourced?`,
      options: shuffleArray([
        { id: 'uae', label: 'United Arab Emirates', subLabel: 'Dubai & Abu Dhabi Golden/Remote Visa', flag: ae.flag, countryCode: ae.code },
        { id: 'greece', label: 'Greece', subLabel: '7% flat foreign pension option', flag: gr.flag, countryCode: gr.code },
        { id: 'croatia', label: 'Croatia', subLabel: '1-year DNV tax exemption', flag: '🇭🇷', countryCode: 'HR' },
        { id: 'malaysia', label: 'Malaysia', subLabel: 'Territorial / remittance rules', flag: my.flag, countryCode: my.code },
      ]),
      correctOptionId: 'uae',
      didYouKnow: `The UAE maintains 0% personal income and capital gains taxes for residents, alongside a 1-year Virtual Working Program and 10-year Golden Visa pathways.`,
      highlightCountries: ['United Arab Emirates'],
    });
  }

  // 11. Healthcare / Safety Score Duel from live JSON data
  const safePool = countries.filter(c =>
    ['portugal', 'japan', 'spain', 'thailand', 'malaysia', 'mexico', 'colombia', 'croatia', 'costa-rica'].includes(c.id)
  );
  if (safePool.length >= 2) {
    const shuffled = shuffleArray(safePool);
    let pairFound: [Country, Country] | null = null;
    for (let i = 0; i < shuffled.length && !pairFound; i++) {
      for (let j = i + 1; j < shuffled.length; j++) {
        if (Math.abs(shuffled[i].lifestyle.safetyScore - shuffled[j].lifestyle.safetyScore) >= 15) {
          pairFound = [shuffled[i], shuffled[j]];
          break;
        }
      }
    }
    if (pairFound) {
      const [cA, cB] = pairFound;
      const safer = cA.lifestyle.safetyScore >= cB.lifestyle.safetyScore ? cA : cB;
      const lessSafe = safer.id === cA.id ? cB : cA;
      pool.push({
        id: `gen-safety-${cA.id}-${cB.id}`,
        category: 'healthcare-safety',
        categoryLabel: 'Safety Index',
        format: 'higher-lower',
        prompt: `Which destination scores HIGHER on Refirely's Safety Index: ${cA.name} or ${cB.name}?`,
        options: [
          { id: cA.id, label: cA.name, subLabel: `${cA.region}`, flag: cA.flag, countryCode: cA.code },
          { id: cB.id, label: cB.name, subLabel: `${cB.region}`, flag: cB.flag, countryCode: cB.code },
        ],
        correctOptionId: safer.id,
        didYouKnow: `${safer.name} ranks higher with a ${safer.lifestyle.safetyScore}/100 safety score compared to ${lessSafe.lifestyle.safetyScore}/100 in ${lessSafe.name}.`,
        highlightCountries: [safer.name, lessSafe.name],
      });
    }
  }

  // 12. Healthcare Quality Duel (Japan / Spain / Thailand / Malaysia vs Costa Rica / Mexico)
  if (es && mx) {
    const winner = es.lifestyle.healthcareScore >= mx.lifestyle.healthcareScore ? es : mx;
    const other = winner.id === es.id ? mx : es;
    pool.push({
      id: 'gen-healthcare-es-mx',
      category: 'healthcare-safety',
      categoryLabel: 'Healthcare Index',
      format: 'higher-lower',
      prompt: `Higher or Lower: Mexico scores ${mx.lifestyle.healthcareScore}/100 in healthcare quality. Is Spain's healthcare score HIGHER or LOWER?`,
      options: [
        { id: 'higher', label: 'Higher in Spain', flag: es.flag, countryCode: es.code },
        { id: 'lower', label: 'Lower in Spain', flag: mx.flag, countryCode: mx.code },
      ],
      correctOptionId: es.lifestyle.healthcareScore >= mx.lifestyle.healthcareScore ? 'higher' : 'lower',
      didYouKnow: `${winner.name} achieves an exceptional ${winner.lifestyle.healthcareScore}/100 healthcare score (vs. ${other.lifestyle.healthcareScore}/100 in ${other.name}), with private health insurance averaging ~$${winner.costOfLiving.healthcareMonthlyUSD}/mo.`,
      highlightCountries: ['Spain', 'Mexico'],
    });
  }

  // 13. Fiber Speed Higher/Lower for Nomads
  if (th && cr) {
    const thN = getCountryNomadProfile(th);
    const crN = getCountryNomadProfile(cr);
    pool.push({
      id: 'gen-fiber-th-cr',
      category: 'healthcare-safety',
      categoryLabel: 'Remote Infrastructure',
      format: 'higher-lower',
      prompt: `Higher or Lower: Costa Rica's median broadband averages ${crN.verifiedInternetMbps} Mbps. Is Thailand's verified fiber broadband HIGHER or LOWER?`,
      options: [
        { id: 'higher', label: 'Higher in Thailand', flag: th.flag, countryCode: th.code },
        { id: 'lower', label: 'Lower in Thailand', flag: cr.flag, countryCode: cr.code },
      ],
      correctOptionId: thN.verifiedInternetMbps > crN.verifiedInternetMbps ? 'higher' : 'lower',
      didYouKnow: `Thailand delivers ultra-fast fiber averaging ${thN.verifiedInternetMbps} Mbps (${thN.internetReliability}) across Chiang Mai, Bangkok, and Phuket—compared to ${crN.verifiedInternetMbps} Mbps in Costa Rica.`,
      highlightCountries: ['Thailand', 'Costa Rica'],
    });
  }

  // 14. Schengen 90/180 Rule Mechanics
  pool.push({
    id: 'gen-schengen-90-180-rule',
    category: 'schengen-nomad',
    categoryLabel: 'Schengen 90/180',
    format: 'multiple-choice',
    prompt: `Under Europe's Schengen 90/180-day rule, how does the 90-day visa-free limit actually count your travel days?`,
    options: shuffleArray([
      {
        id: 'rolling-total',
        label: '90 days COMBINED across all 29 Schengen countries in any rolling 180-day window',
      },
      {
        id: 'per-country',
        label: '90 days per individual country (border hopping resets the clock)',
      },
      {
        id: 'calendar-quarter',
        label: '90 days per fixed calendar quarter starting January 1',
      },
      {
        id: '180-consecutive',
        label: '180 consecutive days per year with one 24-hour exit',
      },
    ]),
    correctOptionId: 'rolling-total',
    didYouKnow: `All 29 Schengen nations share one unified rolling clock: spending 45 days in Portugal plus 45 days in Spain uses 90 of 90 permitted days in the trailing 180-day period.`,
  });

  // 15. Non-Schengen Escape Hub Question
  if (hr && pt && gr) {
    const resetPick = shuffleArray(NON_SCHENGEN_EUROPE_ADJACENT.slice(0, 4))[0];
    pool.push({
      id: `gen-schengen-reset-${resetPick.id}`,
      category: 'schengen-nomad',
      categoryLabel: 'Schengen 90/180',
      format: 'multiple-choice',
      prompt: `After spending 85 days in Portugal and Spain, which European destination sits OUTSIDE the Schengen Zone so your 90/180 clock pauses while you stay there?`,
      options: shuffleArray([
        {
          id: resetPick.id,
          label: resetPick.name,
          subLabel: 'Non-Schengen territory',
          flag: resetPick.flag,
          countryCode: resetPick.code,
        },
        {
          id: hr.id,
          label: 'Croatia',
          subLabel: 'Adriatic coast (Joined Schengen 2023)',
          flag: hr.flag,
          countryCode: hr.code,
        },
        {
          id: gr.id,
          label: 'Greece',
          subLabel: 'Aegean islands & Athens',
          flag: gr.flag,
          countryCode: gr.code,
        },
        {
          id: 'italy',
          label: 'Italy',
          subLabel: 'Southern Europe',
          flag: '🇮🇹',
          countryCode: 'IT',
        },
      ]),
      correctOptionId: resetPick.id,
      didYouKnow: `Croatia joined the Schengen Zone in 2023 alongside Greece and Italy, making ${resetPick.name} one of the top legal non-Schengen hubs for slowing down while Schengen days roll off.`,
      highlightCountries: [resetPick.name, 'Croatia'],
    });
  }

  return shuffleArray(pool.filter(q => !excludeQuestionIds.has(q.id)));
}

/**
 * Dynamically assembles a crisp 10-question Global Freedom IQ session.
 * Zero external AI calls: runs 100% client-side over Refirely's 209-country dataset + Firebase profile state.
 */
export function generateIqQuizQuestions(
  countries: Country[],
  ctx: IqQuizPersonalizationContext
): IqQuizQuestion[] {
  const personalized = ctx.isAuthenticated
    ? buildPersonalizedQuestions(countries, ctx).slice(0, 4)
    : [];

  const excludeIds = new Set<string>(personalized.map(q => q.id));

  // Avoid asking duplicate topic pair if personalized already covered Portugal/Malaysia or Thailand/Spain
  if (personalized.some(q => q.id === 'personalized-runway-gap' && q.highlightCountries?.includes('Thailand') && q.highlightCountries?.includes('Spain'))) {
    excludeIds.add('gen-geo-4pct-under-500k');
  }

  const generalPool = buildGeneralQuestionPool(countries, excludeIds);

  // Ensure balanced topic coverage across categories when picking remaining questions
  const needed = Math.max(0, 10 - personalized.length);
  const selectedGeneral: IqQuizQuestion[] = [];
  const categoriesPriority: IqQuestionCategory[] = [
    'geoarbitrage',
    'visa',
    'tax',
    'schengen-nomad',
    'healthcare-safety',
  ];

  // First pass: guarantee at least 1 question from each core category
  for (const cat of categoriesPriority) {
    if (selectedGeneral.length >= needed) break;
    const match = generalPool.find(q => q.category === cat && !selectedGeneral.includes(q));
    if (match) selectedGeneral.push(match);
  }

  // Second pass: fill remaining slots with varied general questions
  for (const q of generalPool) {
    if (selectedGeneral.length >= needed) break;
    if (!selectedGeneral.includes(q)) {
      selectedGeneral.push(q);
    }
  }

  // Interleave personalized questions nicely (e.g., Q2, Q5, Q8, Q10) so the flow feels tailored without clustering
  if (personalized.length === 0) {
    return selectedGeneral.slice(0, 10);
  }

  const combined: IqQuizQuestion[] = [];
  const pQueue = [...personalized];
  const gQueue = [...selectedGeneral];

  for (let idx = 0; idx < 10; idx++) {
    const shouldPlacePersonalized =
      pQueue.length > 0 && (idx === 1 || idx === 4 || idx === 6 || idx === 8 || gQueue.length === 0);
    if (shouldPlacePersonalized) {
      combined.push(pQueue.shift()!);
    } else if (gQueue.length > 0) {
      combined.push(gQueue.shift()!);
    } else if (pQueue.length > 0) {
      combined.push(pQueue.shift()!);
    }
  }

  return combined.slice(0, 10);
}
