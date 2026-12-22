export interface FireFaqItem {
  question: string;
  answer: string;
}

export interface FireHowToStep {
  name: string;
  text: string;
}

export const FIRE_CALCULATOR_HOWTO_STEPS: FireHowToStep[] = [
  {
    name: 'Enter your household expenses and investable assets',
    text: 'Provide your current monthly spending (individual or couple), investable assets (cash, stocks, mutual funds, optional real estate/gold), outstanding loans, and any continuing passive income such as pensions, dividends, or rentals.',
  },
  {
    name: 'Set withdrawal rate, return, and inflation assumptions',
    text: 'Choose your Safe Withdrawal Rate (4.0% standard, or conservative 3.5% / 3.25% for 40-to-50-year horizons), expected annual investment growth, and assumed inflation rate to model real purchasing power.',
  },
  {
    name: 'Select or benchmark across 209 retirement destinations',
    text: 'Compare local cost-of-living baselines across 209 countries in USD or your home currency—covering rent, utilities, groceries, private healthcare estimates, and visa income floors.',
  },
  {
    name: 'Stress-test inflation, 50-year runway, or nomad burn',
    text: 'Review your required FIRE nest egg, 10-year inflation stress test, 50-year survival timeline, or switch to Digital Nomad mode to measure how many months your liquid cash buffer funds short-term furnished travel.',
  },
];

export const FIRE_CALCULATOR_FAQS: FireFaqItem[] = [
  {
    question: 'What is the international FIRE calculator?',
    answer:
      'The international FIRE calculator is a free planning tool that estimates the investment portfolio required to reach Financial Independence and Retire Early (FIRE) while accounting for the cost of living, currency conversion, inflation, healthcare, and visa thresholds across 209 countries.',
  },
  {
    question: 'How does international geo-arbitrage reduce my FIRE number?',
    answer:
      'Your core FIRE target equals net annual living expenses divided by your Safe Withdrawal Rate (25x at a 4.0% SWR). Every $1,000 per month trimmed from recurring spending lowers a 4.0% target portfolio by $300,000. Relocating from a high-cost city to a lower-cost destination reduces required capital and can shorten your accumulation timeline by several years.',
  },
  {
    question: 'Should I use a 4.0% withdrawal rate or a lower rate like 3.5% abroad?',
    answer:
      'The 4.0% withdrawal rule (25x annual expenses) originated as a 30-year historical planning benchmark, not a guaranteed safe outcome. Early retirees planning 40-to-50-year horizons abroad—or seeking extra margin against currency swings, tax changes, and healthcare inflation—often stress-test at 3.5% (28.6x) or 3.25% (30.8x).',
  },
  {
    question: 'How do individual expenses compare with couple expenses abroad?',
    answer:
      'A couple rarely spends twice as much as a solo retiree. Fixed household costs such as a 1-bedroom apartment, fiber internet, and base utilities are shared, while variable items like groceries, dining, private health insurance, flights, and visa fees scale per person. In practice, typical couple budgets in the calculator run roughly 40% to 50% above individual budgets.',
  },
  {
    question: 'How are currency conversion and inflation factored in?',
    answer:
      'All 209 country cost benchmarks are normalized in USD so destinations can be compared on an apples-to-apples basis, with dual display in your selected home currency. Inflation compounds annual expenses over time, letting you inspect a 10-year inflation stress test alongside real (inflation-adjusted) versus nominal portfolio targets. Always maintain a buffer for foreign exchange fluctuations.',
  },
  {
    question: 'How does Digital Nomad Runway differ from full FIRE?',
    answer:
      'Full FIRE models replacing 100% of ongoing living costs indefinitely through portfolio withdrawals and continuing passive income. Digital Nomad Runway measures how many months your liquid cash savings cover short-term furnished housing, coworking, and daily burn after offsetting any remote client or freelance income.',
  },
];

export const FIRE_BENCHMARK_COUNTRY_IDS = [
  'portugal',
  'spain',
  'thailand',
  'malaysia',
  'mexico',
  'costa-rica',
  'panama',
  'greece',
  'italy',
  'vietnam',
];
