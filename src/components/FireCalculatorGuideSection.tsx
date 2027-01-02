import React from 'react';
import type { Country } from '../types';
import {
  FIRE_CALCULATOR_FAQS,
  FIRE_CALCULATOR_HOWTO_STEPS,
  FIRE_BENCHMARK_COUNTRY_IDS,
} from '../data/fireCalculatorSeoContent';

type GuideNavView = 'explore' | 'compare' | 'visa-check';

interface FireCalculatorGuideSectionProps {
  countries: Country[];
  onNavigateView?: (view: GuideNavView) => void;
  onNavigateCountry?: (countryId: string) => void;
  compactHeader?: boolean;
}

function fmtUsd(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

function computeAnnualPeriodicReserve(region: string, isCouple: boolean): number {
  if (isCouple) {
    return (region === 'Americas' ? 1700 : 2800) + 800 + 1800 + 1100;
  }
  return (region === 'Americas' ? 850 : 1400) + 450 + 1200 + 600;
}

/**
 * Pure, SSR-safe educational & methodology guide rendered identically in BOTH:
 * 1) Static prerendered HTML (/fire-calculator) via src/entry-server.tsx
 * 2) Interactive client page via src/components/FireCalculatorPage.tsx
 *
 * Avoids browser-only globals, hooks, or animation wrappers so search engine
 * crawlers and non-JS extractors receive complete semantic content immediately.
 */
export const FireCalculatorGuideSection: React.FC<FireCalculatorGuideSectionProps> = ({
  countries,
  onNavigateView,
  onNavigateCountry,
  compactHeader = false,
}) => {
  const byId = new Map(countries.map(c => [c.id.toLowerCase(), c]));
  const thailand = byId.get('thailand');
  const portugal = byId.get('portugal');
  const mexico = byId.get('mexico');

  // Worked Example 1: Solo Early Retiree ($4,500/mo home base -> Thailand)
  const ex1HomeMo = 4500;
  const ex1TargetMo = thailand?.costOfLiving.monthlyBudgetSingleUSD ?? 1350;
  const ex1TargetAnnual = ex1TargetMo * 12;
  const ex1HomeFire4 = ex1HomeMo * 12 * 25;
  const ex1TargetFire4 = ex1TargetAnnual * 25;
  const ex1TargetFire35 = Math.round(ex1TargetAnnual / 0.035);
  const ex1ReserveYr = computeAnnualPeriodicReserve(thailand?.region || 'Asia', false);
  const ex1LoadedFire4 = (ex1TargetAnnual + ex1ReserveYr) * 25;
  const ex1SavingsPct = Math.round(((ex1HomeFire4 - ex1TargetFire4) / ex1HomeFire4) * 100);

  // Worked Example 2: Retired Couple ($6,000/mo home base -> Portugal)
  const ex2HomeMo = 6000;
  const ex2TargetMo = portugal?.costOfLiving.monthlyBudgetCoupleUSD ?? 2850;
  const ex2TargetAnnual = ex2TargetMo * 12;
  const ex2HomeFire4 = ex2HomeMo * 12 * 25;
  const ex2TargetFire4 = ex2TargetAnnual * 25;
  const ex2TargetFire35 = Math.round(ex2TargetAnnual / 0.035);
  const ex2ReserveYr = computeAnnualPeriodicReserve(portugal?.region || 'Europe', true);
  const ex2LoadedFire4 = (ex2TargetAnnual + ex2ReserveYr) * 25;
  const ex2SavingsPct = Math.round(((ex2HomeFire4 - ex2TargetFire4) / ex2HomeFire4) * 100);

  // Worked Example 3: Individual vs. Couple + 10-Year Inflation Stress Test (Mexico)
  const ex3SingleMo = mexico?.costOfLiving.monthlyBudgetSingleUSD ?? 1650;
  const ex3CoupleMo = mexico?.costOfLiving.monthlyBudgetCoupleUSD ?? 2400;
  const ex3CouplePremiumPct = Math.round(((ex3CoupleMo - ex3SingleMo) / ex3SingleMo) * 100);
  const ex3SingleFire4 = ex3SingleMo * 12 * 25;
  const ex3CoupleFire4 = ex3CoupleMo * 12 * 25;
  const inflationFactor10y = Math.pow(1.03, 10);
  const ex3SingleMo10y = Math.round(ex3SingleMo * inflationFactor10y);
  const ex3SingleFire10y = ex3SingleMo10y * 12 * 25;
  const ex3CoupleMo10y = Math.round(ex3CoupleMo * inflationFactor10y);
  const ex3CoupleFire10y = ex3CoupleMo10y * 12 * 25;

  const benchmarkCountries = FIRE_BENCHMARK_COUNTRY_IDS.map(id => byId.get(id)).filter(
    (c): c is Country => Boolean(c)
  );

  const handleNavLink = (e: React.MouseEvent<HTMLAnchorElement>, view: GuideNavView) => {
    if (!onNavigateView) return;
    e.preventDefault();
    onNavigateView(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCountryLink = (e: React.MouseEvent<HTMLAnchorElement>, countryId: string) => {
    if (!onNavigateCountry) return;
    e.preventDefault();
    onNavigateCountry(countryId);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="space-y-8 text-slate-900">
      {/* 1. What Is the International FIRE Calculator? */}
      <section
        id="what-is-international-fire-calculator"
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Guide &amp; Methodology
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              What Is the International FIRE Calculator?
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              The <strong>international FIRE calculator</strong> estimates the investment portfolio
              required to achieve <strong>Financial Independence and Retire Early (FIRE)</strong>{' '}
              while factoring in the real cost of living across <strong>{countries.length} countries</strong>.
              Instead of assuming you must fund retirement expenses in an expensive home city, it
              compares your portfolio, withdrawal rate, inflation, currency, and passive income
              against lower-cost destinations worldwide—and includes a separate{' '}
              <strong>Digital Nomad Runway</strong> mode for remote workers planning shorter
              stays.
            </p>
          </div>
          {!compactHeader && (
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <a
                href="/explore"
                onClick={e => handleNavLink(e, 'explore')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900"
              >
                Explore {countries.length} Countries
              </a>
              <a
                href="/compare"
                onClick={e => handleNavLink(e, 'compare')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-900"
              >
                Compare Countries
              </a>
              <a
                href="/visa-check"
                onClick={e => handleNavLink(e, 'visa-check')}
                className="rounded-xl border border-cyan-200 bg-cyan-50 px-3.5 py-2 text-cyan-900 hover:bg-cyan-100"
              >
                Global Visa Check
              </a>
            </div>
          )}
        </div>

        {/* Core Formula Callout */}
        <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-white to-teal-50/80 p-5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">
            Core International FIRE Formula
          </p>
          <p className="mt-2 font-mono text-sm font-extrabold text-slate-900 sm:text-base">
            FIRE Target = ((Annual Expenses &minus; Annual Continuing Passive Income) &divide; SWR) + Future Lump-Sum Goals
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Example shorthand: at a <strong>4.0% Safe Withdrawal Rate (SWR)</strong>, dividing by
            0.04 is the same as multiplying net annual spending by <strong>25&times;</strong>. At a
            more conservative <strong>3.5% SWR</strong>, the multiplier is{' '}
            <strong>28.6&times;</strong>. Your net investable corpus equals FIRE-eligible assets
            (cash, equities/mutual funds, plus optional property or gold) minus outstanding loans.
          </p>
        </div>
      </section>

      {/* 2. How Does It Work? (4-Step Walkthrough) */}
      <section
        id="how-fire-calculator-works"
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-1.5 pb-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
            Step-by-Step Process
          </p>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            How the Calculator Works
          </h2>
          <p className="max-w-3xl text-sm text-slate-600">
            Whether you are budgeting for permanent early retirement abroad or testing a 12-month
            location-independent sabbatical, the calculator follows four transparent steps:
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FIRE_CALCULATOR_HOWTO_STEPS.map((step, idx) => (
            <li
              key={step.name}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-2"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 font-mono text-xs font-black text-white">
                0{idx + 1}
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">{step.name}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Key Modeling Assumptions */}
      <section
        id="fire-calculator-assumptions"
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-1.5 pb-5 border-b border-slate-100">
          <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">
            Transparent Methodology
          </p>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Key Assumptions Behind Every Estimate
          </h2>
          <p className="max-w-3xl text-sm text-slate-600">
            Every retirement projection depends on clear inputs. Below is how ReFirely models each
            assumption—and what you should adjust for your own situation:
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">1. Annual Expenses (Core vs. Loaded)</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Baseline targets multiply monthly living costs (rent, utilities, groceries, local
              dining, transit, and routine private insurance) by 12. In individual country dossiers,
              we also show <strong>Fully Loaded</strong> totals that add annualized periodic
              reserves for home-country flights, visa renewals, electronics replacement, and setup
              buffers.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">2. The 4% Withdrawal-Rate Assumption</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              The 4.0% SWR (25&times; annual spending) comes from historical 30-year stock/bond
              backtests and is a <strong>planning assumption, not a guaranteed outcome</strong>.
              Early retirees with 40–50 year horizons or lower risk tolerance can stress-test at{' '}
              <strong>3.5% (28.6&times;)</strong> or <strong>3.25% (30.8&times;)</strong> inside
              the interactive calculator.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">3. Investment Portfolio Requirements</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Your target portfolio covers net annual spending after subtracting continuing passive
              income (such as pensions, rental cash flow, or dividends), plus any lump-sum future
              milestone goals. The calculator deducts outstanding debts and lets you choose whether
              to include primary real estate or gold in your FIRE-eligible corpus.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">4. Currency Conversion</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              All {countries.length} destination budgets are anchored in USD for consistent global
              comparison, with dual-currency display for your chosen home currency. Because living
              expenses may be billed in EUR, THB, MXN, or MYR while investments remain in USD, INR,
              or GBP, exchange-rate swings can move your real spending power over time.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">5. Inflation Assumptions</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Future spending compounds annually by your selected inflation rate (for example 3%
              per year raises a $2,000 monthly budget to roughly $2,688 in 10 years). The built-in{' '}
              <strong>10-Year Inflation Stress Test</strong> compares projected living costs and
              nominal growth against your investment return assumptions.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900">6. Different Retirement Destinations</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Each destination uses blended national benchmarks across housing, groceries,
              utilities, healthcare, and visa income floors. Prime coastal or central expat
              neighborhoods (such as Lisbon&rsquo;s Pr&iacute;ncipe Real or Bangkok&rsquo;s
              Sukhumvit) frequently cost more than national medians, and visa approval buffers
              often exceed statutory minimums.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-1.5 md:col-span-2 lg:col-span-3">
            <h3 className="text-sm font-extrabold text-slate-900">7. Individual vs. Couple Expenses</h3>
            <p className="text-xs leading-relaxed text-slate-600">
              Shared fixed costs—typically a 1-bedroom apartment, residential fiber internet, and
              base utility charges—do not double when two people retire together. Variable costs
              such as groceries, dining out, private health insurance, home-country flights, and
              residency visa fees scale per person. As a result, couple budgets across the dataset
              average roughly <strong>40% to 50% higher</strong> than solo budgets, rather than
              100% higher. Always model your own household mix, dependents, and health tier.
            </p>
          </article>
        </div>
      </section>

      {/* 4. Worked Examples */}
      <section
        id="fire-calculator-worked-examples"
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-1.5 pb-5 border-b border-slate-100">
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
            Worked Calculations
          </p>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Three Worked International FIRE Examples
          </h2>
          <p className="max-w-3xl text-sm text-slate-600">
            Below are three illustrative walkthroughs using current ReFirely country cost-of-living
            medians (assuming $0 continuing pension income and $0 lump-sum goals). All SWR targets
            are planning assumptions, not guaranteed outcomes.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Example 1 */}
          <article className="flex flex-col justify-between rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-5 space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-md bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Example 1 &bull; Solo Retiree
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                High-Cost City ({fmtUsd(ex1HomeMo)}/mo) &rarr; Thailand ({fmtUsd(ex1TargetMo)}/mo core)
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                A solo early retiree trims baseline monthly spending from {fmtUsd(ex1HomeMo)} in a
                high-cost home city to Thailand&rsquo;s blended solo budget of {fmtUsd(ex1TargetMo)}
                /mo ({fmtUsd(ex1TargetAnnual)}/yr core).
              </p>
              <dl className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-emerald-200/60 pb-1">
                  <dt className="text-slate-600">Home 4.0% FIRE (25&times;):</dt>
                  <dd className="font-mono font-bold text-slate-900">{fmtUsd(ex1HomeFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-emerald-200/60 pb-1">
                  <dt className="text-slate-600">Thailand 4.0% Core (25&times;):</dt>
                  <dd className="font-mono font-extrabold text-emerald-800">{fmtUsd(ex1TargetFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-emerald-200/60 pb-1">
                  <dt className="text-slate-600">Thailand 3.5% Core (28.6&times;):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex1TargetFire35)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Loaded 4.0% (+{fmtUsd(ex1ReserveYr)}/yr):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex1LoadedFire4)}</dd>
                </div>
              </dl>
            </div>
            <p className="rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-emerald-950 border border-emerald-200/70">
              Result: Core portfolio target drops by <strong>{fmtUsd(ex1HomeFire4 - ex1TargetFire4)}</strong> ({ex1SavingsPct}% lower required capital). Verify long-stay DTV/LTR/Non-O visa requirements separately.
            </p>
          </article>

          {/* Example 2 */}
          <article className="flex flex-col justify-between rounded-2xl border border-indigo-200/90 bg-indigo-50/40 p-5 space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-md bg-indigo-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Example 2 &bull; Couple
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Western Metro ({fmtUsd(ex2HomeMo)}/mo) &rarr; Portugal ({fmtUsd(ex2TargetMo)}/mo core)
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                A retired couple spending {fmtUsd(ex2HomeMo)}/mo domestically models Portugal&rsquo;s
                blended couple budget of {fmtUsd(ex2TargetMo)}/mo ({fmtUsd(ex2TargetAnnual)}/yr
                core).
              </p>
              <dl className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-indigo-200/60 pb-1">
                  <dt className="text-slate-600">Home 4.0% FIRE (25&times;):</dt>
                  <dd className="font-mono font-bold text-slate-900">{fmtUsd(ex2HomeFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-indigo-200/60 pb-1">
                  <dt className="text-slate-600">Portugal 4.0% Core (25&times;):</dt>
                  <dd className="font-mono font-extrabold text-indigo-800">{fmtUsd(ex2TargetFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-indigo-200/60 pb-1">
                  <dt className="text-slate-600">Portugal 3.5% Core (28.6&times;):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex2TargetFire35)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Loaded 4.0% (+{fmtUsd(ex2ReserveYr)}/yr):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex2LoadedFire4)}</dd>
                </div>
              </dl>
            </div>
            <p className="rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-indigo-950 border border-indigo-200/70">
              Result: Core target drops by <strong>{fmtUsd(ex2HomeFire4 - ex2TargetFire4)}</strong> ({ex2SavingsPct}% lower). Note: Portugal&rsquo;s D7 reference is €970/month for one adult from January 2027. Check household requirements separately. More than 183 days in a relevant 12-month period or a habitual home can trigger tax residence.
            </p>
          </article>

          {/* Example 3 */}
          <article className="flex flex-col justify-between rounded-2xl border border-amber-200/90 bg-amber-50/45 p-5 space-y-4">
            <div className="space-y-2">
              <span className="inline-block rounded-md bg-amber-700 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Example 3 &bull; Solo vs. Couple &amp; Inflation
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                Mexico: Individual vs. Couple + 10 Years at 3% Inflation
              </h3>
              <p className="text-xs leading-relaxed text-slate-700">
                Comparing solo ({fmtUsd(ex3SingleMo)}/mo) against couple ({fmtUsd(ex3CoupleMo)}/mo)
                living in Mexico highlights shared housing savings—and shows how 3% annual inflation
                raises nominal targets over a decade.
              </p>
              <dl className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between gap-2 border-b border-amber-200/60 pb-1">
                  <dt className="text-slate-600">Solo 4.0% Today:</dt>
                  <dd className="font-mono font-bold text-slate-900">{fmtUsd(ex3SingleFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-amber-200/60 pb-1">
                  <dt className="text-slate-600">Couple 4.0% Today (+{ex3CouplePremiumPct}%):</dt>
                  <dd className="font-mono font-extrabold text-amber-900">{fmtUsd(ex3CoupleFire4)}</dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-amber-200/60 pb-1">
                  <dt className="text-slate-600">Solo in 10 Yrs ({fmtUsd(ex3SingleMo10y)}/mo):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex3SingleFire10y)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-600">Couple in 10 Yrs ({fmtUsd(ex3CoupleMo10y)}/mo):</dt>
                  <dd className="font-mono font-bold text-slate-800">{fmtUsd(ex3CoupleFire10y)}</dd>
                </div>
              </dl>
            </div>
            <p className="rounded-xl bg-white/90 px-3 py-2 text-xs font-semibold text-amber-950 border border-amber-200/70">
              Takeaway: Couples pay ~<strong>{ex3CouplePremiumPct}% more</strong> (not 100%) due to shared rent and utilities. At 3% inflation, nominal required capital rises ~34% over 10 years.
            </p>
          </article>
        </div>
      </section>

      {/* 5. Benchmark Table of 10 Popular Retirement Destinations */}
      {benchmarkCountries.length > 0 && (
        <section
          id="fire-destination-benchmarks"
          className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Quick Reference Table
              </p>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                4.0% &amp; 3.5% FIRE Portfolio Benchmarks by Destination
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Core monthly medians (excluding periodic reserve buffers) for quick comparison. Click any destination to open its full country dossier.
              </p>
            </div>
            <a
              href="/explore"
              onClick={e => handleNavLink(e, 'explore')}
              className="text-xs font-bold text-indigo-700 hover:underline"
            >
              View all {countries.length} countries &rarr;
            </a>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Solo / Mo</th>
                  <th className="px-4 py-3">Solo 4.0% FIRE</th>
                  <th className="px-4 py-3">Couple / Mo</th>
                  <th className="px-4 py-3">Couple 4.0% FIRE</th>
                  <th className="px-4 py-3">Couple 3.5% FIRE</th>
                  <th className="px-4 py-3">Primary Visa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {benchmarkCountries.map(c => {
                  const sMo = c.costOfLiving.monthlyBudgetSingleUSD;
                  const cMo = c.costOfLiving.monthlyBudgetCoupleUSD;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold">
                        <a
                          href={`/country/${encodeURIComponent(c.id)}`}
                          onClick={e => handleCountryLink(e, c.id)}
                          className="text-indigo-700 hover:underline"
                        >
                          {c.name}
                        </a>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-700">{fmtUsd(sMo)}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-emerald-800">
                        {fmtUsd(sMo * 12 * 25)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-700">{fmtUsd(cMo)}</td>
                      <td className="px-4 py-3 font-mono tabular-nums font-semibold text-indigo-800">
                        {fmtUsd(cMo * 12 * 25)}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-700">
                        {fmtUsd((cMo * 12) / 0.035)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.visa.retirementVisaName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 6. Comprehensive FAQ (Synced 1:1 with JSON-LD FAQPage Schema) */}
      <section
        id="fire-calculator-faq"
        className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-1.5 pb-5 border-b border-slate-100">
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Frequently Asked Questions
          </p>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            International FIRE Calculator FAQ
          </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {FIRE_CALCULATOR_FAQS.map(item => (
            <article
              key={item.question}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-1.5"
            >
              <h3 className="text-sm font-extrabold text-slate-900">{item.question}</h3>
              <p className="text-xs leading-relaxed text-slate-600">{item.answer}</p>
            </article>
          ))}
        </div>

        <p className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-[11px] leading-relaxed text-slate-600">
          <strong className="text-slate-800">Planning Disclaimer:</strong> ReFirely provides
          independent educational estimates based on blended national cost-of-living snapshots and
          historical planning assumptions (4.0% / 3.5% SWR). Figures are not financial, tax, or
          immigration advice. Always confirm tax-residency rules, healthcare coverage, and visa
          financial thresholds with licensed advisors in your home and destination countries.
        </p>
      </section>
    </div>
  );
};
